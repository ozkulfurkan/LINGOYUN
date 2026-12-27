import { parseExamRecord, parseMistakes, type ExamMistake, type ExamRecord } from '@/features/exam';

import { storage } from './storage';

// The last proficiency exam on this device (LNG-52). Not per profile: the
// exam is free and can be taken before any profile exists.
const KEY = 'exam.v1.last';
/** The wrong answers of that exam, for the review page. */
const MISTAKES_KEY = 'exam.v1.mistakes';

export function loadExamRecord(): ExamRecord | null {
  const raw = storage.getString(KEY);
  if (raw === undefined) return null;
  try {
    return parseExamRecord(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveExamRecord(record: ExamRecord, mistakes: readonly ExamMistake[] = []): void {
  storage.set(KEY, JSON.stringify(record));
  storage.set(MISTAKES_KEY, JSON.stringify(mistakes));
}

export function loadExamMistakes(): ExamMistake[] {
  const raw = storage.getString(MISTAKES_KEY);
  if (raw === undefined) return [];
  try {
    return parseMistakes(JSON.parse(raw));
  } catch {
    return [];
  }
}
