import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  TrendingUp,
} from 'lucide-react';
import {
  db,
  ensureTodayMasterySnapshot,
  getTodayDateString,
  type MistakeLog,
  type ReviewLogEntry,
  type StudyLog,
  type VocabItem,
} from '../db/database';
import { useBackHandler } from '../context/BackNavigationContext';
import {
  ANALYTICS_RANGE_OPTIONS,
  buildActivityCalendar,
  buildMasteryTrend,
  buildReviewPerformance,
  buildUpcomingForecast,
  computeAnalyticsSummary,
  formatLongLocalDate,
  getDayActivityDetail,
  parseLocalDate,
  type AnalyticsRange,
} from '../utils/learningAnalytics';
import {
  CompactBarChart,
  MasteryLineChart,
  RatingDistributionBar,
} from '../components/AnalyticsCharts';

interface LearningAnalyticsViewProps {
  onClose: () => void;
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FORECAST_HORIZONS: (7 | 14 | 30)[] = [7, 14, 30];

const EMPTY_VOCAB: VocabItem[] = [];
const EMPTY_LOGS: StudyLog[] = [];
const EMPTY_REVIEWS: ReviewLogEntry[] = [];
const EMPTY_MISTAKES: MistakeLog[] = [];

function heatmapCellColor(intensity: 0 | 1 | 2 | 3 | 4): string {
  switch (intensity) {
    case 0:
      return 'heatmap-lvl-0 bg-stone-200/75';
    case 1:
      return 'heatmap-lvl-1 bg-emerald-200';
    case 2:
      return 'heatmap-lvl-2 bg-emerald-400';
    case 3:
      return 'heatmap-lvl-3 bg-emerald-600';
    case 4:
      return 'heatmap-lvl-4 bg-emerald-800';
  }
}

export const LearningAnalyticsView: React.FC<LearningAnalyticsViewProps> = ({
  onClose,
}) => {
  useBackHandler(true, onClose);

  const [range, setRange] = useState<AnalyticsRange>('30d');
  const [calendarMode, setCalendarMode] = useState<'month' | 'year'>('month');
  const [todayStr, setTodayStr] = useState(() => getTodayDateString());
  const [monthRefDate, setMonthRefDate] = useState(() => getTodayDateString());
  const [selectedDate, setSelectedDate] = useState(() => getTodayDateString());
  const [forecastHorizon, setForecastHorizon] = useState<7 | 14 | 30>(14);
  const [forgottenOpen, setForgottenOpen] = useState(false);
  const yearScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    const initStr = getTodayDateString();
    setTodayStr(initStr);
    setMonthRefDate(initStr);
    setSelectedDate(initStr);
    void ensureTodayMasterySnapshot(initStr).catch(() => {});

    const refreshDay = () => {
      window.clearTimeout(timer);
      const now = new Date();
      const currentStr = getTodayDateString(now);
      setTodayStr((prev) => {
        if (prev !== currentStr) {
          void ensureTodayMasterySnapshot(currentStr).catch(() => {});
          return currentStr;
        }
        return prev;
      });
      const nextMidnight = new Date(now);
      nextMidnight.setHours(24, 0, 0, 0);
      timer = window.setTimeout(refreshDay, nextMidnight.getTime() - now.getTime());
    };
    refreshDay();
    document.addEventListener('visibilitychange', refreshDay);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refreshDay);
    };
  }, []);

  useEffect(() => {
    if (calendarMode !== 'year') return;
    const el = yearScrollRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [calendarMode, todayStr]);

  const vocab = useLiveQuery(() => db.vocab.toArray(), []) ?? EMPTY_VOCAB;
  const studyLogs = useLiveQuery(() => db.studyLogs.toArray(), []) ?? EMPTY_LOGS;
  const reviewLogs = useLiveQuery(() => db.reviewLogs.toArray(), []) ?? EMPTY_REVIEWS;
  const mistakes = useLiveQuery(() => db.mistakeLogs.toArray(), []) ?? EMPTY_MISTAKES;

  const summary = useMemo(
    () => computeAnalyticsSummary({ vocab, studyLogs, reviewLogs, range, todayStr }),
    [vocab, studyLogs, reviewLogs, range, todayStr],
  );

  const masteryTrend = useMemo(
    () =>
      buildMasteryTrend({
        studyLogs,
        reviewLogs,
        currentMastered: summary.mastery.masteredCount,
        range,
        todayStr,
      }),
    [studyLogs, reviewLogs, summary.mastery.masteredCount, range, todayStr],
  );

  const calendar = useMemo(
    () =>
      buildActivityCalendar({
        studyLogs,
        reviewLogs,
        mode: calendarMode,
        referenceDateStr: monthRefDate,
        todayStr,
      }),
    [studyLogs, reviewLogs, calendarMode, monthRefDate, todayStr],
  );

  const selectedDay = useMemo(() => {
    const studyLog = studyLogs.find((l) => l.date === selectedDate);
    const dayReviews = reviewLogs.filter((r) => r.date === selectedDate);
    return getDayActivityDetail(selectedDate, studyLog, dayReviews, todayStr);
  }, [selectedDate, studyLogs, reviewLogs, todayStr]);

  const reviewPerf = useMemo(
    () =>
      buildReviewPerformance({
        reviewLogs,
        studyLogs,
        vocab,
        mistakes,
        range,
        todayStr,
      }),
    [reviewLogs, studyLogs, vocab, mistakes, range, todayStr],
  );

  const forecast = useMemo(
    () => buildUpcomingForecast({ vocab, horizonDays: forecastHorizon, todayStr }),
    [vocab, forecastHorizon, todayStr],
  );

  const activeRangeLabel =
    ANALYTICS_RANGE_OPTIONS.find((opt) => opt.id === range)?.label ?? 'Last 30 days';

  const shiftMonth = (delta: number) => {
    const d = parseLocalDate(monthRefDate);
    d.setDate(1);
    d.setMonth(d.getMonth() + delta);
    const nextStr = getTodayDateString(d);
    const currentMonthKey = todayStr.slice(0, 7);
    if (nextStr.slice(0, 7) > currentMonthKey) return;
    setMonthRefDate(nextStr);
  };

  const canGoNextMonth = monthRefDate.slice(0, 7) < todayStr.slice(0, 7);

  const totalStatus = Math.max(1, summary.mastery.totalCount);

  return (
    <div
      aria-label="Learning Analytics"
      className="app-shell flex h-dvh w-full justify-center overflow-hidden bg-[#f1efe9]"
    >
      <div className="analytics-screen flex h-full w-full max-w-md flex-col overflow-hidden bg-paper shadow-xl ring-1 ring-stone-900/10">
        {/* Fixed Header */}
        <header className="sv-lesson-header flex shrink-0 items-center gap-3 px-4 pt-safe pb-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Home"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 transition active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-editorial truncate text-lg font-bold leading-tight text-slate-950">
              Learning Analytics
            </h1>
            <p className="text-[11px] font-medium text-stone-500">
              {activeRangeLabel} · Offline local stats
            </p>
          </div>
        </header>

        {/* Dedicated Independent Scroll Container */}
        <main
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain"
        >
          <div className="space-y-4 px-4 pt-4 pb-[calc(2.5rem+var(--safe-bottom))]">
          {/* Time Range Filter Pills */}
          <div
            role="group"
            aria-label="Analytics time range"
            className="grid grid-cols-5 gap-1.5 rounded-2xl border border-stone-200 bg-white p-1 shadow-2xs"
          >
            {ANALYTICS_RANGE_OPTIONS.map((opt) => {
              const active = range === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRange(opt.id)}
                  className={`rounded-xl py-2 text-xs font-extrabold transition ${
                    active
                      ? 'wf-primary-cta bg-slate-950 text-white shadow-2xs'
                      : 'text-stone-500 hover:text-slate-900'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Section 1: Summary Metrics */}
          <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                Overview
              </h2>
              <span className="text-[10px] font-semibold text-stone-400">
                {activeRangeLabel}
              </span>
            </div>

            {/* Lifetime Streak Strip */}
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-2.5 py-2">
                <span className="flex items-center gap-1 text-[10px] font-bold text-stone-500">
                  <Flame className="wf-accent-ink h-3 w-3 text-amber-600" aria-hidden="true" />
                  Streak
                </span>
                <p className="mt-0.5 text-base font-extrabold tabular-nums text-slate-950">
                  {summary.currentStreak}d
                </p>
                <span className="text-[9px] font-medium text-stone-400">Lifetime</span>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-2.5 py-2">
                <span className="text-[10px] font-bold text-stone-500">Best Streak</span>
                <p className="mt-0.5 text-base font-extrabold tabular-nums text-slate-950">
                  {summary.longestStreak}d
                </p>
                <span className="text-[9px] font-medium text-stone-400">Lifetime</span>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-2.5 py-2">
                <span className="text-[10px] font-bold text-stone-500">Mastered</span>
                <p className="mt-0.5 text-base font-extrabold tabular-nums text-emerald-700">
                  {summary.mastery.masteredCount.toLocaleString()}
                </p>
                <span className="text-[9px] font-medium text-stone-400">Lifetime</span>
              </div>
            </div>

            {/* Period-Specific Grid */}
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                <span className="text-[10px] font-bold text-stone-500">Active Days</span>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums text-slate-950">
                  {summary.activeDays}
                  <span className="ml-1 text-[11px] font-semibold text-stone-400">
                    / {summary.totalDaysInRange}
                  </span>
                </p>
                <p className="text-[10px] font-medium tabular-nums text-emerald-700">
                  {summary.consistencyPct}% consistency
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                <span className="text-[10px] font-bold text-stone-500">Review Attempts</span>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums text-slate-950">
                  {summary.totalReviews.toLocaleString()}
                </p>
                <p className="text-[10px] font-medium tabular-nums text-stone-500">
                  {summary.recallAccuracyPct !== null
                    ? `${summary.recallAccuracyPct}% recall accuracy`
                    : 'Not enough rated data'}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                <span className="text-[10px] font-bold text-stone-500">Newly Learned</span>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums text-slate-950">
                  {summary.newlyLearned.toLocaleString()}
                </p>
                <p className="text-[10px] font-medium tabular-nums text-emerald-700">
                  {summary.newlyMastered} newly mastered
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                <span className="flex items-center gap-1 text-[10px] font-bold text-stone-500">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Study Time
                </span>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums text-slate-950">
                  {summary.hasTrackedStudyTime ? `${summary.totalMinutes.toLocaleString()}m` : '—'}
                </p>
                <p className="text-[10px] font-medium tabular-nums text-stone-500">
                  {summary.avgMinutesPerActiveDay !== null
                    ? `Avg ${summary.avgMinutesPerActiveDay}m / active day`
                    : 'Not enough data yet'}
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Interactive Activity Calendar */}
          <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                  Activity Calendar
                </h2>
              </div>

              <div className="inline-flex rounded-full border border-stone-200 bg-stone-100 p-0.5 text-[10px] font-bold">
                {(['month', 'year'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={calendarMode === m}
                    onClick={() => setCalendarMode(m)}
                    className={`rounded-full px-2.5 py-1 capitalize transition ${
                      calendarMode === m
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-stone-500'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {calendar.mode === 'month' ? (
              <div className="mt-3">
                <div className="mb-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-700 active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="text-center">
                    <p className="text-xs font-extrabold text-slate-950">{calendar.label}</p>
                    <p className="text-[10px] font-medium text-stone-500">
                      {calendar.activeDays} active day{calendar.activeDays === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canGoNextMonth}
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-700 active:scale-95 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-bold text-stone-400">
                  {WEEKDAY_HEADERS.map((wd) => (
                    <span key={wd}>{wd}</span>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-7 gap-1">
                  {Array.from({ length: calendar.leadingEmptyCells }).map((_, idx) => (
                    <div key={`empty-${idx}`} aria-hidden="true" />
                  ))}
                  {calendar.days.map((day) => {
                    const isSelected = day.date === selectedDate;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        disabled={day.isFuture}
                        onClick={() => setSelectedDate(day.date)}
                        aria-label={`${formatLongLocalDate(day.date)}: ${day.reviewsCompleted} reviews, ${day.wordsLearned} new words`}
                        className={`flex aspect-square items-center justify-center rounded-lg text-[10px] font-bold tabular-nums transition ${
                          day.isFuture
                            ? 'text-stone-300 opacity-40'
                            : heatmapCellColor(day.intensity)
                        } ${
                          day.intensity >= 3 ? 'text-white' : 'text-slate-900'
                        } ${
                          isSelected
                            ? 'ring-2 ring-slate-950 ring-offset-1'
                            : day.isToday
                              ? 'ring-1 ring-amber-600'
                              : ''
                        }`}
                      >
                        {day.dayNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <p className="mb-2 text-[11px] font-medium text-stone-500">
                  <strong className="text-slate-900">{calendar.activeDays}</strong> active day
                  {calendar.activeDays === 1 ? '' : 's'} in the past 365 days
                </p>
                <div ref={yearScrollRef} className="overflow-x-auto pb-1">
                  <div className="inline-flex flex-col gap-1">
                    <div className="relative h-3.5 text-[9px] font-semibold text-stone-400">
                      {calendar.monthMarkers.map((m) => (
                        <span
                          key={`${m.label}-${m.weekIndex}`}
                          className="absolute top-0"
                          style={{ left: `${m.weekIndex * 13}px` }}
                        >
                          {m.label}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-[3px]">
                      {calendar.weeks.map((week, wIdx) => (
                        <div key={wIdx} className="flex flex-col gap-[3px]">
                          {week.map((day, dIdx) =>
                            day ? (
                              <button
                                key={day.date}
                                type="button"
                                onClick={() => setSelectedDate(day.date)}
                                aria-label={`${formatLongLocalDate(day.date)}: ${day.reviewsCompleted} reviews`}
                                className={`h-[10px] w-[10px] rounded-[2px] ${heatmapCellColor(day.intensity)} ${
                                  day.date === selectedDate ? 'ring-1 ring-slate-950' : ''
                                }`}
                              />
                            ) : (
                              <span key={`pad-${wIdx}-${dIdx}`} className="h-[10px] w-[10px]" aria-hidden="true" />
                            ),
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="mt-3 flex items-center justify-end gap-1 text-[10px] font-medium text-stone-400">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span key={lvl} className={`h-2.5 w-2.5 rounded-[3px] ${heatmapCellColor(lvl)}`} />
              ))}
              <span>More</span>
            </div>

            {/* Selected Day Inspector */}
            <div className="mt-3 rounded-2xl border border-stone-200 bg-stone-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-slate-950">
                  {formatLongLocalDate(selectedDay.date)}
                </p>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    selectedDay.goalCompleted
                      ? 'bg-emerald-50 text-emerald-700'
                      : selectedDay.intensity > 0
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-stone-200/60 text-stone-500'
                  }`}
                >
                  {selectedDay.goalCompleted && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                  {selectedDay.goalCompleted
                    ? 'Goal met'
                    : selectedDay.intensity > 0
                      ? 'In progress'
                      : 'No activity'}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <span className="block text-[9px] font-bold uppercase text-stone-400">New words</span>
                  <span className="font-extrabold tabular-nums text-slate-900">
                    {selectedDay.wordsLearned}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold uppercase text-stone-400">Mastered</span>
                  <span className="font-extrabold tabular-nums text-emerald-700">
                    {selectedDay.wordsMastered}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold uppercase text-stone-400">Reviews</span>
                  <span className="font-extrabold tabular-nums text-slate-900">
                    {selectedDay.reviewsCompleted}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold uppercase text-stone-400">Accuracy</span>
                  <span className="font-extrabold tabular-nums text-slate-900">
                    {selectedDay.recallAccuracyPct !== null ? `${selectedDay.recallAccuracyPct}%` : '—'}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block text-[9px] font-bold uppercase text-stone-400">Duration</span>
                  <span className="font-extrabold tabular-nums text-slate-900">
                    {selectedDay.minutesStudied > 0 ? `${selectedDay.minutesStudied} min` : 'Not tracked'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Vocabulary Mastery Analytics */}
          <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                  Vocabulary Mastery
                </h2>
              </div>
              <span className="text-xs font-extrabold tabular-nums text-emerald-700">
                {summary.mastery.masteryPct}%
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight tabular-nums text-emerald-700">
                  {summary.mastery.masteredCount.toLocaleString()}
                </span>
                <span className="text-sm font-semibold tabular-nums text-stone-400">
                  / {summary.mastery.totalCount.toLocaleString()}
                </span>
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-stone-500">
                {masteryTrend.netGrowth !== null
                  ? `${masteryTrend.netGrowth >= 0 ? '+' : ''}${masteryTrend.netGrowth} net in period`
                  : `${summary.newlyMastered} newly mastered`}
              </span>
            </div>

            <div className="mt-3">
              <MasteryLineChart
                points={masteryTrend.points}
                currentMastered={summary.mastery.masteredCount}
              />
            </div>

            {/* Status Breakdown */}
            <div className="mt-3">
              <div className="study-progress-track flex h-2 w-full overflow-hidden rounded-full">
                <div
                  className="rating-seg-good h-full bg-emerald-600"
                  style={{ width: `${(summary.statusCounts.mastered / totalStatus) * 100}%` }}
                />
                <div
                  className="rating-seg-hard h-full bg-amber-500"
                  style={{ width: `${(summary.statusCounts.learning / totalStatus) * 100}%` }}
                />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-xl border border-stone-200 bg-stone-50 px-2 py-1.5">
                  <span className="block text-[9px] font-bold uppercase text-emerald-700">Mastered</span>
                  <span className="text-xs font-extrabold tabular-nums text-slate-950">
                    {summary.statusCounts.mastered.toLocaleString()}
                  </span>
                </div>
                <div className="rounded-xl border border-stone-200 bg-stone-50 px-2 py-1.5">
                  <span className="block text-[9px] font-bold uppercase text-amber-700">Learning</span>
                  <span className="text-xs font-extrabold tabular-nums text-slate-950">
                    {summary.statusCounts.learning.toLocaleString()}
                  </span>
                </div>
                <div className="rounded-xl border border-stone-200 bg-stone-50 px-2 py-1.5">
                  <span className="block text-[9px] font-bold uppercase text-stone-500">New</span>
                  <span className="text-xs font-extrabold tabular-nums text-slate-950">
                    {summary.statusCounts.new.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* CEFR Mastery Breakdown */}
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {summary.cefrBreakdown.map((band) => (
                <div
                  key={band.level}
                  className="rounded-2xl border border-stone-200 bg-stone-50 p-2 text-left"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-extrabold text-slate-950">{band.level}</span>
                    <span className="text-[10px] font-bold tabular-nums text-emerald-700">
                      {band.masteredPct}%
                    </span>
                  </div>
                  <div className="study-progress-track mt-1.5 h-1.5 w-full overflow-hidden rounded-full">
                    <div
                      className="wf-progress-bar h-full w-full origin-left rounded-full bg-emerald-600"
                      style={{ transform: `scaleX(${band.masteredPct / 100})` }}
                    />
                  </div>
                  <p className="mt-1 text-[9px] font-semibold tabular-nums text-stone-500">
                    {band.mastered}/{band.total}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Review Performance */}
          <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                Review Performance
              </h2>
              <span className="text-xs font-extrabold tabular-nums text-slate-950">
                {summary.recallAccuracyPct !== null ? `${summary.recallAccuracyPct}% accuracy` : '—'}
              </span>
            </div>

            <p className="-mt-1.5 text-[10px] leading-relaxed text-stone-500">
              Recall accuracy = (Hard + Good + Easy) ÷ total rated reviews in period.
            </p>

            <RatingDistributionBar
              again={reviewPerf.ratings.again}
              hard={reviewPerf.ratings.hard}
              good={reviewPerf.ratings.good}
              easy={reviewPerf.ratings.easy}
              total={reviewPerf.ratings.total}
            />

            <div>
              <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                {reviewPerf.volumeBucketLabel}
              </p>
              <CompactBarChart
                bars={reviewPerf.volumeBars}
                emptyLabel="No reviews recorded in this period"
              />
            </div>

            {reviewPerf.accuracyBars.length >= 2 && (
              <div>
                <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                  Daily Recall Accuracy
                </p>
                <CompactBarChart
                  bars={reviewPerf.accuracyBars}
                  valueSuffix="%"
                  emptyLabel="Not enough rated reviews yet"
                />
              </div>
            )}

            {reviewPerf.cefrPerformance.length > 0 && (
              <div>
                <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                  Accuracy by CEFR Level
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {reviewPerf.cefrPerformance.map((row) => (
                    <div
                      key={row.level}
                      className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2"
                    >
                      <div>
                        <span className="text-xs font-extrabold text-slate-950">{row.level}</span>
                        <span className="ml-1.5 text-[10px] font-medium tabular-nums text-stone-400">
                          {row.total} rev
                        </span>
                      </div>
                      <span className="text-xs font-extrabold tabular-nums text-emerald-700">
                        {row.accuracyPct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Collapsible Most Frequently Forgotten */}
            <div className="border-t border-stone-200 pt-2.5">
              <button
                type="button"
                aria-expanded={forgottenOpen}
                onClick={() => setForgottenOpen((o) => !o)}
                className="flex w-full items-center justify-between py-1 text-left"
              >
                <span className="text-xs font-extrabold text-slate-900">
                  Most Frequently Forgotten ({reviewPerf.topForgotten.length})
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-stone-400 transition-transform ${
                    forgottenOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {forgottenOpen && (
                <div className="mt-2 space-y-1.5">
                  {reviewPerf.topForgotten.length === 0 ? (
                    <p className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 text-center text-[11px] text-stone-500">
                      Not enough data yet. Words you miss or rate Again will appear here.
                    </p>
                  ) : (
                    reviewPerf.topForgotten.map((word) => (
                      <div
                        key={word.key}
                        className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-extrabold text-slate-950">
                              {word.label}
                            </span>
                            {word.level && (
                              <span className="text-[9px] font-bold text-stone-400">
                                {word.level}
                              </span>
                            )}
                            {word.isLeech && (
                              <span className="rounded-full bg-red-50 px-1.5 py-0.5 text-[9px] font-extrabold text-red-700">
                                Leech
                              </span>
                            )}
                          </div>
                          <p className="truncate text-[10px] text-stone-500">{word.meaning}</p>
                        </div>
                        <span className="shrink-0 text-[10px] font-extrabold tabular-nums text-red-700">
                          {word.lapses > 0 ? `${word.lapses}× lapse` : `${word.errorCount}× miss`}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Section 5: Upcoming Review Forecast */}
          <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                Upcoming Forecast
              </h2>
              <div className="inline-flex rounded-full border border-stone-200 bg-stone-100 p-0.5 text-[10px] font-bold">
                {FORECAST_HORIZONS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={forecastHorizon === h}
                    onClick={() => setForecastHorizon(h)}
                    className={`rounded-full px-2 py-0.5 tabular-nums transition ${
                      forecastHorizon === h
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-stone-500'
                    }`}
                  >
                    {h}d
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold tabular-nums">
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-red-700">
                {forecast.dueNowCount} due now
              </span>
              <span className="text-stone-500">
                {forecast.totalScheduled} scheduled next {forecastHorizon}d
              </span>
            </div>

            <div className="mt-2.5">
              <CompactBarChart
                bars={forecast.days}
                barClassName="bg-amber-600"
                emptyLabel="No future reviews scheduled in this window"
              />
            </div>

            <p className="mt-2 text-[10px] leading-relaxed text-stone-400">
              Based on current FSRS due dates; excludes future new words and rescheduling.
            </p>
          </section>
          </div>
        </main>
      </div>
    </div>
  );
};
