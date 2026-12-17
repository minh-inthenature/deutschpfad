import { TactileButton } from '../components/ui/TactileButton';
import { tapFeedback } from '../utils/feedback';
import { useAnswerFeedback } from '../hooks/useAnswerFeedback';
import { CelebrationScreen } from '../components/CelebrationScreen';
import { SwipeCardStack } from '../components/SwipeCardStack';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Volume2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Info,
  Shuffle,
  Trash2,
  Layers,
  Zap,
  ArrowRight,
  Trophy,
} from 'lucide-react';
import { db, recordStudyActivity, type CefrLevel, type VocabItem } from '../db/database';
import {
  formatWordWithArticle,
  getArticleStyle,
  getLevelStyle,
  shuffleArray,
  speakGerman,
} from '../utils/german';
import { AiWordPackModal } from '../components/AiWordPackModal';
import { BatchSpeedMatch } from '../components/BatchSpeedMatch';
import { deleteCustomWord } from '../services/customWords';
import { hasGeminiKey } from '../services/geminiTutor';
import { useBackHandler, useBackNavigationScope } from '../context/BackNavigationContext';

interface LearnViewProps {
  focusWordId?: number | null;
  onClearFocusWord?: () => void;
  initialLevel?: CefrLevel | null;
  onClearInitialLevel?: () => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  focusWordId,
  onClearFocusWord,
  initialLevel,
  onClearInitialLevel,
}) => {
  const studyTabActive = useBackNavigationScope();
  const allVocab = useLiveQuery(() => db.vocab.toArray(), []);
  const allVocabRef = useRef<VocabItem[]>([]);
  if (allVocab) {
    allVocabRef.current = allVocab;
  }

  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');
  const [cardIndex, setCardIndex] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const pendingPracticeIds = useRef(new Set<number>());
  const [swipeError, setSwipeError] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const batchFeedback = useAnswerFeedback();
  const [justAddedWord, setJustAddedWord] = useState<string | null>(null);
  const [aiAvailable, setAiAvailable] = useState<boolean>(() => hasGeminiKey());
  const [aiPackModalOpen, setAiPackModalOpen] = useState(false);
  const [aiPackToast, setAiPackToast] = useState<string | null>(null);
  const [pinnedFocusId, setPinnedFocusId] = useState<number | null>(focusWordId ?? null);

  // Micro-Batch Mode state
  const [learnMode, setLearnMode] = useState<'deck' | 'batch'>('deck');
  const [batchSize, setBatchSize] = useState<5 | 6 | 7>(6);
  const [batchStep, setBatchStep] = useState<
    'expose' | 'match' | 'retry-expose' | 'retry-match' | 'done'
  >('expose');
  const [batchWords, setBatchWords] = useState<VocabItem[]>([]);
  const [retryWords, setRetryWords] = useState<VocabItem[]>([]);
  const [batchCardIdx, setBatchCardIdx] = useState(0);
  const [batchAutoSpeak, setBatchAutoSpeak] = useState(true);
  const [batchSummary, setBatchSummary] = useState<{ committed: number; missedRound1: number }>({
    committed: 0,
    missedRound1: 0,
  });

  useBackHandler(learnMode === 'batch', () => setLearnMode('deck'));
  useBackHandler(
    learnMode === 'batch' && (batchStep === 'match' || batchStep === 'retry-match'),
    () => setBatchStep('expose'),
  );

  useEffect(() => {
    const syncKey = () => setAiAvailable(hasGeminiKey());
    window.addEventListener('focus', syncKey);
    window.addEventListener('storage', syncKey);
    const id = window.setInterval(syncKey, 1500);
    return () => {
      window.removeEventListener('focus', syncKey);
      window.removeEventListener('storage', syncKey);
      window.clearInterval(id);
    };
  }, []);

  const availableTopics = useMemo(() => {
    const list = allVocabRef.current.length > 0 ? allVocabRef.current : (allVocab ?? []);
    const scoped = levelFilter === 'ALL' ? list : list.filter((w) => w.level === levelFilter);
    const set = new Set<string>();
    for (const w of scoped) {
      if (w.topic) set.add(w.topic);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'de'));
  }, [allVocab, levelFilter]);

  const vocabReady = allVocab !== undefined;
  const deckOrder = useMemo(() => {
    const matching = allVocabRef.current.filter((word) =>
      (levelFilter === 'ALL' || word.level === levelFilter) &&
      (topicFilter === 'ALL' || word.topic === topicFilter),
    );
    const order = [
      ...shuffleArray(matching.filter((word) => word.status === 'new')),
      ...shuffleArray(matching.filter((word) => word.status !== 'new')),
    ].map((word) => word.id);
    const focusIndex = order.indexOf(pinnedFocusId ?? undefined);
    if (pinnedFocusId !== null && focusIndex > 0) {
      order.splice(focusIndex, 1);
      order.unshift(pinnedFocusId);
    }
    return order;
  }, [levelFilter, topicFilter, shuffleSeed, pinnedFocusId, vocabReady]);

  const sessionDeck = useMemo(() => {
    const remaining = new Map((allVocab ?? [])
      .filter((word) => (levelFilter === 'ALL' || word.level === levelFilter) &&
        (topicFilter === 'ALL' || word.topic === topicFilter))
      .map((word) => [word.id, word]));
    const ordered: VocabItem[] = [];
    for (const id of deckOrder) {
      const word = remaining.get(id);
      if (word) {
        ordered.push(word);
        remaining.delete(id);
      }
    }
    return [...ordered, ...remaining.values()];
  }, [allVocab, deckOrder, levelFilter, topicFilter]);

  useEffect(() => {
    if (!focusWordId) return;
    setPinnedFocusId(focusWordId);
    setLevelFilter('ALL');
    setTopicFilter('ALL');
    setCardIndex(0);
    onClearFocusWord?.();
  }, [focusWordId, onClearFocusWord]);

  useEffect(() => {
    if (!initialLevel) return;
    setLevelFilter(initialLevel);
    setTopicFilter('ALL');
    setCardIndex(0);
    onClearInitialLevel?.();
  }, [initialLevel, onClearInitialLevel]);

  const safeIndex = sessionDeck.length > 0 ? Math.min(cardIndex, sessionDeck.length - 1) : 0;
  const currentCard: VocabItem | undefined =
    learnMode === 'batch'
      ? batchStep === 'retry-expose'
        ? retryWords[Math.min(batchCardIdx, Math.max(0, retryWords.length - 1))]
        : batchWords[Math.min(batchCardIdx, Math.max(0, batchWords.length - 1))]
      : sessionDeck[safeIndex];

  const startNewBatch = (sizeOverride?: 5 | 6 | 7, lvlOverride?: 'ALL' | CefrLevel, topicOverride?: string) => {
    batchFeedback.resetAnswerFeedback();
    setShowCelebration(false);
    const targetSize = sizeOverride ?? batchSize;
    const lvl = lvlOverride ?? levelFilter;
    const topic = topicOverride ?? topicFilter;
    const sourceList = allVocabRef.current.length > 0 ? allVocabRef.current : (allVocab ?? []);
    const candidates = sourceList.filter((w) => {
      if (w.status !== 'new') return false;
      if (lvl !== 'ALL' && w.level !== lvl) return false;
      if (topic !== 'ALL' && w.topic !== topic) return false;
      return true;
    });
    const picked = shuffleArray(candidates).slice(0, targetSize);
    setBatchWords(picked);
    setRetryWords([]);
    setBatchCardIdx(0);
    setBatchStep('expose');
    setBatchSummary({ committed: 0, missedRound1: 0 });
  };

  useEffect(() => {
    if (
      studyTabActive && learnMode === 'batch' &&
      (batchStep === 'expose' || batchStep === 'retry-expose') &&
      batchAutoSpeak &&
      currentCard
    ) {
      tapFeedback();
      void speakGerman(formatWordWithArticle(currentCard.article, currentCard.german));
    }
  }, [studyTabActive, learnMode, batchStep, batchCardIdx, batchAutoSpeak, currentCard?.id]);

  const commitBatchWords = async (wordsToCommit: VocabItem[], missedRound1Count: number) => {
    const now = Date.now();
    const ids = wordsToCommit
      .map((w) => w.id)
      .filter((id): id is number => typeof id === 'number');
    if (ids.length > 0) {
      await db.transaction('rw', db.vocab, async () => {
        for (const id of ids) {
          await db.vocab.update(id, {
            status: 'learning',
            intervalDays: 0,
            nextReviewAt: now,
          });
        }
      });
      await recordStudyActivity({ wordsLearned: ids.length, minutesStudied: 1 });
    }
    setBatchSummary({ committed: ids.length, missedRound1: missedRound1Count });
    setBatchStep('done');
    if (ids.length > 0) setShowCelebration(true);
  };

  const handleBatchMatchComplete = (missedIds: number[]) => {
    if (batchStep === 'match') {
      if (missedIds.length > 0) {
        const missed = batchWords.filter((w) => w.id !== undefined && missedIds.includes(w.id));
        if (missed.length > 0) {
          setRetryWords(missed);
          setBatchCardIdx(0);
          setBatchSummary((p) => ({ ...p, missedRound1: missed.length }));
          setBatchStep('retry-expose');
          return;
        }
      }
      void commitBatchWords(batchWords, 0);
    } else if (batchStep === 'retry-match') {
      void commitBatchWords(batchWords, batchSummary.missedRound1);
    }
  };

  const handleSelectLevel = (lvl: 'ALL' | CefrLevel) => {
    setLevelFilter(lvl);
    setTopicFilter('ALL');
    setCardIndex(0);
    if (learnMode === 'batch') {
      startNewBatch(batchSize, lvl, 'ALL');
    }
  };

  const handleSelectTopic = (topic: string) => {
    setTopicFilter(topic);
    setCardIndex(0);
    if (learnMode === 'batch') {
      startNewBatch(batchSize, levelFilter, topic);
    }
  };

  const handleShuffle = () => {
    setShuffleSeed((prev) => prev + 1);
    setCardIndex(0);
    if (learnMode === 'batch') {
      startNewBatch();
    }
  };

  const goPrev = () => {
    if (learnMode === 'batch') {
      setBatchCardIdx((prev) => Math.max(0, prev - 1));
      return;
    }
    if (sessionDeck.length <= 1) return;
    setCardIndex((prev) => (prev <= 0 ? sessionDeck.length - 1 : prev - 1));
  };

  const goNext = () => {
    if (learnMode === 'batch') {
      const activeList = batchStep === 'retry-expose' ? retryWords : batchWords;
      if (batchCardIdx < activeList.length - 1) {
        setBatchCardIdx((prev) => prev + 1);
      } else if (batchStep === 'expose') {
        if (batchWords.length >= 2) {
          setBatchStep('match');
        } else {
          void commitBatchWords(batchWords, 0);
        }
      } else if (batchStep === 'retry-expose') {
        if (retryWords.length >= 2) {
          setBatchStep('retry-match');
        } else {
          void commitBatchWords(batchWords, batchSummary.missedRound1);
        }
      }
      return;
    }
    if (sessionDeck.length <= 1) return;
    setCardIndex((prev) => (prev >= sessionDeck.length - 1 ? 0 : prev + 1));
  };

  const handleStartPracticing = async (item: VocabItem) => {
    const id = item.id;
    if (id === undefined || pendingPracticeIds.current.has(id)) return false;
    pendingPracticeIds.current.add(id);
    const label = formatWordWithArticle(item.article, item.german);
    try {
      await db.vocab.update(id, {
        status: 'learning',
        intervalDays: 0,
        nextReviewAt: Date.now(),
      });
      await recordStudyActivity({ wordsLearned: 1, minutesStudied: 1 });
    } finally {
      pendingPracticeIds.current.delete(id);
    }
    setJustAddedWord(label);
    window.setTimeout(() => {
      setJustAddedWord((cur) => (cur === label ? null : cur));
    }, 2200);
    return true;
  };

  const handleCardSwipe = async (direction: 'left' | 'right') => {
    setSwipeError(null);
    if (direction === 'right' && learnMode === 'deck' && currentCard?.status === 'new') {
      try {
        if (!(await handleStartPracticing(currentCard))) return;
      } catch {
        setSwipeError('Could not add this word to review. Try again.');
        return;
      }
    }
    goNext();
  };

  const pronounce = (text: string) => {
    tapFeedback();
    void speakGerman(text);
  };

  const posLabel = (item: VocabItem): string => {
    if (item.article !== 'none') return getArticleStyle(item.article).label;
    switch (item.partOfSpeech) {
      case 'verb':
        return 'verb';
      case 'adjective':
        return 'adjective';
      case 'phrase':
        return 'phrase';
      default:
        return 'noun';
    }
  };

  return (
    <div className="flex flex-col px-4 pt-4 pb-6">
      {/* Header */}
      <header className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-slate-950">
            Learn New Words
          </h1>
          <p className="text-xs text-stone-500">
            Swipe or tap through cards · Add words to your review deck
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {aiAvailable && (
            <button
              type="button"
              onClick={() => setAiPackModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-blue-800 shadow-2xs transition active:scale-95"
            >
              <Sparkles className="h-3 w-3" />
              ✨ + AI Words
            </button>
          )}
          <div className="flex items-center gap-1 text-[10px] font-extrabold">
            <span className="grammar-gender grammar-der rounded bg-blue-700 px-1.5 py-0.5 text-white">der</span>
            <span className="grammar-gender grammar-die rounded bg-red-700 px-1.5 py-0.5 text-white">die</span>
            <span className="grammar-gender grammar-das rounded bg-emerald-700 px-1.5 py-0.5 text-white">das</span>
          </div>
        </div>
      </header>

      {/* Mode Toggle: Deck vs Micro-Batch */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="grid flex-1 grid-cols-2 gap-1 rounded-2xl border border-stone-200 bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setLearnMode('deck')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition ${
              learnMode === 'deck' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Deck View
          </button>
          <button
            type="button"
            onClick={() => {
              setLearnMode('batch');
              startNewBatch();
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition ${
              learnMode === 'batch' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            Batch ({batchSize})
          </button>
        </div>

        {learnMode === 'batch' && (
          <div className="flex items-center gap-1 rounded-2xl border border-stone-200 bg-white p-1">
            {([5, 6, 7] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  setBatchSize(sz);
                  startNewBatch(sz);
                }}
                className={`rounded-xl px-2 py-1 text-[11px] font-extrabold transition ${
                  batchSize === sz
                    ? 'bg-slate-950 text-white'
                    : 'text-stone-500 hover:text-slate-900'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* CEFR Level Bar */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {(['ALL', 'A0', 'A1', 'A2', 'B1'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleSelectLevel(lvl)}
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                levelFilter === lvl
                  ? 'bg-slate-950 text-white'
                  : 'border border-stone-200 bg-white text-slate-700'
              }`}
            >
              {lvl === 'ALL' ? 'All' : lvl}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleShuffle}
            aria-label="Shuffle deck"
            title="Shuffle deck"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 shadow-2xs transition active:scale-90 hover:bg-stone-50"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
          <span className="whitespace-nowrap text-xs font-bold text-stone-500 tabular-nums">
            {learnMode === 'batch'
              ? batchWords.length > 0
                ? `${Math.min(batchCardIdx + 1, (batchStep === 'retry-expose' ? retryWords : batchWords).length)} / ${(batchStep === 'retry-expose' ? retryWords : batchWords).length}`
                : '0 words'
              : sessionDeck.length > 0
                ? `${safeIndex + 1} / ${sessionDeck.length}`
                : '0 words'}
          </span>
        </div>
      </div>

      {/* Topic Filter Pills */}
      {availableTopics.length > 0 && (
        <div className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleSelectTopic('ALL')}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
              topicFilter === 'ALL'
                ? 'bg-blue-700 text-white'
                : 'border border-stone-200 bg-white text-stone-600'
            }`}
          >
            All Topics
          </button>
          {availableTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => handleSelectTopic(topic)}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                topicFilter === topic
                  ? 'bg-blue-700 text-white'
                  : 'border border-stone-200 bg-white text-stone-600'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      )}

      {/* Confirmation Banner */}
      {aiPackToast && (
        <div className="mb-3 flex items-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-bold text-blue-900">
          <Sparkles className="h-4 w-4 shrink-0 text-blue-700" />
          <span>{aiPackToast}</span>
        </div>
      )}

      {justAddedWord && (
        <div className="mb-3 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            Added <strong>{justAddedWord}</strong> to Test!
          </span>
        </div>
      )}

      {/* ==================== MICRO-BATCH STEP HEADER & MATCH / DONE VIEWS ==================== */}
      {learnMode === 'batch' && (batchStep === 'match' || batchStep === 'retry-match') ? (
        <BatchSpeedMatch
          words={batchStep === 'retry-match' ? retryWords : batchWords}
          round={batchStep === 'retry-match' ? 2 : 1}
          onComplete={handleBatchMatchComplete}
          onAnswer={batchFeedback.giveAnswerFeedback}
          combo={batchFeedback.comboCount}
          onExit={() => setLearnMode('deck')}
        />
      ) : learnMode === 'batch' && batchStep === 'done' ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="font-editorial mt-4 text-xl font-bold text-slate-950">
            Batch Committed!
          </h2>
          <p className="mt-1.5 text-sm text-stone-600">
            {batchSummary.committed} {batchSummary.committed === 1 ? 'word' : 'words'} moved into
            your FSRS review queue
            {batchSummary.missedRound1 > 0
              ? ` · ${batchSummary.missedRound1} looped for extra recall`
              : ' with 100% Speed Match accuracy'}
            .
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => startNewBatch()}
              className="w-full rounded-2xl bg-slate-950 py-3.5 text-sm font-bold text-white shadow-xs active:scale-[0.98]"
            >
              Start Next Batch ({batchSize})
            </button>
            <button
              type="button"
              onClick={() => setLearnMode('deck')}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 py-3 text-xs font-bold text-slate-700 active:scale-[0.98]"
            >
              Return to Deck View
            </button>
          </div>
        </div>
      ) : (
        <>
          {learnMode === 'batch' && currentCard && (
            <div className="mb-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-900">
                  {batchStep === 'retry-expose'
                    ? `Retry Review · ${batchCardIdx + 1} / ${retryWords.length}`
                    : `Step 1 · Expose (${batchCardIdx + 1} / ${batchWords.length})`}
                </span>
                <button
                  type="button"
                  onClick={() => setBatchAutoSpeak((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold transition ${
                    batchAutoSpeak
                      ? 'bg-blue-800 text-white'
                      : 'border border-blue-200 bg-white text-blue-800'
                  }`}
                >
                  <Volume2 className="h-3 w-3" />
                  Auto-Speak {batchAutoSpeak ? 'On' : 'Off'}
                </button>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full w-full origin-left rounded-full bg-blue-700 transition-transform duration-200 motion-reduce:transition-none"
                  style={{
                    transform: `scaleX(${(batchCardIdx + 1) /
                      Math.max(1, (batchStep === 'retry-expose' ? retryWords : batchWords).length)})`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Swipeable Flashcard */}
          {currentCard ? (
        <div className="space-y-4">
          <SwipeCardStack
            key={[learnMode, batchStep, currentCard.id ?? currentCard.german].join(':')}
            peekCount={Math.min(2, learnMode === 'deck'
              ? Math.max(0, sessionDeck.length - 1)
              : Math.max(0, (batchStep === 'retry-expose' ? retryWords : batchWords).length - batchCardIdx - 1))}
            rightLabel={learnMode === 'deck' && currentCard.status === 'new' ? 'Add to Review' : 'Next'}
            onSwipe={handleCardSwipe}
          >
            {/* Top Meta Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${getArticleStyle(currentCard.article).solid}`}
                >
                  {posLabel(currentCard)}
                </span>
                <span
                  className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold ${getLevelStyle(currentCard.level)}`}
                >
                  {currentCard.level}
                </span>
                {currentCard.isCustom && (
                  <>
                    <span className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-extrabold text-blue-800">
                      ✨ Custom
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteCustomWord({
                          word: currentCard.word ?? currentCard.german,
                          article: currentCard.article,
                          vocabId: currentCard.id,
                        }).then(() => {
                          setCardIndex((prev) =>
                            sessionDeck.length <= 1 ? 0 : Math.min(prev, sessionDeck.length - 2),
                          );
                        });
                      }}
                      aria-label="Delete custom word"
                      title="Delete custom word"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 active:scale-90"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
                {currentCard.status !== 'new' && (
                  <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-extrabold text-emerald-800">
                    Learned
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  pronounce(formatWordWithArticle(currentCard.article, currentCard.german))
                }
                aria-label="Listen to pronunciation"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 shadow-2xs transition active:scale-90"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            {/* Word & Meaning */}
            <div className="my-5 border-b border-stone-100 pb-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400">
                {currentCard.topic}
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl font-bold tracking-tight text-slate-950">
                {currentCard.article !== 'none' && (
                  <span className={`mr-1.5 ${getArticleStyle(currentCard.article).text}`}>
                    {currentCard.article}
                  </span>
                )}
                {currentCard.german}
              </h2>
              <p className="mt-2 text-lg font-semibold text-slate-700">{currentCard.meaning}</p>

              {/* Morphology Chips: Plural / Verb Forms / Adjective Forms / Grammar Note */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {currentCard.plural && currentCard.plural !== '—' && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1 text-xs">
                    <span className="font-semibold text-stone-500">Plural:</span>
                    <span className="font-bold text-slate-900">{currentCard.plural}</span>
                  </div>
                )}

                {currentCard.verbForms && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1 text-xs">
                    <span className="font-semibold text-blue-700">Forms:</span>
                    <span className="font-bold text-slate-900">{currentCard.verbForms}</span>
                  </div>
                )}

                {currentCard.adjectiveForms && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-xs">
                    <span className="font-semibold text-emerald-800">Steigerung:</span>
                    <span className="font-bold text-slate-900">{currentCard.adjectiveForms}</span>
                  </div>
                )}

                {currentCard.grammarNote && (
                  <div className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50/80 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                    <Info className="h-3 w-3 shrink-0" />
                    <span>{currentCard.grammarNote}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Example Sentence */}
            <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
                    In Context
                  </p>
                  <p className="mt-1 text-sm font-bold leading-relaxed text-slate-900">
                    {currentCard.exampleDe}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    {currentCard.exampleEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => pronounce(currentCard.exampleDe)}
                  aria-label="Listen to example sentence"
                  className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-slate-700 transition active:scale-90"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </SwipeCardStack>
          {swipeError && <p role="alert" className="text-xs font-semibold text-red-700">{swipeError}</p>}

          {/* Primary Action + Swipe/Tap Navigation */}
          {learnMode === 'batch' ? (
            <div className="space-y-2.5">
              {(() => {
                const activeList = batchStep === 'retry-expose' ? retryWords : batchWords;
                const isLastInBatch = batchCardIdx >= activeList.length - 1;
                return (
                  <TactileButton
                    type="button"
                    onClick={goNext}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 py-4 text-sm font-bold text-white shadow-sm transition"
                  >
                    {!isLastInBatch ? (
                      <>
                        Next Word
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : batchStep === 'retry-expose' && retryWords.length < 2 ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm &amp; Commit Batch
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 text-amber-300" />
                        Start Speed Match ({activeList.length})
                      </>
                    )}
                  </TactileButton>
                );
              })()}

              <div className="grid grid-cols-2 gap-2.5">
                <TactileButton
                  type="button"
                  onClick={goPrev}
                  disabled={batchCardIdx <= 0}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-stone-200 bg-white py-3 text-xs font-bold text-slate-800 transition disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </TactileButton>
                <button
                  type="button"
                  onClick={() =>
                    pronounce(formatWordWithArticle(currentCard.article, currentCard.german))
                  }
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-stone-200 bg-white py-3 text-xs font-bold text-slate-800 transition active:scale-[0.98]"
                >
                  <Volume2 className="h-4 w-4" />
                  Hear Word
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <TactileButton
                type="button"
                onClick={() => void handleStartPracticing(currentCard)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 py-4 text-sm font-bold text-white shadow-sm transition"
              >
                {currentCard.status === 'new' ? (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    Start Practicing
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    In Review Deck · Practice Again
                  </>
                )}
              </TactileButton>

              <div className="grid grid-cols-2 gap-2.5">
                <TactileButton
                  type="button"
                  onClick={goPrev}
                  disabled={sessionDeck.length <= 1}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-stone-200 bg-white py-3 text-xs font-bold text-slate-800 transition disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </TactileButton>
                <TactileButton
                  type="button"
                  onClick={goNext}
                  disabled={sessionDeck.length <= 1}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-stone-200 bg-white py-3 text-xs font-bold text-slate-800 transition disabled:opacity-40"
                >
                  Skip / Next
                  <ChevronRight className="h-4 w-4" />
                </TactileButton>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <BookOpen className="h-7 w-7" />
          </div>
          <h2 className="font-editorial mt-4 text-xl font-bold text-slate-950">
            All Caught Up!
          </h2>
          <p className="mt-1.5 text-sm text-stone-500">
            {levelFilter === 'ALL' && topicFilter === 'ALL'
              ? 'Every word is already in your active practice deck. Head to Test to review!'
              : 'No remaining new words match this level and topic filter.'}
          </p>
          {(levelFilter !== 'ALL' || topicFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setLevelFilter('ALL');
                setTopicFilter('ALL');
                setCardIndex(0);
              }}
              className="mt-4 rounded-2xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white active:scale-95"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}
        </>
      )}

      {showCelebration && learnMode === 'batch' && batchStep === 'done' && (
        <CelebrationScreen
          title="Batch complete!"
          correct={batchFeedback.correctCount}
          answered={batchFeedback.answerCount}
          itemLabel="Words Added"
          itemCount={batchSummary.committed}
          bestCombo={batchFeedback.bestCombo}
          onContinue={() => setShowCelebration(false)}
        />
      )}

      <AiWordPackModal
        open={aiPackModalOpen}
        onClose={() => setAiPackModalOpen(false)}
        existingTopics={availableTopics}
        onWordsAdded={(addedCount, lvl, addedTopic) => {
          setAiPackToast(
            addedCount > 0
              ? `Added ${addedCount} new ${lvl} words to your deck!`
              : 'All generated words were already in your deck.',
          );
          window.setTimeout(() => setAiPackToast(null), 4000);
          if (addedCount > 0) {
            setLevelFilter(lvl);
            setTopicFilter(addedTopic);
            setCardIndex(0);
            setShuffleSeed((p) => p + 1);
          }
        }}
      />
    </div>
  );
};
