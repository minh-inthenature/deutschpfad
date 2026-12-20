import {
  getTodayDateString,
  hasStudyActivity,
  type CefrLevel,
  type MistakeLog,
  type ReviewLogEntry,
  type StudyLog,
  type VocabItem,
} from '../db/database';
import { getStudyStreak } from './studyStreak';
import { computeVocabMasteryStats, dedupeVocabItems, isVocabMastered } from './vocabMastery';

export type AnalyticsRange = '7d' | '30d' | '90d' | '365d' | 'all';

export const ANALYTICS_RANGE_OPTIONS: { id: AnalyticsRange; shortLabel: string; label: string }[] = [
  { id: '7d', shortLabel: '7D', label: 'Last 7 days' },
  { id: '30d', shortLabel: '30D', label: 'Last 30 days' },
  { id: '90d', shortLabel: '90D', label: 'Last 90 days' },
  { id: '365d', shortLabel: '1Y', label: 'Last 365 days' },
  { id: 'all', shortLabel: 'All', label: 'All time' },
];

const CEFR_LEVELS: CefrLevel[] = ['A0', 'A1', 'A2', 'B1'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function parseLocalDate(dateStr: string): Date {
  return new Date(`${dateStr}T12:00:00`);
}

export function addLocalDays(dateStr: string, delta: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + delta);
  return getTodayDateString(d);
}

export function daysBetweenLocal(startDate: string, endDate: string): number {
  const a = parseLocalDate(startDate);
  const b = parseLocalDate(endDate);
  const aUtc = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const bUtc = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((bUtc - aUtc) / 86_400_000);
}

export function formatShortLocalDate(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function formatLongLocalDate(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  return `${weekday}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function getRangeBounds(
  range: AnalyticsRange,
  studyLogs: readonly StudyLog[],
  reviewLogs: readonly ReviewLogEntry[],
  todayStr: string = getTodayDateString(),
): { startDate: string; endDate: string; totalDaysInRange: number } {
  if (range === 'all') {
    let earliest: string | null = null;
    for (const log of studyLogs) {
      if (log.date <= todayStr && hasStudyActivity(log) && (!earliest || log.date < earliest)) {
        earliest = log.date;
      }
    }
    for (const r of reviewLogs) {
      if (r.date <= todayStr && (!earliest || r.date < earliest)) {
        earliest = r.date;
      }
    }
    const startDate = earliest ?? todayStr;
    return {
      startDate,
      endDate: todayStr,
      totalDaysInRange: Math.max(1, daysBetweenLocal(startDate, todayStr) + 1),
    };
  }

  const dayCount = range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : 365;
  return {
    startDate: addLocalDays(todayStr, -(dayCount - 1)),
    endDate: todayStr,
    totalDaysInRange: dayCount,
  };
}

function getActivityIntensity(log: StudyLog | undefined): 0 | 1 | 2 | 3 | 4 {
  if (!log) return 0;
  const score = log.minutesStudied + log.wordsLearned * 3 + log.reviewsCompleted;
  if (score >= 45) return 4;
  if (score >= 20) return 3;
  if (score >= 8) return 2;
  if (score > 0) return 1;
  return 0;
}

export interface AnalyticsSummary {
  startDate: string;
  endDate: string;
  totalDaysInRange: number;
  activeDays: number;
  consistencyPct: number;
  currentStreak: number;
  longestStreak: number;
  activeToday: boolean;
  newlyLearned: number;
  newlyMastered: number;
  totalReviews: number;
  ratedReviews: number;
  recalledReviews: number;
  recallAccuracyPct: number | null;
  totalMinutes: number;
  avgMinutesPerActiveDay: number | null;
  hasTrackedStudyTime: boolean;
  mastery: ReturnType<typeof computeVocabMasteryStats>;
  statusCounts: { mastered: number; learning: number; new: number };
  cefrBreakdown: {
    level: CefrLevel;
    mastered: number;
    learning: number;
    total: number;
    masteredPct: number;
    learnedPct: number;
  }[];
}

export function computeAnalyticsSummary(input: {
  vocab: readonly VocabItem[];
  studyLogs: readonly StudyLog[];
  reviewLogs: readonly ReviewLogEntry[];
  range: AnalyticsRange;
  todayStr?: string;
}): AnalyticsSummary {
  const todayStr = input.todayStr ?? getTodayDateString();
  const { startDate, endDate, totalDaysInRange } = getRangeBounds(
    input.range,
    input.studyLogs,
    input.reviewLogs,
    todayStr,
  );

  const uniqueVocab = dedupeVocabItems(input.vocab);
  const mastery = computeVocabMasteryStats(input.vocab);
  const streak = getStudyStreak(input.studyLogs, parseLocalDate(todayStr));

  let activeDays = 0;
  let newlyLearned = 0;
  let totalReviews = 0;
  let totalMinutes = 0;
  let logMasteredSum = 0;
  let hasLogMasteredField = false;

  const logDatesInRange = new Set<string>();
  for (const log of input.studyLogs) {
    if (log.date < startDate || log.date > endDate) continue;
    logDatesInRange.add(log.date);
    if (hasStudyActivity(log)) activeDays++;
    newlyLearned += log.wordsLearned;
    totalReviews += log.reviewsCompleted;
    totalMinutes += log.minutesStudied;
    if (typeof log.wordsMastered === 'number') {
      hasLogMasteredField = true;
      logMasteredSum += log.wordsMastered;
    }
  }

  let reviewMasteredTransitions = 0;
  let ratedReviews = 0;
  let recalledReviews = 0;
  const reviewDatesWithLog = new Set<string>();

  for (const r of input.reviewLogs) {
    if (r.date < startDate || r.date > endDate) continue;
    reviewDatesWithLog.add(r.date);
    ratedReviews++;
    if (r.rating !== 'again') recalledReviews++;
    if (r.prevStatus !== 'mastered' && r.nextStatus === 'mastered') {
      reviewMasteredTransitions++;
    }
  }

  // Prefer studyLogs.wordsMastered when tracked; fall back to reviewLogs transitions without double-counting
  const newlyMastered = hasLogMasteredField
    ? logMasteredSum
    : reviewMasteredTransitions;

  const consistencyPct =
    totalDaysInRange > 0 ? Math.min(100, Math.round((activeDays / totalDaysInRange) * 100)) : 0;
  const recallAccuracyPct =
    ratedReviews > 0 ? Math.round((recalledReviews / ratedReviews) * 100) : null;
  const hasTrackedStudyTime = totalMinutes > 0;
  const avgMinutesPerActiveDay =
    activeDays > 0 && hasTrackedStudyTime
      ? Math.round((totalMinutes / activeDays) * 10) / 10
      : null;

  const statusCounts = {
    mastered: mastery.masteredCount,
    learning: Math.max(0, mastery.learnedCount - mastery.masteredCount),
    new: Math.max(0, mastery.totalCount - mastery.learnedCount),
  };

  const cefrBreakdown = CEFR_LEVELS.map((level) => {
    const items = uniqueVocab.filter((v) => v.level === level);
    const total = items.length;
    const mastered = items.filter(isVocabMastered).length;
    const learning = items.filter((v) => v.status === 'learning').length;
    const learned = mastered + learning;
    return {
      level,
      mastered,
      learning,
      total,
      masteredPct: total > 0 ? Math.round((mastered / total) * 100) : 0,
      learnedPct: total > 0 ? Math.round((learned / total) * 100) : 0,
    };
  });

  return {
    startDate,
    endDate,
    totalDaysInRange,
    activeDays,
    consistencyPct,
    currentStreak: streak.current,
    longestStreak: streak.best,
    activeToday: streak.activeToday,
    newlyLearned,
    newlyMastered,
    totalReviews,
    ratedReviews,
    recalledReviews,
    recallAccuracyPct,
    totalMinutes,
    avgMinutesPerActiveDay,
    hasTrackedStudyTime,
    mastery,
    statusCounts,
    cefrBreakdown,
  };
}

export interface DayActivityDetail {
  date: string;
  dayNumber: number;
  isToday: boolean;
  isFuture: boolean;
  intensity: 0 | 1 | 2 | 3 | 4;
  wordsLearned: number;
  wordsMastered: number;
  reviewsCompleted: number;
  ratedReviews: number;
  recallAccuracyPct: number | null;
  minutesStudied: number;
  goalCompleted: boolean;
}

export function getDayActivityDetail(
  dateStr: string,
  studyLog: StudyLog | undefined,
  dayReviewLogs: readonly ReviewLogEntry[],
  todayStr: string = getTodayDateString(),
): DayActivityDetail {
  const d = parseLocalDate(dateStr);
  const wordsLearned = studyLog?.wordsLearned ?? 0;
  const reviewsCompleted = studyLog?.reviewsCompleted ?? 0;
  const minutesStudied = studyLog?.minutesStudied ?? 0;
  const ratedReviews = dayReviewLogs.length;
  const recalled = dayReviewLogs.filter((r) => r.rating !== 'again').length;
  const reviewMastered = dayReviewLogs.filter(
    (r) => r.prevStatus !== 'mastered' && r.nextStatus === 'mastered',
  ).length;
  const wordsMastered =
    typeof studyLog?.wordsMastered === 'number' ? studyLog.wordsMastered : reviewMastered;

  return {
    date: dateStr,
    dayNumber: d.getDate(),
    isToday: dateStr === todayStr,
    isFuture: dateStr > todayStr,
    intensity: dateStr > todayStr ? 0 : getActivityIntensity(studyLog),
    wordsLearned,
    wordsMastered,
    reviewsCompleted,
    ratedReviews,
    recallAccuracyPct: ratedReviews > 0 ? Math.round((recalled / ratedReviews) * 100) : null,
    minutesStudied,
    goalCompleted: reviewsCompleted >= 20 || wordsLearned >= 6 || minutesStudied >= 10,
  };
}

export interface MonthCalendarData {
  mode: 'month';
  label: string;
  monthKey: string; // YYYY-MM
  leadingEmptyCells: number; // Monday-first (0..6)
  days: DayActivityDetail[];
  activeDays: number;
}

export interface YearCalendarData {
  mode: 'year';
  label: string;
  weeks: (DayActivityDetail | null)[][]; // column-major, 7 rows (Mon..Sun)
  monthMarkers: { weekIndex: number; label: string }[];
  activeDays: number;
}

export function buildActivityCalendar(input: {
  studyLogs: readonly StudyLog[];
  reviewLogs: readonly ReviewLogEntry[];
  mode: 'month' | 'year';
  referenceDateStr: string;
  todayStr?: string;
}): MonthCalendarData | YearCalendarData {
  const todayStr = input.todayStr ?? getTodayDateString();
  const logMap = new Map(input.studyLogs.map((l) => [l.date, l]));
  const reviewsByDate = new Map<string, ReviewLogEntry[]>();
  for (const r of input.reviewLogs) {
    const arr = reviewsByDate.get(r.date);
    if (arr) arr.push(r);
    else reviewsByDate.set(r.date, [r]);
  }

  if (input.mode === 'month') {
    const ref = parseLocalDate(input.referenceDateStr);
    const year = ref.getFullYear();
    const month = ref.getMonth();
    const firstOfMonth = new Date(year, month, 1, 12);
    const daysInMonth = new Date(year, month + 1, 0, 12).getDate();
    const leadingEmptyCells = (firstOfMonth.getDay() + 6) % 7; // Mon=0..Sun=6

    const days: DayActivityDetail[] = [];
    let activeDays = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = getTodayDateString(new Date(year, month, day, 12));
      const detail = getDayActivityDetail(
        dateStr,
        logMap.get(dateStr),
        reviewsByDate.get(dateStr) ?? [],
        todayStr,
      );
      if (detail.intensity > 0) activeDays++;
      days.push(detail);
    }

    return {
      mode: 'month',
      label: `${MONTH_LONG[month]} ${year}`,
      monthKey: `${year}-${String(month + 1).padStart(2, '0')}`,
      leadingEmptyCells,
      days,
      activeDays,
    };
  }

  // Year (52-week GitHub-style contribution graph ending on todayStr)
  const endDate = parseLocalDate(todayStr);
  const startRaw = new Date(endDate);
  startRaw.setDate(startRaw.getDate() - 364);
  const mondayOffset = (startRaw.getDay() + 6) % 7;
  const gridStart = new Date(startRaw);
  gridStart.setDate(gridStart.getDate() - mondayOffset);

  const weeks: (DayActivityDetail | null)[][] = [];
  const monthMarkers: { weekIndex: number; label: string }[] = [];
  let activeDays = 0;
  let lastMonthSeen = -1;

  const cursor = new Date(gridStart);
  let weekIdx = 0;
  while (getTodayDateString(cursor) <= todayStr) {
    const col: (DayActivityDetail | null)[] = [];
    for (let dow = 0; dow < 7; dow++) {
      const ds = getTodayDateString(cursor);
      if (ds > todayStr) {
        col.push(null);
      } else {
        if (dow === 0 || (weekIdx === 0 && dow === 0) || cursor.getDate() === 1) {
          if (cursor.getMonth() !== lastMonthSeen && (cursor.getDate() <= 7 || weekIdx === 0)) {
            lastMonthSeen = cursor.getMonth();
            monthMarkers.push({ weekIndex: weekIdx, label: MONTH_SHORT[cursor.getMonth()] });
          }
        }
        const detail = getDayActivityDetail(
          ds,
          logMap.get(ds),
          reviewsByDate.get(ds) ?? [],
          todayStr,
        );
        if (detail.intensity > 0) activeDays++;
        col.push(detail);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(col);
    weekIdx++;
  }

  return {
    mode: 'year',
    label: 'Past 365 days',
    weeks,
    monthMarkers,
    activeDays,
  };
}

export interface MasteryTrendPoint {
  date: string;
  label: string;
  mastered: number;
}

export function buildMasteryTrend(input: {
  studyLogs: readonly StudyLog[];
  reviewLogs?: readonly ReviewLogEntry[];
  currentMastered: number;
  range: AnalyticsRange;
  todayStr?: string;
}): {
  points: MasteryTrendPoint[];
  hasEnoughData: boolean;
  netGrowth: number | null;
} {
  const todayStr = input.todayStr ?? getTodayDateString();
  const { startDate, endDate } = getRangeBounds(
    input.range,
    input.studyLogs,
    input.reviewLogs ?? [],
    todayStr,
  );

  const byDate = new Map<string, number>();
  let latestBeforeStart: { date: string; mastered: number } | null = null;
  for (const log of input.studyLogs) {
    if (typeof log.masteredTotalSnapshot !== 'number') continue;
    if (log.date < startDate) {
      if (!latestBeforeStart || log.date > latestBeforeStart.date) {
        latestBeforeStart = { date: log.date, mastered: log.masteredTotalSnapshot };
      }
      continue;
    }
    if (log.date > endDate) continue;
    byDate.set(log.date, log.masteredTotalSnapshot);
  }
  if (latestBeforeStart && !byDate.has(startDate)) {
    byDate.set(startDate, latestBeforeStart.mastered);
  }
  byDate.set(todayStr, input.currentMastered);

  const sortedDates = Array.from(byDate.keys()).sort();
  const points: MasteryTrendPoint[] = sortedDates.map((date) => ({
    date,
    label: formatShortLocalDate(date),
    mastered: byDate.get(date) ?? 0,
  }));

  const hasEnoughData = points.length >= 2;
  const netGrowth = hasEnoughData
    ? points[points.length - 1].mastered - points[0].mastered
    : null;

  return { points, hasEnoughData, netGrowth };
}

export interface ChartBar {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  sublabel?: string;
}

export interface ReviewPerformanceData {
  ratings: { again: number; hard: number; good: number; easy: number; total: number };
  volumeBars: ChartBar[];
  accuracyBars: ChartBar[];
  cefrPerformance: { level: CefrLevel; total: number; recalled: number; accuracyPct: number }[];
  topForgotten: {
    key: string;
    label: string;
    meaning: string;
    level: CefrLevel | null;
    lapses: number;
    errorCount: number;
    isLeech: boolean;
  }[];
  hasRatedData: boolean;
  volumeBucketLabel: string;
}

export function buildReviewPerformance(input: {
  reviewLogs: readonly ReviewLogEntry[];
  studyLogs: readonly StudyLog[];
  vocab: readonly VocabItem[];
  mistakes: readonly MistakeLog[];
  range: AnalyticsRange;
  todayStr?: string;
}): ReviewPerformanceData {
  const todayStr = input.todayStr ?? getTodayDateString();
  const { startDate, endDate, totalDaysInRange } = getRangeBounds(
    input.range,
    input.studyLogs,
    input.reviewLogs,
    todayStr,
  );

  const logMap = new Map(input.studyLogs.map((l) => [l.date, l]));
  const ratings = { again: 0, hard: 0, good: 0, easy: 0, total: 0 };
  const cefrCounts = new Map<CefrLevel, { total: number; recalled: number }>();
  const reviewsByDate = new Map<string, { total: number; recalled: number }>();

  for (const r of input.reviewLogs) {
    if (r.date < startDate || r.date > endDate) continue;
    ratings[r.rating]++;
    ratings.total++;

    const c = cefrCounts.get(r.level) ?? { total: 0, recalled: 0 };
    c.total++;
    if (r.rating !== 'again') c.recalled++;
    cefrCounts.set(r.level, c);

    const d = reviewsByDate.get(r.date) ?? { total: 0, recalled: 0 };
    d.total++;
    if (r.rating !== 'again') d.recalled++;
    reviewsByDate.set(r.date, d);
  }

  // Bucket daily review volume so bars remain crisp on mobile for long ranges
  const volumeBars: ChartBar[] = [];
  let volumeBucketLabel = 'Daily reviews';
  if (totalDaysInRange <= 31) {
    for (let i = 0; i < totalDaysInRange; i++) {
      const ds = addLocalDays(startDate, i);
      const count = logMap.get(ds)?.reviewsCompleted ?? 0;
      const d = parseLocalDate(ds);
      volumeBars.push({
        id: ds,
        label: formatShortLocalDate(ds),
        shortLabel: totalDaysInRange <= 7 ? d.toLocaleDateString('en-US', { weekday: 'narrow' }) : String(d.getDate()),
        value: count,
      });
    }
  } else if (totalDaysInRange <= 120) {
    volumeBucketLabel = 'Weekly reviews';
    for (let i = 0; i < totalDaysInRange; i += 7) {
      const bStart = addLocalDays(startDate, i);
      const bEndOffset = Math.min(totalDaysInRange - 1, i + 6);
      const bEnd = addLocalDays(startDate, bEndOffset);
      let sum = 0;
      for (let j = i; j <= bEndOffset; j++) {
        sum += logMap.get(addLocalDays(startDate, j))?.reviewsCompleted ?? 0;
      }
      volumeBars.push({
        id: bStart,
        label: `${formatShortLocalDate(bStart)}–${formatShortLocalDate(bEnd)}`,
        shortLabel: formatShortLocalDate(bStart).split(' ')[1],
        value: sum,
      });
    }
  } else {
    volumeBucketLabel = 'Monthly reviews';
    const monthTotals = new Map<string, number>();
    let cursor = startDate.slice(0, 7);
    const endMonth = endDate.slice(0, 7);
    while (cursor <= endMonth) {
      monthTotals.set(cursor, 0);
      const [y, m] = cursor.split('-').map(Number);
      const nextDate = new Date(y, m, 1, 12);
      cursor = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    }
    for (const log of input.studyLogs) {
      if (log.date < startDate || log.date > endDate) continue;
      const mk = log.date.slice(0, 7);
      monthTotals.set(mk, (monthTotals.get(mk) ?? 0) + log.reviewsCompleted);
    }
    for (const [mk, sum] of monthTotals.entries()) {
      const [y, m] = mk.split('-').map(Number);
      volumeBars.push({
        id: mk,
        label: `${MONTH_SHORT[m - 1]} ${y}`,
        shortLabel: MONTH_SHORT[m - 1],
        value: sum,
      });
    }
  }

  const accuracyBars: ChartBar[] = Array.from(reviewsByDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([ds, stats]) => ({
      id: ds,
      label: formatShortLocalDate(ds),
      shortLabel: String(parseLocalDate(ds).getDate()),
      value: Math.round((stats.recalled / stats.total) * 100),
      sublabel: `${stats.recalled}/${stats.total} recalled`,
    }));

  const cefrPerformance =
    ratings.total >= 5
      ? CEFR_LEVELS.map((level) => {
          const stats = cefrCounts.get(level);
          if (!stats || stats.total < 3) return null;
          return {
            level,
            total: stats.total,
            recalled: stats.recalled,
            accuracyPct: Math.round((stats.recalled / stats.total) * 100),
          };
        }).filter((x): x is NonNullable<typeof x> => x !== null)
      : [];

  // Combine unique vocab lapses & mistakeLogs errorCounts without double-counting
  const uniqueVocab = dedupeVocabItems(input.vocab);
  const byId = new Map<number, VocabItem>();
  for (const v of uniqueVocab) {
    if (v.id) byId.set(v.id, v);
  }

  const mistakeByKey = new Map<string, { errorCount: number; itemTitle: string; vocabId: number | null }>();
  for (const m of input.mistakes) {
    const key = m.vocabId !== null ? `id:${m.vocabId}` : `title:${m.itemTitle.toLowerCase()}`;
    const existing = mistakeByKey.get(key);
    if (existing) {
      existing.errorCount += m.errorCount;
    } else {
      mistakeByKey.set(key, { errorCount: m.errorCount, itemTitle: m.itemTitle, vocabId: m.vocabId });
    }
  }

  const forgottenMap = new Map<string, ReviewPerformanceData['topForgotten'][number]>();
  for (const v of uniqueVocab) {
    const lapses = v.lapses ?? 0;
    const mistakeEntry = v.id ? mistakeByKey.get(`id:${v.id}`) : undefined;
    const errorCount = mistakeEntry?.errorCount ?? 0;
    if (lapses <= 0 && errorCount <= 0) continue;
    const key = v.id ? `id:${v.id}` : `de:${v.german}`;
    const label = v.article !== 'none' ? `${v.article} ${v.german}` : v.german;
    forgottenMap.set(key, {
      key,
      label,
      meaning: v.meaning,
      level: v.level,
      lapses,
      errorCount,
      isLeech: Boolean(v.isLeech) || lapses >= 3,
    });
  }

  for (const [key, m] of mistakeByKey.entries()) {
    if (m.vocabId !== null && forgottenMap.has(`id:${m.vocabId}`)) continue;
    if (m.vocabId !== null && byId.has(m.vocabId)) continue;
    if (m.errorCount <= 0) continue;
    forgottenMap.set(key, {
      key,
      label: m.itemTitle,
      meaning: 'Mistake log',
      level: null,
      lapses: 0,
      errorCount: m.errorCount,
      isLeech: m.errorCount >= 3,
    });
  }

  const topForgotten = Array.from(forgottenMap.values())
    .sort((a, b) => (b.lapses + b.errorCount) - (a.lapses + a.errorCount) || b.lapses - a.lapses)
    .slice(0, 8);

  return {
    ratings,
    volumeBars,
    accuracyBars,
    cefrPerformance,
    topForgotten,
    hasRatedData: ratings.total > 0,
    volumeBucketLabel,
  };
}

export interface UpcomingForecastData {
  dueNowCount: number;
  days: ChartBar[];
  totalScheduled: number;
  peakCount: number;
  peakLabel: string | null;
}

export function buildUpcomingForecast(input: {
  vocab: readonly VocabItem[];
  horizonDays: 7 | 14 | 30;
  todayStr?: string;
  nowMs?: number;
}): UpcomingForecastData {
  const nowMs = input.nowMs ?? Date.now();
  const todayStr = input.todayStr ?? getTodayDateString(new Date(nowMs));
  const uniqueVocab = dedupeVocabItems(input.vocab);

  const dayCounts = new Map<string, number>();
  for (let i = 0; i < input.horizonDays; i++) {
    dayCounts.set(addLocalDays(todayStr, i), 0);
  }

  let dueNowCount = 0;
  for (const v of uniqueVocab) {
    if (v.status === 'new') continue;
    if (v.nextReviewAt <= nowMs) {
      dueNowCount++;
      continue;
    }
    const ds = getTodayDateString(new Date(v.nextReviewAt));
    if (dayCounts.has(ds)) {
      dayCounts.set(ds, (dayCounts.get(ds) ?? 0) + 1);
    }
  }

  const days: ChartBar[] = [];
  let totalScheduled = 0;
  let peakCount = 0;
  let peakLabel: string | null = null;

  for (let i = 0; i < input.horizonDays; i++) {
    const ds = addLocalDays(todayStr, i);
    const count = dayCounts.get(ds) ?? 0;
    totalScheduled += count;
    const d = parseLocalDate(ds);
    const label = i === 0 ? 'Later today' : formatShortLocalDate(ds);
    const shortLabel = i === 0 ? 'Today' : String(d.getDate());
    if (count > peakCount) {
      peakCount = count;
      peakLabel = label;
    }
    days.push({ id: ds, label, shortLabel, value: count });
  }

  return {
    dueNowCount,
    days,
    totalScheduled,
    peakCount,
    peakLabel,
  };
}
