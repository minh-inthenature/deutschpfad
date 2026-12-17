import { TactileButton } from '../ui/TactileButton';
import { useAnswerFeedback } from '../../hooks/useAnswerFeedback';
import { CelebrationScreen } from '../CelebrationScreen';
import { AnswerBurst } from '../ui/AnswerBurst';
import { InteractiveSentence } from '../InteractiveSentence';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Volume2,
  RotateCcw,
  Trophy,
  Puzzle,
  PenLine,
  Sparkles,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import {
  SELF_TYPE_SENTENCE_DRILLS,
  TILE_SENTENCE_DRILLS,
  type SelfTypeSentenceDrill,
  type TileSentenceDrill,
} from '../../data/sentenceDrills';
import {
  db,
  logMistake,
  recordMistakeCorrect,
  recordStudyActivity,
  type CefrLevel,
} from '../../db/database';
import { getLevelStyle, speakGerman } from '../../utils/german';
import {
  validateGermanSentence,
  type SentenceValidationFeedback,
} from '../../utils/sentenceValidator';
import { InlineMistakeNote } from '../InlineMistakeNote';
import {
  checkGermanSentenceWithAI,
  generateAiSatzbauDrill,
  hasGeminiKey,
  type AiGrammarCheckResult,
} from '../../services/geminiTutor';

type BuilderSubMode = 'tiles' | 'type';
const UMLAUT_KEYS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'] as const;

interface TileDragState {
  source: 'bank' | 'answer';
  bankIdx: number;
  answerPos?: number;
  label: string;
  pointerId: number;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  active: boolean;
  insertionIndex: number | null;
}

const DRAG_ACTIVATION_PX = 6;

/** Unbiased Fisher-Yates shuffle for serving fresh random sentence order every session. */
function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleDeterministic(tokens: string[], seedStr: string): string[] {
  const arr = [...tokens];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 17 + 13) % 9973;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface SentenceBuilderDrillProps {
  externalLevelFilter?: 'ALL' | CefrLevel;
  hideLevelFilter?: boolean;
  onProgressChange?: (p: {
    current: number;
    total: number;
    right: number;
    done: number;
    combo: number;
  }) => void;
}

export const SentenceBuilderDrill: React.FC<SentenceBuilderDrillProps> = ({
  externalLevelFilter,
  hideLevelFilter = false,
  onProgressChange,
}) => {
  const [celebratingMode, setCelebratingMode] = useState<BuilderSubMode | null>(null);
  const [subMode, setSubMode] = useState<BuilderSubMode>('tiles');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A1' | 'A2' | 'B1'>(() =>
    externalLevelFilter && externalLevelFilter !== 'A0' ? externalLevelFilter : 'ALL',
  );
  const [aiAvailable, setAiAvailable] = useState<boolean>(() => hasGeminiKey());

  // Re-check localStorage key when window regains focus (e.g. after closing Reference modal)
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

  // Tile Assembly state (Fisher-Yates shuffled on load)
  const [offlineDeck, setOfflineDeck] = useState<TileSentenceDrill[]>(() =>
    fisherYatesShuffle(TILE_SENTENCE_DRILLS),
  );
  const [aiDrillDeck, setAiDrillDeck] = useState<TileSentenceDrill[] | null>(null);
  const [isLoadingAiDrill, setIsLoadingAiDrill] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const tileFeedback = useAnswerFeedback();
  const typedFeedback = useAnswerFeedback();
  const [tileIdx, setTileIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [tileSubmitted, setTileSubmitted] = useState(false);
  const [tileCorrect, setTileCorrect] = useState(false);
  const [tileMistakeId, setTileMistakeId] = useState<number | null>(null);
  const [tileScore, setTileScore] = useState({ right: 0, total: 0 });

  // Drag-and-drop state for Tile Assembly
  const [dragState, setDragState] = useState<TileDragState | null>(null);
  const dragRef = useRef<TileDragState | null>(null);
  const justDraggedRef = useRef(false);
  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const answerTileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  // Self-Type Sentence state (Fisher-Yates shuffled on load)
  const [shuffledTypeDeck, setShuffledTypeDeck] = useState<SelfTypeSentenceDrill[]>(() =>
    fisherYatesShuffle(SELF_TYPE_SENTENCE_DRILLS),
  );
  const [typeIdx, setTypeIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [validation, setValidation] = useState<SentenceValidationFeedback | null>(null);
  const [isCheckingAiGrammar, setIsCheckingAiGrammar] = useState(false);
  const [aiGrammarFeedback, setAiGrammarFeedback] = useState<AiGrammarCheckResult | null>(null);
  const [typeMistakeId, setTypeMistakeId] = useState<number | null>(null);
  const [typeScore, setTypeScore] = useState({ right: 0, total: 0 });
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const activeTilePool = useMemo(() => {
    if (aiDrillDeck) return aiDrillDeck;
    if (levelFilter === 'ALL') return offlineDeck;
    return offlineDeck.filter((d) => d.level === levelFilter);
  }, [aiDrillDeck, offlineDeck, levelFilter]);

  const activeTypePool = useMemo(() => {
    if (levelFilter === 'ALL') return shuffledTypeDeck;
    return shuffledTypeDeck.filter((d) => d.level === levelFilter);
  }, [shuffledTypeDeck, levelFilter]);

  const currentTile = activeTilePool[tileIdx];
  const currentType = activeTypePool[typeIdx];

  const shuffledTileBank = useMemo(() => {
    if (!currentTile) return [];
    return shuffleDeterministic(
      [...currentTile.correctTokens, ...currentTile.distractors],
      currentTile.id,
    );
  }, [currentTile]);

  const handleSelectLevel = (lvl: 'ALL' | 'A1' | 'A2' | 'B1') => {
    tileFeedback.resetAnswerFeedback();
    typedFeedback.resetAnswerFeedback();
    setLevelFilter(lvl);
    setAiDrillDeck(null);
    setTileIdx(0);
    setPickedIndices([]);
    setTileSubmitted(false);
    setTileCorrect(false);
    setTileMistakeId(null);
    setTileScore({ right: 0, total: 0 });

    setTypeIdx(0);
    setTypedText('');
    setValidation(null);
    setAiGrammarFeedback(null);
    setTypeMistakeId(null);
    setTypeScore({ right: 0, total: 0 });
  };

  useEffect(() => {
    if (!externalLevelFilter) return;
    const mapped: 'ALL' | 'A1' | 'A2' | 'B1' =
      externalLevelFilter === 'A0' ? 'ALL' : externalLevelFilter;
    if (mapped !== levelFilter) {
      handleSelectLevel(mapped);
    }
  }, [externalLevelFilter, levelFilter]);

  useEffect(() => {
    if (subMode === 'tiles') {
      onProgressChange?.({
        current: activeTilePool.length > 0 ? Math.min(tileIdx + 1, activeTilePool.length) : 0,
        total: activeTilePool.length,
        right: tileScore.right,
        done: tileScore.total,
        combo: tileFeedback.comboCount,
      });
    } else {
      onProgressChange?.({
        current: activeTypePool.length > 0 ? Math.min(typeIdx + 1, activeTypePool.length) : 0,
        total: activeTypePool.length,
        right: typeScore.right,
        done: typeScore.total,
        combo: typedFeedback.comboCount,
      });
    }
  }, [
    subMode,
    tileIdx,
    activeTilePool.length,
    tileScore.right,
    tileScore.total,
    typeIdx,
    activeTypePool.length,
    typeScore.right,
    typeScore.total,
    tileFeedback.comboCount,
    typedFeedback.comboCount,
    onProgressChange,
  ]);

  const handleStartAiDrill = async () => {
    if (isLoadingAiDrill || !hasGeminiKey()) return;
    setIsLoadingAiDrill(true);
    try {
      const targetLevel: CefrLevel = levelFilter === 'ALL' ? 'A2' : levelFilter;
      const [activeMistakes, recentVocab] = await Promise.all([
        db.mistakeLogs.where('status').equals('active').limit(10).toArray(),
        db.vocab.where('status').notEqual('new').limit(15).toArray(),
      ]);
      const focusWords = [
        ...activeMistakes.map((m) => m.correctAnswer),
        ...recentVocab.map((v) => v.german),
      ].filter(Boolean);

      const generated = await generateAiSatzbauDrill({
        level: targetLevel,
        focusWords,
      });

      tileFeedback.resetAnswerFeedback();
      setAiDrillDeck(generated);
      setTileIdx(0);
      setPickedIndices([]);
      setTileSubmitted(false);
      setTileCorrect(false);
      setTileMistakeId(null);
      setTileScore({ right: 0, total: 0 });
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Unable to reach Gemini API.';
      showToast(`AI Drill unavailable (${reason}). Using offline 120-sentence bank.`);
    } finally {
      setIsLoadingAiDrill(false);
    }
  };

  const handleExitAiDrill = () => {
    tileFeedback.resetAnswerFeedback();
    setAiDrillDeck(null);
    setOfflineDeck(fisherYatesShuffle(TILE_SENTENCE_DRILLS));
    setTileIdx(0);
    setPickedIndices([]);
    setTileSubmitted(false);
    setTileCorrect(false);
    setTileMistakeId(null);
    setTileScore({ right: 0, total: 0 });
  };

  const handleCheckTiles = async () => {
    if (!currentTile || tileSubmitted) return;
    const built = pickedIndices.map((i) => shuffledTileBank[i]);
    const isRight =
      built.length === currentTile.correctTokens.length &&
      built.every((tok, idx) => tok === currentTile.correctTokens[idx]);

    setTileSubmitted(true);
    setTileCorrect(isRight);
    tileFeedback.giveAnswerFeedback(isRight);
    setTileScore((p) => ({
      right: p.right + (isRight ? 1 : 0),
      total: p.total + 1,
    }));

    if (isRight) {
      await recordMistakeCorrect({
        vocabId: null,
        itemTitle: currentTile.english,
        mistakeType: 'Satzbau',
      });
    } else {
      const mId = await logMistake({
        vocabId: null,
        itemTitle: currentTile.english,
        mistakeType: 'Satzbau',
        lastWrongAnswer: built.join(' '),
        correctAnswer: currentTile.correctTokens.join(' '),
      });
      setTileMistakeId(mId);
    }

    await recordStudyActivity({
      reviewsCompleted: 1,
      minutesStudied: (tileScore.total + 1) % 3 === 0 ? 1 : 0,
    });
  };

  const handleNextTile = () => {
    if (tileIdx + 1 === activeTilePool.length) setCelebratingMode('tiles');
    setTileIdx((i) => i + 1);
    setPickedIndices([]);
    setTileSubmitted(false);
    setTileCorrect(false);
    setTileMistakeId(null);
  };

  const computeInsertionIndex = useCallback(
    (clientX: number, clientY: number): number | null => {
      const zone = dropZoneRef.current;
      if (!zone) return null;
      const zRect = zone.getBoundingClientRect();
      const pad = 24;
      if (
        clientX < zRect.left - pad ||
        clientX > zRect.right + pad ||
        clientY < zRect.top - pad ||
        clientY > zRect.bottom + pad
      ) {
        return null;
      }

      const items: { pos: number; rect: DOMRect }[] = [];
      for (let pos = 0; pos < pickedIndices.length; pos++) {
        const el = answerTileRefs.current[pos];
        if (el) {
          items.push({ pos, rect: el.getBoundingClientRect() });
        }
      }
      if (items.length === 0) return 0;

      // Group answer tiles into visual rows across wrapped lines
      const rows: { items: typeof items; top: number; bottom: number; midY: number }[] = [];
      for (const item of items) {
        const itemMidY = item.rect.top + item.rect.height / 2;
        const lastRow = rows[rows.length - 1];
        if (!lastRow || Math.abs(itemMidY - lastRow.midY) > item.rect.height * 0.6) {
          rows.push({
            items: [item],
            top: item.rect.top,
            bottom: item.rect.bottom,
            midY: itemMidY,
          });
        } else {
          lastRow.items.push(item);
          lastRow.top = Math.min(lastRow.top, item.rect.top);
          lastRow.bottom = Math.max(lastRow.bottom, item.rect.bottom);
          lastRow.midY = (lastRow.top + lastRow.bottom) / 2;
        }
      }

      if (clientY < rows[0].top) {
        // Above first row: find horizontal slot in first row
        const firstRow = rows[0];
        for (const item of firstRow.items) {
          if (clientX < item.rect.left + item.rect.width / 2) return item.pos;
        }
        return firstRow.items[firstRow.items.length - 1].pos + 1;
      }
      if (clientY > rows[rows.length - 1].bottom) {
        return pickedIndices.length;
      }

      let targetRow = rows[0];
      let bestDist = Math.abs(clientY - rows[0].midY);
      for (let r = 1; r < rows.length; r++) {
        const d = Math.abs(clientY - rows[r].midY);
        if (d < bestDist) {
          bestDist = d;
          targetRow = rows[r];
        }
      }

      for (const item of targetRow.items) {
        if (clientX < item.rect.left + item.rect.width / 2) {
          return item.pos;
        }
      }
      return targetRow.items[targetRow.items.length - 1].pos + 1;
    },
    [pickedIndices.length],
  );

  const startTileDrag = (
    e: React.PointerEvent<HTMLButtonElement>,
    source: 'bank' | 'answer',
    bankIdx: number,
    answerPos?: number,
  ) => {
    if (tileSubmitted) return;
    if (source === 'bank' && pickedIndices.includes(bankIdx)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    dragCleanupRef.current?.();

    const rect = e.currentTarget.getBoundingClientRect();
    const initial: TileDragState = {
      source,
      bankIdx,
      answerPos,
      label: shuffledTileBank[bankIdx] ?? '',
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      clientX: e.clientX,
      clientY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      active: false,
      insertionIndex: null,
    };
    dragRef.current = initial;

    const handleMove = (ev: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur || ev.pointerId !== cur.pointerId) return;

      if (!cur.active) {
        const dist = Math.hypot(ev.clientX - cur.startX, ev.clientY - cur.startY);
        if (dist < DRAG_ACTIVATION_PX) return;
        justDraggedRef.current = true;
      }

      ev.preventDefault();
      const insertionIndex = computeInsertionIndex(ev.clientX, ev.clientY);
      const next: TileDragState = {
        ...cur,
        active: true,
        clientX: ev.clientX,
        clientY: ev.clientY,
        insertionIndex,
      };
      dragRef.current = next;
      setDragState(next);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
      dragCleanupRef.current = null;
    };

    const finishDrag = (ev: PointerEvent, cancelled: boolean) => {
      const cur = dragRef.current;
      if (!cur || ev.pointerId !== cur.pointerId) return;
      cleanup();
      dragRef.current = null;
      setDragState(null);

      if (cur.active) {
        window.setTimeout(() => {
          justDraggedRef.current = false;
        }, 0);
      }

      if (cancelled || !cur.active) return;

      const dropIdx = computeInsertionIndex(ev.clientX, ev.clientY);
      if (cur.source === 'bank') {
        if (dropIdx !== null) {
          setPickedIndices((prev) => {
            if (prev.includes(cur.bankIdx)) return prev;
            const next = [...prev];
            next.splice(dropIdx, 0, cur.bankIdx);
            return next;
          });
        }
      } else if (cur.answerPos !== undefined) {
        const fromPos = cur.answerPos;
        if (dropIdx === null) {
          setPickedIndices((prev) => prev.filter((_, idx) => idx !== fromPos));
        } else if (dropIdx !== fromPos && dropIdx !== fromPos + 1) {
          setPickedIndices((prev) => {
            const next = [...prev];
            const [moved] = next.splice(fromPos, 1);
            const targetIdx = dropIdx > fromPos ? dropIdx - 1 : dropIdx;
            next.splice(targetIdx, 0, moved);
            return next;
          });
        }
      }
    };

    const handleUp = (ev: PointerEvent) => finishDrag(ev, false);
    const handleCancel = (ev: PointerEvent) => finishDrag(ev, true);

    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    dragCleanupRef.current = cleanup;
  };

  const insertUmlaut = (ch: string) => {
    const el = textAreaRef.current;
    if (!el) {
      setTypedText((p) => p + ch);
      return;
    }
    const start = el.selectionStart ?? typedText.length;
    const end = el.selectionEnd ?? typedText.length;
    const next = typedText.slice(0, start) + ch + typedText.slice(end);
    setTypedText(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  const handleCheckTyped = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentType || validation !== null || isCheckingAiGrammar || !typedText.trim()) return;

    const result = validateGermanSentence(
      typedText,
      currentType.targetSentence,
      currentType.acceptedAlternatives,
    );

    const itemTitle = `${currentType.baseWords} [${currentType.targetTag}]`;

    // Exact or offline-accepted alternative match
    if (result.isCorrect) {
      setValidation(result);
      typedFeedback.giveAnswerFeedback(true);
      setAiGrammarFeedback(null);
      setTypeScore((p) => ({
        right: p.right + 1,
        total: p.total + 1,
      }));
      await recordMistakeCorrect({
        vocabId: null,
        itemTitle,
        mistakeType: 'Satzbau',
      });
      await recordStudyActivity({
        reviewsCompleted: 1,
        minutesStudied: (typeScore.total + 1) % 3 === 0 ? 1 : 0,
      });
      return;
    }

    // If API key is configured, run Smart Grammar Check with Gemini
    if (hasGeminiKey()) {
      setIsCheckingAiGrammar(true);
      try {
        const aiResult = await checkGermanSentenceWithAI({
          userSentence: typedText.trim(),
          canonicalTarget: currentType.targetSentence,
          englishPrompt: currentType.english,
          grammarRule: currentType.targetTag,
        });
        setAiGrammarFeedback(aiResult);
        typedFeedback.giveAnswerFeedback(aiResult.isValid);

        if (aiResult.isValid) {
          setValidation({
            isCorrect: true,
            headline: 'Valid alternative word order!',
            checks: [
              {
                type: 'ok',
                label: 'AI Grammar Check',
                detail: aiResult.shortExplanation,
              },
            ],
          });
          setTypeScore((p) => ({
            right: p.right + 1,
            total: p.total + 1,
          }));
          await recordMistakeCorrect({
            vocabId: null,
            itemTitle,
            mistakeType: 'Satzbau',
          });
        } else {
          setValidation(result);
          setTypeScore((p) => ({
            right: p.right,
            total: p.total + 1,
          }));
          const mId = await logMistake({
            vocabId: null,
            itemTitle,
            mistakeType: 'Satzbau',
            lastWrongAnswer: typedText.trim(),
            correctAnswer: currentType.targetSentence,
          });
          setTypeMistakeId(mId);
        }

        await recordStudyActivity({
          reviewsCompleted: 1,
          minutesStudied: (typeScore.total + 1) % 3 === 0 ? 1 : 0,
        });
        return;
      } catch {
        // Fall through silently to offline validation result
      } finally {
        setIsCheckingAiGrammar(false);
      }
    }

    // Offline fallback when no key or AI request failed
    setValidation(result);
    typedFeedback.giveAnswerFeedback(false);
    setAiGrammarFeedback(null);
    setTypeScore((p) => ({
      right: p.right,
      total: p.total + 1,
    }));
    const mId = await logMistake({
      vocabId: null,
      itemTitle,
      mistakeType: 'Satzbau',
      lastWrongAnswer: typedText.trim(),
      correctAnswer: currentType.targetSentence,
    });
    setTypeMistakeId(mId);

    await recordStudyActivity({
      reviewsCompleted: 1,
      minutesStudied: (typeScore.total + 1) % 3 === 0 ? 1 : 0,
    });
  };

  const handleNextTyped = () => {
    if (typeIdx + 1 === activeTypePool.length) setCelebratingMode('type');
    setTypeIdx((i) => i + 1);
    setTypedText('');
    setValidation(null);
    setAiGrammarFeedback(null);
    setTypeMistakeId(null);
  };

  return (
    <div className="space-y-4">
      {/* Graceful Toast Notification */}
      {toastMsg && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950 shadow-xs">
          {toastMsg}
        </div>
      )}

      {/* Sub-mode Toggle */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-stone-200 bg-stone-100 p-1">
        <button
          type="button"
          onClick={() => setSubMode('tiles')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            subMode === 'tiles' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'
          }`}
        >
          <Puzzle className="h-3.5 w-3.5" />
          Tile Assembly
        </button>
        <button
          type="button"
          onClick={() => setSubMode('type')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            subMode === 'type' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'
          }`}
        >
          <PenLine className="h-3.5 w-3.5" />
          Self-Type Sentence
        </button>
      </div>

      {/* CEFR Level Filter Pills */}
      {(!hideLevelFilter || (aiDrillDeck && subMode === 'tiles')) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!hideLevelFilter ? (
            <div className="flex items-center gap-1">
              {(['ALL', 'A1', 'A2', 'B1'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleSelectLevel(lvl)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    levelFilter === lvl
                      ? 'bg-slate-950 text-white'
                      : 'border border-stone-200 bg-white text-slate-700'
                  }`}
                >
                  {lvl === 'ALL'
                    ? `All (${subMode === 'tiles' ? TILE_SENTENCE_DRILLS.length : SELF_TYPE_SENTENCE_DRILLS.length})`
                    : lvl}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}

          {aiDrillDeck && subMode === 'tiles' && (
            <button
              type="button"
              onClick={handleExitAiDrill}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 active:scale-95"
            >
              <ArrowLeft className="h-3 w-3" />
              Offline Bank (120)
            </button>
          )}
        </div>
      )}

      {/* ==================== SUB-MODE A: TILE ASSEMBLY ==================== */}
      {subMode === 'tiles' &&
        (currentTile ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-stone-500">
              <div className="flex items-center gap-2">
                <span>
                  Sentence {tileIdx + 1} / {activeTilePool.length}
                </span>

                {aiAvailable && !aiDrillDeck && (
                  <button
                    type="button"
                    disabled={isLoadingAiDrill}
                    onClick={() => void handleStartAiDrill()}
                    className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-extrabold text-blue-800 shadow-2xs transition hover:bg-blue-100/80 active:scale-95 disabled:opacity-50"
                  >
                    {isLoadingAiDrill ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    <span>✨ AI Drill (10)</span>
                  </button>
                )}

                {aiDrillDeck && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    ✨ AI Session
                  </span>
                )}
              </div>

              <span>
                {tileScore.right}/{tileScore.total} exact
              </span>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getLevelStyle(currentTile.level)}`}
                  >
                    {currentTile.level}
                  </span>
                  <span className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-extrabold text-blue-800">
                    {currentTile.grammarRule}
                  </span>
                </div>

                {tileSubmitted && (
                  <button
                    type="button"
                    onClick={() => void speakGerman(currentTile.correctTokens.join(' '))}
                    aria-label="Listen to German sentence"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 active:scale-90"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <p className="font-editorial mt-4 text-lg font-bold text-slate-950">
                “{currentTile.english}”
              </p>
              <p className="mt-1 text-[11px] font-medium text-stone-500">
                Watch out: the bank includes {currentTile.distractors.length} wrong-case/verb distractor
                {currentTile.distractors.length === 1 ? '' : 's'}!
              </p>

              {/* Assembly Drop Zone */}
              <div
                ref={dropZoneRef}
                className={`mt-4 min-h-[76px] rounded-2xl border-2 border-dashed p-3 transition-colors ${
                  dragState?.active && dragState.insertionIndex !== null
                    ? 'border-blue-500 bg-blue-50/50'
                    : dragState?.active && dragState.source === 'answer' && dragState.insertionIndex === null
                      ? 'border-amber-400 bg-amber-50/40'
                      : 'border-stone-300 bg-stone-50'
                }`}
              >
                {pickedIndices.length === 0 ? (
                  dragState?.active && dragState.insertionIndex === 0 ? (
                    <div className="flex items-center justify-center gap-2 py-2.5">
                      <span className="h-7 w-1 rounded-full bg-blue-600 shadow-xs" />
                      <span className="text-xs font-bold text-blue-700">Drop word here</span>
                    </div>
                  ) : (
                    <p className="py-3 text-center text-xs text-stone-400">
                      Tap or drag word tiles below to construct the German sentence
                    </p>
                  )
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {pickedIndices.map((bankIdx, pos) => {
                      const isDraggingThis =
                        dragState?.active &&
                        dragState.source === 'answer' &&
                        dragState.answerPos === pos;
                      const showBarBefore =
                        dragState?.active &&
                        dragState.insertionIndex === pos &&
                        !(
                          dragState.source === 'answer' &&
                          (dragState.answerPos === pos || dragState.answerPos === pos - 1)
                        );
                      return (
                        <React.Fragment key={`${bankIdx}-${pos}`}>
                          {showBarBefore && (
                            <span
                              aria-hidden="true"
                              className="h-7 w-1 shrink-0 rounded-full bg-blue-600 shadow-xs"
                            />
                          )}
                          {tileSubmitted ? (
                            <span className="rounded-xl border border-blue-300 bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-900">
                              <InteractiveSentence text={shuffledTileBank[bankIdx]}
                                context={pickedIndices.map((index) => shuffledTileBank[index]).join(' ')} />
                            </span>
                          ) : (
                            <button
                              ref={(el) => {
                                answerTileRefs.current[pos] = el;
                              }}
                              type="button"
                              onPointerDown={(e) => startTileDrag(e, 'answer', bankIdx, pos)}
                              onClick={() => {
                                if (justDraggedRef.current) return;
                                setPickedIndices((prev) => prev.filter((_, idx) => idx !== pos));
                              }}
                              className={`rounded-xl border px-3 py-1.5 text-sm font-bold transition select-none touch-none cursor-grab active:cursor-grabbing ${
                                isDraggingThis
                                  ? 'border-dashed border-blue-400 bg-blue-100/40 text-blue-400 opacity-40'
                                  : 'border-blue-300 bg-blue-50 text-blue-900 active:scale-95'
                              }`}
                            >
                              {shuffledTileBank[bankIdx]}
                            </button>
                          )}
                        </React.Fragment>
                      );
                    })}
                    {dragState?.active &&
                      dragState.insertionIndex === pickedIndices.length &&
                      !(
                        dragState.source === 'answer' &&
                        dragState.answerPos === pickedIndices.length - 1
                      ) && (
                        <span
                          aria-hidden="true"
                          className="h-7 w-1 shrink-0 rounded-full bg-blue-600 shadow-xs"
                        />
                      )}
                  </div>
                )}
              </div>

              {dragState?.active && dragState.source === 'answer' && dragState.insertionIndex === null && (
                <p className="mt-1.5 text-center text-[11px] font-semibold text-amber-700">
                  Release outside the box to return word to bank
                </p>
              )}

              {/* Shuffled Tile Bank */}
              <div className="mt-4 flex flex-wrap gap-2">
                {shuffledTileBank.map((tok, idx) => {
                  const used = pickedIndices.includes(idx);
                  const isDraggingThis =
                    dragState?.active &&
                    dragState.source === 'bank' &&
                    dragState.bankIdx === idx;
                  return (
                    <button
                      key={`${tok}-${idx}`}
                      type="button"
                      disabled={tileSubmitted || used}
                      onPointerDown={(e) => startTileDrag(e, 'bank', idx)}
                      onClick={() => {
                        if (justDraggedRef.current) return;
                        setPickedIndices((prev) => [...prev, idx]);
                      }}
                      className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition select-none ${
                        tileSubmitted || used
                          ? ''
                          : 'touch-none cursor-grab active:cursor-grabbing'
                      } ${
                        used
                          ? 'border-stone-100 bg-stone-100 text-stone-300'
                          : isDraggingThis
                            ? 'scale-95 border-blue-300 bg-blue-50/60 text-blue-400 opacity-45'
                            : 'border-stone-200 bg-white text-slate-900 shadow-2xs active:scale-95'
                      }`}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>

              {/* Floating Drag Preview */}
              {dragState?.active &&
                createPortal(
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'fixed',
                      left: dragState.clientX - dragState.offsetX,
                      top: dragState.clientY - dragState.offsetY,
                      width: dragState.width,
                      height: dragState.height,
                      zIndex: 9999,
                      pointerEvents: 'none',
                    }}
                    className="flex scale-105 items-center justify-center rounded-xl border border-blue-500 bg-blue-600 px-3 py-1.5 text-sm font-bold text-white shadow-xl ring-4 ring-blue-500/25"
                  >
                    {dragState.label}
                  </div>,
                  document.body,
                )}

              {/* Feedback */}
              {tileSubmitted && (
                <div
                  data-answer-motion={tileCorrect ? 'correct' : 'wrong'}
                  className={`mt-4 rounded-2xl border p-3.5 text-xs leading-relaxed ${
                    tileCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-red-200 bg-red-50 text-red-950'
                  }`}
                >
                  {tileCorrect && <AnswerBurst />}
                  <div className="flex items-center gap-1.5 font-extrabold">
                    {tileCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        Perfekt gebaut!
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-700" />
                        Target: <InteractiveSentence text={currentTile.correctTokens.join(' ')} />
                      </>
                    )}
                  </div>
                  <p className="mt-1.5 font-medium">{currentTile.explanation}</p>
                  {!tileCorrect && <InlineMistakeNote mistakeId={tileMistakeId} />}
                </div>
              )}
            </div>

            {!tileSubmitted ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pickedIndices.length === 0}
                  onClick={() => setPickedIndices([])}
                  className="rounded-2xl border border-stone-200 bg-white px-4 py-4 text-xs font-bold text-slate-700 active:scale-95 disabled:opacity-40"
                >
                  Clear
                </button>
                <TactileButton
                  type="button"
                  disabled={pickedIndices.length === 0}
                  onClick={() => void handleCheckTiles()}
                  className="flex-1 rounded-2xl bg-blue-700 py-4 text-sm font-bold text-white shadow-xs transition disabled:bg-stone-300"
                >
                  Check Sentence
                </TactileButton>
              </div>
            ) : (
              <TactileButton
                type="button"
                onClick={handleNextTile}
                className="w-full rounded-2xl bg-slate-950 py-4 text-sm font-bold text-white shadow-xs transition"
              >
                Next Sentence
              </TactileButton>
            )}
          </div>
        ) : (
          <div className="rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-xs">
            <Trophy className="mx-auto h-10 w-10 text-emerald-700" />
            <h2 className="font-editorial mt-3 text-xl font-bold text-slate-950">
              {aiDrillDeck ? 'AI Drill Session Completed!' : 'All Tile Sentences Completed!'}
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Score: {tileScore.right} / {tileScore.total}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!aiDrillDeck) {
                    setOfflineDeck(fisherYatesShuffle(TILE_SENTENCE_DRILLS));
                  }
                  tileFeedback.resetAnswerFeedback();
                  setTileIdx(0);
                  setPickedIndices([]);
                  setTileSubmitted(false);
                  setTileScore({ right: 0, total: 0 });
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Practice Again
              </button>
              {aiDrillDeck && (
                <button
                  type="button"
                  onClick={handleExitAiDrill}
                  className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-5 py-3 text-sm font-bold text-slate-800"
                >
                  Back to 120 Offline Bank
                </button>
              )}
            </div>
          </div>
        ))}

      {/* ==================== SUB-MODE B: SELF-TYPE SENTENCE ==================== */}
      {subMode === 'type' &&
        (currentType ? (
          <form onSubmit={(e) => void handleCheckTyped(e)} className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-stone-500">
              <span>
                Prompt {typeIdx + 1} / {activeTypePool.length}
              </span>
              <span>
                {typeScore.right}/{typeScore.total} exact
              </span>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getLevelStyle(currentType.level)}`}
                  >
                    {currentType.level}
                  </span>
                  <span className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-extrabold text-amber-900">
                    [{currentType.targetTag}]
                  </span>
                </div>
                {validation !== null && (
                  <button
                    type="button"
                    onClick={() => void speakGerman(currentType.targetSentence)}
                    aria-label="Listen to target sentence"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 active:scale-90"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Base Words Prompt */}
              <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50 p-3.5">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
                  Build from Base Words
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-slate-950">
                  <InteractiveSentence text={currentType.baseWords} />
                </p>
                <p className="mt-1 text-xs text-stone-500">Meaning: “{currentType.english}”</p>
              </div>

              {/* Umlaut Quick-Bar */}
              {validation === null && (
                <div className="mt-4 mb-2 grid grid-cols-7 gap-1">
                  {UMLAUT_KEYS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => insertUmlaut(ch)}
                      className="flex h-9 items-center justify-center rounded-xl border border-stone-300 bg-stone-100 text-xs font-extrabold text-slate-900 active:scale-95"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              )}

              <textarea
                ref={textAreaRef}
                rows={2}
                disabled={validation !== null || isCheckingAiGrammar}
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                placeholder="Type the full German sentence..."
                autoCorrect="off"
                spellCheck={false}
                className="w-full resize-none rounded-2xl border-2 border-stone-200 bg-stone-50 px-3.5 py-3 text-sm font-bold text-slate-950 placeholder:text-stone-400 focus:border-blue-700 focus:bg-white focus:outline-none disabled:opacity-75"
              />

              {/* Smart Validation & AI Grammar Check Feedback */}
              {validation && (
                <div
                  data-answer-motion={validation.isCorrect ? 'correct' : 'wrong'}
                  className={`mt-4 space-y-2.5 rounded-2xl border p-3.5 text-xs ${
                    validation.isCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-red-200 bg-red-50 text-red-950'
                  }`}
                >
                  {validation.isCorrect && <AnswerBurst />}
                  <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
                    <div className="flex items-center gap-1.5">
                      {validation.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-red-700" />
                      )}
                      <span>{validation.headline}</span>
                    </div>

                    {aiGrammarFeedback?.isValid && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        <Sparkles className="h-3 w-3" />
                        Valid alternative word order!
                      </span>
                    )}
                  </div>

                  {!validation.isCorrect && (
                    <div className="rounded-xl bg-white/90 px-3 py-2 text-slate-950">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                        Target Sentence
                      </span>
                      <p className="mt-0.5 text-sm font-extrabold">
                        <InteractiveSentence text={aiGrammarFeedback?.correctedSentence || currentType.targetSentence} />
                      </p>
                    </div>
                  )}

                  {aiGrammarFeedback && !aiGrammarFeedback.isValid && (
                    <div className="rounded-xl border border-blue-200 bg-white/90 px-3 py-2 text-slate-900">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
                        <Sparkles className="h-3 w-3" />
                        AI Grammar Tutor
                      </span>
                      <p className="mt-0.5 text-xs font-medium leading-relaxed">
                        {aiGrammarFeedback.shortExplanation}
                      </p>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {validation.checks.map((chk, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 leading-relaxed">
                        {chk.type === 'ok' ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                        ) : chk.type === 'warn' ? (
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        ) : (
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700" />
                        )}
                        <div>
                          <strong>{chk.label}:</strong> {chk.detail}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="border-t border-black/10 pt-2 text-[11px] opacity-90">
                    {currentType.explanation}
                  </p>
                  {!validation.isCorrect && <InlineMistakeNote mistakeId={typeMistakeId} />}
                </div>
              )}
            </div>

            {validation === null ? (
              <TactileButton
                type="submit"
                disabled={!typedText.trim() || isCheckingAiGrammar}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 py-4 text-sm font-bold text-white shadow-xs transition disabled:bg-stone-300"
              >
                {isCheckingAiGrammar ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking Grammar with AI...
                  </>
                ) : (
                  'Validate Sentence'
                )}
              </TactileButton>
            ) : (
              <TactileButton
                type="button"
                onClick={handleNextTyped}
                className="w-full rounded-2xl bg-slate-950 py-4 text-sm font-bold text-white shadow-xs transition"
              >
                Next Prompt
              </TactileButton>
            )}
          </form>
        ) : (
          <div className="rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-xs">
            <Trophy className="mx-auto h-10 w-10 text-emerald-700" />
            <h2 className="font-editorial mt-3 text-xl font-bold text-slate-950">
              All Self-Type Prompts Completed!
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Exact matches: {typeScore.right} / {typeScore.total}
            </p>
            <button
              type="button"
              onClick={() => {
                setShuffledTypeDeck(fisherYatesShuffle(SELF_TYPE_SENTENCE_DRILLS));
                typedFeedback.resetAnswerFeedback();
                setTypeIdx(0);
                setTypedText('');
                setValidation(null);
                setAiGrammarFeedback(null);
                setTypeScore({ right: 0, total: 0 });
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white"
            >
              <RotateCcw className="h-4 w-4" />
              Practice Again
            </button>
          </div>
        ))}
      {celebratingMode && (
        <CelebrationScreen
          title="Sentence practice complete!"
          correct={celebratingMode === 'tiles' ? tileScore.right : typeScore.right}
          answered={celebratingMode === 'tiles' ? tileScore.total : typeScore.total}
          itemLabel="Sentences Practiced"
          itemCount={celebratingMode === 'tiles' ? tileScore.total : typeScore.total}
          bestCombo={celebratingMode === 'tiles' ? tileFeedback.bestCombo : typedFeedback.bestCombo}
          onContinue={() => setCelebratingMode(null)}
        />
      )}
    </div>
  );
};
