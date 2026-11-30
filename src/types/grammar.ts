import type { CefrLevel, MistakeType } from '../db/database';

/** 27-chapter curriculum ID range: ch-01 through ch-27 */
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
  | 'ch-27';

export type GrammarStage = 1 | 2;
export type CaseTag = 'Nom' | 'Akk' | 'Dat' | 'Gen';

export type GrammaticalRole =
  | 'subject'
  | 'verb'
  | 'object'
  | 'prep'
  | 'case'
  | 'ending'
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
}

export interface AchtungTip {
  id: string;
  title: string;
  wrong?: string;
  right: string;
  explanation: string;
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
  explanation: string;
}

export type QuickPracticeItem =
  | ClozeQuickPracticeItem
  | McqQuickPracticeItem
  | WordOrderQuickPracticeItem;

export type MasteryQuestionType = 'mcq' | 'cloze' | 'word-order';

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
  answer: string;
  explanation: string;
  mistakeType: MistakeType;
  itemLabel: string;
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
  formulaBox: GrammarFormulaBox;
  sections: GrammarSection[];
  tables: GrammarTable[];
  achtungTips: AchtungTip[];
  quickPractice: QuickPracticeItem[];
  masteryTest: MasteryQuestion[];
}
