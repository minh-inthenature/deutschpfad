import type { CefrLevel, MistakeType } from '../db/database';

export type CaseTag = 'Nom' | 'Akk' | 'Dat' | 'Gen';

export interface BookProseSection {
  type: 'prose';
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BookCalloutSection {
  type: 'callout';
  tone: 'tip' | 'rule' | 'warning';
  title: string;
  body: string;
}

export interface CaseExampleItem {
  caseTag: CaseTag;
  caseName: string;
  trigger: string;
  role: string;
  sentenceParts: { text: string; highlight?: boolean }[];
  translation: string;
  note?: string;
}

export interface BookCaseExamplesSection {
  type: 'case-examples';
  heading: string;
  intro?: string;
  items: CaseExampleItem[];
}

export interface DeclensionRow {
  caseTag?: CaseTag;
  label: string;
  cells: string[];
  /** Indices in `cells` representing the endings/forms to mask during Test Tables */
  maskIndices?: number[];
}

export interface BookDeclensionTableSection {
  type: 'declension-table';
  id: string;
  heading: string;
  subtitle?: string;
  columns: string[];
  supportsCaseFilter?: boolean;
  supportsTestMode?: boolean;
  rows: DeclensionRow[];
}

export interface WordShiftItem {
  nominative: string;
  shifted: string;
  genitive?: string;
  meaning: string;
  example: string;
}

export interface BookWordGridSection {
  type: 'word-grid';
  heading: string;
  subtitle?: string;
  items: WordShiftItem[];
}

export type BookSection =
  | BookProseSection
  | BookCalloutSection
  | BookCaseExamplesSection
  | BookDeclensionTableSection
  | BookWordGridSection;

export interface BookQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  mistakeType: MistakeType;
  itemLabel: string;
}

export interface BookSubChapter {
  id: string;
  chapterId: string;
  code: string;
  title: string;
  germanTitle: string;
  level: CefrLevel;
  readingMinutes: number;
  summary: string;
  sections: BookSection[];
  questions: BookQuizQuestion[];
}

export interface BookChapter {
  id: string;
  number: number;
  title: string;
  germanTitle: string;
  levelRange: string;
  subtitle: string;
  subChapters: BookSubChapter[];
}
