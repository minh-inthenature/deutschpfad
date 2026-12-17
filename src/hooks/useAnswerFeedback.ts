import { useCallback, useRef, useState } from 'react';
import { answerFeedback } from '../utils/feedback';

export function useAnswerFeedback() {
  const initial = { comboCount: 0, bestCombo: 0, correctCount: 0, answerCount: 0 };
  const statsRef = useRef(initial);
  const [answerStats, setAnswerStats] = useState(initial);

  const giveAnswerFeedback = useCallback((correct: boolean) => {
    const previous = statsRef.current;
    const comboCount = correct ? previous.comboCount + 1 : 0;
    const next = {
      comboCount,
      bestCombo: Math.max(previous.bestCombo, comboCount),
      correctCount: previous.correctCount + Number(correct),
      answerCount: previous.answerCount + 1,
    };
    statsRef.current = next;
    setAnswerStats(next);
    answerFeedback(correct, comboCount);
  }, []);

  const resetAnswerFeedback = useCallback(() => {
    const stats = { comboCount: 0, bestCombo: 0, correctCount: 0, answerCount: 0 };
    statsRef.current = stats;
    setAnswerStats(stats);
  }, []);

  return { ...answerStats, giveAnswerFeedback, resetAnswerFeedback };
}
