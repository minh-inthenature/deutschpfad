import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Flame, Trophy } from 'lucide-react';
import { useBackHandler, useBackNavigationScope } from '../context/BackNavigationContext';
import { db, getTodayDateString, hasStudyActivity } from '../db/database';
import { completionFeedback } from '../utils/feedback';
import { playStreakUp } from '../utils/soundEngine';
import { getStudyStreak } from '../utils/studyStreak';
import { TactileButton } from './ui/TactileButton';

const CELEBRATED_DATE_KEY = 'deutschpfad.lastCelebratedStudyDate';
let lastCelebratedDate: string | undefined;

function claimDailyCelebration(date: string): boolean {
  if (lastCelebratedDate === date) return false;
  try {
    if (localStorage.getItem(CELEBRATED_DATE_KEY) === date) return false;
    localStorage.setItem(CELEBRATED_DATE_KEY, date);
  } catch {
    // The in-memory guard still works when storage is unavailable.
  }
  lastCelebratedDate = date;
  return true;
}

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const shownValue = useRef(0);
  useLayoutEffect(() => {
    const node = valueRef.current;
    if (!node) return;
    const startValue = shownValue.current;
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 620;
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const progress = duration ? Math.min(Math.max((now - start) / duration, 0), 1) : 1;
      const eased = 1 - (1 - progress) ** 3;
      shownValue.current = Math.round(startValue + (value - startValue) * eased);
      node.textContent = `${shownValue.current}${suffix}`;
      if (progress < 1) frame = requestAnimationFrame(draw);
    };
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [value, suffix]);
  return (
    <>
      <span ref={valueRef} aria-hidden="true">{value}{suffix}</span>
      <span className="sr-only">{value}{suffix}</span>
    </>
  );
}

function Confetti() {
  return (
    <span className="celebration-confetti" aria-hidden="true">
      {Array.from({ length: 18 }, (_, index) => {
        const angle = index * Math.PI * 2 / 18;
        const distance = 58 + (index % 4) * 17;
        return (
          <svg
            key={index}
            viewBox="0 0 10 10"
            style={{
              '--confetti-x': `${Math.round(Math.cos(angle) * distance)}px`,
              '--confetti-y': `${Math.round(Math.sin(angle) * distance)}px`,
              '--confetti-turn': `${index * 43}deg`,
              animationDelay: `${(index % 3) * 23}ms`,
            } as CSSProperties}
          >
            {index % 3 === 0 ? <circle cx="5" cy="5" r="3.2" /> : <path d="M2 1h6v8H2Z" />}
          </svg>
        );
      })}
    </span>
  );
}

interface CelebrationScreenProps {
  title: string;
  correct: number;
  answered: number;
  itemLabel: string;
  itemCount: number;
  bestCombo: number;
  onContinue: () => void;
}

export function CelebrationScreen({
  title, correct, answered, itemLabel, itemCount, bestCombo, onContinue,
}: CelebrationScreenProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const scopeActive = useBackNavigationScope();
  const played = useRef(false);
  const [finishedAt] = useState(() => new Date());
  const [streakIncrease, setStreakIncrease] = useState<number>();
  const logs = useLiveQuery(() => scopeActive ? db.studyLogs.toArray() : [], [scopeActive]);

  useBackHandler(scopeActive, onContinue);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !scopeActive) return;
    dialog.showModal();
    return () => dialog.close();
  }, [scopeActive]);

  useEffect(() => {
    if (!scopeActive || played.current) return;
    played.current = true;
    completionFeedback();
  }, [scopeActive]);

  useEffect(() => {
    if (!scopeActive || !logs || streakIncrease !== undefined) return;
    const date = getTodayDateString(finishedAt);
    if (!logs.some((log) => log.date === date && hasStudyActivity(log))) return;
    if (claimDailyCelebration(date)) {
      setStreakIncrease(getStudyStreak(logs, finishedAt).current);
      playStreakUp();
    }
  }, [finishedAt, logs, scopeActive, streakIncrease]);

  const accuracy = answered > 0 ? Math.round(100 * correct / answered) : undefined;
  return (
    <dialog
      ref={dialogRef}
      className="celebration-screen"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <div className="celebration-content mx-auto flex max-w-md flex-col justify-center px-5 py-8 text-center">
        <div className="celebration-hero relative mx-auto mb-5 grid size-20 shrink-0 place-items-center rounded-3xl">
          <Confetti />
          <Trophy className="size-10" strokeWidth={1.8} aria-hidden="true" />
        </div>
        <h2 id={titleId} className="font-editorial mb-6 text-3xl leading-tight font-bold tracking-tight">{title}</h2>
        <dl className="grid grid-cols-3 gap-2">
          {([
            { label: 'Accuracy', value: accuracy, suffix: '%' },
            { label: itemLabel, value: itemCount },
            { label: 'Best Combo', value: bestCombo, suffix: 'x' },
          ]).map(({ label, value, suffix }) => (
            <div key={label} className="celebration-stat flex min-w-0 flex-col-reverse rounded-2xl border px-1 py-3">
              <dt className="celebration-muted text-[10px] leading-tight font-semibold">{label}</dt>
              <dd className="mb-1 text-xl font-extrabold tabular-nums">
                {value === undefined
                  ? <span aria-label="No questions answered">—</span>
                  : <CountUp value={value} suffix={suffix} />}
              </dd>
            </div>
          ))}
        </dl>
        {streakIncrease !== undefined && (
          <div className="celebration-streak mt-4 flex items-center justify-center gap-2 rounded-2xl px-3 py-3" role="status">
            <Flame className="celebration-flame size-6" aria-hidden="true" />
            <span className="text-sm font-extrabold">Daily streak</span>
            <span className="relative text-lg leading-none font-extrabold tabular-nums">
              <span aria-hidden="true" className="celebration-old-streak absolute inset-0">
                {streakIncrease - 1}d
              </span>
              <span className="celebration-streak-flip block">{streakIncrease}d</span>
            </span>
            <span className="sr-only">Up from {streakIncrease - 1} days</span>
          </div>
        )}
        <TactileButton
          autoFocus
          onClick={onContinue}
          className="sv-primary-cta mt-6 w-full rounded-2xl py-4 text-sm font-extrabold"
        >
          Continue
        </TactileButton>
      </div>
    </dialog>
  );
}
