import { hapticCelebration, hapticError, hapticSuccess, hapticTap } from './haptics';
import { playComplete, playCorrect, playTap, playWrong } from './soundEngine';

export function tapFeedback(): void {
  playTap();
  void hapticTap();
}

export function answerFeedback(correct: boolean, comboCount: number): void {
  if (correct) {
    playCorrect(comboCount);
    void hapticSuccess();
  } else {
    playWrong();
    void hapticError();
  }
}

export function completionFeedback(): void {
  playComplete();
  void hapticCelebration();
}
