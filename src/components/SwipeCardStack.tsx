import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { tapFeedback } from '../utils/feedback';

interface Drag {
  id: number;
  startX: number;
  startY: number;
  x: number;
  time: number;
  velocity: number;
  horizontal: boolean;
}

interface SwipeCardStackProps {
  children: ReactNode;
  peekCount: number;
  rightLabel: string;
  onSwipe: (direction: 'left' | 'right') => void | Promise<void>;
}

export function SwipeCardStack({ children, peekCount, rightLabel, onSwipe }: SwipeCardStackProps) {
  const drag = useRef<Drag | null>(null);
  const locked = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || locked.current ||
        (event.target instanceof Element && event.target.closest('button, a, input, [role="button"], [tabindex]'))) return;
    drag.current = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      x: event.clientX, time: event.timeStamp, velocity: 0, horizontal: false,
    };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const x = event.clientX - current.startX;
    const y = event.clientY - current.startY;
    if (!current.horizontal) {
      if (Math.abs(y) > 9 && Math.abs(y) > Math.abs(x)) {
        drag.current = null;
        return;
      }
      if (Math.abs(x) < 8) return;
      current.horizontal = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    const elapsed = Math.max(1, event.timeStamp - current.time);
    current.velocity = (event.clientX - current.x) / elapsed;
    current.x = event.clientX;
    current.time = event.timeStamp;
    setOffset(x * .84);
  }

  function finish(event: PointerEvent<HTMLDivElement>, cancelled: boolean) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const x = event.clientX - current.startX;
    const width = event.currentTarget.offsetWidth;
    const fast = Math.abs(x) > 35 && Math.sign(x) === Math.sign(current.velocity) &&
      Math.abs(current.velocity) > .45 && event.timeStamp - current.time < 85;
    if (cancelled || !current.horizontal || (Math.abs(x) < Math.min(width * .23, 84) && !fast)) {
      setOffset(0);
      return;
    }
    locked.current = true;
    tapFeedback();
    setLeaving(true);
    setOffset(Math.sign(x) * (width + 72));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(() => {
      void Promise.resolve().then(() => onSwipe(x < 0 ? 'left' : 'right')).finally(() => {
        setOffset(0);
        setLeaving(false);
        locked.current = false;
      });
    }, reduceMotion ? 0 : 160);
  }

  return (
    <div className="learn-card-stack relative" data-peek-count={peekCount} style={{ paddingBottom: peekCount * 7 }}>
      {peekCount > 1 && <div className="learn-peek-card" data-depth="2" aria-hidden="true" />}
      {peekCount > 0 && <div className="learn-peek-card" data-depth="1" aria-hidden="true" />}
      <div
        className="learn-swipe-card relative select-none rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
        data-dragging={dragging || undefined}
        data-leaving={leaving || undefined}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={(event) => finish(event, false)}
        onPointerLeave={(event) => {
          if (!drag.current?.horizontal) finish(event, true);
        }}
        onPointerCancel={(event) => finish(event, true)}
        onLostPointerCapture={(event) => {
          // Touch starts with implicit capture on the tapped child.
          if (event.target === event.currentTarget) finish(event, true);
        }}
        style={{
          '--drag-offset': `${offset}px`,
          '--drag-rotate': `${Math.max(-13, Math.min(13, offset * .065))}deg`,
        } as CSSProperties}
      >
        {children}
        <div
          aria-hidden="true"
          className="learn-swipe-overlay absolute inset-0 flex items-start justify-center rounded-[inherit] p-3"
          data-direction={offset > 0 ? 'right' : 'left'}
          style={{ opacity: Math.min(1, Math.max(0, (Math.abs(offset) - 12) / 54)) }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold">
            {offset > 0 ? <ArrowRight className="size-4" /> : <ArrowLeft className="size-4" />}
            {offset > 0 ? rightLabel : 'Skip'}
          </span>
        </div>
      </div>
    </div>
  );
}
