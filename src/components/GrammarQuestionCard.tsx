import { AnswerBurst } from './ui/AnswerBurst';
import { TactileButton } from './ui/TactileButton';
import { InteractiveGrammarPrompt } from './InteractiveGrammarPrompt';
import { InteractiveSentence } from './InteractiveSentence';
import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Flame, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { GrammarChapter, MasteryQuestion, MasteryQuestionType } from '../types/grammar';
import { getLevelStyle, speakGerman } from '../utils/german';
import { evaluateGrammarAnswer, type GrammarEvaluationResult } from '../utils/grammarMastery';
import { InlineRichText } from './MarkdownRenderer';
import { InlineMistakeNote } from './InlineMistakeNote';
import { SaveToNoteButton } from './SaveToNoteButton';
import { buildGrammarQuestionNoteDraft } from '../utils/notesHelpers';

const UMLAUT_BAR = ['ä', 'ö', 'ü', 'ß'] as const;

function questionTypeLabel(t: MasteryQuestionType): string {
  switch (t) {
    case 'mcq':
      return 'Choice';
    case 'cloze':
      return 'Fill Blank';
    case 'word-order':
      return 'Word Order';
    case 'error-correction':
      return 'Fix Mistake';
    case 'transformation':
      return 'Transform';
    case 'case-id':
      return 'Identify Case';
    case 'conjugation':
      return 'Conjugate';
    case 'translation':
      return 'Translate';
    case 'reasoning':
      return 'Why?';
  }
}

export interface GrammarQuestionCardProps {
  chapter: GrammarChapter;
  question: MasteryQuestion;
  isWeakPriority?: boolean;
  interactivePrompt?: boolean;
  onSubmitAnswer: (result: {
    isCorrect: boolean;
    wrongAnswerLabel: string;
  }) => Promise<number | null | void> | number | null | void;
  onNext?: () => void;
  onJumpToSection?: (sectionId: string) => void;
  nextLabel?: string;
  feedbackBadgeText?: string;
  showInlineMistakeNote?: boolean;
}

export const GrammarQuestionCard: React.FC<GrammarQuestionCardProps> = ({
  chapter,
  question,
  isWeakPriority = false,
  interactivePrompt = true,
  onSubmitAnswer,
  onNext,
  onJumpToSection,
  nextLabel = 'Next Item',
  feedbackBadgeText = 'Saved to Mistake Notebook',
  showInlineMistakeNote = true,
}) => {
  const [mcqChoice, setMcqChoice] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState('');
  const [reorderPicked, setReorderPicked] = useState<number[]>([]);
  const submissionStarted = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [evaluation, setEvaluation] = useState<GrammarEvaluationResult | null>(null);
  const [mistakeId, setMistakeId] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const qType: MasteryQuestionType = question.type ?? 'mcq';
  const isOptionType = qType === 'mcq' || qType === 'case-id' || qType === 'reasoning';
  const isInlineClozeType = qType === 'cloze' || qType === 'conjugation';
  const isFullSentenceType =
    qType === 'error-correction' || qType === 'transformation' || qType === 'translation';

  useEffect(() => {
    setMcqChoice(null);
    setTypedValue('');
    setReorderPicked([]);
    submissionStarted.current = false;
    setSubmitted(false);
    setEvaluation(null);
    setMistakeId(null);
  }, [chapter.id, question.id]);

  const insertChar = (ch: string) => {
    if (submitted) return;
    const el = inputRef.current;
    if (!el) {
      setTypedValue((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? typedValue.length;
    const end = el.selectionEnd ?? typedValue.length;
    const next = typedValue.slice(0, start) + ch + typedValue.slice(end);
    setTypedValue(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  const canSubmit =
    !submitted &&
    ((isOptionType && mcqChoice !== null) ||
      ((isInlineClozeType || isFullSentenceType) && typedValue.trim().length > 0) ||
      (qType === 'word-order' &&
        Boolean(question.words) &&
        reorderPicked.length === question.words!.length));

  const handleCheck = async () => {
    if (submissionStarted.current || !canSubmit) return;
    submissionStarted.current = true;

    const response = isOptionType
      ? mcqChoice ?? ''
      : qType === 'word-order'
        ? reorderPicked.map((i) => question.words?.[i] ?? '')
        : typedValue;

    const evalRes = evaluateGrammarAnswer(question, response);
    setSubmitted(true);
    setEvaluation(evalRes);

    setSaving(true);
    try {
      const resId = await onSubmitAnswer({
        isCorrect: evalRes.isCorrect,
        wrongAnswerLabel: evalRes.normalizedUserAnswer,
      });
      if (!evalRes.isCorrect && typeof resId === 'number') setMistakeId(resId);
    } finally {
      setSaving(false);
    }
  };

  const isCorrect = Boolean(evaluation?.isCorrect);

  return (
    <div className="space-y-4">
      <div className="sv-surface-card rounded-3xl p-4.5 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="sv-chapter-badge rounded-md px-2 py-0.5 text-[10px] font-extrabold">
              {questionTypeLabel(qType)}
            </span>
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase ${getLevelStyle(chapter.level)}`}
            >
              {chapter.id.toUpperCase()} · {chapter.level}
            </span>
            {question.difficulty === 3 && (
              <span className="sv-surface-inset rounded-md px-1.5 py-0.5 text-[10px] font-bold sv-text-muted">
                Challenge
              </span>
            )}
            {isWeakPriority && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                <Flame className="h-3 w-3" />
                Weak Priority
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wide sv-text-muted">
              {question.mistakeType}
            </span>
            <SaveToNoteButton
              draft={buildGrammarQuestionNoteDraft(chapter, question)}
              size="sm"
            />
          </div>
        </div>

        <p className="mb-1 text-[11px] font-semibold sv-text-muted">{chapter.title}</p>

        {question.instruction && (
          <p className="mb-1 text-xs font-extrabold sv-text-accent">
            <InlineRichText text={question.instruction} />
          </p>
        )}

        <p className="text-sm font-bold leading-snug sv-text-main">
          {interactivePrompt ? (
            <InteractiveGrammarPrompt text={question.prompt} />
          ) : (
            <InlineRichText text={question.prompt} />
          )}
        </p>

        {/* Source sentence highlight card for case-id, error-correction, transformation */}
        {question.sourceSentence && (
          <div className="sv-surface-inset mt-3 flex items-start justify-between gap-2 rounded-2xl p-3">
            <div className="min-w-0 text-sm font-semibold leading-snug sv-text-main">
              {question.highlightPhrase &&
              question.sourceSentence.includes(question.highlightPhrase) ? (
                (() => {
                  const [before, ...rest] = question.sourceSentence.split(question.highlightPhrase);
                  return (
                    <>
                      <span>{before}</span>
                      <span className="sv-token-case mx-0.5 inline-block rounded-md px-1.5 py-0.5 font-extrabold">
                        {question.highlightPhrase}
                      </span>
                      <span>{rest.join(question.highlightPhrase)}</span>
                    </>
                  );
                })()
              ) : (
                <InteractiveSentence text={question.sourceSentence} enabled={interactivePrompt} />
              )}
            </div>
            {qType !== 'error-correction' && (
              <button
                type="button"
                onClick={() => void speakGerman(question.sourceSentence!, 0.9)}
                aria-label="Listen to sentence"
                className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Option-based types: mcq, case-id, reasoning */}
        {isOptionType && question.options && (
          <div className="mt-4 space-y-2">
            {question.options.map((opt) => {
              const selected = mcqChoice === opt;
              let stateAttr: 'default' | 'selected' | 'correct' | 'wrong' = 'default';
              if (submitted) {
                if (opt === question.answer) stateAttr = 'correct';
                else if (selected) stateAttr = 'wrong';
              } else if (selected) {
                stateAttr = 'selected';
              }
              return (
                <TactileButton
                  key={opt}
                  type="button"
                  disabled={submitted}
                  onClick={() => setMcqChoice(opt)}
                  data-state={stateAttr}
                  answerOutcome={
                    submitted && mcqChoice === opt
                      ? isCorrect
                        ? 'correct'
                        : 'wrong'
                      : undefined
                  }
                  className="sv-quiz-opt w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold leading-snug transition"
                >
                  {opt}
                </TactileButton>
              );
            })}
          </div>
        )}

        {/* Inline Cloze & Conjugation */}
        {isInlineClozeType && (
          <div className="mt-4 space-y-2.5">
            {(question.infinitive || question.subjectCue) && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                {question.infinitive && (
                  <span className="sv-token-verb rounded-md px-2 py-0.5">{question.infinitive}</span>
                )}
                {question.subjectCue && (
                  <span className="sv-token-subject rounded-md px-2 py-0.5">
                    Subject: {question.subjectCue}
                  </span>
                )}
              </div>
            )}
            <div className="sv-surface-inset rounded-2xl p-3.5 text-sm leading-relaxed sv-text-main">
              {question.sentenceBefore && <span>{question.sentenceBefore} </span>}
              <input
                ref={inputRef}
                type="text"
                disabled={submitted}
                value={typedValue}
                onChange={(e) => setTypedValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canSubmit) void handleCheck();
                }}
                placeholder={question.hint ?? 'Type answer...'}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="sv-cloze-input my-1 inline-block w-36 max-w-full rounded-xl px-3 py-1.5 text-center text-sm font-bold focus:outline-none"
              />
              {question.sentenceAfter && <span> {question.sentenceAfter}</span>}
            </div>
            {!submitted && (
              <div className="grid grid-cols-4 gap-2">
                {UMLAUT_BAR.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertChar(ch)}
                    className="sv-pill-btn flex h-9 items-center justify-center rounded-xl text-sm font-extrabold active:scale-95"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Full-sentence production: error-correction, transformation, translation */}
        {isFullSentenceType && (
          <div className="mt-4 space-y-2.5">
            <input
              ref={inputRef}
              type="text"
              disabled={submitted}
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canSubmit) void handleCheck();
              }}
              placeholder={
                qType === 'translation'
                  ? 'Type German translation...'
                  : 'Type the corrected German sentence...'
              }
              autoCapitalize="sentences"
              autoCorrect="off"
              spellCheck={false}
              className="sv-cloze-input w-full rounded-2xl px-3.5 py-3 text-sm font-semibold focus:outline-none"
            />
            {!submitted && (
              <div className="grid grid-cols-4 gap-2">
                {UMLAUT_BAR.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertChar(ch)}
                    className="sv-pill-btn flex h-9 items-center justify-center rounded-xl text-sm font-extrabold active:scale-95"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Word Order */}
        {qType === 'word-order' && question.words && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold sv-text-muted">Tap words in order</span>
              {!submitted && reorderPicked.length > 0 && (
                <TactileButton
                  type="button"
                  onClick={() => setReorderPicked([])}
                  className="inline-flex items-center gap-1 text-[11px] font-bold sv-text-muted"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </TactileButton>
              )}
            </div>
            <div className="sv-surface-inset min-h-[56px] rounded-2xl p-3">
              {reorderPicked.length === 0 ? (
                <p className="py-1.5 text-center text-xs sv-text-muted">
                  Tap chips below in order
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {interactivePrompt && submitted ? (
                    <span className="sv-inline-code rounded-xl px-3 py-1.5 text-sm font-bold">
                      <InteractiveSentence
                        text={reorderPicked.map((idx) => question.words![idx]).join(' ')}
                      />
                    </span>
                  ) : (
                    reorderPicked.map((wIdx, pos) => (
                      <TactileButton
                        key={`${wIdx}-${pos}`}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setReorderPicked((prev) => prev.filter((_, p) => p !== pos))
                        }
                        className="sv-inline-code rounded-xl px-3 py-1.5 text-sm font-bold"
                      >
                        {question.words![wIdx]}
                      </TactileButton>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {question.words.map((w, idx) => {
                const used = reorderPicked.includes(idx);
                return (
                  <TactileButton
                    key={`${w}-${idx}`}
                    type="button"
                    disabled={submitted || used}
                    onClick={() => setReorderPicked((prev) => [...prev, idx])}
                    className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                      used ? 'opacity-30 sv-surface-inset' : 'sv-pill-btn'
                    }`}
                  >
                    {w}
                  </TactileButton>
                );
              })}
            </div>
          </div>
        )}

        {/* Rich Phase 6 Educational Feedback */}
        {submitted && evaluation && (
          <div
            data-correct={isCorrect ? 'true' : 'false'}
            data-answer-motion={isOptionType ? undefined : isCorrect ? 'correct' : 'wrong'}
            className="sv-quiz-feedback mt-4 space-y-2 rounded-2xl p-3.5 text-xs leading-relaxed"
          >
            {!isOptionType && isCorrect && <AnswerBurst />}
            <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
              <span className="flex items-center gap-1.5">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Correct!
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0" />
                    Answer: {question.answer}
                  </>
                )}
              </span>
              {!isCorrect && (
                <span className="rounded-full px-2 py-0.5 text-[10px] font-extrabold opacity-90">
                  {feedbackBadgeText}
                </span>
              )}
            </div>

            {question.ruleName && (
              <span className="inline-block rounded-md border border-current/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide opacity-90">
                Rule: {question.ruleName}
              </span>
            )}

            <p className="opacity-95">
              <InlineRichText text={question.explanation} />
            </p>

            {/* Wrong-option specific reason */}
            {!isCorrect && evaluation.wrongReason && (
              <p className="rounded-xl bg-black/5 px-2.5 py-1.5 text-[11px] font-semibold">
                Why not &ldquo;{evaluation.normalizedUserAnswer}&rdquo;: {evaluation.wrongReason}
              </p>
            )}

            {/* Sentence validator token diagnostics for typed/word-order answers */}
            {!isCorrect && evaluation.sentenceFeedback && evaluation.sentenceFeedback.checks.length > 0 && (
              <ul className="space-y-1 rounded-xl bg-black/5 px-2.5 py-2 text-[11px]">
                {evaluation.sentenceFeedback.checks.map((chk, idx) => (
                  <li key={idx}>
                    <span className="font-extrabold">{chk.label}:</span> {chk.detail}
                  </li>
                ))}
              </ul>
            )}

            {/* Optional extra example with audio + tappable lookup */}
            {question.extraExample && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-black/5 px-2.5 py-2 text-[11px]">
                <div className="min-w-0">
                  <p className="font-bold">
                    <InteractiveSentence text={question.extraExample.de} />
                  </p>
                  <p className="opacity-85">{question.extraExample.en}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void speakGerman(question.extraExample!.de, 0.9)}
                  aria-label="Listen to example"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/25 active:scale-90"
                >
                  <Volume2 className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Optional jump back to rule section */}
            {!isCorrect && onJumpToSection && question.sectionId && (
              <button
                type="button"
                onClick={() => onJumpToSection(question.sectionId!)}
                className="inline-flex items-center gap-1 font-extrabold underline underline-offset-2 opacity-90 active:opacity-70"
              >
                <BookOpen className="h-3 w-3" />
                Review this rule in chapter
              </button>
            )}

            {!isCorrect && showInlineMistakeNote && mistakeId !== null && (
              <InlineMistakeNote mistakeId={mistakeId} />
            )}
          </div>
        )}
      </div>

      {!submitted ? (
        <TactileButton
          type="button"
          disabled={!canSubmit}
          onClick={() => void handleCheck()}
          className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition disabled:opacity-40"
        >
          Check Answer
        </TactileButton>
      ) : (
        onNext && (
          <TactileButton
            type="button"
            onClick={onNext}
            disabled={saving}
            className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition"
          >
            {nextLabel}
          </TactileButton>
        )
      )}
    </div>
  );
};
