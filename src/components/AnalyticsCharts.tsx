import React, { useState } from 'react';
import type { ChartBar, MasteryTrendPoint } from '../utils/learningAnalytics';

interface MasteryLineChartProps {
  points: MasteryTrendPoint[];
  currentMastered: number;
}

export const MasteryLineChart: React.FC<MasteryLineChartProps> = ({
  points,
  currentMastered,
}) => {
  if (points.length < 2) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-4 text-center">
        <p className="text-xs font-bold text-slate-800">Not enough data yet</p>
        <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
          Tracking started at <strong className="text-emerald-700 tabular-nums">{currentMastered.toLocaleString()}</strong> mastered word{currentMastered === 1 ? '' : 's'}. Review on another day to build your trend line.
        </p>
      </div>
    );
  }

  const width = 320;
  const height = 104;
  const padX = 10;
  const padTop = 14;
  const padBottom = 10;

  const values = points.map((p) => p.mastered);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const minVal = rawMin === rawMax ? Math.max(0, rawMin - 1) : rawMin;
  const maxVal = rawMin === rawMax ? rawMax + 1 : rawMax;
  const span = Math.max(1, maxVal - minVal);

  const coords = points.map((p, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y = padTop + (1 - (p.mastered - minVal) / span) * (height - padTop - padBottom);
    return { x, y, point: p };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const baselineY = height - padBottom;
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`;

  const first = coords[0];
  const last = coords[coords.length - 1];

  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3 pt-3 pb-2.5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-24 w-full overflow-visible"
        role="img"
        aria-label={`Mastered vocabulary trend from ${first.point.mastered} to ${last.point.mastered}`}
      >
        <line
          x1={padX}
          y1={baselineY}
          x2={width - padX}
          y2={baselineY}
          className="stroke-stone-200"
          strokeWidth={1}
        />
        <path d={areaPath} className="fill-emerald-600/15" />
        <path
          d={linePath}
          fill="none"
          className="stroke-emerald-600"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={first.x} cy={first.y} r={3} className="fill-emerald-600" />
        <circle cx={last.x} cy={last.y} r={3.5} className="fill-emerald-700" />
      </svg>
      <div className="mt-1 flex items-center justify-between text-[10px] font-medium tabular-nums text-stone-500">
        <span>{first.point.label} · {first.point.mastered.toLocaleString()}</span>
        <span className="font-bold text-emerald-700">
          {last.point.label} · {last.point.mastered.toLocaleString()}
        </span>
      </div>
    </div>
  );
};

interface CompactBarChartProps {
  bars: ChartBar[];
  barClassName?: string;
  emptyLabel?: string;
  valueSuffix?: string;
  maxBars?: number;
}

export const CompactBarChart: React.FC<CompactBarChartProps> = ({
  bars,
  barClassName = 'bg-emerald-600 wf-progress-bar',
  emptyLabel = 'No activity in this period',
  valueSuffix = '',
  maxBars = 30,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visible = bars.slice(-maxBars);
  const hasAnyValue = visible.some((b) => b.value > 0);

  if (visible.length === 0 || !hasAnyValue) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-4 text-center text-[11px] font-medium text-stone-500">
        {emptyLabel}
      </div>
    );
  }

  const maxVal = Math.max(1, ...visible.map((b) => b.value));
  const selected = visible.find((b) => b.id === selectedId) ?? null;
  const showEveryNth = visible.length > 14 ? Math.ceil(visible.length / 6) : visible.length > 8 ? 2 : 1;

  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3 pt-3 pb-2.5">
      <div className="mb-1.5 flex h-4 items-center justify-between text-[10px] font-semibold tabular-nums">
        <span className="text-stone-500">
          {selected ? selected.label : `Peak: ${maxVal.toLocaleString()}${valueSuffix}`}
        </span>
        <span className="font-bold text-slate-900">
          {selected
            ? `${selected.value.toLocaleString()}${valueSuffix}${selected.sublabel ? ` · ${selected.sublabel}` : ''}`
            : 'Tap bar for details'}
        </span>
      </div>

      <div className="flex h-20 items-end gap-[3px]">
        {visible.map((bar) => {
          const pct = bar.value > 0 ? Math.max(8, Math.round((bar.value / maxVal) * 100)) : 3;
          const isSelected = selected?.id === bar.id;
          return (
            <button
              key={bar.id}
              type="button"
              onClick={() => setSelectedId((cur) => (cur === bar.id ? null : bar.id))}
              aria-label={`${bar.label}: ${bar.value}${valueSuffix}`}
              className="flex h-full flex-1 flex-col items-center justify-end rounded-sm focus-visible:outline-2"
            >
              <div
                className={`w-full rounded-t-[3px] transition-opacity ${
                  bar.value > 0 ? barClassName : 'study-progress-track opacity-60'
                } ${selected && !isSelected ? 'opacity-45' : 'opacity-100'}`}
                style={{ height: `${pct}%` }}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-1.5 flex gap-[3px]">
        {visible.map((bar, idx) => (
          <span
            key={bar.id}
            className="flex-1 truncate text-center text-[9px] font-medium tabular-nums text-stone-400"
          >
            {idx % showEveryNth === 0 || idx === visible.length - 1 ? bar.shortLabel : ''}
          </span>
        ))}
      </div>
    </div>
  );
};

interface RatingDistributionBarProps {
  again: number;
  hard: number;
  good: number;
  easy: number;
  total: number;
}

export const RatingDistributionBar: React.FC<RatingDistributionBarProps> = ({
  again,
  hard,
  good,
  easy,
  total,
}) => {
  if (total === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-4 text-center text-[11px] font-medium text-stone-500">
        Not enough rated reviews yet. Complete Recall Flip or drill reviews to see your distribution.
      </div>
    );
  }

  const segments = [
    { key: 'again', label: 'Again', count: again, bg: 'rating-seg-again bg-red-600', text: 'text-red-700' },
    { key: 'hard', label: 'Hard', count: hard, bg: 'rating-seg-hard bg-amber-500', text: 'text-amber-700' },
    { key: 'good', label: 'Good', count: good, bg: 'rating-seg-good bg-emerald-600', text: 'text-emerald-700' },
    { key: 'easy', label: 'Easy', count: easy, bg: 'rating-seg-easy bg-blue-600', text: 'text-blue-700' },
  ];

  return (
    <div className="space-y-2.5">
      <div className="study-progress-track flex h-2.5 w-full overflow-hidden rounded-full" role="img" aria-label={`Ratings: ${again} again, ${hard} hard, ${good} good, ${easy} easy`}>
        {segments.map((seg) =>
          seg.count > 0 ? (
            <div
              key={seg.key}
              className={`h-full ${seg.bg}`}
              style={{ width: `${(seg.count / total) * 100}%` }}
            />
          ) : null,
        )}
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {segments.map((seg) => {
          const pct = Math.round((seg.count / total) * 100);
          return (
            <div key={seg.key} className="rounded-xl border border-stone-200 bg-stone-50 px-2 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1">
                <span className={`h-1.5 w-1.5 rounded-full ${seg.bg}`} aria-hidden="true" />
                <span className="text-[10px] font-bold text-stone-500">{seg.label}</span>
              </div>
              <p className={`mt-0.5 text-xs font-extrabold tabular-nums ${seg.text}`}>
                {seg.count}
              </p>
              <p className="text-[9px] font-medium tabular-nums text-stone-400">{pct}%</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
