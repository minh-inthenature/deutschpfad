import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Flame,
  CheckCircle2,
  BookOpen,
  ChevronRight,
  Flag,
  AlertCircle,
  Volume2,
  StickyNote,
  Sparkles,
  Zap,
  Settings,
  NotebookPen,
} from 'lucide-react';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { StreakModal } from '../components/StreakModal';
import { TactileButton } from '../components/ui/TactileButton';
import {
  db,
  getTodayDateString,
  recordStudyActivity,
  type CefrLevel,
  type GrammarProgress,
  type VocabItem,
} from '../db/database';
import { GRAMMAR_CHAPTERS } from '../data/grammar';
import type { TabId } from '../components/BottomNav';
import { countDueGrammarReviewItems } from '../utils/grammarReview';
import { getStudyStreak } from '../utils/studyStreak';
import {
  CEFR_ORDER,
  formatWordWithArticle,
  getArticleStyle,
  getLevelStyle,
  speakGerman,
} from '../utils/german';
import { computeVocabMasteryStats, dedupeVocabItems } from '../utils/vocabMastery';

interface HomeViewProps {
  onNavigate: (tab: TabId) => void;
  onOpenMilestone: (code: string) => void;
  onOpenReference?: () => void;
  onOpenMistakes: (autoStartDrill?: boolean) => void;
  onOpenSettings: () => void;
  onOpenLevelModal: (level: CefrLevel) => void;
  onOpenAnalytics: () => void;
  onOpenNotebook: () => void;
  activeMistakesCount: number;
}

function hashDateKey(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function DailyGoalProgress({ kind, completed, available }: {
  kind: 'reviews' | 'words';
  completed: number;
  available: number;
}) {
  const reviews = kind === 'reviews';
  const target = Math.min(reviews ? 20 : 6, completed + available);
  const width = target > 0 ? Math.min(100, 100 * completed / target) : 0;

  return (
    <div className="mt-2.5 space-y-1.5">
      <div className="study-progress-track h-1.5 overflow-hidden rounded-full" aria-hidden="true">
        <div
          className="study-progress-fill h-full rounded-full"
          data-goal={kind}
          style={{ transform: `scaleX(${width / 100})` }}
        />
      </div>
      <p className="streak-muted text-[11px] leading-tight font-medium tabular-nums">
        {target > 0
          ? `${completed} / ${target} ${reviews ? 'reviewed' : 'learned'} today`
          : reviews ? 'No reviews due' : 'No new words left'}
      </p>
    </div>
  );
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onOpenMilestone,
  onOpenMistakes,
  onOpenSettings,
  onOpenLevelModal,
  onOpenAnalytics,
  onOpenNotebook,
  activeMistakesCount,
}) => {
  const vocab = useLiveQuery(() => db.vocab.toArray(), []);
  const milestones = useLiveQuery(() => db.milestones.orderBy('orderIndex').toArray(), []);
  const grammarProgress = useLiveQuery(() => db.grammarProgress.toArray(), []);
  const studyLogs = useLiveQuery(() => db.studyLogs.toArray(), []);
  const activeMistakes = useLiveQuery(
    () => db.mistakeLogs.where('status').equals('active').toArray(),
    [],
  );

  const [spotlightToggle, setSpotlightToggle] = useState<'auto' | 'today'>('auto');
  const [learnedToast, setLearnedToast] = useState<string | null>(null);
  const [streakOpen, setStreakOpen] = useState(false);
  const [todayStr, setTodayStr] = useState(() => getTodayDateString());

  useEffect(() => {
    let timer: number | undefined;
    const refreshDay = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setTodayStr(getTodayDateString(now));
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

  const streak = useMemo(
    () => getStudyStreak(studyLogs ?? [], new Date(`${todayStr}T12:00:00`)),
    [studyLogs, todayStr],
  );

  const stats = useMemo(() => {
    const vList = vocab ?? [];
    const mList = milestones ?? [];
    const now = Date.now();

    const dueVocabCount = vList.filter(
      (v) => v.status !== 'new' && v.nextReviewAt <= now,
    ).length;
    const dueGrammarCount = countDueGrammarReviewItems(grammarProgress ?? [], now);
    const dueCount = dueVocabCount + dueGrammarCount;
    const newCount = vList.filter((v) => v.status === 'new').length;

    const uniqueVocab = dedupeVocabItems(vList);
    const mastery = computeVocabMasteryStats(vList);

    const cefrLevels: CefrLevel[] = ['A0', 'A1', 'A2', 'B1'];
    const cefrProgress = cefrLevels.map((lvl) => {
      const lvlVocab = uniqueVocab.filter((v) => v.level === lvl);
      const lvlMilestones = mList.filter((m) => m.level === lvl);
      const vocabLearned = lvlVocab.filter((v) => v.status !== 'new').length;
      const vocabTotal = lvlVocab.length;
      const pct = vocabTotal > 0 ? Math.round((vocabLearned / vocabTotal) * 100) : 0;
      return {
        level: lvl,
        pct,
        vocabLearned,
        vocabTotal,
        msDone: lvlMilestones.filter((m) => m.completed).length,
        msTotal: lvlMilestones.length,
      };
    });

    const logMap = new Map((studyLogs ?? []).map((l) => [l.date, l]));
    const todayLog = logMap.get(todayStr) ?? {
      date: todayStr,
      minutesStudied: 0,
      wordsLearned: 0,
      reviewsCompleted: 0,
    };

    // 30-day consistency heatmap
    const heatmap: {
      date: string;
      intensity: 0 | 1 | 2 | 3 | 4;
      isToday: boolean;
      minutes: number;
    }[] = [];
    let activeDays30 = 0;
    for (let offset = 29; offset >= 0; offset--) {
      const d = new Date(`${todayStr}T12:00:00`);
      d.setDate(d.getDate() - offset);
      const key = getTodayDateString(d);
      const entry = logMap.get(key);
      const score = entry
        ? entry.minutesStudied + entry.wordsLearned * 3 + entry.reviewsCompleted
        : 0;
      let intensity: 0 | 1 | 2 | 3 | 4 = 0;
      if (score >= 45) intensity = 4;
      else if (score >= 20) intensity = 3;
      else if (score >= 8) intensity = 2;
      else if (score > 0) intensity = 1;
      if (intensity > 0) activeDays30++;
      heatmap.push({
        date: key,
        intensity,
        isToday: key === todayStr,
        minutes: entry?.minutesStudied ?? 0,
      });
    }

    const gMap = new Map<string, GrammarProgress>(
      (grammarProgress ?? []).map((p) => [p.chapterId, p]),
    );
    // Free navigation: recommend the first unmastered chapter in curriculum order
    const nextChapter =
      GRAMMAR_CHAPTERS.find((ch) => (gMap.get(ch.id)?.bestScore ?? 0) < 80) ??
      GRAMMAR_CHAPTERS[0];
    const nextMilestone = nextChapter
      ? { code: nextChapter.id, title: nextChapter.title }
      : mList[0]
        ? { code: mList[0].code, title: mList[0].title }
        : undefined;

    // Top Missed Word (highest errorCount among active mistakes)
    const sortedMistakes = [...(activeMistakes ?? [])].sort(
      (a, b) => b.errorCount - a.errorCount || b.updatedAt - a.updatedAt,
    );
    const topMistake = sortedMistakes[0] ?? null;

    let topMistakeVocab: VocabItem | null = null;
    if (topMistake) {
      if (topMistake.vocabId !== null) {
        topMistakeVocab = vList.find((v) => v.id === topMistake.vocabId) ?? null;
      }
      if (!topMistakeVocab) {
        const bare = topMistake.itemTitle.replace(/^(der|die|das)\s+/i, '').trim().toLowerCase();
        topMistakeVocab = vList.find((v) => v.german.toLowerCase() === bare) ?? null;
      }
    }

    // Today's Word: consistent per YYYY-MM-DD, picking from unlearned A0 words first
    const unlearnedA0 = vList.filter((v) => v.status === 'new' && v.level === 'A0');
    const unlearnedAny = vList
      .filter((v) => v.status === 'new')
      .sort((a, b) => CEFR_ORDER[a.level] - CEFR_ORDER[b.level]);
    const todayPool =
      unlearnedA0.length > 0 ? unlearnedA0 : unlearnedAny.length > 0 ? unlearnedAny : vList;
    const todaysWord =
      todayPool.length > 0 ? todayPool[hashDateKey(todayStr) % todayPool.length] : null;

    return {
      dueCount,
      newCount,
      cefrProgress,
      mastery,
      todayLog,
      heatmap,
      activeDays30,
      nextMilestone,
      topMistake,
      topMistakeVocab,
      todaysWord,
    };
  }, [vocab, milestones, grammarProgress, studyLogs, activeMistakes, todayStr]);

  const showMistakeSpotlight = Boolean(stats.topMistake) && spotlightToggle !== 'today';

  const handleLearnTodaysWord = async (word: VocabItem) => {
    if (!word.id) return;
    const label = formatWordWithArticle(word.article, word.german);
    await db.vocab.update(word.id, {
      status: 'learning',
      intervalDays: 0,
      nextReviewAt: Date.now(),
    });
    await recordStudyActivity({ wordsLearned: 1, minutesStudied: 1 });
    setLearnedToast(label);
    window.setTimeout(() => {
      setLearnedToast((cur) => (cur === label ? null : cur));
    }, 2400);
  };

  const heatmapCellColor = (intensity: 0 | 1 | 2 | 3 | 4): string => {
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
  };

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Warm Editorial Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src={import.meta.env.BASE_URL + 'favicon.png'}
            alt=""
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-xl"
          />
          <div className="min-w-0">
            <h1 className="font-editorial text-xl font-bold tracking-tight text-slate-950 leading-none">
              Deus
            </h1>
            <p className="mt-1 truncate text-[11px] font-medium text-stone-500">
              Daily German · A0 to B1
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <TactileButton
            type="button"
            onClick={() => setStreakOpen(true)}
            aria-label={`Open Streak Sanctuary, ${streak.current} ${streak.current === 1 ? 'day' : 'days'}`}
            aria-haspopup="dialog"
            aria-expanded={streakOpen}
            data-active={streak.activeToday}
            className="streak-pill inline-flex h-10 items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold tabular-nums"
          >
            <Flame className="size-4" aria-hidden="true" />
            {streak.current}d
          </TactileButton>
          <button
            type="button"
            onClick={onOpenNotebook}
            aria-label="Open Notebook"
            title="Notebook"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-slate-700 shadow-2xs transition hover:bg-stone-50 active:scale-95"
          >
            <NotebookPen className="h-4 w-4" />
          </button>
          <ThemeToggleButton />
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-slate-700 shadow-2xs transition hover:bg-stone-50 active:scale-95"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Daily Focus / Mistake Spotlight Hero Card */}
      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
        {/* Card Header + Subtle Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {showMistakeSpotlight ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-red-700">
                <AlertCircle className="h-3.5 w-3.5" />
                Mistake Spotlight
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-800">
                <Sparkles className="h-3.5 w-3.5" />
                Today&apos;s Word
              </span>
            )}
          </div>

          {stats.topMistake && (
            <div className="inline-flex rounded-full border border-stone-200 bg-stone-100 p-0.5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setSpotlightToggle('auto')}
                className={`rounded-full px-2.5 py-1 transition ${
                  showMistakeSpotlight
                    ? 'bg-white text-red-800 shadow-2xs'
                    : 'text-stone-500'
                }`}
              >
                Top Mistake
              </button>
              <button
                type="button"
                onClick={() => setSpotlightToggle('today')}
                className={`rounded-full px-2.5 py-1 transition ${
                  !showMistakeSpotlight
                    ? 'bg-white text-slate-950 shadow-2xs'
                    : 'text-stone-500'
                }`}
              >
                Today&apos;s Word
              </button>
            </div>
          )}
        </div>

        {/* SPOTLIGHT MODE A: TOP MISSED WORD */}
        {showMistakeSpotlight && stats.topMistake && (
          <div className="mt-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {stats.topMistakeVocab && stats.topMistakeVocab.article !== 'none' && (
                    <span
                      className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getArticleStyle(stats.topMistakeVocab.article).solid}`}
                    >
                      {stats.topMistakeVocab.article}
                    </span>
                  )}
                  <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-extrabold text-red-800">
                    Missed {stats.topMistake.errorCount}× · {stats.topMistake.mistakeType}
                  </span>
                </div>

                <h2 className="font-editorial mt-2 text-2xl font-bold tracking-tight text-slate-950">
                  {stats.topMistakeVocab
                    ? formatWordWithArticle(
                        stats.topMistakeVocab.article,
                        stats.topMistakeVocab.german,
                      )
                    : stats.topMistake.itemTitle}
                </h2>

                {stats.topMistakeVocab ? (
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-semibold text-slate-700">
                      {stats.topMistakeVocab.meaning}
                    </span>
                    {stats.topMistakeVocab.plural && stats.topMistakeVocab.plural !== '—' && (
                      <span className="text-stone-500">
                        · Plural: <strong className="text-slate-800">{stats.topMistakeVocab.plural}</strong>
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-1 text-xs font-semibold text-emerald-800">
                    Correct: {stats.topMistake.correctAnswer}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  void speakGerman(
                    stats.topMistakeVocab
                      ? formatWordWithArticle(
                          stats.topMistakeVocab.article,
                          stats.topMistakeVocab.german,
                        )
                      : stats.topMistake!.correctAnswer,
                  )
                }
                aria-label="Pronounce word"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 active:scale-90"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            {stats.topMistake.userNote && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
                <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span className="font-medium">{stats.topMistake.userNote}</span>
              </div>
            )}

            <TactileButton
              type="button"
              onClick={() => onOpenMistakes(true)}
              className="quick-drill-cta wf-primary-cta mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-red-700 py-3.5 text-sm font-bold text-white shadow-xs transition"
            >
              <Zap className="quick-drill-icon h-4 w-4 fill-current" aria-hidden="true" />
              Quick Drill
            </TactileButton>
          </div>
        )}

        {/* SPOTLIGHT MODE B: TODAY'S WORD */}
        {!showMistakeSpotlight && stats.todaysWord && (
          <div className="mt-3.5">
            {learnedToast && (
              <div className="mb-3 flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                Added {learnedToast} to your review queue!
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {stats.todaysWord.article !== 'none' && (
                    <span
                      className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getArticleStyle(stats.todaysWord.article).solid}`}
                    >
                      {stats.todaysWord.article}
                    </span>
                  )}
                  <span
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${getLevelStyle(stats.todaysWord.level)}`}
                  >
                    {stats.todaysWord.level}
                  </span>
                  <span className="text-[11px] font-medium text-stone-400">
                    {stats.todaysWord.topic}
                  </span>
                </div>

                <h2 className="font-editorial mt-2 text-2xl font-bold tracking-tight text-slate-950">
                  {stats.todaysWord.article !== 'none' && (
                    <span className={`mr-1.5 ${getArticleStyle(stats.todaysWord.article).text}`}>
                      {stats.todaysWord.article}
                    </span>
                  )}
                  {stats.todaysWord.german}
                </h2>
                <p className="mt-0.5 text-sm font-semibold text-slate-700">
                  {stats.todaysWord.meaning}
                </p>

                {stats.todaysWord.plural && stats.todaysWord.plural !== '—' && (
                  <p className="mt-1 text-xs text-stone-500">
                    Plural: <strong className="text-slate-800">{stats.todaysWord.plural}</strong>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  void speakGerman(
                    formatWordWithArticle(stats.todaysWord!.article, stats.todaysWord!.german),
                  )
                }
                aria-label="Pronounce today's word"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-slate-900 active:scale-90"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl border border-stone-200/80 bg-stone-50/75 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold leading-relaxed text-slate-900">
                    {stats.todaysWord.exampleDe}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    {stats.todaysWord.exampleEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void speakGerman(stats.todaysWord!.exampleDe)}
                  aria-label="Pronounce example"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-slate-700 active:scale-90"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {stats.todaysWord.status === 'new' ? (
              <button
                type="button"
                onClick={() => void handleLearnTodaysWord(stats.todaysWord!)}
                className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 py-3.5 text-sm font-bold text-white shadow-xs transition active:scale-[0.98]"
              >
                <BookOpen className="h-4 w-4 text-amber-400" />
                Learn Word
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 py-3 text-xs font-bold text-slate-900 active:scale-[0.98]"
              >
                Explore More Words
              </button>
            )}
          </div>
        )}
      </section>

      {/* Due Review Counter & Quick Actions */}
      <section className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('vocab-check')}
          className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-4 text-left shadow-xs transition active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <ChevronRight className="h-4 w-4 text-stone-400" />
          </div>
          <div className="mt-3 w-full">
            <p className="text-2xl font-extrabold tracking-tight text-slate-950">
              {stats.dueCount}
            </p>
            <p className="text-xs font-bold text-slate-800">Due Reviews</p>
            <DailyGoalProgress kind="reviews" completed={stats.todayLog.reviewsCompleted} available={stats.dueCount} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('learn')}
          className="flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-4 text-left shadow-xs transition active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <BookOpen className="h-5 w-5" />
            </span>
            <ChevronRight className="h-4 w-4 text-stone-400" />
          </div>
          <div className="mt-3 w-full">
            <p className="text-2xl font-extrabold tracking-tight text-slate-950">
              {stats.newCount}
            </p>
            <p className="text-xs font-bold text-slate-800">New Words</p>
            <DailyGoalProgress kind="words" completed={stats.todayLog.wordsLearned} available={stats.newCount} />
          </div>
        </button>
      </section>

      {/* Mistake Notebook Summary Card */}
      <button
        type="button"
        onClick={() => onOpenMistakes(false)}
        className="flex w-full items-center justify-between rounded-3xl border border-stone-200 bg-white p-4 text-left shadow-xs transition active:scale-[0.985]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
              activeMistakesCount > 0
                ? 'bg-red-50 text-red-700'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-extrabold text-slate-950">Mistake Notebook</p>
              {activeMistakesCount > 0 && (
                <span className="rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  {activeMistakesCount} active
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-stone-500">
              {activeMistakesCount > 0
                ? 'Review personal notes & drill your weak spots'
                : 'No active mistakes · errors are captured automatically'}
            </p>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-stone-400" />
      </button>

      {/* Vocabulary Progress (Mastery + CEFR A0 → B1) */}
      <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
            Vocabulary Progress
          </h2>
          <span className="text-xs font-extrabold tabular-nums text-emerald-700">
            {stats.mastery.masteryPct}% mastered
          </span>
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold tracking-tight tabular-nums text-emerald-700">
              {stats.mastery.masteredCount.toLocaleString()}
            </span>
            <span className="text-sm font-semibold tabular-nums text-stone-400">
              / {stats.mastery.totalCount.toLocaleString()}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-stone-500">
            Words mastered
          </span>
        </div>

        <div
          className="study-progress-track mt-2 h-1.5 w-full overflow-hidden rounded-full"
          role="progressbar"
          aria-label="Mastered vocabulary progress"
          aria-valuemin={0}
          aria-valuemax={stats.mastery.totalCount}
          aria-valuenow={stats.mastery.masteredCount}
        >
          {vocab !== undefined && (
            <div
              className="wf-progress-bar h-full w-full origin-left rounded-full bg-emerald-600 transition-transform duration-300"
              style={{ transform: `scaleX(${stats.mastery.masteryRatio})` }}
            />
          )}
        </div>

        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {stats.cefrProgress.map((band) => {
            const barColor =
              band.level === 'A0'
                ? 'bg-teal-600'
                : band.level === 'A1'
                  ? 'bg-emerald-600'
                  : band.level === 'A2'
                    ? 'bg-blue-700'
                    : 'bg-amber-600';
            return (
              <button
                key={band.level}
                type="button"
                onClick={() => onOpenLevelModal(band.level)}
                className="cursor-pointer rounded-2xl border border-stone-100 bg-stone-50 p-2 text-left transition hover:border-red-500/60 active:scale-[0.98]"
              >
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-extrabold text-slate-950">{band.level}</span>
                  <span className="text-[10px] font-bold text-stone-600">{band.pct}%</span>
                </div>
                <div className="study-progress-track mt-1.5 h-2 w-full overflow-hidden rounded-full" aria-hidden="true">
                  {vocab !== undefined && (
                    <div
                      className={`cefr-progress-fill wf-progress-bar h-full w-full origin-left rounded-full ${barColor}`}
                      style={{ transform: `scaleX(${band.pct / 100})` }}
                    />
                  )}
                </div>
                <p className="mt-1.5 text-[9px] font-semibold text-stone-500">
                  {band.vocabLearned}/{band.vocabTotal}w
                </p>
              </button>
            );
          })}
        </div>

        {stats.mastery.allMastered ? (
          <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            All {stats.mastery.totalCount.toLocaleString()} words mastered
          </p>
        ) : stats.mastery.isExactMilestone && stats.mastery.reachedMilestone !== null ? (
          <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            Milestone reached: {stats.mastery.reachedMilestone.toLocaleString()} words · Next:{' '}
            {stats.mastery.nextMilestone.toLocaleString()}
          </p>
        ) : (
          <p className="mt-2.5 text-[11px] font-medium tabular-nums text-stone-500">
            Next milestone: {stats.mastery.nextMilestone.toLocaleString()} words ·{' '}
            {stats.mastery.remainingToMilestone.toLocaleString()} left
          </p>
        )}

        {stats.nextMilestone && (
          <button
            type="button"
            onClick={() => onOpenMilestone(stats.nextMilestone!.code)}
            className="mt-3 flex w-full items-center justify-between rounded-2xl border border-stone-200 bg-stone-50/80 px-3.5 py-2.5 text-left transition active:scale-[0.985]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Flag className="h-4 w-4 shrink-0 text-blue-700" />
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
                  Next Milestone · {stats.nextMilestone.code}
                </span>
                <p className="truncate text-xs font-bold text-slate-900">
                  {stats.nextMilestone.title}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-stone-400" />
          </button>
        )}
      </section>

      {/* Compact 30-Day Consistency Heatmap (tappable entry to Learning Analytics) */}
      <button
        type="button"
        onClick={onOpenAnalytics}
        aria-label="Open Learning Analytics"
        className="block w-full rounded-3xl border border-stone-200 bg-white p-4 text-left shadow-xs transition active:scale-[0.985]"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-stone-500">
              30-Day Consistency
              <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            </h2>
            <p className="mt-0.5 text-[11px] text-stone-500">
              <strong className="text-slate-900">{stats.activeDays30}</strong> active day
              {stats.activeDays30 === 1 ? '' : 's'} in the last 30 days
            </p>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-medium text-stone-400">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span key={lvl} className={`h-2.5 w-2.5 rounded-[3px] ${heatmapCellColor(lvl)}`} />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-10 gap-1.5">
          {stats.heatmap.map((cell) => (
            <div
              key={cell.date}
              title={`${cell.date}: ${cell.minutes}m studied`}
              className={`aspect-square rounded-md transition-colors ${heatmapCellColor(cell.intensity)} ${
                cell.isToday ? 'ring-2 ring-slate-950 ring-offset-1' : ''
              }`}
            />
          ))}
        </div>
      </button>

      <StreakModal open={streakOpen} onClose={() => setStreakOpen(false)} streak={streak} />
    </div>
  );
};
