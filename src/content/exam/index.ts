// Item bank of the free proficiency exam (LNG-52). Metro needs static
// imports; exam.test.ts checks the shape of the JSON.
import type {
  ExamBank,
  ListeningPassage,
  ReadingPassage,
  StructureItem,
} from '@/features/exam/types';

import listening from './tr-en-listening.json';
import reading from './tr-en-reading.json';
import structure from './tr-en-structure.json';

export const examBank: ExamBank = {
  structure: structure.items as unknown as StructureItem[],
  reading: reading.items as unknown as ReadingPassage[],
  listening: listening.items as unknown as ListeningPassage[],
};
