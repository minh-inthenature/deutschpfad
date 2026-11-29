import { GRAMMAR_BOOK_CHAPTER_1, GRAMMAR_BOOK_CHAPTER_2 } from './grammarBookCh1Ch2';
import { GRAMMAR_BOOK_CHAPTER_3 } from './grammarBookCh3';
import { GRAMMAR_BOOK_CHAPTER_4 } from './grammarBookCh4';
import type { BookChapter, BookSubChapter } from './grammarBookTypes';

export type {
  BookChapter,
  BookSubChapter,
  BookSection,
  BookProseSection,
  BookCalloutSection,
  BookCaseExamplesSection,
  BookDeclensionTableSection,
  BookWordGridSection,
  BookQuizQuestion,
  CaseTag,
  CaseExampleItem,
  DeclensionRow,
  WordShiftItem,
} from './grammarBookTypes';

export const GRAMMAR_BOOK_CHAPTERS: BookChapter[] = [
  GRAMMAR_BOOK_CHAPTER_1,
  GRAMMAR_BOOK_CHAPTER_2,
  GRAMMAR_BOOK_CHAPTER_3,
  GRAMMAR_BOOK_CHAPTER_4,
];

export const ALL_BOOK_SUBCHAPTERS: BookSubChapter[] = GRAMMAR_BOOK_CHAPTERS.flatMap(
  (ch) => ch.subChapters,
);

export function findBookSubChapter(id: string): BookSubChapter | undefined {
  return ALL_BOOK_SUBCHAPTERS.find((sc) => sc.id === id);
}
