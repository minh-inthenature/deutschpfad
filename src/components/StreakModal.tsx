import { useId } from 'react';
import { Check, Flag, X } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import type { StreakDay, StudyStreak } from '../utils/studyStreak';

const statusLabels: Record<StreakDay['status'], string> = {
  completed: 'completed',
  missed: 'missed',
  pending: 'practice pending',
  upcoming: 'upcoming',
};

function StreakFlame({ active }: { active: boolean }) {
  const gradientId = useId();
  return (
    <svg
      viewBox="0 0 96 96"
      aria-hidden="true"
      className="streak-flame mx-auto size-20"
      data-active={active}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="55%" y2="100%">
          <stop offset="0%" stopColor="var(--streak-flame-tip)" />
          <stop offset="100%" stopColor="var(--streak-flame-base)" />
        </linearGradient>
      </defs>
      <circle className="streak-flame-halo" cx="48" cy="50" r="37" />
      <g className="streak-flame-shape">
        <path
          className="streak-flame-outline"
          fill={active ? `url(#${gradientId})` : 'none'}
          strokeWidth={active ? 0 : 2}
          strokeLinejoin="round"
          d="M49 14c4 14-15 23-15 38-4-2-6-6-6-11-6 6-9 13-9 21 0 16 12 27 29 27s29-11 29-27c0-11-6-20-14-26 1 6-1 10-4 13 1-15-3-27-10-35Z"
        />
        <path
          className="streak-flame-core"
          d="M48 84c-8 0-13-5-13-12 0-6 5-11 12-17-1 6 4 8 4 12 3-1 4-3 5-6 3 3 5 7 5 11 0 7-6 12-13 12Z"
        />
      </g>
    </svg>
  );
}

interface StreakModalProps {
  open: boolean;
  onClose: () => void;
  streak: StudyStreak;
}

export function StreakModal({ open, onClose, streak }: StreakModalProps) {
  const { current, best, activeToday, week, nextMilestone, finalMilestone } = streak;
  const target = nextMilestone ?? finalMilestone;
  const progress = Math.min(current, target);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      label="Streak Sanctuary"
      portal
      sheetClassName="streak-sheet flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl shadow-2xl pb-safe"
    >
      <header className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-1 sm:px-5">
        <h2 className="font-editorial text-xl font-bold tracking-tight">Streak Sanctuary</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close streak sanctuary"
          className="streak-close grid size-11 shrink-0 place-items-center rounded-full"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <div className="space-y-4 overflow-y-auto overscroll-contain px-4 pb-5 sm:px-5">
        <div className="streak-hero rounded-3xl px-3 pb-3 pt-2 text-center" data-active={activeToday}>
          <StreakFlame active={activeToday} />
          <p className="streak-status mt-1 text-xs font-semibold" aria-live="polite">
            {activeToday
              ? 'You kept your flame alive today'
              : current > 0
                ? 'Complete 1 session to keep your flame alive'
                : 'Complete 1 session to light your flame'}
          </p>
          <dl className="streak-counters mt-3 grid grid-cols-2 divide-x border-t pt-3">
            <div className="flex flex-col-reverse">
              <dt className="streak-muted text-[11px] font-semibold">Current streak</dt>
              <dd className="text-2xl leading-7 font-extrabold tabular-nums">
                {current} <span className="text-xs font-semibold">{current === 1 ? 'day' : 'days'}</span>
              </dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="streak-muted text-[11px] font-semibold">Best streak</dt>
              <dd className="text-2xl leading-7 font-extrabold tabular-nums">
                {best} <span className="text-xs font-semibold">{best === 1 ? 'day' : 'days'}</span>
              </dd>
            </div>
          </dl>
        </div>

        <section aria-label="This week">
          <h3 className="text-sm font-bold">This week</h3>
          <ol className="mt-2 grid grid-cols-7 gap-1" role="list">
            {week.map(({ date, name, status, isToday }) => (
              <li key={date} className="flex flex-col items-center gap-1.5">
                <span className="sr-only">{name}, {statusLabels[status]}{isToday ? ', today' : ''}</span>
                <span
                  className="streak-day grid size-8 place-items-center rounded-full sm:size-9"
                  data-status={status}
                  data-today={isToday}
                  aria-hidden="true"
                >
                  {status === 'completed' && <Check className="size-4" strokeWidth={3} />}
                  {status === 'missed' && <X className="size-3.5" />}
                  {status === 'pending' && <span className="size-1.5 rounded-full bg-current" />}
                </span>
                <span className="streak-muted text-[10px] font-semibold" aria-hidden="true">
                  {name.slice(0, 3)}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="streak-milestone rounded-2xl border p-3">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            <h3 className="flex items-center gap-1.5 font-bold">
              <Flag className="streak-accent size-3.5 shrink-0" aria-hidden="true" />
              {nextMilestone ? 'Next streak milestone' : 'All streak milestones reached'}
            </h3>
            <span className="streak-accent shrink-0 font-bold tabular-nums">{progress} / {target} days</span>
          </div>
          <div
            className="study-progress-track h-1.5 overflow-hidden rounded-full"
            role="progressbar"
            aria-label="Streak milestone"
            aria-valuemax={target}
            aria-valuenow={progress}
            aria-valuetext={`${progress} of ${target} days`}
          >
            <div className="study-progress-fill h-full rounded-full" style={{ transform: `scaleX(${progress / target})` }} />
          </div>
        </section>
      </div>
    </BottomSheet>
  );
}
