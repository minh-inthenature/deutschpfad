import { STAGE_1A_CHAPTERS } from './stage1a';
import { STAGE_1B_CHAPTERS } from './stage1b';
import { STAGE_2_CHAPTERS } from './stage2';
import type { GrammarChapter } from '../../types/grammar';

export { STAGE_1A_CHAPTERS } from './stage1a';
export { STAGE_1B_CHAPTERS } from './stage1b';
export { STAGE_2_CHAPTERS } from './stage2';

/** Planned curriculum capacity (ch-01 through ch-27) */
export const PLANNED_GRAMMAR_CHAPTER_COUNT = 27;

/** Active modular curriculum assembled from Stage 1A, Stage 1B, and Stage 2 files */
export const GRAMMAR_CHAPTERS: GrammarChapter[] = [
  ...STAGE_1A_CHAPTERS,
  ...STAGE_1B_CHAPTERS,
  ...STAGE_2_CHAPTERS,
].sort((a, b) => a.orderIndex - b.orderIndex);

export function findGrammarChapter(chapterId: string): GrammarChapter | undefined {
  return GRAMMAR_CHAPTERS.find((c) => c.id === chapterId);
}
