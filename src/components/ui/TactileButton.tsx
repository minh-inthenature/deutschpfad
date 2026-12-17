import type { ComponentPropsWithRef } from 'react';
import { tapFeedback } from '../../utils/feedback';
import { AnswerBurst } from './AnswerBurst';

interface TactileButtonProps extends ComponentPropsWithRef<'button'> {
  answerOutcome?: 'correct' | 'wrong';
}

export function TactileButton({
  answerOutcome,
  children,
  className = '',
  onClick,
  type = 'button',
  ...props
}: TactileButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`tactile-button ${className}`}
      data-answer-motion={answerOutcome}
      onClick={(event) => {
        if (!event.defaultPrevented) tapFeedback();
        onClick?.(event);
      }}
    >
      {children}
      {answerOutcome === 'correct' && <AnswerBurst />}
    </button>
  );
}
