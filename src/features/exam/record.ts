import { CEFR, type Cefr, type ExamSection } from './types';
import type { ExamResult } from './session';

/** What is kept of a finished exam: the levels and scores, and when. */
export type ExamRecord = {
  at: number;
  level: Cefr;
  score: number;
  sections: Record<ExamSection, { level: Cefr; score: number }>;
};

export function toRecord(result: ExamResult, at: number): ExamRecord {
  const pick = (b: { level: Cefr; score: number }) => ({ level: b.level, score: b.score });
  return {
    at,
    ...pick(result.overall),
    sections: {
      structure: pick(result.sections.structure),
      reading: pick(result.sections.reading),
      listening: pick(result.sections.listening),
    },
  };
}

const isLevel = (v: unknown): v is Cefr => (CEFR as readonly unknown[]).includes(v);
const isScore = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= 100;
const isBand = (v: unknown): v is { level: Cefr; score: number } =>
  typeof v === 'object' &&
  v !== null &&
  isLevel((v as { level: unknown }).level) &&
  isScore((v as { score: unknown }).score);

/** Reads a stored record; anything broken gives null. */
export function parseExamRecord(raw: unknown): ExamRecord | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const s = r.sections as Record<string, unknown> | undefined;
  if (typeof r.at !== 'number' || !isLevel(r.level) || !isScore(r.score) || !s) return null;
  if (!isBand(s.structure) || !isBand(s.reading) || !isBand(s.listening)) return null;
  return toRecord(
    {
      overall: { level: r.level, score: r.score, theta: 0, se: 0 },
      sections: {
        structure: { ...s.structure, theta: 0, se: 0 },
        reading: { ...s.reading, theta: 0, se: 0 },
        listening: { ...s.listening, theta: 0, se: 0 },
      },
    },
    r.at,
  );
}

/**
 * The adult course's starting band for an exam level. The course goes up to
 * C1, so C2 starts there too.
 */
export function courseBandFor(level: Cefr): Exclude<Cefr, 'C2'> {
  return level === 'C2' ? 'C1' : level;
}
