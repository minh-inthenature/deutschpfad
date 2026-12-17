import { Flame } from 'lucide-react';

export function SessionProgress({ percent, combo }: { percent: number; combo: number }) {
  const tier = combo >= 10 ? 10 : combo >= 5 ? 5 : combo >= 3 ? 3 : 0;
  const progress = Math.max(0, Math.min(100, percent));

  return (
    <div className="session-progress flex min-h-6 items-center gap-2" data-combo={tier || undefined}>
      <div
        className="session-progress-track h-2 min-w-0 flex-1 overflow-hidden rounded-full"
        role="progressbar"
        aria-label="Session progress"
        aria-valuenow={Math.round(progress)}
      >
        <div className="session-progress-fill h-full rounded-full" style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
      {tier > 0 && (
        <span
          key={tier}
          className="session-combo inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-extrabold tabular-nums"
          role="status"
        >
          <Flame className="size-3.5" aria-hidden="true" />
          {combo}x Combo
        </span>
      )}
    </div>
  );
}
