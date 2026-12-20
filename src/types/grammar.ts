import type { CefrLevel, MistakeType } from '../db/database';

/** 40-chapter curriculum ID range: ch-01 through ch-40 (extensible for B2/C1) */
export type GrammarChapterId =
  | 'ch-01'
  | 'ch-02'
  | 'ch-03'
  | 'ch-04'
  | 'ch-05'
  | 'ch-06'
  | 'ch-07'
  | 'ch-08'
  | 'ch-09'
  | 'ch-10'
  | 'ch-11'
  | 'ch-12'
  | 'ch-13'
  | 'ch-14'
  | 'ch-15'
  | 'ch-16'
  | 'ch-17'
  | 'ch-18'
  | 'ch-19'
  | 'ch-20'
  | 'ch-21'
  | 'ch-22'
  | 'ch-23'
  | 'ch-24'
  | 'ch-25'
  | 'ch-26'
  | 'ch-27'
  | 'ch-28'
  | 'ch-29'
  | 'ch-30'
  | 'ch-31'
  | 'ch-32'
  | 'ch-33'
  | 'ch-34'
  | 'ch-35'
  | 'ch-36'
  | 'ch-37'
  | 'ch-38'
  | 'ch-39'
  | 'ch-40';

/** 1 = A0 Foundations, 2 = A1 Essential, 3 = A2 Intermediate, 4 = B1 Independent */
export type GrammarStage = 1 | 2 | 3 | 4;
export type CaseTag = 'Nom' | 'Akk' | 'Dat' | 'Gen';

export type GrammaticalRole =
  | 'subject'
  | 'verb'
  | 'object'
  | 'indirectObject'
  | 'article'
  | 'prep'
  | 'case'
  | 'ending'
  | 'clause'
  | 'connector'
  | 'negation'
  | 'timePlace'
  | 'neutral';

export interface GrammarFormulaToken {
  label: string;
  role: GrammaticalRole;
  subLabel?: string;
}

export interface GrammarFormulaBox {
  title: string;
  tokens: GrammarFormulaToken[];
  exampleDe?: string;
  exampleEn?: string;
}

export interface GrammarSectionExample {
  de: string;
  en: string;
  caseTag?: CaseTag;
  highlight?: string;
}

export interface SemanticSpan {
  text: string;
  role?: GrammaticalRole;
  /** Optional non-color micro-tag such as "SUBJ", "V2", "AKK", "DAT", "PREP", "END" */
  tag?: string;
}

export interface ContrastiveSentence {
  spans: SemanticSpan[];
  rawDe: string;
  en: string;
  vi?: string;
  caseTag?: CaseTag;
}

export interface ContrastiveExamplePair {
  id: string;
  title?: string;
  items: ContrastiveSentence[];
  deltaExplanation: string;
}

export interface GrammarExceptionItem {
  id: string;
  title: string;
  summary: string;
  details: string;
  examples?: { de: string; en: string }[];
}

export interface ChapterRevisionSummary {
  coreRules: string[];
  patterns: string[];
  exceptions: string[];
  keyExamples: { de: string; en: string }[];
}

export interface RelatedChapterLink {
  id: GrammarChapterId;
  relation: 'prerequisite' | 'related' | 'next';
  note?: string;
}

export interface GrammarSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  examples?: GrammarSectionExample[];
}

export interface GrammarTableRow {
  label?: string;
  caseTag?: CaseTag;
  cells: string[];
  /** Column indices in `cells` masked to `___` when "Hide Endings" is active */
  maskIndices?: number[];
  /** Optional German phrase spoken via de-DE TTS when tapping the row speaker button */
  speakText?: string;
}

export interface GrammarTable {
  id: string;
  title: string;
  subtitle?: string;
  headers: string[];
  rows: GrammarTableRow[];
  caseFilterable: boolean;
  hideable?: boolean;
  /** When true, table renders inside a collapsible Advanced Reference disclosure */
  advanced?: boolean;
}

export interface AchtungTip {
  id: string;
  title: string;
  wrong?: string;
  right: string;
  explanation: string;
  ruleTag?: string;
  learnerFocus?: 'EN' | 'VI' | 'EN/VI';
}

export interface ClozeQuickPracticeItem {
  id: string;
  type: 'cloze';
  prompt: string;
  sentenceBefore?: string;
  sentenceAfter?: string;
  answer: string;
  acceptedAnswers?: string[];
  hint?: string;
  explanation: string;
}

export interface McqQuickPracticeItem {
  id: string;
  type: 'mcq';
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface WordOrderQuickPracticeItem {
  id: string;
  type: 'word-order';
  prompt: string;
  words: string[];
  correctOrder: string[];
  acceptedOrders?: string[][];
  explanation: string;
}

export type QuickPracticeItem =
  | ClozeQuickPracticeItem
  | McqQuickPracticeItem
  | WordOrderQuickPracticeItem;

export type MasteryQuestionType =
  | 'mcq'
  | 'cloze'
  | 'word-order'
  | 'error-correction'
  | 'transformation'
  | 'case-id'
  | 'conjugation'
  | 'translation'
  | 'reasoning';

export interface MasteryQuestion {
  id: string;
  type?: MasteryQuestionType;
  prompt: string;
  options?: string[];
  sentenceBefore?: string;
  sentenceAfter?: string;
  acceptedAnswers?: string[];
  hint?: string;
  words?: string[];
  correctOrder?: string[];
  acceptedOrders?: string[][];
  answer: string;
  explanation: string;
  mistakeType: MistakeType;
  itemLabel: string;
  /** Balanced sampling & diagnostics */
  subtopic?: string;
  difficulty?: 1 | 2 | 3;
  ruleName?: string;
  sectionId?: string;
  /** Option-specific explanation when the learner picks a distractor */
  distractorReasons?: Record<string, string>;
  extraExample?: { de: string; en: string };
  /** Specialized fields for error-correction, transformation, case-id, conjugation, translation */
  sourceSentence?: string;
  highlightPhrase?: string;
  instruction?: string;
  infinitive?: string;
  subjectCue?: string;
}

export interface GrammarChapter {
  id: GrammarChapterId;
  orderIndex: number;
  stage: GrammarStage;
  stageSubtitle?: string;
  level: CefrLevel;
  readingMinutes: number;
  title: string;
  germanTitle: string;
  summary: string;
  /** Standardized 10-part modular fields */
  learningObjective?: string;
  quickRule?: string;
  intuition?: string[];
  formulaBox: GrammarFormulaBox;
  formulaBoxes?: GrammarFormulaBox[];
  sections: GrammarSection[];
  tables: GrammarTable[];
  contrastiveExamples?: ContrastiveExamplePair[];
  achtungTips: AchtungTip[];
  exceptions?: GrammarExceptionItem[];
  revisionSummary?: ChapterRevisionSummary;
  relatedChapters?: RelatedChapterLink[];
  quickPractice: QuickPracticeItem[];
  masteryTest: MasteryQuestion[];
}
