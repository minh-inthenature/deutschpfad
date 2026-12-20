import type { CefrLevel } from '../../../db/database';
import type {
  ChapterRevisionSummary,
  ContrastiveExamplePair,
  GrammarChapterId,
  GrammarExceptionItem,
  GrammarFormulaBox,
  GrammarStage,
  MasteryQuestion,
  RelatedChapterLink,
} from '../../../types/grammar';

export type QuestionEnrichment = Partial<
  Pick<
    MasteryQuestion,
    'subtopic' | 'difficulty' | 'ruleName' | 'sectionId' | 'distractorReasons' | 'acceptedAnswers' | 'extraExample'
  >
>;

export interface GrammarChapterEnrichment {
  orderIndex: number;
  stage: GrammarStage;
  stageSubtitle: string;
  level?: CefrLevel;
  learningObjective: string;
  quickRule: string;
  intuition: string[];
  formulaBoxes?: GrammarFormulaBox[];
  contrastiveExamples: ContrastiveExamplePair[];
  exceptions: GrammarExceptionItem[];
  revisionSummary: ChapterRevisionSummary;
  relatedChapters: RelatedChapterLink[];
  advancedTableIds?: string[];
  questionMeta?: Record<string, QuestionEnrichment>;
}

export type EnrichmentMap = Partial<Record<GrammarChapterId, GrammarChapterEnrichment>>;
