import { parseExamRecord, type ExamRecord } from '@/features/exam';

import { storage } from './storage';

// The last proficiency exam on this device (LNG-52). Not per profile: the
// exam is free and can be taken before any profile exists.
const KEY = 'exam.v1.last';

export function loadExamRecord(): ExamRecord | null {
  const raw = storage.getString(KEY);
  if (raw === undefined) return null;
  try {
    return parseExamRecord(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveExamRecord(record: ExamRecord): void {
  storage.set(KEY, JSON.stringify(record));
}
