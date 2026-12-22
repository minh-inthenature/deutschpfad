import { TactileButton } from '../components/ui/TactileButton';
import { useAnswerFeedback } from '../hooks/useAnswerFeedback';
import { tapFeedback } from '../utils/feedback';
import { CelebrationScreen } from '../components/CelebrationScreen';
import { SessionProgress } from '../components/ui/SessionProgress';
import { AnswerBurst } from '../components/ui/AnswerBurst';
import { InteractiveSentence } from '../components/InteractiveSentence';
import { GrammarDetailsSection } from '../components/GrammarDetailsSection';
import { SaveToNoteButton } from '../components/SaveToNoteButton';
import { useNotebook } from '../context/NotebookContext';
import { buildVocabNoteDraft } from '../utils/notesHelpers';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  ArrowLeft,
  BookA,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Flag,
  Flame,
  Headphones,
  Keyboard,
  Layers,
  NotebookPen,
  Puzzle,
  RotateCcw,
  Sparkles,
  Tag,
  Trophy,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  computeSm2Update,
  db,
  logMistake,
  recordGrammarReviewSession,
  recordMistakeCorrect,
  recordStudyActivity,
  recordVocabReviewEvent,
  type CefrLevel,
  type GermanArticle,
  type ReviewRating,
  type VocabItem,
} from '../db/database';
import { stopAudio } from '../services/audioService';
import { enrichVocabCard } from '../services/cardEnrichService';
import {
  buildContextCloze,
  buildContextClozeFromAiQuestion,
  type ContextClozeData,
} from '../utils/contextCloze';
import {
  CEFR_ORDER,
  formatWordWithArticle,
  getArticleStyle,
  getLevelStyle,
  speakGerman,
} from '../utils/german';
import {
  buildGrammarReviewPool,
  type GrammarReviewItem,
} from '../utils/grammarReview';
import { CardEditSheet } from '../components/CardEditSheet';
import {
  AiEnrichIconButton,
  EditCardIconButton,
  type EnrichButtonState,
} from '../components/CardIconButtons';
import { ContextFillCard } from '../components/ContextFillCard';
import { AiQuestionPackModal } from '../components/AiQuestionPackModal';
import { useBackHandler, useBackNavigationScope } from '../context/BackNavigationContext';
import { GrammarQuestionCard } from '../components/GrammarQuestionCard';
import { InlineMistakeNote } from '../components/InlineMistakeNote';
import { ListeningPractice } from '../components/ListeningPractice';
import { ArticlePluralDrill } from '../components/drills/ArticlePluralDrill';
import { CaseBlitzDrill } from '../components/drills/CaseBlitzDrill';
import { SentenceBuilderDrill } from '../components/drills/SentenceBuilderDrill';

type VocabDrillMode = 'flip' | 'article' | 'spell' | 'context-fill';
type TrainerMode = 'article-plural' | 'case-blitz' | 'satzbau' | 'listening';
type ArenaMode = 'mixed' | 'grammar' | VocabDrillMode | TrainerMode;

type UnifiedReviewEntry =
  | {
      kind: 'vocab';
      uid: string;
      vocab: VocabItem;
      vocabVariant: VocabDrillMode;
      cloze?: ContextClozeData;
    }
  | GrammarReviewItem;

interface VocabCheckViewProps {
  activeMistakesCount: number;
  onOpenMistakes: () => void;
  initialLevel?: CefrLevel | null;
  onClearInitialLevel?: () => void;
  initialArena?: 'satzbau' | null;
  onClearInitialArena?: () => void;
  onGoToGrammar?: () => void;
}

const UMLAUT_BAR = ['ä', 'ö', 'ü', 'ß'] as const;

const ARENA_LABELS: Record<ArenaMode, string> = {
  mixed: 'Mixed Review',
  grammar: 'Grammar',
  flip: 'Recall Flip',
  article: 'Article Tap',
  spell: 'Type & Spell',
  'context-fill': 'Context Fill',
  'article-plural': 'Artikel & Plural',
  'case-blitz': 'Fall-Training',
  satzbau: 'Satzbau',
  listening: 'Hörverstehen',
};

function isCoreArena(mode: ArenaMode | null): mode is 'mixed' | 'grammar' | VocabDrillMode {
  return (
    mode === 'mixed' ||
    mode === 'grammar' ||
    mode === 'flip' ||
    mode === 'article' ||
    mode === 'spell' ||
    mode === 'context-fill'
  );
}

function isTrainerArena(mode: ArenaMode | null): mode is TrainerMode {
  return (
    mode === 'article-plural' ||
    mode === 'case-blitz' ||
    mode === 'satzbau' ||
    mode === 'listening'
  );
}

function formatIntervalLabel(days: number, nextReviewAt?: number, now: number = Date.now()): string {
  if (days <= 0) {
    if (nextReviewAt !== undefined) {
      const mins = Math.max(1, Math.round((nextReviewAt - now) / 60_000));
      if (mins >= 60) return `${Math.round(mins / 60)} hr`;
      return `${mins} min`;
    }
    return '10 min';
  }
  if (days === 1) return '1 day';
  return `${days} days`;
}

/**
 * Interleaves vocabulary & grammar items with weakness-weighted Grammar placement:
 * weak grammar chapters (`bestScore < 80%`) lead early and interleave tightly (1:1),
 * followed by standard SRS grammar items (1 per 2 vocab items).
 */
function interleaveMixedQueue(
  vocabList: { vocab: VocabItem; vocabVariant: VocabDrillMode; cloze?: ContextClozeData }[],
  grammarList: GrammarReviewItem[],
): UnifiedReviewEntry[] {
  const weakG = grammarList.filter((g) => g.isWeak);
  const regularG = grammarList.filter((g) => !g.isWeak);
  const out: UnifiedReviewEntry[] = [];

  let vi = 0;
  let wi = 0;
  let ri = 0;

  while (vi < vocabList.length || wi < weakG.length || ri < regularG.length) {
    if (wi < weakG.length) {
      out.push(weakG[wi++]);
      if (vi < vocabList.length) {
        const entry = vocabList[vi++];
        out.push({
          kind: 'vocab',
          uid: `v:${entry.vocab.id ?? vi}`,
          ...entry,
        });
      }
      continue;
    }

    if (vi < vocabList.length) {
      const e1 = vocabList[vi++];
      out.push({
        kind: 'vocab',
        uid: `v:${e1.vocab.id ?? vi}`,
        ...e1,
      });
      if (vi < vocabList.length && ri < regularG.length) {
        const e2 = vocabList[vi++];
        out.push({
          kind: 'vocab',
          uid: `v:${e2.vocab.id ?? vi}`,
          ...e2,
        });
      }
    }

    if (ri < regularG.length) {
      out.push(regularG[ri++]);
    }
  }

  return out;
}

export const VocabCheckView: React.FC<VocabCheckViewProps> = ({
  activeMistakesCount,
  onOpenMistakes,
  initialLevel,
  onClearInitialLevel,
  initialArena,
  onClearInitialArena,
  onGoToGrammar,
}) => {
  const studyTabActive = useBackNavigationScope();
  const { openQuickNote } = useNotebook();
  const { giveAnswerFeedback, resetAnswerFeedback, comboCount, bestCombo, correctCount, answerCount } = useAnswerFeedback();
  const [showCelebration, setShowCelebration] = useState(false);
  const vocab = useLiveQuery(() => db.vocab.toArray(), []);
  const grammarProgress = useLiveQuery(() => db.grammarProgress.toArray(), []);
  const activeMistakes = useLiveQuery(
    () => db.mistakeLogs.where('status').equals('active').toArray(),
    [],
  );
  const aiQuestionPacks = useLiveQuery(
    () => db.aiQuestionPacks.orderBy('createdAt').reverse().toArray(),
    [],
  );

  // `null` = Test Hub · non-null = Focused Drill Arena
  const [arenaMode, setArenaMode] = useState<ArenaMode | null>(null);
  const [aiPackModalOpen, setAiPackModalOpen] = useState(false);
  const [activeAiPackId, setActiveAiPackId] = useState<number | null>(null);
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>(
    initialLevel ?? 'ALL',
  );
  const [cefrMenuOpen, setCefrMenuOpen] = useState(false);
  const [batchTimestamp, setBatchTimestamp] = useState(() => Date.now());

  // Pin active batch entries so live Dexie updates never jump cards mid-session
  const [round, setRound] = useState<{ items: UnifiedReviewEntry[]; isFallback: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [sessionReviews, setSessionReviews] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);

  // Context Fill session toggles
  const [contextAudioMode, setContextAudioMode] = useState(false);
  const [contextHideEnglish, setContextHideEnglish] = useState(false);

  // Fluency trainer progress synced into Arena slim top bar
  const [trainerProgress, setTrainerProgress] = useState<{
    current: number;
    total: number;
    right: number;
    done: number;
    combo: number;
  } | null>(null);

  useEffect(() => {
    if (!initialArena) return;
    setArenaMode(initialArena);
    setCefrMenuOpen(false);
    setTrainerProgress(null);
    resetAnswerFeedback();
    setShowCelebration(false);
    setRound(null);
    setIndex(0);
    setSessionReviews(0);
    setSessionCorrect(0);
    setLastAgainMistake(null);
    setBatchTimestamp(Date.now());
    grammarChapterTrackerRef.current.clear();
    onClearInitialArena?.();
  }, [initialArena, onClearInitialArena, resetAnswerFeedback]);

  // Per-chapter Grammar SRS tracker inside unified Test Arena
  const grammarChapterTrackerRef = useRef<
    Map<string, { answeredIds: string[]; missedIds: string[]; correctCount: number }>
  >(new Map());

  // Recall Flip state
  const [flipped, setFlipped] = useState(false);
  const [selectedRating, setSelectedRating] = useState<ReviewRating | null>(null);
  const ratingAttempt = useRef<symbol | null>(null);
  const [flipAudioOnly, setFlipAudioOnly] = useState(false);
  const [lastAgainMistake, setLastAgainMistake] = useState<{
    id: number;
    label: string;
  } | null>(null);
  const [pendingFailurePrompt, setPendingFailurePrompt] = useState<{
    card: VocabItem;
    rating: 'again' | 'hard';
  } | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  // Article Tap state
  const reviewSubmissionStarted = useRef(false);
  const [articlePick, setArticlePick] = useState<GermanArticle | null>(null);
  const [articleMistakeId, setArticleMistakeId] = useState<number | null>(null);

  // Type & Spell state
  const [spellInput, setSpellInput] = useState('');
  const [spellResult, setSpellResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [spellMistakeId, setSpellMistakeId] = useState<number | null>(null);
  const spellInputRef = useRef<HTMLInputElement | null>(null);

  const [editingCard, setEditingCard] = useState<VocabItem | null>(null);
  const [enrichStates, setEnrichStates] = useState<Record<number, EnrichButtonState>>({});
  const [enrichError, setEnrichError] = useState<string | null>(null);

  const resetPerCardState = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setPendingFailurePrompt(null);
    ratingAttempt.current = null;
    setSelectedRating(null);
    setFlipped(false);
    reviewSubmissionStarted.current = false;
    setArticlePick(null);
    setArticleMistakeId(null);
    setSpellInput('');
    setSpellResult('idle');
    setSpellMistakeId(null);
  };

  const resetSessionCounters = () => {
    resetAnswerFeedback();
    setShowCelebration(false);
    setRound(null);
    setIndex(0);
    setSessionReviews(0);
    setSessionCorrect(0);
    setLastAgainMistake(null);
    setBatchTimestamp(Date.now());
    grammarChapterTrackerRef.current.clear();
    resetPerCardState();
  };

  useEffect(() => {
    if (!initialLevel) return;
    setLevelFilter(initialLevel);
    resetSessionCounters();
    onClearInitialLevel?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLevel, onClearInitialLevel]);

  // Stop stray TTS playback if component unmounts mid-session
  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
      void stopAudio();
    };
  }, []);

  // Precompute valid Context Fill cloze entries so broken cards are never queued
  const clozeByVocabId = useMemo(() => {
    const map = new Map<number, ContextClozeData>();
    for (const v of vocab ?? []) {
      if (v.id === undefined) continue;
      const cloze = buildContextCloze(v);
      if (cloze) map.set(v.id, cloze);
    }
    return map;
  }, [vocab]);

  const filteredVocab = useMemo(() => {
    return (vocab ?? [])
      .filter((v) => levelFilter === 'ALL' || v.level === levelFilter)
      .sort((a, b) => CEFR_ORDER[a.level] - CEFR_ORDER[b.level] || (a.id ?? 0) - (b.id ?? 0));
  }, [vocab, levelFilter]);

  const vocabPools = useMemo(() => {
    const now = Math.max(batchTimestamp, Date.now());
    const dueAll = filteredVocab
      .filter((v) => v.status !== 'new' && v.nextReviewAt <= now)
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt || CEFR_ORDER[a.level] - CEFR_ORDER[b.level]);

    const prioritizeByTypes = (
      items: VocabItem[],
      types: Set<string>,
    ): VocabItem[] => {
      const priorityIds = new Set(
        (activeMistakes ?? [])
          .filter((m) => m.vocabId !== null && types.has(m.mistakeType))
          .map((m) => m.vocabId!),
      );
      if (priorityIds.size === 0) return items;
      return [
        ...items.filter((v) => v.id !== undefined && priorityIds.has(v.id)),
        ...items.filter((v) => v.id === undefined || !priorityIds.has(v.id)),
      ];
    };

    const meaningMistakes = new Set(['Meaning', 'Both']);
    const articleMistakes = new Set(['Article', 'Both']);
    const spellMistakes = new Set(['Spelling', 'Meaning', 'Both']);

    const allNouns = filteredVocab.filter((v) => v.article !== 'none');
    const dueNouns = dueAll.filter((v) => v.article !== 'none');

    const allContext = filteredVocab.filter(
      (v) => v.id !== undefined && clozeByVocabId.has(v.id),
    );
    const dueContext = dueAll.filter(
      (v) => v.id !== undefined && clozeByVocabId.has(v.id),
    );

    const buildFallbackSlice = (pool: VocabItem[], types: Set<string>, limit: number) => {
      const learning = pool.filter((v) => v.status === 'learning');
      const source = learning.length > 0 ? learning : pool;
      return prioritizeByTypes(source, types).slice(0, limit);
    };

    return {
      dueAll,
      dueAllPrioritized: prioritizeByTypes(dueAll, meaningMistakes),
      fallbackFlipOrSpell: buildFallbackSlice(filteredVocab, meaningMistakes, 10),

      articleTotal: allNouns.length,
      dueNouns: prioritizeByTypes(dueNouns, articleMistakes),
      fallbackNouns: buildFallbackSlice(allNouns, articleMistakes, 12),

      spellDueCount: dueAll.length,
      spellTotal: filteredVocab.length,
      dueSpell: prioritizeByTypes(dueAll, spellMistakes),

      contextTotal: allContext.length,
      dueContext: prioritizeByTypes(dueContext, spellMistakes),
      fallbackContext: buildFallbackSlice(allContext, spellMistakes, 12),
    };
  }, [filteredVocab, activeMistakes, clozeByVocabId, batchTimestamp]);

  const grammarPool = useMemo(() => {
    const now = Math.max(batchTimestamp, Date.now());
    return buildGrammarReviewPool(grammarProgress ?? [], now, levelFilter);
  }, [grammarProgress, levelFilter, batchTimestamp]);

  const dueVocabCount = vocabPools.dueAll.length;
  const dueGrammarCount = grammarPool.dueItems.length;
  const totalDueCount = dueVocabCount + dueGrammarCount;

  const vocabById = useMemo(
    () => new Map((vocab ?? []).filter((v) => v.id !== undefined).map((v) => [v.id!, v])),
    [vocab],
  );
  const liveQueueInfo = useMemo<{ items: UnifiedReviewEntry[]; isFallback: boolean }>(() => {
    if (!isCoreArena(arenaMode)) {
      return { items: [], isFallback: false };
    }

    if (arenaMode === 'grammar') {
      const items =
        grammarPool.dueItems.length > 0 ? grammarPool.dueItems : grammarPool.practiceItems;
      return {
        items,
        isFallback: grammarPool.isFallback,
      };
    }

    if (arenaMode === 'article') {
      const isFallback = vocabPools.dueNouns.length === 0;
      const list = isFallback ? vocabPools.fallbackNouns : vocabPools.dueNouns;
      return {
        items: list.map((v, i) => ({
          kind: 'vocab',
          uid: `v:${v.id ?? i}`,
          vocab: v,
          vocabVariant: 'article',
        })),
        isFallback,
      };
    }

    if (arenaMode === 'spell' || arenaMode === 'flip') {
      const isFallback = vocabPools.dueAll.length === 0;
      const source = isFallback
        ? vocabPools.fallbackFlipOrSpell
        : arenaMode === 'spell'
          ? vocabPools.dueSpell
          : vocabPools.dueAllPrioritized;
      return {
        items: source.map((v, i) => ({
          kind: 'vocab',
          uid: `v:${v.id ?? i}`,
          vocab: v,
          vocabVariant: arenaMode,
        })),
        isFallback,
      };
    }

    if (arenaMode === 'context-fill') {
      if (activeAiPackId !== null) {
        const selectedPack = (aiQuestionPacks ?? []).find((p) => p.id === activeAiPackId);
        if (selectedPack) {
          const packLvl: CefrLevel = selectedPack.level === 'ALL' ? 'A2' : selectedPack.level;
          return {
            items: selectedPack.questions
              .map((q, i): UnifiedReviewEntry | null => {
                const linkedVocab =
                  typeof q.vocabId === 'number' ? vocabById.get(q.vocabId) : undefined;
                const cloze = buildContextClozeFromAiQuestion(
                  q,
                  linkedVocab,
                  packLvl,
                  selectedPack.title,
                );
                if (!cloze) return null;
                return {
                  kind: 'vocab',
                  uid: `aiq:${selectedPack.id}:${q.id}:${i}`,
                  vocab: cloze.vocab,
                  vocabVariant: 'context-fill',
                  cloze,
                };
              })
              .filter((x): x is UnifiedReviewEntry => Boolean(x)),
            isFallback: false,
          };
        }
      }
      const isFallback = vocabPools.dueContext.length === 0;
      const source = isFallback ? vocabPools.fallbackContext : vocabPools.dueContext;
      return {
        items: source
          .map((v, i): UnifiedReviewEntry | null => {
            const cloze = v.id !== undefined ? clozeByVocabId.get(v.id) : undefined;
            if (!cloze) return null;
            return {
              kind: 'vocab',
              uid: `v:${v.id ?? i}`,
              vocab: v,
              vocabVariant: 'context-fill',
              cloze,
            };
          })
          .filter((x): x is UnifiedReviewEntry => Boolean(x)),
        isFallback,
      };
    }

    // Mixed Review: combine due Vocab (alternating Recall Flip + Context Fill for valid items) + weakness-weighted Grammar
    const vocabHasDue = vocabPools.dueAllPrioritized.length > 0;
    const grammarHasDue = !grammarPool.isFallback;
    const hasAnyDue = vocabHasDue || grammarHasDue;

    const rawVocabList = hasAnyDue
      ? vocabHasDue
        ? vocabPools.dueAllPrioritized
        : []
      : vocabPools.fallbackFlipOrSpell;

    let clozeEligibleIndex = 0;
    const mixedVocab = rawVocabList.map((v) => {
      const cloze = v.id !== undefined ? clozeByVocabId.get(v.id) : undefined;
      if (cloze) {
        const useCloze = clozeEligibleIndex % 2 === 1;
        clozeEligibleIndex++;
        if (useCloze) {
          return { vocab: v, vocabVariant: 'context-fill' as const, cloze };
        }
      }
      return { vocab: v, vocabVariant: 'flip' as const };
    });

    const gList = hasAnyDue ? grammarPool.dueItems : grammarPool.practiceItems;
    return {
      items: interleaveMixedQueue(mixedVocab, gList),
      isFallback: !hasAnyDue,
    };
  }, [arenaMode, vocabPools, grammarPool, clozeByVocabId, activeAiPackId, aiQuestionPacks, vocabById]);

  // Pin question identities and prompts before the first answer or database write.
  useLayoutEffect(() => {
    if (!round && liveQueueInfo.items.length > 0) setRound(liveQueueInfo);
  }, [round, liveQueueInfo]);

  const activeDeck = useMemo(() => {
    if (!round) return liveQueueInfo.items;
    return round.items.map((entry): UnifiedReviewEntry => {
      if (entry.kind !== 'vocab' || entry.vocab.id === undefined) return entry;
      const card = vocabById.get(entry.vocab.id);
      if (!card) return entry;
      return { ...entry, vocab: card, cloze: entry.cloze && { ...entry.cloze, vocab: card } };
    });
  }, [round, liveQueueInfo.items, vocabById]);

  const currentEntry: UnifiedReviewEntry | undefined = activeDeck[index];
  const currentCard: VocabItem | undefined =
    currentEntry?.kind === 'vocab' ? currentEntry.vocab : undefined;
  const exampleSentence = currentCard?.exampleDe?.trim() ?? '';
  const currentVocabVariant: VocabDrillMode | null =
    currentEntry?.kind === 'vocab' ? currentEntry.vocabVariant : null;
  const activeAiPack = useMemo(
    () =>
      activeAiPackId !== null
        ? (aiQuestionPacks ?? []).find((p) => p.id === activeAiPackId) ?? null
        : null,
    [activeAiPackId, aiQuestionPacks],
  );

  // Auto-play German pronunciation when Recall Flip Audio-Only mode is active
  useEffect(() => {
    if (
      studyTabActive && isCoreArena(arenaMode) &&
      currentCard &&
      currentVocabVariant === 'flip' &&
      flipAudioOnly &&
      !flipped
    ) {
      void speakGerman(formatWordWithArticle(currentCard.article, currentCard.german));
    }
  }, [studyTabActive, arenaMode, currentCard?.id, currentVocabVariant, flipAudioOnly, flipped]);

  const enterArena = (mode: ArenaMode, packIdOverride: number | null = null) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setCefrMenuOpen(false);
    setTrainerProgress(null);
    setActiveAiPackId(mode === 'context-fill' ? packIdOverride : null);
    setArenaMode(mode);
    resetSessionCounters();
    window.scrollTo(0, 0);
  };

  const exitArena = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    void stopAudio();
    setCefrMenuOpen(false);
    setTrainerProgress(null);
    setActiveAiPackId(null);
    setArenaMode(null);
    resetSessionCounters();
    window.scrollTo(0, 0);
  };

  const handleSelectArenaLevel = (lvl: 'ALL' | CefrLevel) => {
    setLevelFilter(lvl);
    setActiveAiPackId(null);
    setCefrMenuOpen(false);
    if (isCoreArena(arenaMode)) {
      resetSessionCounters();
    }
  };

  useBackHandler(arenaMode !== null, exitArena);
  useBackHandler(arenaMode !== null && cefrMenuOpen, () => setCefrMenuOpen(false));

  const advanceCard = () => {
    if (isCoreArena(arenaMode) && index + 1 === activeDeck.length) setShowCelebration(true);
    setIndex((i) => i + 1);
    resetPerCardState();
  };

  const flipCard = () => {
    tapFeedback();
    setFlipped((f) => !f);
  };

  // ==================== GRAMMAR SUBMISSION HANDLER ====================
  const handleGrammarAnswerSubmit = async (
    item: GrammarReviewItem,
    isCorrect: boolean,
    wrongAnswerLabel: string,
  ): Promise<number | null> => {
    giveAnswerFeedback(isCorrect);

    let createdMistakeId: number | null = null;
    if (isCorrect) {
      await recordMistakeCorrect({
        questionId: item.question.id,
        itemTitle: item.question.itemLabel,
        mistakeType: 'Grammar',
      });
    } else {
      createdMistakeId = await logMistake({
        vocabId: null,
        itemTitle: item.question.itemLabel,
        mistakeType: 'Grammar',
        lastWrongAnswer: wrongAnswerLabel || '(blank)',
        correctAnswer: item.question.answer,
        chapterId: item.chapter.id,
        chapterRef: `${item.chapter.id.toUpperCase()} · ${item.chapter.title}`,
        questionId: item.question.id,
        prompt: item.question.prompt,
        explanation: item.question.explanation,
        grammarSubType: item.question.mistakeType,
      });
    }

    await recordStudyActivity({
      reviewsCompleted: 1,
      minutesStudied: (sessionReviews + 1) % 4 === 0 ? 1 : 0,
    });

    setSessionReviews((n) => n + 1);
    if (isCorrect) setSessionCorrect((n) => n + 1);

    const chapterTotalInDeck = activeDeck.filter(
      (entry) => entry.kind === 'grammar' && entry.chapter.id === item.chapter.id,
    ).length;

    const tracker = grammarChapterTrackerRef.current;
    const prev = tracker.get(item.chapter.id) ?? {
      answeredIds: [],
      missedIds: [],
      correctCount: 0,
    };

    if (!prev.answeredIds.includes(item.question.id)) {
      const nextAnswered = [...prev.answeredIds, item.question.id];
      const nextMissed = isCorrect ? prev.missedIds : [...prev.missedIds, item.question.id];
      const nextCorrect = prev.correctCount + (isCorrect ? 1 : 0);
      tracker.set(item.chapter.id, {
        answeredIds: nextAnswered,
        missedIds: nextMissed,
        correctCount: nextCorrect,
      });

      if (nextAnswered.length >= Math.max(1, chapterTotalInDeck)) {
        const scorePct = Math.round((nextCorrect / nextAnswered.length) * 100);
        await recordGrammarReviewSession(
          item.chapter.id,
          scorePct,
          nextMissed,
          nextAnswered,
        );
      }
    }

    return createdMistakeId;
  };

  // ==================== CONTEXT FILL SUBMISSION HANDLER ====================
  const handleContextFillSubmit = async (
    cloze: ContextClozeData,
    result: { isCorrect: boolean; userAnswer: string },
  ): Promise<number | null> => {
    giveAnswerFeedback(result.isCorrect);
    const card = cloze.vocab;
    const isRealVocab = typeof card.id === 'number' && card.id > 0;

    const itemTitle = formatWordWithArticle(card.article, card.german);
    let createdMistakeId: number | null = null;

    if (isRealVocab && card.id) {
      const wasNew = card.status === 'new';
      const sm2 = computeSm2Update(card, result.isCorrect ? 'good' : 'again');
      await db.vocab.update(card.id, sm2);
      await recordVocabReviewEvent(card, result.isCorrect ? 'good' : 'again', sm2.status);

      if (result.isCorrect) {
        await recordMistakeCorrect({
          vocabId: card.id,
          itemTitle,
          mistakeType: 'Spelling',
        });
      } else {
        createdMistakeId = await logMistake({
          vocabId: card.id,
          itemTitle,
          mistakeType: 'Spelling',
          lastWrongAnswer: result.userAnswer || '(blank)',
          correctAnswer: cloze.expectedAnswer,
          prompt: `${cloze.beforeBlank}________${cloze.afterBlank} (${cloze.sentenceEn})`,
          explanation: `${itemTitle} — ${card.meaning} · "${cloze.sentenceDe}"`,
          incrementVocabLapse: false,
        });
      }

      await recordStudyActivity({
        reviewsCompleted: 1,
        wordsLearned: wasNew ? 1 : 0,
        minutesStudied: (sessionReviews + 1) % 5 === 0 ? 1 : 0,
      });
    } else {
      await recordStudyActivity({
        reviewsCompleted: 1,
        minutesStudied: (sessionReviews + 1) % 5 === 0 ? 1 : 0,
      });
    }

    setSessionReviews((n) => n + 1);
    if (result.isCorrect) setSessionCorrect((n) => n + 1);

    return createdMistakeId;
  };

  // ==================== RECALL FLIP HANDLERS ====================
  const logFlipMistakeReason = async (
    card: VocabItem,
    rating: 'again' | 'hard',
    reason: 'Article' | 'Meaning' | 'Both',
  ) => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setPendingFailurePrompt(null);
    if (!card.id) {
      advanceCard();
      return;
    }
    const itemTitle = formatWordWithArticle(card.article, card.german);
    const mId = await logMistake({
      vocabId: card.id,
      itemTitle,
      mistakeType: reason,
      lastWrongAnswer: `${rating === 'again' ? 'Again' : 'Hard'} (forgot ${reason.toLowerCase()})`,
      correctAnswer: `${itemTitle} — ${card.meaning}`,
      incrementVocabLapse: false,
    });
    if (rating === 'again') {
      setLastAgainMistake({ id: mId, label: itemTitle });
    }
    advanceCard();
  };

  const handleFlipRate = async (rating: ReviewRating) => {
    if (!currentCard?.id || pendingFailurePrompt || ratingAttempt.current) return;
    const attempt = Symbol();
    ratingAttempt.current = attempt;
    const ratedAt = performance.now();
    const finishRating = () => {
      if (ratingAttempt.current !== attempt) return;
      const motionTime = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260;
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        if (ratingAttempt.current === attempt) advanceCard();
      }, Math.max(0, motionTime - (performance.now() - ratedAt)));
    };
    setSelectedRating(rating);
    giveAnswerFeedback(rating !== 'again');
    const wasNew = currentCard.status === 'new';
    const sm2 = computeSm2Update(currentCard, rating);
    const itemTitle = formatWordWithArticle(currentCard.article, currentCard.german);

    await db.vocab.update(currentCard.id, sm2);
    await recordVocabReviewEvent(currentCard, rating, sm2.status);

    await recordStudyActivity({
      reviewsCompleted: 1,
      wordsLearned: wasNew ? 1 : 0,
      minutesStudied: (sessionReviews + 1) % 4 === 0 ? 1 : 0,
    });

    if (ratingAttempt.current !== attempt) return;
    setSessionReviews((n) => n + 1);
    if (rating !== 'again') setSessionCorrect((n) => n + 1);

    if (rating === 'again' || rating === 'hard') {
      if (currentCard.article !== 'none') {
        const cardSnapshot = currentCard;
        setPendingFailurePrompt({ card: cardSnapshot, rating });
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          autoAdvanceTimerRef.current = null;
          void logFlipMistakeReason(cardSnapshot, rating, 'Meaning');
        }, 1500);
        return;
      }

      if (rating === 'again') {
        const mId = await logMistake({
          vocabId: currentCard.id,
          itemTitle,
          mistakeType: 'Meaning',
          lastWrongAnswer: 'Again (forgot meaning)',
          correctAnswer: `${itemTitle} — ${currentCard.meaning}`,
          incrementVocabLapse: false,
        });
        setLastAgainMistake({ id: mId, label: itemTitle });
      }
      finishRating();
      return;
    }

    setLastAgainMistake(null);
    if (rating === 'good' || rating === 'easy') {
      await recordMistakeCorrect({
        vocabId: currentCard.id,
        itemTitle,
        mistakeType: 'Meaning',
      });
      await recordMistakeCorrect({
        vocabId: currentCard.id,
        itemTitle,
        mistakeType: 'Article',
      });
      await recordMistakeCorrect({
        vocabId: currentCard.id,
        itemTitle,
        mistakeType: 'Both',
      });
    }
    finishRating();
  };

  // ==================== ARTICLE TAP HANDLER ====================
  const handleArticleTap = async (chosen: GermanArticle) => {
    if (!currentCard?.id || reviewSubmissionStarted.current) return;
    reviewSubmissionStarted.current = true;
    setArticlePick(chosen);

    const isCorrect = chosen === currentCard.article;
    giveAnswerFeedback(isCorrect);
    const wasNew = currentCard.status === 'new';
    const sm2 = computeSm2Update(currentCard, isCorrect ? 'good' : 'again');
    const itemTitle = formatWordWithArticle(currentCard.article, currentCard.german);

    await db.vocab.update(currentCard.id, sm2);
    await recordVocabReviewEvent(currentCard, isCorrect ? 'good' : 'again', sm2.status);
    if (isCorrect) {
      await recordMistakeCorrect({
        vocabId: currentCard.id,
        itemTitle,
        mistakeType: 'Article',
      });
    } else {
      const mId = await logMistake({
        vocabId: currentCard.id,
        itemTitle,
        mistakeType: 'Article',
        lastWrongAnswer: chosen,
        correctAnswer: currentCard.article,
        incrementVocabLapse: false,
      });
      setArticleMistakeId(mId);
    }

    await recordStudyActivity({
      reviewsCompleted: 1,
      wordsLearned: wasNew ? 1 : 0,
      minutesStudied: (sessionReviews + 1) % 6 === 0 ? 1 : 0,
    });

    setSessionReviews((n) => n + 1);
    if (isCorrect) setSessionCorrect((n) => n + 1);
  };

  // ==================== TYPE & SPELL HANDLERS ====================
  const insertUmlaut = (char: string) => {
    const input = spellInputRef.current;
    if (!input) {
      setSpellInput((prev) => prev + char);
      return;
    }
    const start = input.selectionStart ?? spellInput.length;
    const end = input.selectionEnd ?? spellInput.length;
    const next = spellInput.slice(0, start) + char + spellInput.slice(end);
    setSpellInput(next);
    window.requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + char.length, start + char.length);
    });
  };

  const handleCheckSpelling = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCard?.id || reviewSubmissionStarted.current || !spellInput.trim()) return;
    reviewSubmissionStarted.current = true;

    const cleaned = spellInput.trim().toLowerCase();
    const targetBare = currentCard.german.trim().toLowerCase();
    const targetFull = formatWordWithArticle(currentCard.article, currentCard.german)
      .trim()
      .toLowerCase();
    const isCorrect = cleaned === targetBare || cleaned === targetFull;

    setSpellResult(isCorrect ? 'correct' : 'wrong');
    giveAnswerFeedback(isCorrect);

    const wasNew = currentCard.status === 'new';
    const sm2 = computeSm2Update(currentCard, isCorrect ? 'good' : 'again');
    const itemTitle = formatWordWithArticle(currentCard.article, currentCard.german);
    await db.vocab.update(currentCard.id, sm2);
    await recordVocabReviewEvent(currentCard, isCorrect ? 'good' : 'again', sm2.status);

    if (isCorrect) {
      await recordMistakeCorrect({
        vocabId: currentCard.id,
        itemTitle,
        mistakeType: 'Spelling',
      });
    } else {
      const mId = await logMistake({
        vocabId: currentCard.id,
        itemTitle,
        mistakeType: 'Spelling',
        lastWrongAnswer: spellInput.trim(),
        correctAnswer: itemTitle,
        incrementVocabLapse: false,
      });
      setSpellMistakeId(mId);
    }

    await recordStudyActivity({
      reviewsCompleted: 1,
      wordsLearned: wasNew ? 1 : 0,
      minutesStudied: (sessionReviews + 1) % 5 === 0 ? 1 : 0,
    });

    setSessionReviews((n) => n + 1);
    if (isCorrect) setSessionCorrect((n) => n + 1);
  };

  // Arena progress calculation
  const coreProgressPct =
    activeDeck.length > 0 ? Math.min(100, (index / activeDeck.length) * 100) : 0;
  const trainerProgressPct =
    trainerProgress && trainerProgress.total > 0
      ? Math.min(100, (trainerProgress.done / trainerProgress.total) * 100)
      : 0;
  const topProgressPct = isCoreArena(arenaMode) ? coreProgressPct : trainerProgressPct;

  const arenaCefrOptions: readonly ('ALL' | CefrLevel)[] =
    arenaMode === 'case-blitz' || arenaMode === 'satzbau'
      ? ['ALL', 'A1', 'A2', 'B1']
      : ['ALL', 'A0', 'A1', 'A2', 'B1'];

  // ==================== STATE A: TEST HUB ====================
  if (arenaMode === null) {
    return (
      <div className="space-y-4 px-4 pt-4 pb-6">
        {/* Compact Header */}
        <header className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-editorial text-2xl font-bold tracking-tight text-slate-950">
              Test
            </h1>
            <p className="text-xs text-stone-500">
              Daily SRS recall, context cloze &amp; fluency drills
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenMistakes}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-extrabold text-red-800 shadow-2xs transition active:scale-95"
          >
            <AlertCircle className="h-3.5 w-3.5" />
            Mistakes
            {activeMistakesCount > 0 && (
              <span className="rounded-full bg-red-700 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                {activeMistakesCount}
              </span>
            )}
          </button>
        </header>

        {/* Hero Card: Daily SRS Review */}
        <section className="sv-surface-card rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Daily SRS Review
            </span>
            {levelFilter !== 'ALL' && (
              <span
                className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${getLevelStyle(levelFilter)}`}
              >
                {levelFilter} Filter
              </span>
            )}
          </div>

          <h2 className="font-editorial mt-2 text-3xl font-extrabold tracking-tight sv-text-main">
            {totalDueCount > 0 ? `${totalDueCount} Due Today` : 'All Caught Up'}
          </h2>
          <p className="mt-0.5 text-xs font-semibold sv-text-muted">
            {dueVocabCount} Vocab · {dueGrammarCount} Grammar
          </p>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => enterArena('mixed')}
              className="sv-primary-cta flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold shadow-xs transition active:scale-[0.98]"
            >
              <span>Start Mixed Review</span>
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => enterArena('grammar')}
              className="sv-ref-cta flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-extrabold transition active:scale-[0.98]"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Grammar Only ({dueGrammarCount})</span>
            </button>
          </div>
        </section>

        {/* Global CEFR Level Filter Row */}
        <div
          className="flex items-center gap-1.5"
          role="group"
          aria-label="CEFR Level Filter"
        >
          {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors duration-150 ${
                  active
                    ? 'bg-slate-950 text-white'
                    : 'sv-pill-btn'
                }`}
              >
                {lvl === 'ALL' ? 'All' : lvl}
              </button>
            );
          })}
        </div>

        {/* Section 1: Vocabulary Drills (2x2 Grid) */}
        <section className="space-y-2">
          <h3 className="px-0.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-muted">
            Vocabulary Drills
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                {
                  id: 'flip',
                  title: 'Recall Flip',
                  subtitle: 'FSRS flashcards & gender',
                  countLabel:
                    dueVocabCount > 0
                      ? `${dueVocabCount} due`
                      : `${vocabPools.spellTotal} cards`,
                  icon: Layers,
                  disabled: vocabPools.spellTotal === 0,
                },
                {
                  id: 'article',
                  title: 'Article Tap',
                  subtitle: 'Drill der / die / das rapidly',
                  countLabel:
                    vocabPools.dueNouns.length > 0
                      ? `${vocabPools.dueNouns.length} due`
                      : `${vocabPools.articleTotal} nouns`,
                  icon: Tag,
                  disabled: vocabPools.articleTotal === 0,
                },
                {
                  id: 'spell',
                  title: 'Type & Spell',
                  subtitle: 'Recall exact German spelling',
                  countLabel:
                    vocabPools.dueSpell.length > 0
                      ? `${vocabPools.dueSpell.length} due`
                      : `${vocabPools.spellTotal} cards`,
                  icon: Keyboard,
                  disabled: vocabPools.spellTotal === 0,
                },
                {
                  id: 'context-fill',
                  title: 'Context Fill',
                  subtitle: 'Fill the missing word in context',
                  countLabel:
                    vocabPools.dueContext.length > 0
                      ? `${vocabPools.dueContext.length} due`
                      : `${vocabPools.contextTotal} ready`,
                  icon: FileText,
                  disabled: vocabPools.contextTotal === 0,
                },
              ] as const
            ).map(({ id, title, subtitle, countLabel, icon: Icon, disabled }) => (
              <button
                key={id}
                type="button"
                disabled={disabled}
                onClick={() => enterArena(id)}
                className="sv-surface-card flex flex-col justify-between rounded-2xl p-3.5 text-left shadow-2xs transition active:scale-[0.98] disabled:opacity-45"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="sv-surface-inset flex h-8 w-8 items-center justify-center rounded-xl sv-text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="sv-surface-inset rounded-full px-2 py-0.5 text-[10px] font-extrabold sv-text-muted">
                    {countLabel}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-extrabold leading-tight sv-text-main">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug sv-text-muted">{subtitle}</p>
                </div>
              </button>
            ))}
          </div>

          {/* AI Question Packs Quick Bar */}
          <div className="sv-surface-card flex items-center justify-between gap-2 rounded-2xl p-3 shadow-2xs">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                <p className="text-xs font-extrabold sv-text-main">AI Question Packs</p>
                {(aiQuestionPacks?.length ?? 0) > 0 && (
                  <span className="sv-surface-inset rounded-full px-2 py-0.5 text-[10px] font-extrabold sv-text-muted">
                    {aiQuestionPacks!.length} saved
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-[11px] sv-text-muted">
                Custom Context Fill sets from Mistakes, Due, or Topics
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAiPackModalOpen(true)}
              className="shrink-0 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-extrabold text-blue-800 transition active:scale-95"
            >
              + Generate AI Pack
            </button>
          </div>
        </section>

        {/* Section 2: Fluency Trainers (2x2 Grid) */}
        <section className="space-y-2">
          <h3 className="px-0.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-muted">
            Fluency Trainers
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                {
                  id: 'article-plural',
                  title: 'Artikel & Plural',
                  subtitle: 'Two-step noun gender & plural',
                  icon: BookA,
                },
                {
                  id: 'case-blitz',
                  title: 'Fall-Training',
                  subtitle: 'Nom, Akk & Dat case blitz',
                  icon: Zap,
                },
                {
                  id: 'satzbau',
                  title: 'Satzbau',
                  subtitle: 'V2 word order & typing',
                  icon: Puzzle,
                },
                {
                  id: 'listening',
                  title: 'Hörverstehen',
                  subtitle: 'German dialogues & comprehension',
                  icon: Headphones,
                },
              ] as const
            ).map(({ id, title, subtitle, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => enterArena(id)}
                className="sv-surface-card flex flex-col justify-between rounded-2xl p-3.5 text-left shadow-2xs transition active:scale-[0.98]"
              >
                <span className="sv-surface-inset flex h-8 w-8 items-center justify-center rounded-xl sv-text-accent">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="mt-3">
                  <p className="text-sm font-extrabold leading-tight sv-text-main">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug sv-text-muted">{subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ==================== STATE B: FOCUSED DRILL ARENA ====================
  return (
    <div className="flex flex-col px-4 pt-3 pb-6">
      {/* Slim Single Top Bar */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={exitArena}
          aria-label="Back to Test Hub"
          className="sv-pill-btn inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <button
          type="button"
          onClick={() => setCefrMenuOpen((v) => !v)}
          aria-expanded={cefrMenuOpen}
          className="sv-pill-btn inline-flex min-w-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold active:scale-95"
        >
          <span className="truncate">
            {arenaMode === 'context-fill' && activeAiPack
              ? `Context Fill · ${activeAiPack.title}`
              : `${ARENA_LABELS[arenaMode]} · ${levelFilter === 'ALL' ? 'All' : levelFilter}`}
          </span>
          <ChevronDown className="h-3 w-3 shrink-0 opacity-70" />
        </button>

        <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold sv-text-muted">
          <button
            type="button"
            onClick={() => void openQuickNote()}
            aria-label="Quick note"
            title="Quick note"
            className="sv-pill-btn flex h-7 w-7 items-center justify-center rounded-full active:scale-90"
          >
            <NotebookPen className="h-3.5 w-3.5" />
          </button>
          {isCoreArena(arenaMode) ? (
            currentEntry ? (
              <>
                <span>
                  {index + 1}/{activeDeck.length}
                </span>
                <span className="inline-flex items-center gap-0.5 sv-text-main">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  {sessionCorrect}/{sessionReviews}
                </span>
              </>
            ) : (
              <span>Done</span>
            )
          ) : isTrainerArena(arenaMode) && trainerProgress && trainerProgress.total > 0 ? (
            <>
              <span>
                {trainerProgress.current}/{trainerProgress.total}
              </span>
              <span className="inline-flex items-center gap-0.5 sv-text-main">
                <Sparkles className="h-3 w-3 text-amber-500" />
                {trainerProgress.right}/{trainerProgress.done}
              </span>
            </>
          ) : (
            <span className="text-[10px]">Audio</span>
          )}
        </div>
      </div>

      {/* Inline CEFR Picker Drawer (when center pill is tapped) */}
      {cefrMenuOpen && (
        <div
          className="mb-2.5 space-y-2 rounded-2xl sv-surface-inset p-2.5"
          role="group"
          aria-label="Filter level mid-session"
        >
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {arenaCefrOptions.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => handleSelectArenaLevel(lvl)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors duration-150 ${
                  levelFilter === lvl && activeAiPackId === null
                    ? 'bg-slate-950 text-white'
                    : 'sv-pill-btn'
                }`}
              >
                {lvl === 'ALL' ? 'All' : lvl}
              </button>
            ))}
          </div>

          {arenaMode === 'context-fill' && (
            <div className="border-t border-stone-200/70 pt-2">
              <p className="mb-1.5 text-center text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
                Source Deck / AI Question Packs
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveAiPackId(null);
                    setCefrMenuOpen(false);
                    resetSessionCounters();
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    activeAiPackId === null ? 'bg-blue-800 text-white' : 'sv-pill-btn'
                  }`}
                >
                  Default Deck
                </button>
                {(aiQuestionPacks ?? []).map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => {
                      if (pack.id !== undefined) {
                        setActiveAiPackId(pack.id);
                        setCefrMenuOpen(false);
                        resetSessionCounters();
                      }
                    }}
                    className={`max-w-[180px] truncate rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      activeAiPackId === pack.id ? 'bg-blue-800 text-white' : 'sv-pill-btn'
                    }`}
                  >
                    ✨ {pack.title}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setCefrMenuOpen(false);
                    setAiPackModalOpen(true);
                  }}
                  className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-blue-800"
                >
                  + New AI Pack
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mb-2">
        <SessionProgress percent={topProgressPct} combo={trainerProgress?.combo ?? comboCount} />
      </div>

      {/* Subtle status cue if extra practice */}
      {isCoreArena(arenaMode) && (round ?? liveQueueInfo).isFallback && activeDeck.length > 0 && (
        <div className="mb-2.5 flex justify-end">
          <span className="sv-surface-inset rounded-full px-2.5 py-0.5 text-[10px] font-bold sv-text-muted">
            Extra Practice (0 due)
          </span>
        </div>
      )}

      {/* ==================== FLUENCY TRAINERS ==================== */}
      {arenaMode === 'article-plural' && (
        <ArticlePluralDrill
          levelFilter={levelFilter}
          onProgressChange={setTrainerProgress}
        />
      )}
      {arenaMode === 'case-blitz' && (
        <CaseBlitzDrill
          externalLevelFilter={levelFilter}
          hideLevelFilter
          onProgressChange={setTrainerProgress}
        />
      )}
      {arenaMode === 'satzbau' && (
        <SentenceBuilderDrill
          externalLevelFilter={levelFilter}
          hideLevelFilter
          onProgressChange={setTrainerProgress}
        />
      )}
      {arenaMode === 'listening' && <ListeningPractice levelFilter={levelFilter} />}

      {/* ==================== GRAMMAR CARD (MIXED OR GRAMMAR ONLY) ==================== */}
      {isCoreArena(arenaMode) && currentEntry?.kind === 'grammar' && (
        <GrammarQuestionCard
          key={currentEntry.uid}
          chapter={currentEntry.chapter}
          question={currentEntry.question}
          interactivePrompt
          isWeakPriority={currentEntry.isWeak}
          nextLabel={index + 1 < activeDeck.length ? 'Next Item' : 'Finish Round'}
          onSubmitAnswer={({ isCorrect, wrongAnswerLabel }) =>
            handleGrammarAnswerSubmit(currentEntry, isCorrect, wrongAnswerLabel)
          }
          onNext={advanceCard}
        />
      )}

      {/* ==================== CONTEXT FILL CARD ==================== */}
      {isCoreArena(arenaMode) &&
        currentEntry?.kind === 'vocab' &&
        currentVocabVariant === 'context-fill' &&
        currentEntry.cloze && (
          <ContextFillCard
            key={`${currentEntry.uid}-cloze`}
            cloze={currentEntry.cloze}
            allVocab={vocab ?? []}
            audioMode={contextAudioMode}
            onToggleAudioMode={() => setContextAudioMode((v) => !v)}
            hideEnglish={contextHideEnglish}
            onToggleHideEnglish={() => setContextHideEnglish((v) => !v)}
            nextLabel={index + 1 < activeDeck.length ? 'Next Item' : 'Finish Round'}
            onSubmitResult={(res) => handleContextFillSubmit(currentEntry.cloze!, res)}
            onNext={advanceCard}
            onEditCard={(card) => setEditingCard(card)}
          />
        )}

      {/* ==================== RECALL FLIP ==================== */}
      {currentCard && currentVocabVariant === 'flip' && lastAgainMistake && (
        <div className="mb-3 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-900">
          <div>✗ Marked Again: {lastAgainMistake.label}</div>
          <InlineMistakeNote mistakeId={lastAgainMistake.id} />
        </div>
      )}
      {currentCard && currentVocabVariant === 'flip' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setFlipAudioOnly((v) => !v)}
              aria-pressed={flipAudioOnly}
              className={`rounded-full border px-2.5 py-1.5 text-[11px] font-extrabold transition active:scale-90 ${
                flipAudioOnly
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-stone-200 bg-stone-50 text-slate-700'
              }`}
            >
              Audio-Only Recall
            </button>
          </div>
          <div
            role="button"
            tabIndex={0}
            onClick={flipCard}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                flipCard();
              }
            }}
            className="noir-vocab-card cursor-pointer rounded-3xl border border-stone-200 bg-white p-6 shadow-sm transition active:scale-[0.99]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getLevelStyle(currentCard.level)}`}
                >
                  {currentCard.level} · {currentCard.topic}
                </span>
                {currentCard.isLeech && (
                  <span className="inline-flex items-center gap-0.5 rounded-lg border border-orange-300 bg-orange-50 px-2 py-0.5 text-[10px] font-extrabold text-orange-800">
                    <Flame className="h-3 w-3 text-orange-600" />
                    Leech
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {exampleSentence && (
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await stopAudio();
                      await speakGerman(exampleSentence);
                    }}
                    aria-label="Listen to example sentence"
                    title="Listen to example sentence"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 transition active:scale-90"
                  >
                    <Headphones className="h-3.5 w-3.5" />
                  </button>
                )}
                <AiEnrichIconButton
                  state={currentCard.id ? (enrichStates[currentCard.id] ?? 'idle') : 'idle'}
                  onClick={(e) => {
                    e.stopPropagation();
                    const cid = currentCard.id;
                    if (!cid) return;
                    setEnrichError(null);
                    setEnrichStates((prev) => ({ ...prev, [cid]: 'loading' }));
                    void enrichVocabCard(currentCard, { forceRefresh: Boolean(currentCard.enriched) })
                      .then(() => {
                        setEnrichStates((prev) => ({ ...prev, [cid]: 'success' }));
                        setTimeout(() => {
                          setEnrichStates((prev) => ({ ...prev, [cid]: 'idle' }));
                        }, 1200);
                      })
                      .catch((err) => {
                        setEnrichStates((prev) => ({ ...prev, [cid]: 'idle' }));
                        setEnrichError(
                          err instanceof Error ? err.message : 'AI enrichment failed.',
                        );
                      });
                  }}
                />
                <SaveToNoteButton
                  draft={buildVocabNoteDraft(currentCard, 'test')}
                  size="md"
                  stopPropagation
                />
                <EditCardIconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingCard(currentCard);
                  }}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void speakGerman(formatWordWithArticle(currentCard.article, currentCard.german));
                  }}
                  aria-label="Pronounce word"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 active:scale-90"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {enrichError && (
              <p className="mt-2 rounded-xl bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-800">
                {enrichError}
              </p>
            )}

            {!flipped ? (
              flipAudioOnly ? (
                <div className="my-8 text-center">
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-blue-700">
                    Audio-Only Recall
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void speakGerman(
                        formatWordWithArticle(currentCard.article, currentCard.german),
                      );
                    }}
                    className="mx-auto mt-4 inline-flex items-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-extrabold text-blue-900 shadow-2xs transition active:scale-95"
                  >
                    <Volume2 className="h-5 w-5" />
                    Listen Again
                  </button>
                  <p className="mt-4 text-xs font-medium text-stone-400">
                    Listen &amp; recall the German word, article &amp; meaning
                  </p>
                </div>
              ) : (
                <div className="my-10 text-center">
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-stone-400">
                    Tap card to reveal
                  </p>
                  <h2 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-slate-950">
                    {currentCard.article === 'none'
                      ? currentCard.german
                      : `___ ${currentCard.german}`}
                  </h2>
                  <p className="mt-3 text-xs font-medium text-stone-400">
                    Recall the article, plural &amp; English meaning
                  </p>
                </div>
              )
            ) : (
              <div className="my-5 text-center">
                <div className="flex items-center justify-center gap-2">
                  {currentCard.article !== 'none' && (
                    <span
                      className={`rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${getArticleStyle(currentCard.article).solid}`}
                    >
                      {currentCard.article}
                    </span>
                  )}
                  <h2 className="font-editorial text-3xl font-bold text-slate-950">
                    {currentCard.german}
                  </h2>
                </div>
                {currentCard.plural && currentCard.plural !== '—' && (
                  <p className="mt-1 text-xs font-semibold text-stone-500">
                    Plural: {currentCard.plural}
                  </p>
                )}
                <p className="mt-3 text-xl font-bold text-blue-800">{currentCard.meaning}</p>
                {currentCard.meaningVi && (
                  <p className="mt-1 inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-800">
                    {currentCard.meaningVi}
                  </p>
                )}

                <GrammarDetailsSection item={currentCard} compact />

                <div className="mt-4 rounded-2xl border border-stone-200/80 bg-stone-50 p-3.5 text-left">
                  <p className="text-sm font-semibold text-slate-900"><InteractiveSentence text={exampleSentence} /></p>
                  <p className="mt-1 text-xs text-stone-500">{currentCard.exampleEn}</p>
                </div>
              </div>
            )}
          </div>

          {!flipped ? (
            <TactileButton
              type="button"
              onClick={() => setFlipped(true)}
              className="w-full rounded-2xl bg-slate-950 py-4 text-sm font-bold text-white shadow-xs transition"
            >
              Reveal Answer
            </TactileButton>
          ) : (
            <div className="space-y-2">
              {pendingFailurePrompt && (
                <div className="rounded-2xl border border-stone-200 bg-white p-2.5 shadow-2xs">
                  <p className="mb-1.5 text-center text-[10px] font-extrabold uppercase tracking-wider text-stone-500">
                    What did you forget? (auto-advancing…)
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { reason: 'Article', label: 'Forgot der/die/das' },
                        { reason: 'Meaning', label: 'Forgot Meaning' },
                        { reason: 'Both', label: 'Forgot Both' },
                      ] as const
                    ).map(({ reason, label }) => (
                      <button
                        key={reason}
                        type="button"
                        onClick={() =>
                          void logFlipMistakeReason(
                            pendingFailurePrompt.card,
                            pendingFailurePrompt.rating,
                            reason,
                          )
                        }
                        className="rounded-xl border border-red-200 bg-red-50 px-2 py-2 text-[11px] font-extrabold text-red-800 transition active:scale-95"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-center text-[11px] font-semibold text-stone-500">
                Rate recall to schedule next FSRS review
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(() => {
                  const previewNow = Date.now();
                  return (
                    [
                      {
                        rating: 'again',
                        label: 'Again',
                        cls: 'border-red-300 bg-red-50 text-red-800',
                      },
                      {
                        rating: 'hard',
                        label: 'Hard',
                        cls: 'border-amber-300 bg-amber-50 text-amber-900',
                      },
                      {
                        rating: 'good',
                        label: 'Good',
                        cls: 'border-emerald-300 bg-emerald-50 text-emerald-800',
                      },
                      {
                        rating: 'easy',
                        label: 'Easy',
                        cls: 'border-blue-300 bg-blue-50 text-blue-800',
                      },
                    ] as const
                  ).map(({ rating, label, cls }) => {
                    const preview = computeSm2Update(currentCard, rating, previewNow);
                    return (
                      <TactileButton
                        key={rating}
                        type="button"
                        disabled={selectedRating !== null}
                        onClick={() => void handleFlipRate(rating)}
                        answerOutcome={selectedRating === rating ? rating === 'again' ? 'wrong' : 'correct' : undefined}
                        className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border px-1 py-2.5 text-center transition ${cls}`}
                      >
                        <span className="text-xs font-extrabold">{label}</span>
                        <span className="mt-0.5 text-[10px] font-semibold opacity-80">
                          {formatIntervalLabel(preview.intervalDays, preview.nextReviewAt, previewNow)}
                        </span>
                      </TactileButton>
                    );
                  });
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== ARTICLE TAP ==================== */}
      {currentCard && currentVocabVariant === 'article' && (
        <div className="space-y-4">
          <div className="noir-vocab-card rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm">
            <div className="flex items-center justify-between">
              <span
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getLevelStyle(currentCard.level)}`}
              >
                {currentCard.level} · {currentCard.topic}
              </span>
              <div className="flex items-center gap-1.5">
                <SaveToNoteButton
                  draft={buildVocabNoteDraft(currentCard, 'test')}
                  size="md"
                  stopPropagation
                />
                <button
                  type="button"
                  onClick={() =>
                    void speakGerman(formatWordWithArticle(currentCard.article, currentCard.german))
                  }
                  aria-label="Pronounce noun"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 active:scale-90"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="my-7">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-stone-400">
                Tap the Gender Article
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-bold text-slate-950">
                {currentCard.german}
              </h2>
              <p className="mt-1.5 text-sm font-semibold text-stone-500">{currentCard.meaning}</p>
            </div>

            {articlePick !== null && (
              <div
                className={`mb-5 rounded-2xl border p-3 text-sm font-bold ${
                  articlePick === currentCard.article
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-800'
                }`}
              >
                {articlePick === currentCard.article ? (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Richtig! {currentCard.article} {currentCard.german}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <XCircle className="h-4 w-4" />
                    Correct: <strong>{currentCard.article}</strong> {currentCard.german}
                  </span>
                )}
                {articlePick !== currentCard.article && (
                  <InlineMistakeNote mistakeId={articleMistakeId} />
                )}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  {
                    art: 'der',
                    label: 'der',
                    sub: 'masc.',
                    cls: 'border-blue-300 bg-blue-700 text-white',
                  },
                  {
                    art: 'die',
                    label: 'die',
                    sub: 'fem.',
                    cls: 'border-red-300 bg-red-700 text-white',
                  },
                  {
                    art: 'das',
                    label: 'das',
                    sub: 'neut.',
                    cls: 'border-emerald-300 bg-emerald-700 text-white',
                  },
                ] as const
              ).map(({ art, label, sub, cls }) => (
                <TactileButton
                  key={art}
                  type="button"
                  disabled={articlePick !== null}
                  onClick={() => void handleArticleTap(art)}
                  answerOutcome={articlePick === art ? art === currentCard.article ? 'correct' : 'wrong' : undefined}
                  className={`flex flex-col items-center justify-center rounded-2xl border py-4 shadow-xs transition disabled:opacity-55 ${cls}`}
                >
                  <span className="text-lg font-extrabold leading-none">{label}</span>
                  <span className="mt-1 text-[10px] font-semibold opacity-85">{sub}</span>
                </TactileButton>
              ))}
            </div>
          </div>

          {articlePick !== null && (
            <TactileButton
              type="button"
              onClick={advanceCard}
              className="w-full rounded-2xl bg-slate-950 py-4 text-sm font-bold text-white shadow-xs transition"
            >
              Next Noun
            </TactileButton>
          )}
        </div>
      )}

      {/* ==================== TYPE & SPELL ==================== */}
      {currentCard && currentVocabVariant === 'spell' && (
        <form onSubmit={(e) => void handleCheckSpelling(e)} className="space-y-3">
          <div className="noir-vocab-card rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getLevelStyle(currentCard.level)}`}
              >
                {currentCard.level} · {currentCard.topic}
              </span>
              <div className="flex items-center gap-1.5">
                {currentCard.article !== 'none' && (
                  <span
                    className={`rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${getArticleStyle(currentCard.article).solid}`}
                  >
                    {currentCard.article}
                  </span>
                )}
                <SaveToNoteButton
                  draft={buildVocabNoteDraft(currentCard, 'test')}
                  size="sm"
                  stopPropagation
                />
              </div>
            </div>

            <div className="my-4 text-center">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-stone-400">
                Type the German Word
              </p>
              <h2 className="font-editorial mt-1.5 text-2xl font-bold text-slate-950">
                {currentCard.meaning}
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                {currentCard.article !== 'none'
                  ? `Noun (${currentCard.article} ___)`
                  : 'Verb / Adjective'}
              </p>
            </div>

            <div className="mb-2 grid grid-cols-4 gap-2">
              {UMLAUT_BAR.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  disabled={spellResult !== 'idle'}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insertUmlaut(ch)}
                  className="flex h-10 items-center justify-center rounded-xl border border-stone-300 bg-stone-100 text-base font-extrabold text-slate-900 shadow-2xs transition active:scale-95 disabled:opacity-45"
                >
                  {ch}
                </button>
              ))}
            </div>

            <input
              ref={spellInputRef}
              type="text"
              disabled={spellResult !== 'idle'}
              value={spellInput}
              onChange={(e) => setSpellInput(e.target.value)}
              placeholder={
                currentCard.article !== 'none'
                  ? `e.g. ${currentCard.german.slice(0, 1)}...`
                  : 'Type German spelling...'
              }
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full rounded-2xl border-2 border-stone-200 bg-stone-50 px-4 py-3 text-center text-lg font-bold text-slate-950 placeholder:text-stone-400 focus:border-blue-700 focus:bg-white focus:outline-none disabled:opacity-75"
            />

            {spellResult !== 'idle' && (
              <div
                data-answer-motion={spellResult}
                className={`mt-4 rounded-2xl border p-3.5 text-sm font-bold ${
                  spellResult === 'correct'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                {spellResult === 'correct' && <AnswerBurst />}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {spellResult === 'correct' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-red-700" />
                    )}
                    <span>
                      {spellResult === 'correct'
                        ? 'Perfekt!'
                        : `Answer: ${formatWordWithArticle(currentCard.article, currentCard.german)}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void speakGerman(formatWordWithArticle(currentCard.article, currentCard.german))
                    }
                    aria-label="Listen to answer"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-800 shadow-2xs"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                {spellResult === 'wrong' && <InlineMistakeNote mistakeId={spellMistakeId} />}
              </div>
            )}
          </div>

          {spellResult === 'idle' ? (
            <TactileButton
              type="submit"
              disabled={!spellInput.trim()}
              className="w-full rounded-2xl bg-blue-700 py-4 text-sm font-bold text-white shadow-xs transition disabled:bg-stone-300"
            >
              Check Spelling
            </TactileButton>
          ) : (
            <TactileButton
              type="button"
              onClick={advanceCard}
              className="w-full rounded-2xl bg-slate-950 py-4 text-sm font-bold text-white shadow-xs transition"
            >
              Next Word
            </TactileButton>
          )}
        </form>
      )}

      {/* ==================== SESSION COMPLETE / EMPTY STATE ==================== */}
      {isCoreArena(arenaMode) && !currentEntry && (
        <div className="rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="font-editorial mt-4 text-xl font-bold text-slate-950">
            {sessionReviews > 0
              ? 'Drill Complete!'
              : arenaMode === 'grammar' && grammarPool.eligibleCount === 0
                ? 'No Studied Grammar Yet'
                : 'No Due Items Right Now'}
          </h2>
          <p className="mt-1.5 text-sm text-stone-500">
            {sessionReviews > 0
              ? `You completed ${sessionReviews} review${sessionReviews === 1 ? '' : 's'} with ${Math.round((sessionCorrect / sessionReviews) * 100)}% accuracy.`
              : arenaMode === 'grammar' && grammarPool.eligibleCount === 0
                ? 'Read & mark a chapter studied in Grammar Book or attempt a Mastery Test in Skill Path to feed grammar questions here.'
                : 'All scheduled cards and grammar reviews are up to date.'}
          </p>
          <div className="mt-5 flex flex-col gap-2">
            {sessionReviews === 0 &&
            arenaMode === 'grammar' &&
            grammarPool.eligibleCount === 0 &&
            onGoToGrammar ? (
              <button
                type="button"
                onClick={onGoToGrammar}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-xs transition active:scale-95"
              >
                Go to Grammar
              </button>
            ) : (
              <button
                type="button"
                onClick={resetSessionCounters}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-xs transition active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
                Start Another Round
              </button>
            )}
            <button
              type="button"
              onClick={exitArena}
              className="sv-pill-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition active:scale-95"
            >
              Back to Test Hub
            </button>
          </div>
        </div>
      )}

      {showCelebration && answerCount > 0 && (
        <CelebrationScreen
          title={arenaMode === 'mixed' || arenaMode === 'flip' ? 'Review complete!' : 'Test complete!'}
          correct={correctCount}
          answered={answerCount}
          itemLabel={arenaMode === 'mixed' || arenaMode === 'grammar' ? 'Items Reviewed' : 'Words Reviewed'}
          itemCount={answerCount}
          bestCombo={bestCombo}
          onContinue={() => setShowCelebration(false)}
        />
      )}

      <CardEditSheet
        open={Boolean(editingCard)}
        card={editingCard}
        onClose={() => setEditingCard(null)}
      />

      <AiQuestionPackModal
        open={aiPackModalOpen}
        onClose={() => setAiPackModalOpen(false)}
        onPlayPack={(packId) => enterArena('context-fill', packId)}
      />
    </div>
  );
};
