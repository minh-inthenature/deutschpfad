import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { InteractiveSentence } from '../InteractiveSentence';
import { tapFeedback } from '../../utils/feedback';
import {
  hapticSelectionChanged,
  hapticSelectionEnd,
  hapticSelectionStart,
} from '../../utils/haptics';
import {
  applyTileInsertion,
  buildPreviewItems,
  computeSortableInsertionIndex,
  shouldAcceptInsertionChange,
  type LastInsertionSwitch,
  type LayoutRect,
  type TileDragSource,
  type TileSlotRect,
} from '../../utils/sortableTileLayout';

export interface SortableSentenceBuilderProps {
  tokens: string[];
  pickedIndices: number[];
  onChangePickedIndices: React.Dispatch<React.SetStateAction<number[]>>;
  submitted: boolean;
  resetKey: string;
}

interface DragSession {
  source: TileDragSource;
  bankIdx: number;
  label: string;
  width: number;
  height: number;
  initialX: number;
  initialY: number;
  touchLiftY: number;
  insertionIndex: number | null;
  overBank: boolean;
}

interface ActiveDragRef {
  source: TileDragSource;
  bankIdx: number;
  label: string;
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  lastMoveX: number;
  lastMoveY: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  touchLiftY: number;
  activationPx: number;
  active: boolean;
  insertionIndex: number | null;
  overBank: boolean;
  lastSwitch: LastInsertionSwitch | null;
}

const TOUCH_ACTIVATION_PX = 7;
const POINTER_ACTIVATION_PX = 5;
const TOUCH_LIFT_Y = -16;
const FLIP_DURATION_MS = 190;
const FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

function toLayoutRect(rect: DOMRect): LayoutRect {
  return {
    left: rect.left,
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
  };
}

function getUntransformedRect(
  el: HTMLElement,
  originX: number,
  originY: number,
): LayoutRect {
  const left = originX + el.offsetLeft;
  const top = originY + el.offsetTop;
  const width = el.offsetWidth;
  const height = el.offsetHeight;
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
  };
}

export const SortableSentenceBuilder: React.FC<SortableSentenceBuilderProps> = ({
  tokens,
  pickedIndices,
  onChangePickedIndices,
  submitted,
  resetKey,
}) => {
  const [dragSession, setDragSession] = useState<DragSession | null>(null);
  const [popBankIdx, setPopBankIdx] = useState<number | null>(null);

  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const assemblyFlexRef = useRef<HTMLDivElement | null>(null);
  const bankZoneRef = useRef<HTMLDivElement | null>(null);
  const placeholderRef = useRef<HTMLSpanElement | null>(null);
  const ghostElRef = useRef<HTMLDivElement | null>(null);

  const tileElMapRef = useRef<Map<number, HTMLElement>>(new Map());
  const prevPositionsRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const activeAnimsRef = useRef<Map<number, Animation>>(new Map());

  const dragRef = useRef<ActiveDragRef | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const pickedIndicesRef = useRef<number[]>(pickedIndices);
  pickedIndicesRef.current = pickedIndices;

  const lastPointerActionRef = useRef<{
    source: TileDragSource;
    bankIdx: number;
    time: number;
  } | null>(null);

  const cancelAllAnims = useCallback(() => {
    for (const anim of activeAnimsRef.current.values()) {
      anim.cancel();
    }
    activeAnimsRef.current.clear();
  }, []);

  const snapshotTilePositions = useCallback(() => {
    const container = assemblyFlexRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const snapshot = new Map<number, { x: number; y: number }>();
    for (const [bankIdx, el] of tileElMapRef.current.entries()) {
      const rect = el.getBoundingClientRect();
      snapshot.set(bankIdx, {
        x: rect.left - containerRect.left,
        y: rect.top - containerRect.top,
      });
    }
    prevPositionsRef.current = snapshot;
  }, []);

  const previewItems = useMemo(
    () =>
      buildPreviewItems(
        pickedIndices,
        dragSession?.source ?? null,
        dragSession?.bankIdx ?? null,
        dragSession?.insertionIndex ?? null,
      ),
    [pickedIndices, dragSession],
  );

  const previewKey = useMemo(
    () =>
      previewItems
        .map((entry) => (entry.kind === 'placeholder' ? `P:${entry.bankIdx}` : `T:${entry.bankIdx}`))
        .join('|'),
    [previewItems],
  );

  // WAAPI FLIP animation whenever tiles reorder, wrap across rows, enter, or leave.
  useLayoutEffect(() => {
    const prev = prevPositionsRef.current;
    if (prev.size === 0) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    cancelAllAnims();

    const container = assemblyFlexRef.current;
    if (container && !reduceMotion) {
      const containerRect = container.getBoundingClientRect();
      for (const [bankIdx, el] of tileElMapRef.current.entries()) {
        const prevPos = prev.get(bankIdx);
        if (!prevPos) continue;
        const currRect = el.getBoundingClientRect();
        const currX = currRect.left - containerRect.left;
        const currY = currRect.top - containerRect.top;
        const dx = prevPos.x - currX;
        const dy = prevPos.y - currY;
        if (Math.hypot(dx, dy) > 0.5 && typeof el.animate === 'function') {
          const anim = el.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration: FLIP_DURATION_MS,
              easing: FLIP_EASING,
            },
          );
          activeAnimsRef.current.set(bankIdx, anim);
          const clearIfCurrent = () => {
            if (activeAnimsRef.current.get(bankIdx) === anim) {
              activeAnimsRef.current.delete(bankIdx);
            }
          };
          anim.onfinish = clearIfCurrent;
          anim.oncancel = clearIfCurrent;
        }
      }
    }

    prevPositionsRef.current = new Map();
  }, [previewKey, cancelAllAnims]);

  // Clean up listeners and active drag state on unmount.
  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      cancelAllAnims();
    };
  }, [cancelAllAnims]);

  // Cancel any in-flight drag or animation when switching sentences or submitting.
  useEffect(() => {
    if (!submitted) {
      dragCleanupRef.current?.();
      dragRef.current = null;
      setDragSession(null);
      setPopBankIdx(null);
      prevPositionsRef.current.clear();
      cancelAllAnims();
      return;
    }
    dragCleanupRef.current?.();
    dragRef.current = null;
    setDragSession(null);
    setPopBankIdx(null);
    prevPositionsRef.current.clear();
    cancelAllAnims();
  }, [resetKey, submitted, cancelAllAnims]);

  const measureHitAt = useCallback((clientX: number, clientY: number, cur: ActiveDragRef) => {
    const zone = dropZoneRef.current;
    if (!zone) {
      return {
        hit: { index: null as number | null, overBank: false },
        hitPoint: { x: clientX, y: clientY },
      };
    }

    const gx = clientX - cur.offsetX;
    const gy = clientY - cur.offsetY;
    const hitPoint = {
      x: gx + cur.width / 2,
      y: gy + cur.height / 2 + cur.touchLiftY,
    };

    const zoneRect = toLayoutRect(zone.getBoundingClientRect());
    const bankRect = bankZoneRef.current
      ? toLayoutRect(bankZoneRef.current.getBoundingClientRect())
      : null;

    const flexEl = assemblyFlexRef.current;
    const tileRects: TileSlotRect[] = [];
    let placeholderRect: LayoutRect | null = null;

    if (flexEl) {
      const flexRect = flexEl.getBoundingClientRect();
      const originX = flexRect.left + flexEl.clientLeft;
      const originY = flexRect.top + flexEl.clientTop;
      const currentPicked = pickedIndicesRef.current;
      const remaining =
        cur.source === 'answer'
          ? currentPicked.filter((id) => id !== cur.bankIdx)
          : currentPicked;

      for (let slotIndex = 0; slotIndex < remaining.length; slotIndex++) {
        const el = tileElMapRef.current.get(remaining[slotIndex]);
        if (el) {
          tileRects.push({
            slotIndex,
            rect: getUntransformedRect(el, originX, originY),
          });
        }
      }

      if (placeholderRef.current) {
        placeholderRect = getUntransformedRect(placeholderRef.current, originX, originY);
      }
    }

    const hit = computeSortableInsertionIndex({
      point: hitPoint,
      zoneRect,
      bankRect,
      tileRects,
      placeholderRect,
      currentInsertionIndex: cur.insertionIndex,
      source: cur.source,
    });

    return { hit, hitPoint };
  }, []);

  const performTap = useCallback(
    (source: TileDragSource, bankIdx: number) => {
      if (submitted) return;
      if (source === 'bank') {
        if (pickedIndicesRef.current.includes(bankIdx)) return;
        snapshotTilePositions();
        setPopBankIdx(bankIdx);
        tapFeedback();
        onChangePickedIndices((prev) => (prev.includes(bankIdx) ? prev : [...prev, bankIdx]));
      } else {
        snapshotTilePositions();
        setPopBankIdx((prev) => (prev === bankIdx ? null : prev));
        tapFeedback();
        onChangePickedIndices((prev) => prev.filter((id) => id !== bankIdx));
      }
    },
    [submitted, snapshotTilePositions, onChangePickedIndices],
  );

  const handleTileClick = useCallback(
    (source: TileDragSource, bankIdx: number) => {
      if (submitted) return;
      const last = lastPointerActionRef.current;
      if (
        last &&
        last.source === source &&
        last.bankIdx === bankIdx &&
        performance.now() - last.time < 450
      ) {
        return;
      }
      performTap(source, bankIdx);
    },
    [submitted, performTap],
  );

  const startTileDrag = useCallback(
    (
      e: React.PointerEvent<HTMLButtonElement>,
      source: TileDragSource,
      bankIdx: number,
    ) => {
      if (submitted) return;
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (source === 'bank' && pickedIndicesRef.current.includes(bankIdx)) return;

      dragCleanupRef.current?.();

      const rect = e.currentTarget.getBoundingClientRect();
      const isTouch = e.pointerType === 'touch';
      const touchLiftY = isTouch ? TOUCH_LIFT_Y : 0;
      const initialAnswerSlot =
        source === 'answer' ? pickedIndicesRef.current.indexOf(bankIdx) : -1;

      const initial: ActiveDragRef = {
        source,
        bankIdx,
        label: tokens[bankIdx] ?? '',
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        startX: e.clientX,
        startY: e.clientY,
        clientX: e.clientX,
        clientY: e.clientY,
        lastMoveX: e.clientX,
        lastMoveY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
        touchLiftY,
        activationPx: isTouch ? TOUCH_ACTIVATION_PX : POINTER_ACTIVATION_PX,
        active: false,
        insertionIndex: source === 'answer' && initialAnswerSlot >= 0 ? initialAnswerSlot : null,
        overBank: false,
        lastSwitch: null,
      };
      dragRef.current = initial;

      const syncGhostTransform = (clientX: number, clientY: number, cur: ActiveDragRef) => {
        const ghost = ghostElRef.current;
        if (!ghost) return;
        const gx = clientX - cur.offsetX;
        const gy = clientY - cur.offsetY;
        ghost.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      };

      const handleMove = (ev: PointerEvent) => {
        const cur = dragRef.current;
        if (!cur || ev.pointerId !== cur.pointerId) return;

        cur.clientX = ev.clientX;
        cur.clientY = ev.clientY;

        if (!cur.active) {
          const dist = Math.hypot(ev.clientX - cur.startX, ev.clientY - cur.startY);
          if (dist < cur.activationPx) return;

          cur.active = true;
          cur.lastMoveX = ev.clientX;
          cur.lastMoveY = ev.clientY;
          setPopBankIdx(null);

          const { hit } = measureHitAt(ev.clientX, ev.clientY, cur);
          cur.insertionIndex = hit.index;
          cur.overBank = hit.overBank;

          snapshotTilePositions();
          void hapticSelectionStart();
          setDragSession({
            source: cur.source,
            bankIdx: cur.bankIdx,
            label: cur.label,
            width: cur.width,
            height: cur.height,
            initialX: ev.clientX - cur.offsetX,
            initialY: ev.clientY - cur.offsetY,
            touchLiftY: cur.touchLiftY,
            insertionIndex: cur.insertionIndex,
            overBank: cur.overBank,
          });
          ev.preventDefault();
          return;
        }

        ev.preventDefault();
        cur.lastMoveX = ev.clientX;
        cur.lastMoveY = ev.clientY;
        syncGhostTransform(ev.clientX, ev.clientY, cur);

        const { hit, hitPoint } = measureHitAt(ev.clientX, ev.clientY, cur);
        const now = performance.now();
        const indexAccepted = shouldAcceptInsertionChange({
          currentIndex: cur.insertionIndex,
          nextIndex: hit.index,
          lastSwitch: cur.lastSwitch,
          point: hitPoint,
          now,
        });

        const nextIndex = indexAccepted ? hit.index : cur.insertionIndex;
        const overBankChanged = hit.overBank !== cur.overBank;

        if (indexAccepted || overBankChanged) {
          if (indexAccepted) {
            const prevIndex = cur.insertionIndex;
            cur.lastSwitch = {
              fromIndex: prevIndex,
              toIndex: nextIndex,
              x: hitPoint.x,
              y: hitPoint.y,
              time: now,
            };
            if (nextIndex !== null || (cur.source === 'answer' && prevIndex !== null)) {
              void hapticSelectionChanged();
            }
            snapshotTilePositions();
          }
          cur.insertionIndex = nextIndex;
          cur.overBank = hit.overBank;
          setDragSession((prev) =>
            prev
              ? {
                  ...prev,
                  insertionIndex: nextIndex,
                  overBank: hit.overBank,
                }
              : prev,
          );
        }
      };

      const handleTouchMove = (ev: TouchEvent) => {
        if (dragRef.current?.active) {
          ev.preventDefault();
        }
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
        window.removeEventListener('pointercancel', handleCancel);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('blur', handleBlur);
        dragCleanupRef.current = null;
      };

      const finishDrag = (ev: PointerEvent | null, cancelled: boolean) => {
        const cur = dragRef.current;
        if (!cur) return;
        if (ev && ev.pointerId !== cur.pointerId) return;

        cleanup();
        dragRef.current = null;

        if (!cur.active) {
          if (!cancelled) {
            lastPointerActionRef.current = {
              source: cur.source,
              bankIdx: cur.bankIdx,
              time: performance.now(),
            };
            performTap(cur.source, cur.bankIdx);
          }
          return;
        }

        lastPointerActionRef.current = {
          source: cur.source,
          bankIdx: cur.bankIdx,
          time: performance.now(),
        };

        if (cancelled || !ev) {
          snapshotTilePositions();
          setDragSession(null);
          void hapticSelectionEnd();
          return;
        }

        // WYSIWYG drop commit: trust the live insertionIndex unless the finger jumped >10px.
        let finalIndex = cur.insertionIndex;
        if (Math.hypot(ev.clientX - cur.lastMoveX, ev.clientY - cur.lastMoveY) > 10) {
          finalIndex = measureHitAt(ev.clientX, ev.clientY, cur).hit.index;
        }

        const changed =
          applyTileInsertion(pickedIndicesRef.current, cur.source, cur.bankIdx, finalIndex) !==
          pickedIndicesRef.current;

        snapshotTilePositions();
        setDragSession(null);

        if (changed) {
          onChangePickedIndices((prev) =>
            applyTileInsertion(prev, cur.source, cur.bankIdx, finalIndex),
          );
          tapFeedback();
        }
        void hapticSelectionEnd();
      };

      const handleUp = (ev: PointerEvent) => finishDrag(ev, false);
      const handleCancel = (ev: PointerEvent) => finishDrag(ev, true);
      const handleBlur = () => finishDrag(null, true);

      window.addEventListener('pointermove', handleMove, { passive: false });
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleCancel);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('blur', handleBlur);
      dragCleanupRef.current = cleanup;
    },
    [submitted, tokens, measureHitAt, snapshotTilePositions, onChangePickedIndices, performTap],
  );

  const isRemovingAnswer =
    dragSession !== null && dragSession.source === 'answer' && dragSession.insertionIndex === null;
  const isBankDropHighlight =
    dragSession !== null &&
    dragSession.source === 'answer' &&
    (dragSession.overBank || dragSession.insertionIndex === null);

  return (
    <>
      {/* Assembly Drop Zone */}
      <div
        ref={dropZoneRef}
        className={`mt-4 min-h-[76px] rounded-2xl border-2 border-dashed p-3 transition-colors duration-150 ${
          dragSession && dragSession.insertionIndex !== null
            ? 'border-blue-500 bg-blue-50/50'
            : isRemovingAnswer
              ? 'border-amber-400 bg-amber-50/40'
              : 'border-stone-300 bg-stone-50'
        }`}
      >
        {previewItems.length === 0 ? (
          <p className="py-3 text-center text-xs text-stone-400">
            Tap or drag word tiles below to construct the German sentence
          </p>
        ) : (
          <div ref={assemblyFlexRef} className="relative flex flex-wrap items-center gap-2">
            {previewItems.map((entry) => {
              if (entry.kind === 'placeholder') {
                return (
                  <span
                    key="satzbau-placeholder"
                    ref={placeholderRef}
                    aria-hidden="true"
                    className="satzbau-placeholder select-none rounded-xl border-2 border-dashed border-blue-400 bg-blue-100/50 px-3 py-1.5 text-sm font-bold"
                  >
                    <span className="text-blue-700/45">{tokens[entry.bankIdx]}</span>
                  </span>
                );
              }

              if (submitted) {
                return (
                  <span
                    key={entry.bankIdx}
                    className="rounded-xl border border-blue-300 bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-900"
                  >
                    <InteractiveSentence
                      text={tokens[entry.bankIdx]}
                      context={pickedIndices.map((index) => tokens[index]).join(' ')}
                    />
                  </span>
                );
              }

              const shouldPop = popBankIdx === entry.bankIdx && !dragSession;
              return (
                <button
                  key={entry.bankIdx}
                  ref={(el) => {
                    if (el) {
                      tileElMapRef.current.set(entry.bankIdx, el);
                    } else {
                      tileElMapRef.current.delete(entry.bankIdx);
                    }
                  }}
                  type="button"
                  onPointerDown={(e) => startTileDrag(e, 'answer', entry.bankIdx)}
                  onClick={() => handleTileClick('answer', entry.bankIdx)}
                  onContextMenu={(e) => e.preventDefault()}
                  onAnimationEnd={(e) => {
                    if (e.animationName === 'satzbau-tile-pop' && popBankIdx === entry.bankIdx) {
                      setPopBankIdx(null);
                    }
                  }}
                  className={`satzbau-tile cursor-grab touch-none rounded-xl border border-blue-300 bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-900 transition-colors duration-150 active:cursor-grabbing ${
                    shouldPop ? 'satzbau-tile-pop' : ''
                  }`}
                >
                  {tokens[entry.bankIdx]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {isRemovingAnswer && (
        <p className="mt-1.5 text-center text-[11px] font-semibold text-amber-700">
          Drop in Word Bank to remove word
        </p>
      )}

      {/* Shuffled Tile Bank */}
      <div
        ref={bankZoneRef}
        className={`-mx-2 mt-4 rounded-2xl border-2 p-2 transition-colors duration-150 ${
          isBankDropHighlight
            ? 'border-dashed border-amber-400 bg-amber-50/50'
            : 'border-transparent'
        }`}
      >
        <div className="flex flex-wrap gap-2">
          {tokens.map((tok, idx) => {
            const used = pickedIndices.includes(idx);
            const isDraggingFromBank =
              dragSession?.source === 'bank' && dragSession.bankIdx === idx;
            const isReturningHome =
              dragSession?.source === 'answer' &&
              dragSession.bankIdx === idx &&
              (dragSession.overBank || dragSession.insertionIndex === null);

            return (
              <button
                key={`${tok}-${idx}`}
                type="button"
                disabled={submitted || used}
                onPointerDown={(e) => startTileDrag(e, 'bank', idx)}
                onClick={() => handleTileClick('bank', idx)}
                onContextMenu={(e) => e.preventDefault()}
                className={`satzbau-tile rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors duration-150 ${
                  submitted || used ? '' : 'cursor-grab touch-none active:cursor-grabbing'
                } ${
                  isReturningHome
                    ? 'border-dashed border-amber-400 bg-amber-100/60 text-amber-800'
                    : used
                      ? 'border-stone-100 bg-stone-100 text-stone-300'
                      : isDraggingFromBank
                        ? 'border-dashed border-blue-300 bg-blue-50/50 text-blue-400/70 opacity-50'
                        : 'border-stone-200 bg-white text-slate-900 shadow-2xs active:scale-95'
                }`}
              >
                {tok}
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating Drag Preview */}
      {dragSession &&
        createPortal(
          <div
            ref={ghostElRef}
            aria-hidden="true"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: dragSession.width,
              height: dragSession.height,
              zIndex: 9999,
              pointerEvents: 'none',
              willChange: 'transform',
              transform: `translate3d(${dragSession.initialX}px, ${dragSession.initialY}px, 0)`,
            }}
          >
            <div
              style={{ '--ghost-lift-y': `${dragSession.touchLiftY}px` } as React.CSSProperties}
              className={`satzbau-ghost-inner flex h-full w-full items-center justify-center rounded-xl border px-3 py-1.5 text-sm font-bold text-white shadow-xl ring-4 ${
                isRemovingAnswer
                  ? 'border-amber-500 bg-amber-500 ring-amber-500/25'
                  : 'border-blue-500 bg-blue-600 ring-blue-500/25'
              }`}
            >
              {dragSession.label}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
