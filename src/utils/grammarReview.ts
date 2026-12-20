import { GRAMMAR_CHAPTERS } from '../data/grammar';
import type { CefrLevel, GrammarProgress } from '../db/database';
import type { GrammarChapter, MasteryQuestion } from '../types/grammar';

/** Exact Grammar SRS interval ladder in days: 1d → 3d → 7d → 14d → 30d */
export const GRAMMAR_SRS_LADDER_DAYS = [1, 3, 7, 14, 30] as const;

export const GRAMMAR_PASS_THRESHOLD = 80;

const WEAK_CHAPTER_SAMPLE_SIZE = 5;
const STRONG_CHAPTER_SAMPLE_SIZE = 2;

export interface GrammarReviewItem {
  kind: 'grammar';
  /** Unique session key per chapter + question */
  uid: string;
  chapter: GrammarChapter;
  progress: GrammarProgress;
  question: MasteryQuestion;
  /** True when bestScore < 80% (higher sampling priority) */
  isWeak: boolean;
}

/**
 * Advances along 1 → 3 → 7 → 14 → 30 days on passing (>=80%),
 * or resets to 0 days (immediately due) on failing (<80%).
 */
export function computeNextGrammarInterval(
  prevIntervalDays: number,
  passed: boolean,
): number {
  if (!passed) return 0;
  const next = GRAMMAR_SRS_LADDER_DAYS.find((d) => d > prevIntervalDays);
  return next ?? 30;
}

/**
 * Eligibility Gate:
 * Only chapters with `isStudied === true` OR `attempts > 0` may feed the unified Test queue.
 */
export function isGrammarChapterEligible(progress: GrammarProgress | undefined): boolean {
  if (!progress) return false;
  return progress.isStudied === true || progress.attempts > 0;
}

/**
 * Resolves the chapter + MasteryQuestion pair for a stored mistake or review entry.
 */
export function findGrammarQuestionByRef(
  chapterId?: string,
  questionId?: string,
): { chapter: GrammarChapter; question: MasteryQuestion } | null {
  if (chapterId && questionId) {
    const ch = GRAMMAR_CHAPTERS.find((c) => c.id === chapterId);
    const q = ch?.masteryTest.find((m) => m.id === questionId);
    if (ch && q) return { chapter: ch, question: q };
  }
  if (questionId) {
    for (const ch of GRAMMAR_CHAPTERS) {
      const q = ch.masteryTest.find((m) => m.id === questionId);
      if (q) return { chapter: ch, question: q };
    }
  }
  return null;
}

function getSampleCountForChapter(chapter: GrammarChapter, progress: GrammarProgress): number {
  const target =
    progress.bestScore < GRAMMAR_PASS_THRESHOLD
      ? WEAK_CHAPTER_SAMPLE_SIZE
      : STRONG_CHAPTER_SAMPLE_SIZE;
  return Math.min(target, chapter.masteryTest.length);
}

/**
 * Deterministic ordering so a due count matches across BottomNav, HomeView, and Test tab
 * without jittering mid-session, while shifting naturally between attempts.
 */
function selectQuestionsForChapter(
  chapter: GrammarChapter,
  progress: GrammarProgress,
  count: number,
): MasteryQuestion[] {
  const missedSet = new Set(progress.missedQuestionIds ?? []);
  const seed = chapter.orderIndex * 17 + progress.attempts * 7 + (progress.intervalDays || 1);

  const missedFirst = chapter.masteryTest.filter((q) => missedSet.has(q.id));
  const others = chapter.masteryTest.filter((q) => !missedSet.has(q.id));

  // Rotate `others` deterministically based on attempts/interval so repeated reviews show variety
  const rot = others.length > 0 ? seed % others.length : 0;
  const rotatedOthers = [...others.slice(rot), ...others.slice(0, rot)];

  // Spread across subtopics first so large 30+ question banks give balanced review slices
  const picked: MasteryQuestion[] = [];
  const usedIds = new Set<string>();
  const usedSubtopics = new Set<string>();

  for (const q of missedFirst) {
    if (picked.length >= count) break;
    picked.push(q);
    usedIds.add(q.id);
    if (q.subtopic) usedSubtopics.add(q.subtopic);
  }

  for (const q of rotatedOthers) {
    if (picked.length >= count) break;
    if (q.subtopic && usedSubtopics.has(q.subtopic)) continue;
    picked.push(q);
    usedIds.add(q.id);
    if (q.subtopic) usedSubtopics.add(q.subtopic);
  }

  for (const q of rotatedOthers) {
    if (picked.length >= count) break;
    if (usedIds.has(q.id)) continue;
    picked.push(q);
    usedIds.add(q.id);
  }

  return picked;
}

export interface GrammarPoolResult {
  dueItems: GrammarReviewItem[];
  practiceItems: GrammarReviewItem[];
  eligibleCount: number;
  isFallback: boolean;
}

/**
 * Builds the due (and fallback practice) Grammar review items respecting:
 * 1) Eligibility Gate (`isStudied === true || attempts > 0`)
 * 2) Weakness Weighting (`bestScore < 80%` first & 2x sample density: 4 vs 2 questions)
 * 3) SRS Due Window (`nextReviewAt <= now`)
 */
export function buildGrammarReviewPool(
  progressRows: GrammarProgress[],
  now: number,
  levelFilter: 'ALL' | CefrLevel = 'ALL',
): GrammarPoolResult {
  const byChapterId = new Map(progressRows.map((p) => [p.chapterId, p]));

  const eligiblePairs: { chapter: GrammarChapter; progress: GrammarProgress; isWeak: boolean }[] = [];

  for (const ch of GRAMMAR_CHAPTERS) {
    if (levelFilter !== 'ALL' && ch.level !== levelFilter) continue;
    const prog = byChapterId.get(ch.id);
    if (!prog || !isGrammarChapterEligible(prog)) continue;
    eligiblePairs.push({
      chapter: ch,
      progress: prog,
      isWeak: prog.bestScore < GRAMMAR_PASS_THRESHOLD,
    });
  }

  // Sort by weakness first (`bestScore < 80%`), lowest score first, missed items first, then overdue time
  const sortPriority = (
    a: { chapter: GrammarChapter; progress: GrammarProgress; isWeak: boolean },
    b: { chapter: GrammarChapter; progress: GrammarProgress; isWeak: boolean },
  ) => {
    if (a.isWeak !== b.isWeak) return a.isWeak ? -1 : 1;
    if (a.progress.bestScore !== b.progress.bestScore) {
      return a.progress.bestScore - b.progress.bestScore;
    }
    const missedDiff =
      (b.progress.missedQuestionIds?.length ?? 0) -
      (a.progress.missedQuestionIds?.length ?? 0);
    if (missedDiff !== 0) return missedDiff;
    if (a.progress.nextReviewAt !== b.progress.nextReviewAt) {
      return a.progress.nextReviewAt - b.progress.nextReviewAt;
    }
    return a.chapter.orderIndex - b.chapter.orderIndex;
  };

  const duePairs = eligiblePairs
    .filter(({ progress }) => progress.nextReviewAt <= now)
    .sort(sortPriority);

  const dueItems: GrammarReviewItem[] = [];
  for (const { chapter, progress, isWeak } of duePairs) {
    const quota = getSampleCountForChapter(chapter, progress);
    const qs = selectQuestionsForChapter(chapter, progress, quota);
    for (const q of qs) {
      dueItems.push({
        kind: 'grammar',
        uid: `g:${chapter.id}:${q.id}`,
        chapter,
        progress,
        question: q,
        isWeak,
      });
    }
  }

  if (dueItems.length > 0) {
    return {
      dueItems,
      practiceItems: dueItems,
      eligibleCount: eligiblePairs.length,
      isFallback: false,
    };
  }

  // Fallback extra practice only from already-eligible chapters (strictly obeys Eligibility Gate!)
  const sortedEligible = [...eligiblePairs].sort(sortPriority);
  const practiceItems: GrammarReviewItem[] = [];
  for (const { chapter, progress, isWeak } of sortedEligible.slice(0, 4)) {
    const qs = selectQuestionsForChapter(chapter, progress, 2);
    for (const q of qs) {
      practiceItems.push({
        kind: 'grammar',
        uid: `g:${chapter.id}:${q.id}`,
        chapter,
        progress,
        question: q,
        isWeak,
      });
    }
  }

  return {
    dueItems: [],
    practiceItems,
    eligibleCount: eligiblePairs.length,
    isFallback: true,
  };
}

/**
 * Counts due grammar review items for BottomNav & Home badges (must equal dueItems.length).
 */
export function countDueGrammarReviewItems(
  progressRows: GrammarProgress[],
  now: number = Date.now(),
  levelFilter: 'ALL' | CefrLevel = 'ALL',
): number {
  return buildGrammarReviewPool(progressRows, now, levelFilter).dueItems.length;
}
