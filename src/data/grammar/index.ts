import { STAGE_1A_CHAPTERS } from './stage1a';
import { STAGE_1B_CHAPTERS } from './stage1b';
import { STAGE_2_CHAPTERS } from './stage2';
import { CHAPTERS_A0_EXTRA } from './chaptersA0Extra';
import { CHAPTERS_A1_A2_EXTRA } from './chaptersA1A2Extra';
import { CHAPTERS_A2_EXTRA_2 } from './chaptersA2Extra2';
import { CHAPTERS_B1_EXTRA_1 } from './chaptersB1Extra1';
import { CHAPTERS_B1_EXTRA_2 } from './chaptersB1Extra2';
import { STAGE_1A_ENRICHMENTS } from './enrichments/enrich1a';
import { STAGE_1B_ENRICHMENTS } from './enrichments/enrich1b';
import { STAGE_2_ENRICHMENTS } from './enrichments/enrich2';
import type { EnrichmentMap } from './enrichments/enrichTypes';
import { GRAMMAR_QUESTION_BANKS } from './banks';
import type { GrammarChapter } from '../../types/grammar';
import { estimateReadingMinutes } from '../../utils/grammarMastery';

export { STAGE_1A_CHAPTERS } from './stage1a';
export { STAGE_1B_CHAPTERS } from './stage1b';
export { STAGE_2_CHAPTERS } from './stage2';

/** Active A0–B1 curriculum capacity (ch-01 through ch-40; extensible for B2/C1) */
export const PLANNED_GRAMMAR_CHAPTER_COUNT = 40;

const ALL_ENRICHMENTS: EnrichmentMap = {
  ...STAGE_1A_ENRICHMENTS,
  ...STAGE_1B_ENRICHMENTS,
  ...STAGE_2_ENRICHMENTS,
};

function mergeChapter(base: GrammarChapter): GrammarChapter {
  const enr = ALL_ENRICHMENTS[base.id];
  const bankExtras = GRAMMAR_QUESTION_BANKS[base.id] ?? [];
  const existingIds = new Set(base.masteryTest.map((q) => q.id));

  const enrichedCore = base.masteryTest.map((q) => {
    const qMeta = enr?.questionMeta?.[q.id];
    const baseSubtopic = q.subtopic ?? q.mistakeType.toLowerCase();
    const baseDifficulty = q.difficulty ?? (q.type === 'word-order' ? 2 : 1);
    if (!qMeta) {
      return {
        ...q,
        subtopic: baseSubtopic,
        difficulty: baseDifficulty,
      };
    }
    return {
      ...q,
      ...qMeta,
      subtopic: qMeta.subtopic ?? baseSubtopic,
      difficulty: qMeta.difficulty ?? baseDifficulty,
    };
  });

  const mergedQuestions = [
    ...enrichedCore,
    ...bankExtras.filter((q) => !existingIds.has(q.id)),
  ];

  const tables = enr?.advancedTableIds?.length
    ? base.tables.map((tbl) =>
        enr.advancedTableIds!.includes(tbl.id) ? { ...tbl, advanced: true } : tbl,
      )
    : base.tables;

  const merged: GrammarChapter = {
    ...base,
    orderIndex: enr?.orderIndex ?? base.orderIndex,
    stage: enr?.stage ?? base.stage,
    stageSubtitle: enr?.stageSubtitle ?? base.stageSubtitle,
    level: enr?.level ?? base.level,
    learningObjective: enr?.learningObjective ?? base.learningObjective,
    quickRule: enr?.quickRule ?? base.quickRule,
    intuition: enr?.intuition ?? base.intuition,
    formulaBoxes: enr?.formulaBoxes ?? base.formulaBoxes,
    tables,
    contrastiveExamples: enr?.contrastiveExamples ?? base.contrastiveExamples,
    exceptions: enr?.exceptions ?? base.exceptions,
    revisionSummary: enr?.revisionSummary ?? base.revisionSummary,
    relatedChapters: enr?.relatedChapters ?? base.relatedChapters,
    masteryTest: mergedQuestions,
  };

  return {
    ...merged,
    readingMinutes: estimateReadingMinutes(merged),
  };
}

const RAW_CHAPTERS: GrammarChapter[] = [
  ...STAGE_1A_CHAPTERS,
  ...STAGE_1B_CHAPTERS,
  ...STAGE_2_CHAPTERS,
  ...CHAPTERS_A0_EXTRA,
  ...CHAPTERS_A1_A2_EXTRA,
  ...CHAPTERS_A2_EXTRA_2,
  ...CHAPTERS_B1_EXTRA_1,
  ...CHAPTERS_B1_EXTRA_2,
];

/** Active 40-chapter A0–B1 curriculum with standardized 10-part metadata & expanded question banks */
export const GRAMMAR_CHAPTERS: GrammarChapter[] = RAW_CHAPTERS.map(mergeChapter).sort(
  (a, b) => a.orderIndex - b.orderIndex,
);

export function findGrammarChapter(chapterId: string): GrammarChapter | undefined {
  return GRAMMAR_CHAPTERS.find((c) => c.id === chapterId);
}
