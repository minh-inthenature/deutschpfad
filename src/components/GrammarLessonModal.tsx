import { TactileButton } from './ui/TactileButton';
import { useAnswerFeedback } from '../hooks/useAnswerFeedback';
import { CelebrationScreen } from './CelebrationScreen';
import { SessionProgress } from './ui/SessionProgress';
import { InteractiveSentence } from './InteractiveSentence';
import { GrammarQuestionCard } from './GrammarQuestionCard';
import { SaveToNoteButton } from './SaveToNoteButton';
import { buildGrammarChapterNoteDraft } from '../utils/notesHelpers';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBackHandler } from '../context/BackNavigationContext';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  Link2,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  logMistake,
  recordGrammarLastSection,
  recordGrammarMasteryResult,
  recordGrammarQuickPractice,
  recordMistakeCorrect,
  recordStudyActivity,
  toggleGrammarBookmark,
  toggleGrammarChapterStudied,
  type GrammarProgress,
} from '../db/database';
import { findGrammarChapter } from '../data/grammar';
import type {
  CaseTag,
  GrammarChapter,
  GrammarFormulaBox,
  GrammarTable,
  GrammaticalRole,
  MasteryQuestion,
} from '../types/grammar';
import { getLevelStyle, speakGerman } from '../utils/german';
import {
  analyzeMasteryResults,
  CHAPTER_PASS_THRESHOLD,
  getChapterStatus,
  getChapterStatusMeta,
  sampleMasteryTest,
  type MasteryTestAnalysis,
} from '../utils/grammarMastery';
import { InlineRichText } from './MarkdownRenderer';
import { GrammarQuickPractice } from './GrammarQuickPractice';

const CASE_FILTERS: ('All' | CaseTag)[] = ['All', 'Nom', 'Akk', 'Dat', 'Gen'];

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

function roleTokenClass(role?: GrammaticalRole): string {
  switch (role) {
    case 'subject':
      return 'sv-token-subject';
    case 'verb':
      return 'sv-token-verb';
    case 'object':
      return 'sv-token-object';
    case 'indirectObject':
      return 'sv-token-indirect';
    case 'article':
      return 'sv-token-article';
    case 'prep':
      return 'sv-token-prep';
    case 'case':
      return 'sv-token-case';
    case 'ending':
      return 'sv-token-ending';
    case 'clause':
      return 'sv-token-clause';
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

const FormulaCard: React.FC<{ box: GrammarFormulaBox }> = ({ box }) => (
  <section className="sv-surface-card rounded-3xl p-4 shadow-xs">
    <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-accent">
      <Sparkles className="h-3.5 w-3.5" />
      <span>{box.title}</span>
    </div>

    <div className="flex flex-wrap items-center gap-1.5">
      {box.tokens.map((tok, tIdx) =>
        tok.role === 'neutral' ? (
          <span key={tIdx} className="px-1 text-xs font-extrabold sv-text-muted">
            {tok.label}
          </span>
        ) : (
          <div
            key={tIdx}
            className={`${roleTokenClass(tok.role)} rounded-xl px-2.5 py-1.5 text-left`}
          >
            <p className="text-xs font-extrabold leading-tight">{tok.label}</p>
            {tok.subLabel && (
              <p className="mt-0.5 text-[10px] font-medium leading-tight opacity-85">
                {tok.subLabel}
              </p>
            )}
          </div>
        ),
      )}
    </div>

    {box.exampleDe && (
      <div className="sv-surface-inset mt-3 flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-xs font-bold leading-snug sv-text-main">
            <InteractiveSentence text={box.exampleDe} />
          </p>
          {box.exampleEn && (
            <p className="mt-0.5 text-[11px] sv-text-muted">{box.exampleEn}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => void speakGerman(box.exampleDe!, 0.9)}
          aria-label="Pronounce formula example"
          className="sv-pill-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full active:scale-90"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </button>
      </div>
    )}
  </section>
);

const InteractiveGrammarTable: React.FC<{ table: GrammarTable }> = ({ table }) => {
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
              onClick={() => {
                setHideEndings((prev) => !prev);
                setRevealedCells(new Set());
              }}
              data-active={hideEndings ? 'true' : 'false'}
              className="sv-test-toggle inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition active:scale-95"
            >
              {hideEndings ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {hideEndings ? 'Show' : 'Hide'}
            </button>
          </div>
        )}
      </div>

      {showCaseCol && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Case filter">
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
          Tap any <span className="font-extrabold">___</span> cell to reveal it.
        </p>
      )}

      <div className="sv-md-table-wrap mt-3 w-full max-w-full overflow-x-auto rounded-2xl border border-stone-200">
        <table className="sv-md-table w-full min-w-[280px] table-auto border-collapse text-left text-[11px] sm:text-xs">
          <thead className="sv-md-thead">
            <tr className="border-b border-stone-200 bg-stone-100/80">
              {showCaseCol && (
                <th className="w-12 px-2 py-2 align-top font-extrabold leading-tight">Case</th>
              )}
              {table.headers.map((hdr) => (
                <th key={hdr} className="px-2 py-2 align-top font-extrabold leading-tight">
                  {hdr}
                </th>
              ))}
              {hasAnyAudio && (
                <th className="w-8 px-1 py-2 text-center align-top font-extrabold" aria-label="Audio">
                  <Volume2 className="mx-auto h-3.5 w-3.5" />
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200/60">
            {table.rows.map((row, rIdx) => {
              const isSpotlight = caseFilter !== 'All' && row.caseTag === caseFilter;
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
                      <td key={cIdx} className="break-words px-2 py-2 align-middle leading-snug">
                        {isMasked ? (
                          <button
                            type="button"
                            onClick={() => toggleReveal(cellKey)}
                            aria-label={isRevealed ? `Hide ${cell}` : 'Reveal hidden form'}
                            data-revealed={isRevealed ? 'true' : 'false'}
                            className="sv-mask-cell rounded-lg px-1.5 py-1 text-left text-[11px] font-bold transition active:scale-95"
                          >
                            {isRevealed ? <InlineRichText text={cell} /> : '___'}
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

const TEST_SIZE = 10;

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
  const [quickRevision, setQuickRevision] = useState(false);
  const [isCompactHeader, setIsCompactHeader] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<string>('sec-objective');

  // Back button: from Test tab return to Rules; from Rules close modal
  useBackHandler(Boolean(chapter), onClose);
  useBackHandler(Boolean(chapter) && lessonTab === 'test', () => setLessonTab('rules'));

  // Dynamic Mastery Test sampling state
  const [sessionNonce, setSessionNonce] = useState(0);
  const [sessionQuestions, setSessionQuestions] = useState<MasteryQuestion[]>(() =>
    sampleMasteryTest(chapter, progress, TEST_SIZE, 0),
  );
  const [isRetryRound, setIsRetryRound] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [results, setResults] = useState<{ questionId: string; isCorrect: boolean }[]>([]);
  const [finished, setFinished] = useState(false);
  const [analysis, setAnalysis] = useState<MasteryTestAnalysis | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const isStudied = Boolean(progress?.isStudied);
  const isBookmarked = Boolean(progress?.bookmarked);
  const bestScore = progress?.bestScore ?? 0;
  const status = getChapterStatus(progress);
  const statusMeta = getChapterStatusMeta(status);

  const coreTables = useMemo(() => chapter.tables.filter((t) => !t.advanced), [chapter.tables]);
  const advancedTables = useMemo(() => chapter.tables.filter((t) => t.advanced), [chapter.tables]);
  const allFormulas = useMemo(
    () => (chapter.formulaBoxes && chapter.formulaBoxes.length > 0 ? chapter.formulaBoxes : [chapter.formulaBox]),
    [chapter.formulaBox, chapter.formulaBoxes],
  );

  // Reset state whenever chapter changes
  useEffect(() => {
    resetAnswerFeedback();
    setLessonTab('rules');
    setQuickRevision(false);
    setIsCompactHeader(false);
    setActiveAnchor(progress?.lastSectionId ?? 'sec-objective');
    setSessionNonce(0);
    setIsRetryRound(false);
    setSessionQuestions(sampleMasteryTest(chapter, progress, TEST_SIZE, 0));
    setQIndex(0);
    setResults([]);
    setFinished(false);
    setAnalysis(null);
    setShowCelebration(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id, resetAnswerFeedback]);

  useEffect(() => {
    setIsCompactHeader(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [lessonTab]);

  const scrollToAnchor = (anchorId: string) => {
    setActiveAnchor(anchorId);
    void recordGrammarLastSection(chapter.id, anchorId);
    const el = scrollContainerRef.current?.querySelector(`#${anchorId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpFromFeedback = (sectionId: string) => {
    setLessonTab('rules');
    setQuickRevision(false);
    window.setTimeout(() => {
      const target =
        scrollContainerRef.current?.querySelector(`#${sectionId}`) ??
        scrollContainerRef.current?.querySelector('#sec-patterns');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    if (!isCompactHeader && top > 52) {
      setIsCompactHeader(true);
    } else if (isCompactHeader && top < 14) {
      setIsCompactHeader(false);
    }
  };

  const startFreshTest = () => {
    const nextNonce = sessionNonce + 1;
    resetAnswerFeedback();
    setSessionNonce(nextNonce);
    setIsRetryRound(false);
    setSessionQuestions(sampleMasteryTest(chapter, progress, TEST_SIZE, nextNonce));
    setQIndex(0);
    setResults([]);
    setFinished(false);
    setAnalysis(null);
    setShowCelebration(false);
    setLessonTab('test');
    scrollContainerRef.current?.scrollTo({ top: 0 });
  };

  const startRetryIncorrect = (missed: MasteryQuestion[]) => {
    if (missed.length === 0) return;
    resetAnswerFeedback();
    setIsRetryRound(true);
    setSessionQuestions(missed);
    setQIndex(0);
    setResults([]);
    setFinished(false);
    setAnalysis(null);
    setShowCelebration(false);
    setLessonTab('test');
    scrollContainerRef.current?.scrollTo({ top: 0 });
  };

  const currentQuestion = sessionQuestions[qIndex];
  const totalQ = sessionQuestions.length;
  const correctCount = results.filter((r) => r.isCorrect).length;
  const finalScore = Math.round((correctCount / Math.max(1, totalQ)) * 100);
  const passed = finalScore >= CHAPTER_PASS_THRESHOLD;

  const handleAnswerSubmit = async ({
    isCorrect,
    wrongAnswerLabel,
  }: {
    isCorrect: boolean;
    wrongAnswerLabel: string;
  }) => {
    if (!currentQuestion) return null;
    giveAnswerFeedback(isCorrect);
    setResults((prev) => [...prev, { questionId: currentQuestion.id, isCorrect }]);

    if (isCorrect) {
      await recordMistakeCorrect({
        questionId: currentQuestion.id,
        itemTitle: currentQuestion.itemLabel,
        mistakeType: 'Grammar',
      });
      return null;
    }

    return logMistake({
      vocabId: null,
      itemTitle: currentQuestion.itemLabel,
      mistakeType: 'Grammar',
      lastWrongAnswer: wrongAnswerLabel,
      correctAnswer: currentQuestion.answer,
      chapterId: chapter.id,
      chapterRef: `${chapter.id.toUpperCase()} · ${chapter.title}`,
      questionId: currentQuestion.id,
      prompt: currentQuestion.prompt,
      explanation: currentQuestion.explanation,
      grammarSubType: currentQuestion.mistakeType,
    });
  };

  const handleNextQuestion = async () => {
    if (qIndex + 1 < totalQ) {
      setQIndex((i) => i + 1);
      scrollContainerRef.current?.scrollTo({ top: 0 });
      return;
    }

    if (finishingTest.current) return;
    finishingTest.current = true;
    try {
      const testAnalysis = analyzeMasteryResults(sessionQuestions, results);
      setAnalysis(testAnalysis);

      if (!isRetryRound) {
        await recordGrammarMasteryResult(
          chapter.id,
          finalScore,
          testAnalysis.missedQuestions.map((q) => q.id),
          {
            weakSubtopics: testAnalysis.weakSubtopics,
            recentQuestionIds: sessionQuestions.map((q) => q.id),
          },
        );
      }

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

  const navPills = useMemo(() => {
    const items: { id: string; label: string }[] = [{ id: 'sec-objective', label: 'Rule' }];
    if (!quickRevision) {
      if (chapter.intuition?.length) items.push({ id: 'sec-intuition', label: 'Why' });
      items.push({ id: 'sec-patterns', label: 'Patterns' });
      if (chapter.tables.length) items.push({ id: 'sec-tables', label: 'Tables' });
      if (chapter.contrastiveExamples?.length) items.push({ id: 'sec-compare', label: 'Compare' });
      if (chapter.achtungTips.length) items.push({ id: 'sec-mistakes', label: 'Mistakes' });
      if (chapter.exceptions?.length) items.push({ id: 'sec-exceptions', label: 'Exceptions' });
    }
    if (chapter.revisionSummary) items.push({ id: 'sec-summary', label: 'Summary' });
    if (chapter.quickPractice.length) items.push({ id: 'sec-drills', label: 'Drills' });
    return items;
  }, [chapter, quickRevision]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center bg-[#f1efe9] sv-fullscreen-bg">
      <div className="flex h-full w-full max-w-md flex-col bg-paper pb-safe">
        {/* Sticky Collapsing Header */}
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
              <p className="min-w-0 flex-1 truncate text-center text-xs font-extrabold sv-text-main">
                <span className="mr-1.5 uppercase sv-text-accent">{chapter.id}</span>
                {chapter.title}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <SaveToNoteButton
                  draft={buildGrammarChapterNoteDraft(chapter)}
                  size="sm"
                />
                <button
                  type="button"
                  onClick={() => void toggleGrammarBookmark(chapter.id)}
                  aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
                  className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
                >
                  <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current sv-text-accent' : ''}`} />
                </button>
              </div>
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
                  Grammar
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="sv-surface-inset inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold sv-text-muted">
                    <Clock className="h-3 w-3" />~{chapter.readingMinutes}m
                  </span>
                  {status !== 'unstarted' && (
                    <span
                      data-status={status}
                      className="sv-status-badge rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                    >
                      {statusMeta.label}
                    </span>
                  )}
                  <SaveToNoteButton
                    draft={buildGrammarChapterNoteDraft(chapter)}
                    size="sm"
                  />
                  <button
                    type="button"
                    onClick={() => void toggleGrammarBookmark(chapter.id)}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
                    className="sv-pill-btn flex h-8 w-8 items-center justify-center rounded-full active:scale-90"
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current sv-text-accent' : ''}`} />
                  </button>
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
                  <span className="ml-auto sv-surface-inset rounded-full px-2 py-0.5 text-[10px] font-extrabold sv-text-main">
                    Best {bestScore}%
                  </span>
                )}
              </div>

              <h2 className="font-editorial sv-lesson-title mt-1 text-lg font-bold leading-snug">
                {chapter.title}
              </h2>
            </>
          )}

          {/* Tab Switcher */}
          <div
            className={`sv-drill-track grid grid-cols-2 gap-1 rounded-2xl border border-stone-200 bg-stone-100 p-1 ${
              isCompactHeader ? 'mt-2' : 'mt-2.5'
            }`}
          >
            <button
              type="button"
              onClick={() => setLessonTab('rules')}
              data-active={lessonTab === 'rules' ? 'true' : 'false'}
              className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                isCompactHeader ? 'py-1.5' : 'py-2'
              } ${lessonTab === 'rules' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'}`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Rules
            </button>
            <button
              type="button"
              onClick={() => setLessonTab('test')}
              data-active={lessonTab === 'test' ? 'true' : 'false'}
              className={`sv-drill-tab flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                isCompactHeader ? 'py-1.5' : 'py-2'
              } ${lessonTab === 'test' ? 'bg-white text-slate-950 shadow-xs' : 'text-stone-600'}`}
            >
              <Play className="h-3.5 w-3.5" />
              Test (10 of {chapter.masteryTest.length})
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3.5"
        >
          {/* TAB 1: STANDARDIZED 10-PART LESSON */}
          {lessonTab === 'rules' && (
            <div className="space-y-4 pb-8">
              {/* In-Page Navigation + Quick Revision Toggle */}
              <div className="flex items-center gap-2">
                <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
                  {navPills.map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      data-active={activeAnchor === pill.id ? 'true' : 'false'}
                      onClick={() => scrollToAnchor(pill.id)}
                      className="sv-section-pill shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition active:scale-95"
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setQuickRevision((v) => !v)}
                  data-active={quickRevision ? 'true' : 'false'}
                  className="sv-test-toggle inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95"
                  title="Toggle Quick Revision Mode"
                >
                  <Zap className="h-3 w-3" />
                  {quickRevision ? 'Full' : 'Revise'}
                </button>
              </div>

              {/* 1 & 2. Learning Objective + Quick Rule */}
              <section id="sec-objective" className="sv-surface-card space-y-2.5 rounded-3xl p-4 shadow-xs">
                {chapter.learningObjective && (
                  <div className="flex items-start gap-2">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 sv-text-accent" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider sv-text-accent">
                        Learning Objective
                      </p>
                      <p className="mt-0.5 text-xs font-semibold leading-snug sv-text-main">
                        <InlineRichText text={chapter.learningObjective} />
                      </p>
                    </div>
                  </div>
                )}

                <div className="sv-surface-inset rounded-2xl p-3 text-xs leading-relaxed sv-text-main">
                  <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
                    Quick Rule
                  </p>
                  <p className="whitespace-pre-line">
                    <InlineRichText text={chapter.quickRule ?? chapter.summary} />
                  </p>
                </div>
              </section>

              {/* 3. Grammar Intuition */}
              {!quickRevision && chapter.intuition && chapter.intuition.length > 0 && (
                <section id="sec-intuition" className="sv-surface-card rounded-3xl p-4 shadow-xs">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider sv-text-accent">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Grammar Intuition
                  </div>
                  <div className="space-y-2 text-xs leading-relaxed sv-text-muted">
                    {chapter.intuition.map((p, i) => (
                      <p key={i}>
                        <InlineRichText text={p} />
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {/* 4. Visual Rule Patterns */}
              {!quickRevision && (
                <div id="sec-patterns" className="space-y-3">
                  {allFormulas.map((box, idx) => (
                    <FormulaCard key={idx} box={box} />
                  ))}
                </div>
              )}

              {/* Core Teaching Sections (tappable examples + audio) */}
              {!quickRevision &&
                chapter.sections.map((sec) => (
                  <section
                    key={sec.id}
                    id={sec.id}
                    className="sv-surface-card rounded-3xl p-4 shadow-xs"
                  >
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
                            className="flex items-start gap-2 text-xs leading-relaxed sv-text-muted"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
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
                                <span className="text-xs font-bold sv-text-main">
                                  <InteractiveSentence text={ex.de} />
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] sv-text-muted">{ex.en}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void speakGerman(ex.de, 0.9)}
                              aria-label={`Pronounce ${ex.de}`}
                              className="sv-pill-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full active:scale-90"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                ))}

              {/* 5. Reference Tables (core visible + advanced collapsible) */}
              {!quickRevision && chapter.tables.length > 0 && (
                <div id="sec-tables" className="space-y-3">
                  {coreTables.map((tbl) => (
                    <InteractiveGrammarTable key={tbl.id} table={tbl} />
                  ))}
                  {advancedTables.length > 0 && (
                    <details className="sv-disclosure">
                      <summary className="flex items-center justify-between gap-2 px-4 py-3 text-xs font-extrabold sv-text-main">
                        <span>More Reference Tables ({advancedTables.length})</span>
                        <ChevronDown className="sv-disclosure-chevron h-4 w-4 sv-text-muted" />
                      </summary>
                      <div className="space-y-3 px-3 pb-3">
                        {advancedTables.map((tbl) => (
                          <InteractiveGrammarTable key={tbl.id} table={tbl} />
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              )}

              {/* 6. Contrastive Examples */}
              {!quickRevision &&
                chapter.contrastiveExamples &&
                chapter.contrastiveExamples.length > 0 && (
                  <section id="sec-compare" className="space-y-3">
                    <h3 className="px-1 text-xs font-extrabold uppercase tracking-wider sv-text-muted">
                      Contrastive Examples
                    </h3>
                    {chapter.contrastiveExamples.map((pair) => (
                      <div key={pair.id} className="sv-surface-card space-y-2.5 rounded-3xl p-4 shadow-xs">
                        {pair.title && (
                          <p className="text-xs font-extrabold sv-text-main">{pair.title}</p>
                        )}
                        <div className="space-y-2">
                          {pair.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="sv-surface-inset flex items-start justify-between gap-2 rounded-2xl p-2.5"
                            >
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-y-1 text-xs font-bold leading-snug sv-text-main">
                                  {item.spans.map((sp, sIdx) =>
                                    sp.role ? (
                                      <span
                                        key={sIdx}
                                        className={`${roleTokenClass(sp.role)} mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.5`}
                                      >
                                        <span>{sp.text}</span>
                                        {sp.tag && <span className="sv-role-tag">{sp.tag}</span>}
                                      </span>
                                    ) : (
                                      <React.Fragment key={sIdx}>{sp.text}</React.Fragment>
                                    ),
                                  )}
                                </p>
                                <p className="mt-1 text-[11px] sv-text-muted">{item.en}</p>
                                {item.vi && (
                                  <p className="mt-0.5 text-[11px] italic sv-text-muted opacity-85">
                                    VI: {item.vi}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => void speakGerman(item.rawDe, 0.9)}
                                aria-label={`Pronounce ${item.rawDe}`}
                                className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs leading-relaxed sv-text-muted">
                          <InlineRichText text={pair.deltaExplanation} />
                        </p>
                      </div>
                    ))}
                  </section>
                )}

              {/* 7. Common Mistakes (Achtung!) */}
              {!quickRevision && chapter.achtungTips.length > 0 && (
                <section id="sec-mistakes" className="space-y-2.5">
                  <h3 className="px-1 text-xs font-extrabold uppercase tracking-wider sv-text-muted">
                    Common Mistakes
                  </h3>
                  {chapter.achtungTips.map((tip) => (
                    <div
                      key={tip.id}
                      data-tone="warning"
                      className="sv-callout rounded-2xl p-3.5 text-xs leading-relaxed"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5 font-extrabold">
                        <span className="flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          <span>
                            <InlineRichText text={tip.title} />
                          </span>
                        </span>
                        {tip.ruleTag && (
                          <span className="rounded-md border border-current/25 px-1.5 py-0.5 text-[9px] font-extrabold uppercase">
                            {tip.ruleTag}
                          </span>
                        )}
                      </div>
                      {tip.wrong && (
                        <p className="mt-1.5 opacity-90">
                          <span className="font-extrabold">✗</span> {tip.wrong}
                        </p>
                      )}
                      <p className="mt-0.5 font-semibold">
                        <span className="font-extrabold">✓</span>{' '}
                        <InlineRichText text={tip.right} />
                      </p>
                      <p className="mt-1 opacity-90">
                        <InlineRichText text={tip.explanation} />
                      </p>
                    </div>
                  ))}
                </section>
              )}

              {/* 8. Exceptions & Important Nuances (Collapsible Progressive Disclosure) */}
              {!quickRevision && chapter.exceptions && chapter.exceptions.length > 0 && (
                <div id="sec-exceptions">
                  <details className="sv-disclosure">
                    <summary className="flex items-center justify-between gap-2 px-4 py-3.5 text-xs font-extrabold sv-text-main">
                      <span>Exceptions &amp; Nuances ({chapter.exceptions.length})</span>
                      <ChevronDown className="sv-disclosure-chevron h-4 w-4 sv-text-muted" />
                    </summary>
                    <div className="space-y-3 border-t border-stone-200/40 px-4 py-3 text-xs leading-relaxed">
                      {chapter.exceptions.map((exc) => (
                        <div key={exc.id} className="sv-surface-inset space-y-1 rounded-2xl p-3">
                          <p className="font-extrabold sv-text-main">{exc.title}</p>
                          <p className="font-semibold sv-text-accent">
                            <InlineRichText text={exc.summary} />
                          </p>
                          <p className="sv-text-muted">
                            <InlineRichText text={exc.details} />
                          </p>
                          {exc.examples && exc.examples.length > 0 && (
                            <div className="mt-1.5 space-y-1 pt-1">
                              {exc.examples.map((ex, i) => (
                                <div key={i} className="flex items-center justify-between gap-2">
                                  <span className="min-w-0">
                                    <strong className="sv-text-main">
                                      <InteractiveSentence text={ex.de} />
                                    </strong>{' '}
                                    <span className="sv-text-muted">— {ex.en}</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => void speakGerman(ex.de, 0.9)}
                                    aria-label={`Pronounce ${ex.de}`}
                                    className="sv-pill-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full active:scale-90"
                                  >
                                    <Volume2 className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )}

              {/* 9. Chapter Revision Summary Sheet */}
              {chapter.revisionSummary && (
                <section id="sec-summary" className="sv-surface-card rounded-3xl p-4 shadow-xs">
                  <h3 className="font-editorial text-base font-bold sv-text-main">
                    Revision Sheet
                  </h3>
                  <div className="mt-2.5 space-y-3 text-xs leading-relaxed">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider sv-text-accent">
                        Core Rules
                      </p>
                      <ul className="mt-1 space-y-1 sv-text-main">
                        {chapter.revisionSummary.coreRules.map((r, i) => (
                          <li key={i}>
                            • <InlineRichText text={r} />
                          </li>
                        ))}
                      </ul>
                    </div>

                    {chapter.revisionSummary.patterns.length > 0 && (
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
                          Key Patterns
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {chapter.revisionSummary.patterns.map((pat, i) => (
                            <span key={i} className="sv-surface-inset rounded-lg px-2 py-1 font-semibold sv-text-main">
                              <InlineRichText text={pat} />
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {chapter.revisionSummary.exceptions.length > 0 && (
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
                          Watch Out
                        </p>
                        <ul className="mt-1 space-y-1 sv-text-muted">
                          {chapter.revisionSummary.exceptions.map((e, i) => (
                            <li key={i}>
                              • <InlineRichText text={e} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {chapter.revisionSummary.keyExamples.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
                          Key Examples
                        </p>
                        {chapter.revisionSummary.keyExamples.map((ex, i) => (
                          <div
                            key={i}
                            className="sv-surface-inset flex items-center justify-between gap-2 rounded-xl px-2.5 py-2"
                          >
                            <div className="min-w-0">
                              <p className="font-bold sv-text-main">
                                <InteractiveSentence text={ex.de} />
                              </p>
                              <p className="text-[11px] sv-text-muted">{ex.en}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void speakGerman(ex.de, 0.9)}
                              aria-label={`Pronounce ${ex.de}`}
                              className="sv-pill-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:scale-90"
                            >
                              <Volume2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 10. Related Grammar & Prerequisites */}
              {chapter.relatedChapters && chapter.relatedChapters.length > 0 && (
                <details className="sv-disclosure" open={quickRevision}>
                  <summary className="flex items-center justify-between gap-2 px-4 py-3 text-xs font-extrabold sv-text-main">
                    <span className="inline-flex items-center gap-1.5">
                      <Link2 className="h-3.5 w-3.5 sv-text-accent" />
                      Related Grammar ({chapter.relatedChapters.length})
                    </span>
                    <ChevronDown className="sv-disclosure-chevron h-4 w-4 sv-text-muted" />
                  </summary>
                  <div className="space-y-2 border-t border-stone-200/40 px-3 py-3">
                    {chapter.relatedChapters.map((rel) => {
                      const target = findGrammarChapter(rel.id);
                      if (!target) return null;
                      return (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectChapter(target.id)}
                          className="sv-surface-inset flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left transition active:scale-[0.99]"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold uppercase sv-text-accent">
                              {rel.relation} · {target.id.toUpperCase()} ({target.level})
                            </span>
                            <p className="truncate text-xs font-bold sv-text-main">
                              {target.title}
                            </p>
                            {rel.note && (
                              <p className="truncate text-[11px] sv-text-muted">{rel.note}</p>
                            )}
                          </div>
                          <ArrowLeft className="h-3.5 w-3.5 shrink-0 rotate-180 sv-text-muted" />
                        </button>
                      );
                    })}
                  </div>
                </details>
              )}

              {/* Inline Quick Practice Engine */}
              <div id="sec-drills">
                <GrammarQuickPractice
                  items={chapter.quickPractice}
                  onSolvedCountChange={(count) => void recordGrammarQuickPractice(chapter.id, count)}
                />
              </div>

              {/* Offline Reference Shortcut */}
              <button
                type="button"
                onClick={onOpenReference}
                className="sv-ref-cta flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-extrabold transition active:scale-[0.98]"
              >
                <BookMarked className="h-4 w-4" />
                Open Offline Grammar Handbook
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
                  {isStudied ? 'Studied ✓' : 'Mark Studied'}
                </button>

                <TactileButton
                  type="button"
                  onClick={startFreshTest}
                  className="sv-primary-cta flex items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-extrabold shadow-xs transition"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Start 10-Q Mastery Test
                </TactileButton>
              </div>
            </div>
          )}

          {/* TAB 2: SAMPLED 10-QUESTION MASTERY TEST */}
          {lessonTab === 'test' && !finished && currentQuestion && (
            <div className="space-y-3 pb-6">
              <div className="flex items-center justify-between text-[11px] font-bold sv-text-muted">
                <span className="uppercase tracking-wider">
                  {isRetryRound ? 'Retry Missed' : `${chapter.id} Mastery Test`}
                  {currentQuestion.subtopic ? ` · ${currentQuestion.subtopic}` : ''}
                </span>
                <span>
                  {qIndex + 1} / {totalQ}
                </span>
              </div>

              <SessionProgress
                percent={(100 * (results.length)) / Math.max(1, totalQ)}
                combo={comboCount}
              />

              <GrammarQuestionCard
                key={`${sessionNonce}-${isRetryRound ? 'r' : 'm'}-${currentQuestion.id}`}
                chapter={chapter}
                question={currentQuestion}
                interactivePrompt
                isWeakPriority={Boolean(progress?.missedQuestionIds?.includes(currentQuestion.id))}
                nextLabel={qIndex + 1 < totalQ ? 'Next Question' : 'See Results'}
                onSubmitAnswer={handleAnswerSubmit}
                onNext={() => void handleNextQuestion()}
                onJumpToSection={handleJumpFromFeedback}
              />
            </div>
          )}

          {/* TEST RESULTS & WEAK CONCEPT ANALYSIS */}
          {lessonTab === 'test' && finished && (
            <div className="space-y-4 pb-8">
              <div className="sv-surface-card rounded-3xl p-6 text-center shadow-xs">
                <div
                  className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                    passed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  <Trophy className="h-7 w-7" />
                </div>
                <h3 className="font-editorial mt-3 text-3xl font-bold sv-text-main">
                  {finalScore}%
                </h3>
                <p className="mt-1 text-sm sv-text-muted">
                  {correctCount} of {totalQ} correct.{' '}
                  {isRetryRound
                    ? 'Focused retry round complete!'
                    : passed
                      ? 'Chapter mastered (≥80%)!'
                      : `Aim for ≥${CHAPTER_PASS_THRESHOLD}% to reach Mastered status.`}
                </p>

                {/* Subtopic Diagnostics */}
                {analysis && analysis.breakdown.length > 0 && (
                  <div className="mt-5 space-y-2 text-left">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider sv-text-muted">
                      Topic Breakdown
                    </p>
                    {analysis.breakdown.map((row) => (
                      <div
                        key={row.subtopic}
                        className="sv-surface-inset flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold sv-text-main">{row.label}</p>
                          <p className="text-[10px] sv-text-muted">
                            {row.correct}/{row.total} correct
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              row.accuracy >= 80
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-amber-50 text-amber-900'
                            }`}
                          >
                            {row.accuracy}%
                          </span>
                          {row.accuracy < 80 && row.sectionId && (
                            <button
                              type="button"
                              onClick={() => handleJumpFromFeedback(row.sectionId!)}
                              className="text-[10px] font-extrabold sv-text-accent underline"
                            >
                              Revise
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2.5">
                  {analysis && analysis.missedQuestions.length > 0 && (
                    <TactileButton
                      type="button"
                      onClick={() => startRetryIncorrect(analysis.missedQuestions)}
                      className="sv-primary-cta w-full rounded-2xl py-3.5 text-sm font-bold"
                    >
                      Retry Incorrect ({analysis.missedQuestions.length})
                    </TactileButton>
                  )}

                  {passed && nextChapter && (
                    <button
                      type="button"
                      onClick={() => onSelectChapter(nextChapter.id)}
                      className={`${
                        analysis && analysis.missedQuestions.length > 0
                          ? 'sv-pill-btn'
                          : 'sv-primary-cta'
                      } w-full rounded-2xl py-3.5 text-sm font-bold active:scale-[0.98]`}
                    >
                      Next: {nextChapter.id.toUpperCase()} · {nextChapter.title}
                    </button>
                  )}

                  <TactileButton
                    type="button"
                    onClick={startFreshTest}
                    className="sv-pill-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold"
                  >
                    <RotateCcw className="h-4 w-4" />
                    New 10-Question Test
                  </TactileButton>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {showCelebration && (
        <CelebrationScreen
          title={isRetryRound ? 'Retry complete!' : 'Mastery Test complete!'}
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
