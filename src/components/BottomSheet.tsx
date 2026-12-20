import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useBackHandler, useBackNavigationScope } from '../context/BackNavigationContext';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  label?: string;
  dismissDisabled?: boolean;
  backdropClassName?: string;
  sheetClassName?: string;
  portal?: boolean;
  children: React.ReactNode;
}

function findScrollableAncestor(
  target: EventTarget | null,
  boundary: HTMLElement,
): HTMLElement | null {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== boundary) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight
    ) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open: requestedOpen,
  onClose,
  label = 'Details',
  dismissDisabled = false,
  backdropClassName = 'bg-slate-950/55 backdrop-blur-[2px]',
  sheetClassName = 'flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl pb-safe',
  portal = false,
  children,
}) => {
  const open = useBackNavigationScope() && requestedOpen;
  const settleDrag = (sheet: HTMLElement, backdrop: HTMLElement, dismiss: boolean) => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (dismiss && reduceMotion) {
      onCloseRef.current();
      return;
    }
    sheet.style.transition = reduceMotion ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
    backdrop.style.transition = reduceMotion ? 'none' : 'opacity 200ms ease-out';
    sheet.style.transform = dismiss ? 'translate3d(0, 100%, 0)' : 'translate3d(0, 0, 0)';
    backdrop.style.opacity = dismiss ? '0' : '1';
    if (dismiss) dismissTimerRef.current = window.setTimeout(() => onCloseRef.current(), 200);
  };

  const stopPointerDragRef = useRef<(() => void) | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const dismissTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  const dismissDisabledRef = useRef(dismissDisabled);

  onCloseRef.current = onClose;
  dismissDisabledRef.current = dismissDisabled;

  useBackHandler(open && !dismissDisabled, onClose);

  useLayoutEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (!sheet || !backdrop) return;
    const trigger = document.activeElement;
    sheet.focus({ preventScroll: true });

    const viewport = window.visualViewport;
    const fitViewport = () => {
      if (!viewport) return;
      const keyboardVisible = viewport.scale === 1 && viewport.height < window.innerHeight - 1;
      backdrop.style.bottom = keyboardVisible
        ? `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`
        : '';
      sheet.style.maxHeight = keyboardVisible ? `${viewport.height * 0.9}px` : '';
    };
    fitViewport();
    viewport?.addEventListener('resize', fitViewport);
    viewport?.addEventListener('scroll', fitViewport);
    return () => {
      viewport?.removeEventListener('resize', fitViewport);
      viewport?.removeEventListener('scroll', fitViewport);
      stopPointerDragRef.current?.();
      if (trigger instanceof HTMLElement && trigger.isConnected &&
        (document.activeElement === document.body || sheet.contains(document.activeElement))) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' && !dismissDisabled) {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;

    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'button, input, select, textarea, a[href], [tabindex]',
    )).filter((control) => control.tabIndex >= 0 && !control.matches(':disabled') &&
      !control.closest('[inert]') && control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first || (event.shiftKey && document.activeElement === first) ||
      (!event.shiftKey && document.activeElement === last) ||
      document.activeElement === event.currentTarget) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };

  // Reset inline styles when opened
  useEffect(() => {
    if (!open) return;
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (sheet) {
      sheet.style.transition = '';
      sheet.style.transform = 'translate3d(0, 0, 0)';
    }
    if (backdrop) {
      backdrop.style.transition = '';
      backdrop.style.opacity = '1';
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
      }
    };
  }, []);

  // Touch swipe-down-to-dismiss on header/handle and scrollable content at scrollTop === 0
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (!sheet || !backdrop) return;

    let startX = 0;
    let startY = 0;
    let lastY = 0;
    let lastTime = 0;
    let vy = 0;
    let offset = 0;
    let dragging = false;
    let aborted = false;
    let scrollableEl: HTMLElement | null = null;

    const resetGesture = () => {
      dragging = false;
      aborted = false;
      scrollableEl = null;
      offset = 0;
      vy = 0;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (dismissDisabledRef.current || e.touches.length !== 1) return;
      const touch = e.touches[0];
      scrollableEl = findScrollableAncestor(e.target, sheet);
      if (scrollableEl && scrollableEl.scrollTop > 0) {
        aborted = true;
        return;
      }
      startX = touch.clientX;
      startY = touch.clientY;
      lastY = touch.clientY;
      lastTime = performance.now();
      vy = 0;
      offset = 0;
      dragging = false;
      aborted = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (aborted || dismissDisabledRef.current || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dy = touch.clientY - startY;
      const dx = touch.clientX - startX;

      if (!dragging) {
        if (dy < -4 || Math.abs(dx) > Math.abs(dy) * 1.25) {
          aborted = true;
          return;
        }
        if (dy > 6) {
          if (scrollableEl && scrollableEl.scrollTop > 0) {
            aborted = true;
            return;
          }
          dragging = true;
          sheet.style.animation = 'none';
          backdrop.style.animation = 'none';
          sheet.style.transition = 'none';
          backdrop.style.transition = 'none';
        } else {
          return;
        }
      }

      e.preventDefault();
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      const instantVy = (touch.clientY - lastY) / dt;
      vy = vy * 0.4 + instantVy * 0.6;
      lastY = touch.clientY;
      lastTime = now;

      offset = Math.max(0, dy);
      const sheetHeight = sheet.offsetHeight || 400;
      sheet.style.transform = `translate3d(0, ${offset}px, 0)`;
      backdrop.style.opacity = String(
        Math.max(0.15, 1 - offset / (sheetHeight * 0.85)),
      );
    };

    const finishTouch = (cancelled: boolean) => {
      if (!dragging) {
        resetGesture();
        return;
      }
      const sheetHeight = sheet.offsetHeight || 400;
      const shouldDismiss =
        !cancelled && (offset > 100 || offset > sheetHeight * 0.25 || vy > 0.55);

      settleDrag(sheet, backdrop, shouldDismiss);
      resetGesture();
    };

    const onTouchEnd = () => finishTouch(false);
    const onTouchCancel = () => finishTouch(true);

    sheet.addEventListener('touchstart', onTouchStart, { passive: true });
    sheet.addEventListener('touchmove', onTouchMove, { passive: false });
    sheet.addEventListener('touchend', onTouchEnd, { passive: true });
    sheet.addEventListener('touchcancel', onTouchCancel, { passive: true });

    return () => {
      sheet.removeEventListener('touchstart', onTouchStart);
      sheet.removeEventListener('touchmove', onTouchMove);
      sheet.removeEventListener('touchend', onTouchEnd);
      sheet.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [open]);

  // Mouse pointer drag on the top drag handle for desktop/trackpad support
  const handleMousePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || dismissDisabledRef.current) return;
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (!sheet || !backdrop) return;

    const startY = e.clientY;
    let lastY = startY;
    let lastTime = performance.now();
    let vy = 0;
    let offset = 0;

    sheet.style.animation = 'none';
    backdrop.style.animation = 'none';
    sheet.style.transition = 'none';
    backdrop.style.transition = 'none';

    const onMove = (ev: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vy = vy * 0.4 + ((ev.clientY - lastY) / dt) * 0.6;
      lastY = ev.clientY;
      lastTime = now;

      offset = Math.max(0, ev.clientY - startY);
      const sheetHeight = sheet.offsetHeight || 400;
      sheet.style.transform = `translate3d(0, ${offset}px, 0)`;
      backdrop.style.opacity = String(
        Math.max(0.15, 1 - offset / (sheetHeight * 0.85)),
      );
    };

    const stopDrag = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      stopPointerDragRef.current = null;
    };

    const onUp = (event: PointerEvent) => {
      stopDrag();
      const sheetHeight = sheet.offsetHeight || 400;
      const shouldDismiss = event.type !== 'pointercancel' &&
        (offset > 100 || offset > sheetHeight * 0.25 || vy > 0.55);
      settleDrag(sheet, backdrop, shouldDismiss);
    };

    stopPointerDragRef.current?.();
    stopPointerDragRef.current = stopDrag;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  if (!open) return null;

  const content = (
    <div
      ref={backdropRef}
      className={`fixed inset-0 z-50 flex items-end justify-center sheet-backdrop-enter ${backdropClassName}`}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        if (!dismissDisabled) onClose();
      }}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className={`sheet-enter ${sheetClassName}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          ref={handleRef}
          onPointerDown={handleMousePointerDown}
          aria-hidden="true"
          className="shrink-0 cursor-grab rounded-t-3xl bg-white pt-2.5 pb-1 touch-none active:cursor-grabbing"
        >
          <div className="mx-auto h-1.5 w-11 rounded-full bg-stone-300" />
        </div>
        {children}
      </div>
    </div>
  );

  return portal ? createPortal(content, document.body) : content;
};
