import { TactileButton } from './ui/TactileButton';
import { SessionProgress } from './ui/SessionProgress';
import { useBackNavigationScope } from '../context/BackNavigationContext';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, Volume2, X } from 'lucide-react';
import type { VocabItem } from '../db/database';
import { formatWordWithArticle, getArticleStyle, shuffleArray, speakGerman } from '../utils/german';

interface BatchSpeedMatchProps {
  words: VocabItem[];
  round: 1 | 2;
  onComplete: (missedIds: number[]) => void;
  onAnswer: (correct: boolean) => void;
  combo: number;
  onExit: () => void;
}

export const BatchSpeedMatch: React.FC<BatchSpeedMatchProps> = ({
  words,
  round,
  onComplete,
  onAnswer,
  combo,
  onExit,
}) => {
  const totalSeconds = words.length <= 5 ? 35 : 42;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [selectedLeftId, setSelectedLeftId] = useState<number | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [wrongPair, setWrongPair] = useState<{ leftId: number; rightId: number } | null>(null);

  const missedIdsRef = useRef<Set<number>>(new Set());
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const studyTabActive = useBackNavigationScope();
  const validWords = useMemo(
    () => words.filter((w): w is VocabItem & { id: number } => typeof w.id === 'number'),
    [words],
  );

  const leftItems = useMemo(() => shuffleArray(validWords), [validWords]);
  const rightItems = useMemo(() => shuffleArray(validWords), [validWords]);

  useEffect(() => {
    setSecondsLeft(totalSeconds);
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds([]);
    setWrongPair(null);
    missedIdsRef.current = new Set();
    completedRef.current = false;
  }, [validWords, round, totalSeconds]);

  useEffect(() => {
    if (!studyTabActive || completedRef.current || validWords.length === 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [validWords.length, round, studyTabActive]);

  // Handle timeout
  useEffect(() => {
    if (secondsLeft > 0 || completedRef.current) return;
    completedRef.current = true;
    for (const w of validWords) {
      if (!matchedIds.includes(w.id)) {
        missedIdsRef.current.add(w.id);
      }
    }
    onCompleteRef.current(Array.from(missedIdsRef.current));
  }, [secondsLeft, matchedIds, validWords]);

  // Handle all pairs matched
  useEffect(() => {
    if (completedRef.current || validWords.length === 0) return;
    if (matchedIds.length === validWords.length) {
      completedRef.current = true;
      const timer = window.setTimeout(() => {
        onCompleteRef.current(Array.from(missedIdsRef.current));
      }, 320);
      return () => window.clearTimeout(timer);
    }
  }, [matchedIds.length, validWords.length]);

  const evaluatePair = (leftId: number, rightId: number) => {
    onAnswer(leftId === rightId);
    if (leftId === rightId) {
      const matchedWord = validWords.find((w) => w.id === leftId);
      if (matchedWord) {
        void speakGerman(formatWordWithArticle(matchedWord.article, matchedWord.german));
      }
      setMatchedIds((prev) => (prev.includes(leftId) ? prev : [...prev, leftId]));
      setSelectedLeftId(null);
      setSelectedRightId(null);
    } else {
      missedIdsRef.current.add(leftId);
      setWrongPair({ leftId, rightId });
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
      }, 380);
    }
  };

  const handleTapLeft = (id: number) => {
    if (matchedIds.includes(id) || wrongPair || completedRef.current) return;
    if (selectedRightId !== null) {
      evaluatePair(id, selectedRightId);
    } else {
      setSelectedLeftId((prev) => (prev === id ? null : id));
    }
  };

  const handleTapRight = (id: number) => {
    if (matchedIds.includes(id) || wrongPair || completedRef.current) return;
    if (selectedLeftId !== null) {
      evaluatePair(selectedLeftId, id);
    } else {
      setSelectedRightId((prev) => (prev === id ? null : id));
    }
  };

  const timerPct = Math.max(0, Math.round((secondsLeft / totalSeconds) * 100));

  return (
    <div className="space-y-3">
      {/* Top Status & Timer */}
      <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-800">
              {round === 1 ? 'Step 2 · Speed Match' : 'Retry Round · Missed Words'}
            </span>
            <p className="mt-1 text-xs font-semibold text-stone-500">
              Pair each German word with its meaning ({matchedIds.length}/{validWords.length})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                secondsLeft <= 10
                  ? 'bg-red-50 text-red-700'
                  : 'bg-stone-100 text-slate-800'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {secondsLeft}s
            </span>
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit Speed Match"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-600 active:scale-90"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
          <div
            className={`h-full origin-left rounded-full transition-transform duration-500 motion-reduce:transition-none ${
              secondsLeft <= 10 ? 'bg-red-600' : 'bg-blue-700'
            }`}
            style={{ transform: `scaleX(${timerPct / 100})` }}
          />
        </div>
      </div>

      <SessionProgress percent={100 * matchedIds.length / Math.max(1, validWords.length)} combo={combo} />

      {/* 2-Column Matching Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Left Column: German Words */}
        <div className="space-y-2">
          {leftItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedLeftId === item.id;
            const isWrong = wrongPair?.leftId === item.id;
            const artStyle = getArticleStyle(item.article);
            return (
              <TactileButton
                key={`left-${item.id}`}
                type="button"
                disabled={isMatched}
                answerOutcome={isMatched ? 'correct' : isWrong ? 'wrong' : undefined}
                onClick={() => handleTapLeft(item.id)}
                className={`flex min-h-[56px] w-full items-center justify-between gap-1.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                  isMatched
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 opacity-60'
                    : isWrong
                      ? 'border-red-400 bg-red-50 text-red-900'
                      : isSelected
                        ? 'border-blue-700 bg-blue-50 text-slate-950 ring-2 ring-blue-600/20'
                        : 'border-stone-200 bg-white text-slate-900 shadow-2xs'
                }`}
              >
                <span className="min-w-0 text-xs font-extrabold leading-snug break-words">
                  {item.article !== 'none' && (
                    <span className={`mr-1 ${artStyle.text}`}>{item.article}</span>
                  )}
                  {item.german}
                </span>
                {isMatched ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : (
                  <Volume2 className="h-3 w-3 shrink-0 opacity-30" />
                )}
              </TactileButton>
            );
          })}
        </div>

        {/* Right Column: Meanings */}
        <div className="space-y-2">
          {rightItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selectedRightId === item.id;
            const isWrong = wrongPair?.rightId === item.id;
            return (
              <TactileButton
                key={`right-${item.id}`}
                type="button"
                disabled={isMatched}
                answerOutcome={isMatched ? 'correct' : isWrong ? 'wrong' : undefined}
                onClick={() => handleTapRight(item.id)}
                className={`flex min-h-[56px] w-full flex-col justify-center rounded-2xl border px-3 py-2 text-left transition ${
                  isMatched
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 opacity-60'
                    : isWrong
                      ? 'border-red-400 bg-red-50 text-red-900'
                      : isSelected
                        ? 'border-blue-700 bg-blue-50 text-slate-950 ring-2 ring-blue-600/20'
                        : 'border-stone-200 bg-white text-slate-800 shadow-2xs'
                }`}
              >
                <span className="text-xs font-bold leading-snug line-clamp-2">
                  {item.meaning}
                </span>
                {item.meaningVi && (
                  <span className="mt-0.5 text-[10px] font-medium text-stone-500 line-clamp-1">
                    {item.meaningVi}
                  </span>
                )}
              </TactileButton>
            );
          })}
        </div>
      </div>
    </div>
  );
};
