import type { VocabItem, VocabStatus } from '../db/database';

export const VOCAB_MASTERY_MILESTONES = [50, 100, 250, 500, 750, 1000, 1500, 2000] as const;

const STATUS_RANK: Record<VocabStatus, number> = {
  new: 0,
  learning: 1,
  mastered: 2,
};

/**
 * Single source of truth for whether a vocabulary item is considered mastered.
 * Matches the existing FSRS/SRS classification in `src/db/database.ts`, where
 * `status` transitions to `'mastered'` only when `rating !== 'again' && days >= 14`.
 */
export function isVocabMastered(item: Pick<VocabItem, 'status'>): boolean {
  return item.status === 'mastered';
}

/**
 * Deduplicates vocabulary entries by NFC-normalized, trimmed `german` spelling
 * (matching `src/db/seed.ts`'s unique key so case distinctions like `sie`/`Sie`
 * and `Laden`/`laden` remain distinct while duplicate rows are never double-counted).
 * When duplicates exist, keeps the row with the highest learning progress.
 */
export function dedupeVocabItems<T extends Pick<VocabItem, 'german' | 'status'>>(
  items: readonly T[],
): T[] {
  const byKey = new Map<string, T>();
  for (const item of items) {
    const key = item.german.normalize('NFC').trim();
    const existing = byKey.get(key);
    if (!existing || STATUS_RANK[item.status] > STATUS_RANK[existing.status]) {
      byKey.set(key, item);
    }
  }
  return Array.from(byKey.values());
}

export interface VocabMasteryStats {
  masteredCount: number;
  learnedCount: number;
  totalCount: number;
  masteryRatio: number;
  masteryPct: number;
  allMastered: boolean;
  reachedMilestone: number | null;
  isExactMilestone: boolean;
  nextMilestone: number;
  remainingToMilestone: number;
}

function getMilestoneBounds(masteredCount: number): {
  reachedMilestone: number | null;
  nextMilestone: number;
} {
  const lastPreset = VOCAB_MASTERY_MILESTONES[VOCAB_MASTERY_MILESTONES.length - 1];
  let reachedMilestone: number | null = null;

  for (const m of VOCAB_MASTERY_MILESTONES) {
    if (m <= masteredCount) {
      reachedMilestone = m;
    } else {
      return { reachedMilestone, nextMilestone: m };
    }
  }

  // Beyond the last preset milestone (2,000), continue in 500-word increments.
  const reachedBeyond = Math.floor(masteredCount / 500) * 500;
  return {
    reachedMilestone: reachedBeyond >= lastPreset ? reachedBeyond : reachedMilestone,
    nextMilestone: reachedBeyond + 500,
  };
}

export function computeVocabMasteryStats(items: readonly VocabItem[]): VocabMasteryStats {
  const uniqueItems = dedupeVocabItems(items);
  const totalCount = uniqueItems.length;

  let masteredCount = 0;
  let learnedCount = 0;
  for (const item of uniqueItems) {
    if (isVocabMastered(item)) {
      masteredCount++;
      learnedCount++;
    } else if (item.status !== 'new') {
      learnedCount++;
    }
  }

  const masteryRatio = totalCount > 0 ? Math.min(1, masteredCount / totalCount) : 0;
  const masteryPct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;
  const allMastered = totalCount > 0 && masteredCount >= totalCount;

  const { reachedMilestone, nextMilestone } = getMilestoneBounds(masteredCount);
  const isExactMilestone = masteredCount > 0 && reachedMilestone === masteredCount;
  const remainingToMilestone = Math.max(0, nextMilestone - masteredCount);

  return {
    masteredCount,
    learnedCount,
    totalCount,
    masteryRatio,
    masteryPct,
    allMastered,
    reachedMilestone,
    isExactMilestone,
    nextMilestone,
    remainingToMilestone,
  };
}
