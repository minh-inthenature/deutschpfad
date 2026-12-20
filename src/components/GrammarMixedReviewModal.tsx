import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import {
  logMistake,
  recordGrammarReviewSession,
  recordMistakeCorrect,
  recordStudyActivity,
  type GrammarProgress,
} from '../db/database';
import type { GrammarChapter } from '../types/grammar';
import { buildMixedRevisionDeck, type MixedRevisionItem } from '../utils/grammarMastery';
import { useBackHandler } from '../context/BackNavigationContext';
import { useAnswerFeedback } from '../hooks/useAnswerFeedback';
import { GrammarQuestionCard } from './GrammarQuestionCard';
import { SessionProgress } from './ui/SessionProgress';
import { TactileButton } from './ui/TactileButton';
import { CelebrationScreen } from './CelebrationScreen';

interface GrammarMixedReviewModalProps {
  mode: 'mixed' | 'weak';
  chapters: GrammarChapter[];
  progressMap: Map<string, GrammarProgress>;
  onClose: () => void;
  onOpenChapter: (chapterId: GrammarChapter['id']) => void;
}

export const GrammarMixedReviewModal: React.FC<GrammarMixedReviewModalProps> = ({
  mode,
  chapters,
  progressMap,
  onClose,
  onOpenChapter,
}) => {
  useBackHandler(true, onClose);
  const { giveAnswerFeedback, resetAnswerFeedback, comboCount, bestCombo } = useAnswerFeedback();
  const [roundSeed, setRoundSeed] = useState(0);
  const [deckState, setDeckState] = useState<{ items: MixedRevisionItem[]; usedFallback: boolean }>(
    () => buildMixedRevisionDeck(chapters, progressMap, mode, 10),
  );
  const [idx, setIdx] = useState(0);
  const [outcomes, setOutcomes] = useState<
    { chapterId: string; questionId: string; isCorrect: boolean }[]
  >([]);
  const [finished, setFinished] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const finishing = useRef(false);

  const items = deckState.items;
  const current = items[idx];
  const correctCount = outcomes.filter((o) => o.isCorrect).length;
  const score = Math.round((correctCount / Math.max(1, items.length)) * 100);

  const weakChapters = useMemo(() => {
    const map = new Map<string, { title: string; wrong: number }>();
    for (const o of outcomes) {
      if (o.isCorrect) continue;
      const ch = chapters.find((c) => c.id === o.chapterId);
      if (!ch) continue;
      const prev = map.get(ch.id) ?? { title: ch.title, wrong: 0 };
      map.set(ch.id, { title: ch.title, wrong: prev.wrong + 1 });
    }
    return Array.from(map.entries()).sort((a, b) => b[1].wrong - a[1].wrong);
  }, [outcomes, chapters]);

  const handleSubmit = async ({
    isCorrect,
    wrongAnswerLabel,
  }: {
    isCorrect: boolean;
    wrongAnswerLabel: string;
  }) => {
    if (!current) return null;
    giveAnswerFeedback(isCorrect);
    setOutcomes((prev) => [
      ...prev,
      { chapterId: current.chapter.id, questionId: current.question.id, isCorrect },
    ]);

    if (isCorrect) {
      await recordMistakeCorrect({
        questionId: current.question.id,
        itemTitle: current.question.itemLabel,
        mistakeType: 'Grammar',
      });
      return null;
    }

    return logMistake({
      vocabId: null,
      itemTitle: current.question.itemLabel,
      mistakeType: 'Grammar',
      lastWrongAnswer: wrongAnswerLabel,
      correctAnswer: current.question.answer,
      chapterId: current.chapter.id,
      chapterRef: `${current.chapter.id.toUpperCase()} · ${current.chapter.title}`,
      questionId: current.question.id,
      prompt: current.question.prompt,
      explanation: current.question.explanation,
      grammarSubType: current.question.mistakeType,
    });
  };

  const handleNext = async () => {
    if (idx + 1 < items.length) {
      setIdx((i) => i + 1);
      return;
    }
    if (finishing.current) return;
    finishing.current = true;
    try {
      // Group outcomes per chapter and update SRS cleanly
      const byChapter = new Map<string, { answered: string[]; missed: string[]; right: number }>();
      for (const o of outcomes) {
        const entry = byChapter.get(o.chapterId) ?? { answered: [], missed: [], right: 0 };
        entry.answered.push(o.questionId);
        if (o.isCorrect) entry.right += 1;
        else entry.missed.push(o.questionId);
        byChapter.set(o.chapterId, entry);
      }
      for (const [chapterId, stats] of byChapter.entries()) {
        const chScore = Math.round((stats.right / Math.max(1, stats.answered.length)) * 100);
        await recordGrammarReviewSession(chapterId, chScore, stats.missed, stats.answered);
      }
      await recordStudyActivity({ minutesStudied: 4, reviewsCompleted: items.length });
      setFinished(true);
      setShowCelebration(true);
    } finally {
      finishing.current = false;
    }
  };

  const restartRound = () => {
    resetAnswerFeedback();
    setRoundSeed((s) => s + 1);
    setDeckState(buildMixedRevisionDeck(chapters, progressMap, mode, 10));
    setIdx(0);
    setOutcomes([]);
    setFinished(false);
    setShowCelebration(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center bg-[#f1efe9] sv-fullscreen-bg">
      <div className="flex h-full w-full max-w-md flex-col bg-paper pb-safe">
        <header className="sv-lesson-header shrink-0 px-4 pt-safe pb-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              className="sv-pill-btn inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold active:scale-95"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <span className="text-[11px] font-extrabold uppercase tracking-wider sv-text-accent">
              {mode === 'weak' ? 'Weak Concepts Drill' : 'Mixed Revision'}
            </span>
            <span className="text-[11px] font-bold sv-text-muted">
              {items.length > 0 ? `${Math.min(idx + 1, items.length)} / ${items.length}` : '0'}
            </span>
          </div>
          {deckState.usedFallback && (
            <p className="mt-2 text-[11px] sv-text-muted">
              No chapters studied yet — practicing foundational A0/A1 items.
            </p>
          )}
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {!finished && current ? (
            <div className="space-y-3 pb-8">
              <SessionProgress
                percent={(100 * outcomes.length) / Math.max(1, items.length)}
                combo={comboCount}
              />
              <GrammarQuestionCard
                key={`${roundSeed}-${current.uid}`}
                chapter={current.chapter}
                question={current.question}
                isWeakPriority={current.isWeak}
                interactivePrompt
                nextLabel={idx + 1 < items.length ? 'Next Question' : 'Finish Revision'}
                onSubmitAnswer={handleSubmit}
                onNext={() => void handleNext()}
              />
            </div>
          ) : (
            <div className="sv-surface-card rounded-3xl p-6 text-center shadow-xs">
              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                  score >= 80 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}
              >
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="font-editorial mt-3 text-3xl font-bold sv-text-main">{score}%</h3>
              <p className="mt-1 text-sm sv-text-muted">
                {correctCount} of {items.length} correct across multiple chapters.
              </p>

              {weakChapters.length > 0 && (
                <div className="mt-4 space-y-2 text-left">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
                    Recommended Revision
                  </p>
                  {weakChapters.map(([chId, info]) => (
                    <button
                      key={chId}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenChapter(chId as GrammarChapter['id']);
                      }}
                      className="sv-surface-inset flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs active:scale-[0.99]"
                    >
                      <span className="truncate font-bold sv-text-main">
                        {chId.toUpperCase()} · {info.title}
                      </span>
                      <span className="shrink-0 font-extrabold text-amber-800">
                        {info.wrong} missed
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2.5">
                <TactileButton
                  type="button"
                  onClick={restartRound}
                  className="sv-primary-cta inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold"
                >
                  <RotateCcw className="h-4 w-4" />
                  Run Another 10-Q Round
                </TactileButton>
                <button
                  type="button"
                  onClick={onClose}
                  className="sv-pill-btn w-full rounded-2xl py-3 text-xs font-extrabold"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {showCelebration && (
        <CelebrationScreen
          title={mode === 'weak' ? 'Weak Concepts Drill done!' : 'Mixed Revision complete!'}
          correct={correctCount}
          answered={items.length}
          itemLabel="Questions Reviewed"
          itemCount={items.length}
          bestCombo={bestCombo}
          onContinue={() => setShowCelebration(false)}
        />
      )}
    </div>,
    document.body,
  );
};
