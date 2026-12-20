import type { GrammarProgress } from '../db/database';
import type { GrammarChapter, MasteryQuestion } from '../types/grammar';
import { validateGermanSentence, type SentenceValidationFeedback } from './sentenceValidator';

export type ChapterStatus = 'unstarted' | 'opened' | 'studied' | 'practiced' | 'mastered';

export const CHAPTER_PASS_THRESHOLD = 80;

function countWords(text?: string): number {
  if (!text) return 0;
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

/**
 * Estimates learner reading time in minutes from actual chapter content.
 * Uses ~135 learner words/min + 0.5m per interactive table, clamped to 3–15 minutes.
 */
export function estimateReadingMinutes(chapter: GrammarChapter): number {
  let words = 0;
  words += countWords(chapter.summary);
  words += countWords(chapter.learningObjective);
  words += countWords(chapter.quickRule);
  for (const p of chapter.intuition ?? []) words += countWords(p);

  for (const sec of chapter.sections) {
    words += countWords(sec.heading);
    for (const p of sec.paragraphs) words += countWords(p);
    for (const b of sec.bullets ?? []) words += countWords(b);
    for (const ex of sec.examples ?? []) {
      words += countWords(ex.de) + countWords(ex.en);
    }
  }

  for (const pair of chapter.contrastiveExamples ?? []) {
    words += countWords(pair.title) + countWords(pair.deltaExplanation);
    for (const item of pair.items) {
      words += countWords(item.rawDe) + countWords(item.en) + countWords(item.vi);
    }
  }

  for (const tip of chapter.achtungTips) {
    words += countWords(tip.title) + countWords(tip.wrong) + countWords(tip.right) + countWords(tip.explanation);
  }

  for (const exc of chapter.exceptions ?? []) {
    words += countWords(exc.title) + countWords(exc.summary) + countWords(exc.details);
    for (const ex of exc.examples ?? []) {
      words += countWords(ex.de) + countWords(ex.en);
    }
  }

  if (chapter.revisionSummary) {
    for (const r of chapter.revisionSummary.coreRules) words += countWords(r);
    for (const p of chapter.revisionSummary.patterns) words += countWords(p);
    for (const e of chapter.revisionSummary.exceptions) words += countWords(e);
    for (const ex of chapter.revisionSummary.keyExamples) {
      words += countWords(ex.de) + countWords(ex.en);
    }
  }

  let tableWords = 0;
  for (const tbl of chapter.tables) {
    tableWords += countWords(tbl.title) + countWords(tbl.subtitle);
    for (const row of tbl.rows) {
      for (const cell of row.cells) tableWords += countWords(cell);
    }
  }

  const rawMinutes = words / 135 + tableWords / 180 + chapter.tables.length * 0.45;
  return Math.max(3, Math.min(15, Math.round(rawMinutes)));
}

/**
 * Distinguishes between Opened, Studied, Practiced, and Mastered without
 * changing the established >=80% mastery definition.
 */
export function getChapterStatus(progress?: GrammarProgress): ChapterStatus {
  if (!progress) return 'unstarted';
  if ((progress.bestScore ?? 0) >= CHAPTER_PASS_THRESHOLD) return 'mastered';
  if ((progress.attempts ?? 0) > 0 || (progress.quickPracticeCompleted ?? 0) > 0) return 'practiced';
  if (progress.isStudied) return 'studied';
  if ((progress.lastReadAt ?? 0) > 0) return 'opened';
  return 'unstarted';
}

export function getChapterStatusMeta(status: ChapterStatus): {
  label: string;
  tone: 'neutral' | 'opened' | 'studied' | 'practiced' | 'mastered';
} {
  switch (status) {
    case 'mastered':
      return { label: 'Mastered', tone: 'mastered' };
    case 'practiced':
      return { label: 'Practiced', tone: 'practiced' };
    case 'studied':
      return { label: 'Studied', tone: 'studied' };
    case 'opened':
      return { label: 'Opened', tone: 'opened' };
    default:
      return { label: 'New', tone: 'neutral' };
  }
}

function normalizeTokenText(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?;:]+$/g, '')
    .trim()
    .toLowerCase();
}

export interface GrammarEvaluationResult {
  isCorrect: boolean;
  normalizedUserAnswer: string;
  wrongReason?: string;
  sentenceFeedback?: SentenceValidationFeedback;
}

/**
 * Evaluates all 9 grammar exercise types accurately, supporting valid
 * alternative answers, multiple valid word orders, and rich error diagnostics.
 */
export function evaluateGrammarAnswer(
  question: MasteryQuestion,
  userResponse: string | string[],
): GrammarEvaluationResult {
  const qType = question.type ?? 'mcq';

  if (qType === 'mcq' || qType === 'case-id' || qType === 'reasoning') {
    const chosen = typeof userResponse === 'string' ? userResponse : userResponse.join(' ');
    const isCorrect = chosen === question.answer;
    return {
      isCorrect,
      normalizedUserAnswer: chosen,
      wrongReason: !isCorrect ? question.distractorReasons?.[chosen] : undefined,
    };
  }

  if (qType === 'word-order') {
    const builtTokens = Array.isArray(userResponse)
      ? userResponse
      : userResponse.trim().split(/\s+/).filter(Boolean);
    const builtJoined = builtTokens.join(' ');
    const normBuilt = normalizeTokenText(builtJoined);

    const validOrders: string[][] = [
      ...(question.correctOrder ? [question.correctOrder] : []),
      ...(question.acceptedOrders ?? []),
    ];
    const isCorrect = validOrders.some(
      (order) => normalizeTokenText(order.join(' ')) === normBuilt,
    );

    const targetSentence = (question.correctOrder ?? []).join(' ') || question.answer;
    const altSentences = (question.acceptedOrders ?? []).map((o) => o.join(' '));
    const sentenceFeedback = isCorrect
      ? undefined
      : validateGermanSentence(builtJoined, targetSentence, altSentences);

    return {
      isCorrect,
      normalizedUserAnswer: builtJoined,
      sentenceFeedback,
    };
  }

  if (qType === 'cloze' || qType === 'conjugation') {
    const raw = (typeof userResponse === 'string' ? userResponse : userResponse.join(' '))
      .trim()
      .replace(/\s+/g, ' ');
    const cleaned = raw.toLowerCase();
    const accepted = [question.answer, ...(question.acceptedAnswers ?? [])];
    const isCorrect = accepted.some((a) => a.trim().replace(/\s+/g, ' ').toLowerCase() === cleaned);
    return {
      isCorrect,
      normalizedUserAnswer: raw || '(blank)',
      wrongReason: !isCorrect
        ? `Check spelling, umlauts (ä/ö/ü/ß), and verb/case endings for "${question.ruleName ?? question.mistakeType}".`
        : undefined,
    };
  }

  // error-correction, transformation, translation
  const raw = (typeof userResponse === 'string' ? userResponse : userResponse.join(' ')).trim();
  const feedback = validateGermanSentence(
    raw,
    question.answer,
    question.acceptedAnswers ?? [],
  );
  // Also allow relaxed punctuation/trailing period case-sensitive check
  let isCorrect = feedback.isCorrect;
  if (!isCorrect && question.acceptedAnswers && question.acceptedAnswers.length > 0) {
    const normRaw = normalizeTokenText(raw);
    const matchesAlt = [question.answer, ...question.acceptedAnswers].some(
      (ans) => normalizeTokenText(ans) === normRaw,
    );
    if (matchesAlt) {
      isCorrect = true;
    }
  }
  return {
    isCorrect,
    normalizedUserAnswer: raw || '(blank)',
    sentenceFeedback: feedback,
  };
}

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = Math.abs(seed) + 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Samples a balanced, difficulty-ordered 10-question Mastery Test from a chapter's
 * expanded question bank:
 * 1. Prioritizes up to 3 previously missed questions
 * 2. Deprioritizes recently seen questions so retakes feel fresh
 * 3. Balances across unique subtopics & diversifies exercise types
 * 4. Orders final questions by difficulty (1 -> 2 -> 3)
 */
export function sampleMasteryTest(
  chapter: GrammarChapter,
  progress?: GrammarProgress,
  count = 10,
  sessionNonce = 0,
): MasteryQuestion[] {
  const bank = chapter.masteryTest;
  if (bank.length <= count) {
    return [...bank].sort((a, b) => (a.difficulty ?? 2) - (b.difficulty ?? 2));
  }

  const seed =
    chapter.orderIndex * 97 +
    (progress?.attempts ?? 0) * 31 +
    sessionNonce * 131 +
    (Date.now() % 10000);

  const missedSet = new Set(progress?.missedQuestionIds ?? []);
  const recentSet = new Set(progress?.recentQuestionIds ?? []);
  const weakSubtopicSet = new Set(progress?.weakSubtopics ?? []);

  const missedPool = deterministicShuffle(
    bank.filter((q) => missedSet.has(q.id)),
    seed + 3,
  );
  const weakFreshPool = deterministicShuffle(
    bank.filter(
      (q) =>
        !missedSet.has(q.id) &&
        !recentSet.has(q.id) &&
        q.subtopic !== undefined &&
        weakSubtopicSet.has(q.subtopic),
    ),
    seed + 7,
  );
  const freshPool = deterministicShuffle(
    bank.filter((q) => !missedSet.has(q.id) && !recentSet.has(q.id)),
    seed + 11,
  );
  const recentPool = deterministicShuffle(
    bank.filter((q) => !missedSet.has(q.id) && recentSet.has(q.id)),
    seed + 17,
  );

  const picked: MasteryQuestion[] = [];
  const usedIds = new Set<string>();
  const subtopicCounts = new Map<string, number>();
  const typeCounts = new Map<string, number>();

  const tryPick = (q: MasteryQuestion, maxPerSubtopic: number, maxPerType: number) => {
    if (picked.length >= count || usedIds.has(q.id)) return false;
    const st = q.subtopic ?? 'general';
    const tp = q.type ?? 'mcq';
    if ((subtopicCounts.get(st) ?? 0) >= maxPerSubtopic) return false;
    if ((typeCounts.get(tp) ?? 0) >= maxPerType) return false;
    picked.push(q);
    usedIds.add(q.id);
    subtopicCounts.set(st, (subtopicCounts.get(st) ?? 0) + 1);
    typeCounts.set(tp, (typeCounts.get(tp) ?? 0) + 1);
    return true;
  };

  // Up to 3 previously missed questions
  for (const q of missedPool) {
    if (picked.length >= 3) break;
    tryPick(q, 2, 3);
  }

  // Fill with fresh weak-subtopic questions first
  for (const q of weakFreshPool) {
    tryPick(q, 2, 4);
  }

  // Balance subtopics (1 per subtopic, diverse exercise types)
  for (const q of freshPool) {
    tryPick(q, 1, 4);
  }

  // Second pass relaxing subtopic cap while keeping exercise diversity
  for (const q of freshPool) {
    tryPick(q, 3, 5);
  }

  // Third pass from recent pool if bank needed more
  for (const q of recentPool) {
    tryPick(q, 3, 6);
  }

  // Final safety pass
  for (const q of [...freshPool, ...recentPool, ...missedPool]) {
    if (picked.length >= count) break;
    if (!usedIds.has(q.id)) {
      picked.push(q);
      usedIds.add(q.id);
    }
  }

  return picked.sort((a, b) => (a.difficulty ?? 2) - (b.difficulty ?? 2));
}

export interface SubtopicAnalysis {
  subtopic: string;
  label: string;
  correct: number;
  total: number;
  accuracy: number;
  sectionId?: string;
}

export interface MasteryTestAnalysis {
  breakdown: SubtopicAnalysis[];
  weakSubtopics: string[];
  missedQuestions: MasteryQuestion[];
}

export function formatSubtopicLabel(subtopic: string): string {
  return subtopic
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function analyzeMasteryResults(
  questions: MasteryQuestion[],
  results: { questionId: string; isCorrect: boolean }[],
): MasteryTestAnalysis {
  const resultMap = new Map(results.map((r) => [r.questionId, r.isCorrect]));
  const buckets = new Map<string, { correct: number; total: number; sectionId?: string }>();
  const missedQuestions: MasteryQuestion[] = [];

  for (const q of questions) {
    const ok = Boolean(resultMap.get(q.id));
    if (!ok) missedQuestions.push(q);
    const key = q.subtopic ?? q.mistakeType ?? 'core';
    const prev = buckets.get(key) ?? { correct: 0, total: 0, sectionId: q.sectionId };
    buckets.set(key, {
      correct: prev.correct + (ok ? 1 : 0),
      total: prev.total + 1,
      sectionId: prev.sectionId ?? q.sectionId,
    });
  }

  const breakdown: SubtopicAnalysis[] = Array.from(buckets.entries())
    .map(([subtopic, stats]) => ({
      subtopic,
      label: formatSubtopicLabel(subtopic),
      correct: stats.correct,
      total: stats.total,
      accuracy: Math.round((stats.correct / Math.max(1, stats.total)) * 100),
      sectionId: stats.sectionId,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);

  const weakSubtopics = breakdown
    .filter((b) => b.accuracy < CHAPTER_PASS_THRESHOLD)
    .map((b) => b.subtopic);

  return { breakdown, weakSubtopics, missedQuestions };
}

export interface MixedRevisionItem {
  uid: string;
  chapter: GrammarChapter;
  question: MasteryQuestion;
  isWeak: boolean;
}

/**
 * Builds a 10-question Mixed Revision or Weak Concepts deck across studied chapters.
 */
export function buildMixedRevisionDeck(
  chapters: GrammarChapter[],
  progressMap: Map<string, GrammarProgress>,
  mode: 'mixed' | 'weak',
  count = 10,
): { items: MixedRevisionItem[]; usedFallback: boolean } {
  const eligible = chapters.filter((ch) => {
    const p = progressMap.get(ch.id);
    if (!p) return false;
    return p.isStudied || p.attempts > 0 || (p.quickPracticeCompleted ?? 0) > 0;
  });

  const usedFallback = eligible.length === 0;
  const sourceChapters = usedFallback ? chapters.slice(0, 6) : eligible;
  const seed = Date.now() % 100000;

  if (mode === 'weak') {
    const weakItems: MixedRevisionItem[] = [];
    for (const ch of sourceChapters) {
      const p = progressMap.get(ch.id);
      const missedSet = new Set(p?.missedQuestionIds ?? []);
      const weakSubs = new Set(p?.weakSubtopics ?? []);
      const isWeakChapter = (p?.bestScore ?? 0) < CHAPTER_PASS_THRESHOLD;

      for (const q of ch.masteryTest) {
        if (
          missedSet.has(q.id) ||
          (q.subtopic && weakSubs.has(q.subtopic)) ||
          (isWeakChapter && p && p.attempts > 0)
        ) {
          weakItems.push({
            uid: `weak:${ch.id}:${q.id}`,
            chapter: ch,
            question: q,
            isWeak: true,
          });
        }
      }
    }

    const prioritized = deterministicShuffle(weakItems, seed);
    if (prioritized.length > 0) {
      // Spread across chapters first
      const out: MixedRevisionItem[] = [];
      const seenQ = new Set<string>();
      const chCount = new Map<string, number>();
      for (const item of prioritized) {
        if (out.length >= count) break;
        if ((chCount.get(item.chapter.id) ?? 0) >= 2) continue;
        out.push(item);
        seenQ.add(item.uid);
        chCount.set(item.chapter.id, (chCount.get(item.chapter.id) ?? 0) + 1);
      }
      for (const item of prioritized) {
        if (out.length >= count) break;
        if (seenQ.has(item.uid)) continue;
        out.push(item);
      }
      return { items: out, usedFallback };
    }
  }

  // Mixed mode (or weak fallback if zero weak items)
  const shuffledChapters = deterministicShuffle(sourceChapters, seed);
  const picked: MixedRevisionItem[] = [];
  const usedIds = new Set<string>();

  for (let round = 0; round < 3 && picked.length < count; round++) {
    for (const ch of shuffledChapters) {
      if (picked.length >= count) break;
      const p = progressMap.get(ch.id);
      const qPool = deterministicShuffle(ch.masteryTest, seed + ch.orderIndex * 19 + round);
      const nextQ = qPool.find((q) => !usedIds.has(`${ch.id}:${q.id}`));
      if (nextQ) {
        usedIds.add(`${ch.id}:${nextQ.id}`);
        picked.push({
          uid: `mixed:${ch.id}:${nextQ.id}`,
          chapter: ch,
          question: nextQ,
          isWeak: Boolean(p?.missedQuestionIds?.includes(nextQ.id)),
        });
      }
    }
  }

  return { items: picked, usedFallback };
}
