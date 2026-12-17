import { TactileButton } from './ui/TactileButton';
import { useAnswerFeedback } from '../hooks/useAnswerFeedback';
import { CelebrationScreen } from './CelebrationScreen';
import { SessionProgress } from './ui/SessionProgress';
import { AnswerBurst } from './ui/AnswerBurst';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBackHandler } from '../context/BackNavigationContext';
import {
  AlertTriangle,
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  logMistake,
  recordGrammarMasteryResult,
  recordMistakeCorrect,
  recordStudyActivity,
  toggleGrammarChapterStudied,
  type GrammarProgress,
} from '../db/database';
import type {
  CaseTag,
  GrammarChapter,
  GrammarTable,
  GrammaticalRole,
  MasteryQuestion,
} from '../types/grammar';
import { getLevelStyle, speakGerman } from '../utils/german';
import { InlineRichText } from './MarkdownRenderer';
import { GrammarQuickPractice } from './GrammarQuickPractice';

const CASE_FILTERS: ('All' | CaseTag)[] = ['All', 'Nom', 'Akk', 'Dat', 'Gen'];
const UMLAUT_BAR = ['ä', 'ö', 'ü', 'ß'] as const;
const PASS_THRESHOLD = 80;

function caseBadgeClass(tag: CaseTag): string {
  switch (tag) {
    case 'Nom':
      return 'sv-case-nom';
    case 'Akk':
      return 'sv-case-akk';
    case 'Dat':
      return 'sv-case-dat';
    case 'Gen':
      return 'sv-case-gen';
  }
}

function roleTokenClass(role: GrammaticalRole): string {
  switch (role) {
    case 'subject':
      return 'sv-token-subject';
    case 'verb':
      return 'sv-token-verb';
    case 'object':
      return 'sv-token-object';
    case 'prep':
      return 'sv-token-prep';
    case 'case':
      return 'sv-token-case';
    case 'ending':
      return 'sv-token-ending';
    case 'connector':
      return 'sv-token-connector';
    case 'negation':
      return 'sv-token-negation';
    case 'timePlace':
      return 'sv-token-timeplace';
    default:
      return 'sv-token-neutral';
  }
}

interface InteractiveGrammarTableProps {
  table: GrammarTable;
}

const InteractiveGrammarTable: React.FC<InteractiveGrammarTableProps> = ({ table }) => {
  const [caseFilter, setCaseFilter] = useState<'All' | CaseTag>('All');
  const [hideEndings, setHideEndings] = useState(false);
  const [revealedCells, setRevealedCells] = useState<Set<string>>(() => new Set());

  const showCaseCol = useMemo(
    () => table.caseFilterable && table.rows.some((r) => Boolean(r.caseTag)),
    [table],
  );
  const hasAnyAudio = useMemo(
    () => table.rows.some((r) => Boolean(r.speakText)),
    [table],
  );

  const toggleReveal = (key: string) => {
    setRevealedCells((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleToggleHide = () => {
    setHideEndings((prev) => !prev);
    setRevealedCells(new Set());
  };

  return (
    <section className="sv-surface-card rounded-3xl p-4 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-extrabold tracking-tight sv-text-main">
            <InlineRichText text={table.title} />
          </h3>
          {table.subtitle && (
            <p className="mt-1 text-xs leading-relaxed sv-text-muted">
              <InlineRichText text={table.subtitle} />
            </p>
          )}
        </div>

        {table.hideable !== false && (
          <div className="flex items-center gap-1.5">
            {hideEndings && revealedCells.size > 0 && (
              <button
                type="button"
                onClick={() => setRevealedCells(new Set())}
                aria-label="Reset masked cells"
                className="sv-pill-btn inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold active:scale-95"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleHide}
              data-active={hideEndings ? 'true' : 'false'}
              className="sv-test-toggle inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition active:scale-95"
            >
              {hideEndings ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {hideEndings ? 'Show Endings' : 'Hide Endings'}
            </button>
          </div>
        )}
      </div>

      {showCaseCol && (
        <div
          className="mt-3 flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Case filter"
        >
          {CASE_FILTERS.map((tag) => {
            const active = caseFilter === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setCaseFilter(tag)}
                data-active={active ? 'true' : 'false'}
                className={`sv-case-filter-pill rounded-full px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95 ${
                  tag !== 'All' && active ? caseBadgeClass(tag) : ''
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      {hideEndings && (
        <p className="mt-2 text-[11px] font-semibold sv-text-accent">
          Tap any masked <span className="font-extrabold">___</span> cell to reveal it.
        </p>
      )}

      <div className="sv-md-table-wrap mt-3 w-full max-w-full overflow-hidden rounded-2xl border border-stone-200">
        <table className="sv-md-table w-full table-fixed border-collapse text-left text-[11px] sm:text-xs">
          <thead className="sv-md-thead">
            <tr className="border-b border-stone-200 bg-stone-100/80">
              {showCaseCol && (
                <th className="w-12 break-words px-2 py-2 align-top font-extrabold leading-tight">
                  Case
                </th>
              )}
              {table.headers.map((hdr) => (
                <th
                  key={hdr}
                  className="break-words px-2 py-2 align-top font-extrabold leading-tight"
                >
                  {hdr}
                </th>
              ))}
              {hasAnyAudio && (
                <th className="w-8 px-1 py-2 text-center align-top font-extrabold" aria-label="Audio">
                  🔊
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200/60">
            {table.rows.map((row, rIdx) => {
              const isSpotlight =
                caseFilter !== 'All' && row.caseTag === caseFilter;
              const isDimmed =
                caseFilter !== 'All' && row.caseTag !== undefined && row.caseTag !== caseFilter;

              return (
                <tr
                  key={`${row.label ?? 'row'}-${rIdx}`}
                  className={`sv-md-row transition-opacity ${
                    isDimmed ? 'opacity-35' : 'opacity-100'
                  } ${isSpotlight ? 'sv-row-spotlight' : ''}`}
                >
                  {showCaseCol && (
                    <td className="px-2 py-2 align-middle">
                      {row.caseTag ? (
                        <span
                          className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${caseBadgeClass(row.caseTag)}`}
                        >
                          {row.caseTag}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold">{row.label}</span>
                      )}
                    </td>
                  )}
                  {row.cells.map((cell, cIdx) => {
                    const isMaskable =
                      cell !== '—' &&
                      (row.maskIndices ? row.maskIndices.includes(cIdx) : cIdx > 0);
                    const cellKey = `${table.id}-${rIdx}-${cIdx}`;
                    const isMasked = hideEndings && isMaskable;
                    const isRevealed = revealedCells.has(cellKey);

                    return (
                      <td
                        key={cIdx}
                        className="break-words px-1.5 py-2 align-middle leading-snug"
                      >
                        {isMasked ? (
                          <button
                            type="button"
                            onClick={() => toggleReveal(cellKey)}
                            aria-label={isRevealed ? `Hide ${cell}` : 'Reveal hidden form'}
                            data-revealed={isRevealed ? 'true' : 'false'}
                            className="sv-mask-cell w-full rounded-lg px-1.5 py-1 text-left text-[11px] font-bold transition active:scale-95"
                          >
                            {isRevealed ? cell : '___'}
                          </button>
                        ) : (
                          <span className="font-medium">
                            <InlineRichText text={cell} />
                          </span>
                        )}
                      </td>
                    );
                  })}
                  {hasAnyAudio && (
                    <td className="px-1 py-1.5 text-center align-middle">
                      {row.speakText && (
                        <button
                          type="button"
                          onClick={() => void speakGerman(row.speakText!, 0.9)}
                          aria-label={`Pronounce ${row.speakText}`}
                          className="sv-pill-btn mx-auto flex h-7 w-7 items-center justify-center rounded-full active:scale-90"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

interface GrammarLessonModalProps {
  chapter: GrammarChapter;
  progress: GrammarProgress | undefined;
  nextChapter: GrammarChapter | null;
  onClose: () => void;
  onSelectChapter: (chapterId: GrammarChapter['id']) => void;
  onOpenReference: () => void;
}

export const GrammarLessonModal: React.FC<GrammarLessonModalProps> = ({
  chapter,
  progress,
  nextChapter,
  onClose,
  onSelectChapter,
  onOpenReference,
}) => {
  const { giveAnswerFeedback, resetAnswerFeedback, comboCount, bestCombo } = useAnswerFeedback();
  const [showCelebration, setShowCelebration] = useState(false);
  const finishingTest = useRef(false);
  const [lessonTab, setLessonTab] = useState<'rules' | 'test'>('rules');
  useBackHandler(Boolean(chapter), onClose);
  const [isCompactHeader, setIsCompactHeader] = useState(false);

  // 10-question Mastery Test state
  const [qIndex, setQIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [finished, setFinished] = useState(false);

  const [mcqChoice, setMcqChoice] = useState<string | null>(null);
  const [clozeValue, setClozeValue] = useState('');
  const [reorderPicked, setReorderPicked] = useState<number[]>([]);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const clozeInputRef = useRef<HTMLInputElement | null>(null);

  const isStudied = Boolean(progress?.isStudied);
  const bestScore = progress?.bestScore ?? 0;
  const attempts = progress?.attempts ?? 0;
  const needsReview = attempts > 0 && bestScore < PASS_THRESHOLD;

  const question: MasteryQuestion | undefined = chapter.masteryTest[qIndex];
  const qType = question?.type ?? 'mcq';
  const totalQ = chapter.masteryTest.length;
  const finalScore = Math.round((correctCount / Math.max(1, totalQ)) * 100);
  const passed = finalScore >= PASS_THRESHOLD;

  // Reset scroll & test state whenever chapter switches
  useEffect(() => {
    resetAnswerFeedback();
    setLessonTab('rules');
    setIsCompactHeader(false);
    setQIndex(0);
    setCorrectCount(0);
    setMissedIds([]);
    setSubmitted(false);
    setIsCorrect(false);
    setShowCelebration(false);
    setFinished(false);
    setMcqChoice(null);
    setClozeValue('');
    setReorderPicked([]);
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [chapter.id, resetAnswerFeedback]);

  // Reset scroll cleanly when switching Rules <-> Mastery Test
  useEffect(() => {
    setIsCompactHeader(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [lessonTab]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    if (!isCompactHeader && top > 52) {
      setIsCompactHeader(true);
    } else if (isCompactHeader && top < 14) {
      setIsCompactHeader(false);
    }
  };

  const resetQuestionInputs = () => {
    setSubmitted(false);
    setIsCorrect(false);
    setMcqChoice(null);
    setClozeValue('');
    setReorderPicked([]);
  };

  const startMasteryTest = () => {
    resetAnswerFeedback();
    setQIndex(0);
    setCorrectCount(0);
    setMissedIds([]);
    setShowCelebration(false);
    setFinished(false);
    resetQuestionInputs();
    setLessonTab('test');
    scrollContainerRef.current?.scrollTo({ top: 0 });
  };

  const insertClozeChar = (ch: string) => {
    if (submitted) return;
    const el = clozeInputRef.current;
    if (!el) {
      setClozeValue((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? clozeValue.length;
    const end = el.selectionEnd ?? clozeValue.length;
    const next = clozeValue.slice(0, start) + ch + clozeValue.slice(end);
    setClozeValue(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };

  const handleCheckAnswer = async () => {
    if (!question || submitted) return;
    let right = false;
    let wrongAnswerLabel = '';

    if (qType === 'mcq') {
      right = mcqChoice === question.answer;
      wrongAnswerLabel = mcqChoice ?? '';
    } else if (qType === 'cloze') {
      const cleaned = clozeValue.trim().toLowerCase();
      const accepted = question.acceptedAnswers ?? [question.answer];
      right = accepted.some((a) => a.trim().toLowerCase() === cleaned);
      wrongAnswerLabel = clozeValue.trim() || '(blank)';
    } else if (qType === 'word-order') {
      const built = (reorderPicked.map((i) => question.words?.[i] ?? '')).join(' ');
      const target = (question.correctOrder ?? []).join(' ');
      right = built === target;
      wrongAnswerLabel = built;
    }

    setSubmitted(true);
    setIsCorrect(right);
    giveAnswerFeedback(right);

    if (right) {
      setCorrectCount((c) => c + 1);
      await recordMistakeCorrect({
        questionId: question.id,
        itemTitle: question.itemLabel,
        mistakeType: 'Grammar',
      });
    } else {
      setMissedIds((prev) => [...prev, question.id]);
      await logMistake({
        vocabId: null,
        itemTitle: question.itemLabel,
        mistakeType: 'Grammar',
        lastWrongAnswer: wrongAnswerLabel,
        correctAnswer: question.answer,
        chapterId: chapter.id,
        chapterRef: `${chapter.id.toUpperCase()} · ${chapter.title}`,
        questionId: question.id,
        prompt: question.prompt,
        explanation: question.explanation,
        grammarSubType: question.mistakeType,
      });
    }
  };

  const handleNextQuestion = async () => {
    if (qIndex + 1 < totalQ) {
      setQIndex((i) => i + 1);
      resetQuestionInputs();
      return;
    }

    if (finishingTest.current) return;
    finishingTest.current = true;
    try {
      await recordGrammarMasteryResult(chapter.id, finalScore, missedIds);
      await recordStudyActivity({
        minutesStudied: Math.max(3, Math.round(chapter.readingMinutes / 2)),
        reviewsCompleted: totalQ,
      });
      setFinished(true);
      setShowCelebration(true);
    } finally {
      finishingTest.current = false;
    }
  };

  const canSubmit =
    Boolean(question) &&
    !submitted &&
    ((qType === 'mcq' && mcqChoice !== null) ||
      (qType === 'cloze' && clozeValue.trim().length > 0) ||
      (qType === 'word-order' &&
        Boolean(question?.words) &&
        reorderPicked.length === question!.words!.length));

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center bg-[#f1efe9] sv-fullscreen-bg">
      <div className="flex h-full w-full max-w-md flex-col bg-paper pb-safe">
        {/* Slim Sticky Collapsing Header */}
        <header
          data-compact={isCompactHeader ? 'true' : 'false'}
          className={`sv-lesson-header shrink-0 px-4 transition-all duration-150 ${
            isCompactHeader
              ? 'pt-[calc(env(safe-area-inset-top,0px)+8px)] pb-2'
              : 'pt-safe pb-3'
          }`}
        >
          {isCompactHeader ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to Grammar"
                className="sv-pill-btn inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-extrabold active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <div className="min-w-0 flex-1 text-center">
                <p className="truncate text-xs font-extrabold sv-text-main">
                  <span className="mr-1.5 uppercase sv-text-accent">{chapter.id}</span>
                  {chapter.title}
                </p>
              </div>
              <span className="sv-surface-inset shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold sv-text-muted">
                {chapter.level}
              </span>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Back to Grammar"
                  className="sv-pill-btn inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold active:scale-95"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Grammar
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="sv-surface-inset inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold sv-text-muted">
                    <Clock className="h-3 w-3" />~{chapter.readingMinutes}m
                  </span>
                  {isStudied && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-extrabold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      Studied
                    </span>
                  )}
                  {needsReview && (
                    <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-extrabold text-amber-900">
                      Needs Review
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase ${getLevelStyle(chapter.level)}`}
                >
                  {chapter.id} · {chapter.level}
                </span>
                <span className="truncate text-[11px] font-bold sv-text-muted">
                  {chapter.germanTitle}
                </span>
                {bestScore > 0 && (
                  <span className="ml-auto rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                    Best {bestScore}%
                  </span>
                )}
              </div>

              <h2 className="font-editorial sv-lesson-title mt-1 text-lg font-bold leading-snug">
                {chapter.title}
              </h2>
            </>
          )}

          {/* One-Thumb Reachable Segmented Switcher */}
          <div
            className={`sv-drill-track grid grid-cols-2 gap-1 rounded-2xl border border-stone-200 bg-stone-100 p-1 ${
              isCompactHeader ? 'mt-2' : 'mt-3'
            }`}
          >
            <button
              type="button"
              onClick={() => setLessonTab('rules')}
              data-active={lessonTab === 'rules' ? 'true' : 'false'}
              className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                isCompactHeader ? 'py-1.5' : 'py-2'
              } ${
                lessonTab === 'rules'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-stone-600'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Grammar Rules
            </button>
            <button
              type="button"
              onClick={() => setLessonTab('test')}
              data-active={lessonTab === 'test' ? 'true' : 'false'}
              className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                isCompactHeader ? 'py-1.5' : 'py-2'
              } ${
                lessonTab === 'test'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-stone-600'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              Mastery Test ({totalQ})
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4"
        >
          {/* TAB 1: GRAMMAR RULES */}
          {lessonTab === 'rules' && (
            <div className="space-y-4 pb-8">
              {/* Chapter Summary */}
              <div className="sv-surface-inset rounded-2xl p-3.5 text-xs leading-relaxed sv-text-muted">
                <InlineRichText text={chapter.summary} />
              </div>

              {/* Color-Coded Formula Box */}
              <section className="sv-surface-card rounded-3xl p-4 shadow-xs">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-accent">
                    <Sparkles className="h-3.5 w-3.5" />
                    {chapter.formulaBox.title}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {chapter.formulaBox.tokens.map((tok, tIdx) =>
                    tok.role === 'neutral' ? (
                      <span
                        key={tIdx}
                        className="px-1 text-xs font-extrabold sv-text-muted"
                      >
                        {tok.label}
                      </span>
                    ) : (
                      <div
                        key={tIdx}
                        className={`${roleTokenClass(tok.role)} rounded-xl px-2.5 py-1.5 text-left`}
                      >
                        <p className="text-xs font-extrabold leading-tight">{tok.label}</p>
                        {tok.subLabel && (
                          <p className="mt-0.5 text-[10px] font-medium opacity-85 leading-tight">
                            {tok.subLabel}
                          </p>
                        )}
                      </div>
                    ),
                  )}
                </div>

                {chapter.formulaBox.exampleDe && (
                  <div className="sv-surface-inset mt-3 flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-xs font-bold leading-snug sv-text-main">
                        {chapter.formulaBox.exampleDe}
                      </p>
                      {chapter.formulaBox.exampleEn && (
                        <p className="mt-0.5 text-[11px] sv-text-muted">
                          {chapter.formulaBox.exampleEn}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void speakGerman(chapter.formulaBox.exampleDe!, 0.9)}
                      aria-label="Pronounce formula example"
                      className="sv-pill-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:scale-90"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </section>

              {/* Teaching Sections + Audio Examples */}
              {chapter.sections.map((sec) => (
                <section key={sec.id} className="sv-surface-card rounded-3xl p-4 shadow-xs">
                  <h3 className="font-editorial text-base font-bold sv-text-main">
                    <InlineRichText text={sec.heading} />
                  </h3>

                  <div className="mt-2 space-y-2 text-sm leading-relaxed sv-text-muted">
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx}>
                        <InlineRichText text={p} />
                      </p>
                    ))}
                  </div>

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {sec.bullets.map((b, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2 text-sm leading-relaxed sv-text-muted"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
                          <span>
                            <InlineRichText text={b} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.examples && sec.examples.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {sec.examples.map((ex, eIdx) => (
                        <div
                          key={eIdx}
                          className="sv-surface-inset flex items-start justify-between gap-2 rounded-2xl p-2.5"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {ex.caseTag && (
                                <span
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${caseBadgeClass(ex.caseTag)}`}
                                >
                                  {ex.caseTag}
                                </span>
                              )}
                              <span className="text-xs font-bold sv-text-main">{ex.de}</span>
                            </div>
                            <p className="mt-0.5 text-[11px] sv-text-muted">{ex.en}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void speakGerman(ex.de, 0.9)}
                            aria-label={`Pronounce ${ex.de}`}
                            className="sv-pill-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:scale-90"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))}

              {/* Interactive Grammar Tables */}
              {chapter.tables.map((tbl) => (
                <InteractiveGrammarTable key={tbl.id} table={tbl} />
              ))}

              {/* Achtung Tips (Common Mistakes) */}
              {chapter.achtungTips.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="px-1 text-xs font-extrabold uppercase tracking-wider sv-text-muted">
                    Achtung! Common Mistakes
                  </h3>
                  {chapter.achtungTips.map((tip) => (
                    <div
                      key={tip.id}
                      data-tone="warning"
                      className="sv-callout rounded-2xl p-3.5 text-xs leading-relaxed"
                    >
                      <div className="flex items-center gap-1.5 font-extrabold">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>
                          <InlineRichText text={tip.title} />
                        </span>
                      </div>
                      {tip.wrong && (
                        <p className="mt-1.5 opacity-90">
                          <span className="font-extrabold">✗ Avoid:</span> {tip.wrong}
                        </p>
                      )}
                      <p className="mt-0.5 font-semibold">
                        <span className="font-extrabold">✓ Correct:</span>{' '}
                        <InlineRichText text={tip.right} />
                      </p>
                      <p className="mt-1 opacity-90">
                        <InlineRichText text={tip.explanation} />
                      </p>
                    </div>
                  ))}
                </section>
              )}

              {/* Inline Quick Practice Engine */}
              <GrammarQuickPractice items={chapter.quickPractice} />

              {/* Offline Reference Shortcut */}
              <button
                type="button"
                onClick={onOpenReference}
                className="sv-ref-cta flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-extrabold transition active:scale-[0.98]"
              >
                <BookMarked className="h-4 w-4" />
                Open Offline Reference (Cases, 60 Verbs &amp; Prepositions)
              </button>

              {/* Action Footer */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => void toggleGrammarChapterStudied(chapter.id, !isStudied)}
                  data-read={isStudied ? 'true' : 'false'}
                  className="sv-mark-read-btn flex items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-extrabold transition active:scale-[0.98]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isStudied ? 'Chapter Studied ✓' : 'Mark Chapter Studied'}
                </button>

                <TactileButton
                  type="button"
                  onClick={startMasteryTest}
                  className="sv-primary-cta flex items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-extrabold shadow-xs transition"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Start {totalQ}-Question Mastery Test
                </TactileButton>
              </div>
            </div>
          )}

          {/* TAB 2: 10-QUESTION MASTERY TEST */}
          {lessonTab === 'test' && !finished && question && (
            <div className="space-y-4 pb-6">
              <div className="flex items-center justify-between text-[11px] font-bold sv-text-muted">
                <span className="uppercase tracking-wider">
                  {chapter.id} · {question.mistakeType}
                </span>
                <span>
                  {qIndex + 1} / {totalQ}
                </span>
              </div>

              <SessionProgress percent={100 * (qIndex + Number(submitted)) / Math.max(1, totalQ)} combo={comboCount} />

              <div className="sv-surface-card rounded-3xl p-5 shadow-xs">
                <p className="text-sm font-bold leading-snug sv-text-main">
                  <InlineRichText text={question.prompt} />
                </p>

                {qType === 'mcq' && question.options && (
                  <div className="mt-4 space-y-2.5">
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
                          answerOutcome={submitted && mcqChoice === opt ? isCorrect ? 'correct' : 'wrong' : undefined}
                          className="sv-quiz-opt w-full rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition"
                        >
                          {opt}
                        </TactileButton>
                      );
                    })}
                  </div>
                )}

                {qType === 'cloze' && (
                  <div className="mt-4 space-y-2.5">
                    <div className="sv-surface-inset rounded-2xl p-4 text-sm leading-relaxed sv-text-main">
                      {question.sentenceBefore && <span>{question.sentenceBefore} </span>}
                      <input
                        ref={clozeInputRef}
                        type="text"
                        disabled={submitted}
                        value={clozeValue}
                        onChange={(e) => setClozeValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && canSubmit) void handleCheckAnswer();
                        }}
                        placeholder={question.hint ?? 'Answer...'}
                        autoCapitalize="none"
                        autoCorrect="off"
                        className="sv-cloze-input my-1 inline-block w-36 rounded-xl px-3 py-1.5 text-center text-sm font-bold focus:outline-none"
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
                            onClick={() => insertClozeChar(ch)}
                            className="sv-pill-btn flex h-9 items-center justify-center rounded-xl text-sm font-extrabold active:scale-95"
                          >
                            {ch}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {qType === 'word-order' && question.words && (
                  <div className="mt-4 space-y-3">
                    <div className="sv-surface-inset min-h-[60px] rounded-2xl p-3">
                      {reorderPicked.length === 0 ? (
                        <p className="py-2 text-center text-xs sv-text-muted">
                          Tap chips below in order
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {reorderPicked.map((wIdx, pos) => (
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
                          ))}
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

                {submitted && (
                  <div
                    data-correct={isCorrect ? 'true' : 'false'}
                    data-answer-motion={qType === 'mcq' ? undefined : isCorrect ? 'correct' : 'wrong'}
                    className="sv-quiz-feedback mt-4 rounded-2xl p-3.5 text-xs leading-relaxed"
                  >
                    {qType !== 'mcq' && isCorrect && <AnswerBurst />}
                    <div className="flex items-center justify-between gap-2 font-extrabold">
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
                          Saved to Mistake Notebook
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 opacity-95">
                      <InlineRichText text={question.explanation} />
                    </p>
                  </div>
                )}
              </div>

              {!submitted ? (
                <TactileButton
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => void handleCheckAnswer()}
                  className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition disabled:opacity-40"
                >
                  Check Answer
                </TactileButton>
              ) : (
                <TactileButton
                  type="button"
                  onClick={() => void handleNextQuestion()}
                  className="sv-primary-cta w-full rounded-2xl py-4 text-sm font-bold shadow-xs transition"
                >
                  {qIndex + 1 < totalQ ? 'Next Question' : 'See Results'}
                </TactileButton>
              )}
            </div>
          )}

          {/* TEST RESULTS */}
          {lessonTab === 'test' && finished && (
            <div className="sv-surface-card rounded-3xl p-6 text-center shadow-xs">
              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                  passed
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="font-editorial mt-4 text-2xl font-bold sv-text-main">
                {finalScore}%
              </h3>
              <p className="mt-1 text-sm sv-text-muted">
                {correctCount} of {totalQ} correct.{' '}
                {passed
                  ? nextChapter
                    ? `${nextChapter.id.toUpperCase()} (${nextChapter.title}) is unlocked!`
                    : 'All available chapters mastered!'
                  : `Score ≥${PASS_THRESHOLD}% to clear "Needs Review" and unlock the next node.`}
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                {passed && nextChapter && (
                  <button
                    type="button"
                    onClick={() => onSelectChapter(nextChapter.id)}
                    className="sv-primary-cta w-full rounded-2xl py-3.5 text-sm font-bold active:scale-[0.98]"
                  >
                    Continue to {nextChapter.id.toUpperCase()}: {nextChapter.title}
                  </button>
                )}
                <TactileButton
                  type="button"
                  onClick={startMasteryTest}
                  className="sv-pill-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold"
                >
                  <RotateCcw className="h-4 w-4" />
                  Retake Test
                </TactileButton>
              </div>
            </div>
          )}
        </div>
      </div>
      {showCelebration && (
        <CelebrationScreen
          title="Mastery Test complete!"
          correct={correctCount}
          answered={totalQ}
          itemLabel="Questions Answered"
          itemCount={totalQ}
          bestCombo={bestCombo}
          onContinue={() => setShowCelebration(false)}
        />
      )}
    </div>,
    document.body,
  );
};
