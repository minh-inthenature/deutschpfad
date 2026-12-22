export interface LayoutRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface TileSlotRect {
  slotIndex: number;
  rect: LayoutRect;
}

export type TileDragSource = 'bank' | 'answer';

export interface InsertionHitResult {
  index: number | null;
  overBank: boolean;
}

export type PreviewEntry =
  | { kind: 'tile'; bankIdx: number }
  | { kind: 'placeholder'; bankIdx: number };

export interface LastInsertionSwitch {
  fromIndex: number | null;
  toIndex: number | null;
  x: number;
  y: number;
  time: number;
}

export interface ComputeInsertionParams {
  point: { x: number; y: number };
  zoneRect: LayoutRect;
  bankRect: LayoutRect | null;
  tileRects: TileSlotRect[];
  placeholderRect: LayoutRect | null;
  currentInsertionIndex: number | null;
  source: TileDragSource;
}

interface VisualRow {
  items: TileSlotRect[];
  top: number;
  bottom: number;
  midY: number;
  maxHeight: number;
}

/**
 * Computes the insertion slot index inside the sentence assembly zone using
 * untransformed tile rects clustered into visual wrapped rows.
 */
export function computeSortableInsertionIndex(
  params: ComputeInsertionParams,
): InsertionHitResult {
  const {
    point,
    zoneRect,
    bankRect,
    tileRects,
    placeholderRect,
    currentInsertionIndex,
    source,
  } = params;

  const overBank =
    bankRect !== null &&
    point.x >= bankRect.left - 12 &&
    point.x <= bankRect.right + 12 &&
    point.y >= bankRect.top - 10 &&
    point.y <= bankRect.bottom + 16;

  if (source === 'answer' && (overBank || (bankRect !== null && point.y >= bankRect.top - 4))) {
    return { index: null, overBank: true };
  }

  const effectiveBottom = bankRect
    ? Math.min(zoneRect.bottom + 20, (zoneRect.bottom + bankRect.top) / 2 + 6)
    : zoneRect.bottom + 24;

  if (
    point.x < zoneRect.left - 24 ||
    point.x > zoneRect.right + 24 ||
    point.y < zoneRect.top - 28 ||
    point.y > effectiveBottom
  ) {
    return { index: null, overBank };
  }

  if (tileRects.length === 0) {
    return { index: 0, overBank: false };
  }

  // Keep the active placeholder sticky to prevent jitter when hovering its slot.
  if (
    currentInsertionIndex !== null &&
    placeholderRect !== null &&
    point.x >= placeholderRect.left - 4 &&
    point.x <= placeholderRect.right + 4 &&
    point.y >= placeholderRect.top - 4 &&
    point.y <= placeholderRect.bottom + 4
  ) {
    return { index: currentInsertionIndex, overBank: false };
  }

  // Cluster non-dragged tiles (ordered by slotIndex) into visual wrapped rows.
  const rows: VisualRow[] = [];
  for (const item of tileRects) {
    const itemMidY = item.rect.top + item.rect.height / 2;
    const lastRow = rows[rows.length - 1];
    if (
      !lastRow ||
      Math.abs(itemMidY - lastRow.midY) > Math.max(item.rect.height, lastRow.maxHeight) * 0.55
    ) {
      rows.push({
        items: [item],
        top: item.rect.top,
        bottom: item.rect.bottom,
        midY: itemMidY,
        maxHeight: item.rect.height,
      });
    } else {
      lastRow.items.push(item);
      lastRow.top = Math.min(lastRow.top, item.rect.top);
      lastRow.bottom = Math.max(lastRow.bottom, item.rect.bottom);
      lastRow.midY = (lastRow.top + lastRow.bottom) / 2;
      lastRow.maxHeight = Math.max(lastRow.maxHeight, item.rect.height);
    }
  }

  let targetRow: VisualRow;
  if (point.y < rows[0].top) {
    targetRow = rows[0];
  } else if (point.y > rows[rows.length - 1].bottom) {
    targetRow = rows[rows.length - 1];
  } else {
    const containingRow = rows.find((row) => point.y >= row.top && point.y <= row.bottom);
    if (containingRow) {
      targetRow = containingRow;
    } else {
      targetRow = rows[0];
      let bestDist = Math.abs(point.y - rows[0].midY);
      for (let i = 1; i < rows.length; i++) {
        const dist = Math.abs(point.y - rows[i].midY);
        if (dist < bestDist) {
          bestDist = dist;
          targetRow = rows[i];
        }
      }
    }
  }

  for (const item of targetRow.items) {
    if (point.x < item.rect.left + item.rect.width * 0.5) {
      return { index: item.slotIndex, overBank: false };
    }
  }

  return {
    index: targetRow.items[targetRow.items.length - 1].slotIndex + 1,
    overBank: false,
  };
}

export interface ShouldAcceptChangeParams {
  currentIndex: number | null;
  nextIndex: number | null;
  lastSwitch: LastInsertionSwitch | null;
  point: { x: number; y: number };
  now: number;
}

/**
 * Guards against immediate back-and-forth oscillation caused by row wrapping
 * or tile shifts under a nearly stationary finger.
 */
export function shouldAcceptInsertionChange(params: ShouldAcceptChangeParams): boolean {
  const { currentIndex, nextIndex, lastSwitch, point, now } = params;
  if (nextIndex === currentIndex) return false;
  if (currentIndex === null || nextIndex === null) return true;

  if (
    lastSwitch !== null &&
    lastSwitch.toIndex === currentIndex &&
    lastSwitch.fromIndex === nextIndex &&
    now - lastSwitch.time < 150 &&
    Math.hypot(point.x - lastSwitch.x, point.y - lastSwitch.y) < 12
  ) {
    return false;
  }

  return true;
}

/**
 * Builds the live preview sequence with the dragged tile's placeholder spliced
 * into the target slot so surrounding tiles reflow smoothly in real time.
 */
export function buildPreviewItems(
  pickedIndices: number[],
  dragSource: TileDragSource | null,
  draggedBankIdx: number | null,
  insertionIndex: number | null,
): PreviewEntry[] {
  if (dragSource === null || draggedBankIdx === null) {
    return pickedIndices.map((bankIdx) => ({ kind: 'tile', bankIdx }));
  }

  const remaining =
    dragSource === 'answer'
      ? pickedIndices.filter((id) => id !== draggedBankIdx)
      : [...pickedIndices];

  const entries: PreviewEntry[] = remaining.map((bankIdx) => ({
    kind: 'tile',
    bankIdx,
  }));

  if (insertionIndex !== null) {
    const clamped = Math.max(0, Math.min(remaining.length, insertionIndex));
    entries.splice(clamped, 0, { kind: 'placeholder', bankIdx: draggedBankIdx });
  }

  return entries;
}

/**
 * Commits a drop operation for either a bank tile or an already-placed answer tile.
 * Returns the original array reference when no change occurs.
 */
export function applyTileInsertion(
  pickedIndices: number[],
  dragSource: TileDragSource,
  bankIdx: number,
  insertionIndex: number | null,
): number[] {
  if (dragSource === 'bank') {
    if (insertionIndex === null || pickedIndices.includes(bankIdx)) {
      return pickedIndices;
    }
    const clamped = Math.max(0, Math.min(pickedIndices.length, insertionIndex));
    const next = [...pickedIndices];
    next.splice(clamped, 0, bankIdx);
    return next;
  }

  const remaining = pickedIndices.filter((id) => id !== bankIdx);
  if (insertionIndex === null) {
    return remaining.length === pickedIndices.length ? pickedIndices : remaining;
  }

  const clamped = Math.max(0, Math.min(remaining.length, insertionIndex));
  const next = [...remaining];
  next.splice(clamped, 0, bankIdx);

  if (
    next.length === pickedIndices.length &&
    next.every((value, idx) => value === pickedIndices[idx])
  ) {
    return pickedIndices;
  }

  return next;
}
