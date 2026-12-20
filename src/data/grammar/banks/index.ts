import type { GrammarChapterId, MasteryQuestion } from '../../../types/grammar';
import { BANK_A0 } from './bankA0';
import { BANK_A1A } from './bankA1a';
import { BANK_A1B } from './bankA1b';
import { BANK_A1C } from './bankA1C';
import { BANK_A1D } from './bankA1D';
import { BANK_A2A } from './bankA2a';
import { BANK_A2B } from './bankA2b';
import { BANK_A2C } from './bankA2c';
import { BANK_B1A } from './bankB1a';
import { BANK_B1B } from './bankB1b';
import { BANK_B1C } from './bankB1c';

export const GRAMMAR_QUESTION_BANKS: Partial<Record<GrammarChapterId, MasteryQuestion[]>> = {
  ...BANK_A0,
  ...BANK_A1A,
  ...BANK_A1B,
  ...BANK_A1C,
  ...BANK_A1D,
  ...BANK_A2A,
  ...BANK_A2B,
  ...BANK_A2C,
  ...BANK_B1A,
  ...BANK_B1B,
  ...BANK_B1C,
};
