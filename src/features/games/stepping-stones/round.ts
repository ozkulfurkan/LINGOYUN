import type { ContentBundle } from '@/content';
import { planConcepts } from '@/features/games/multiple-choice/round';
import type { CourseId } from '@/features/languages';
import { buildQuestion, type Direction, type Question } from '@/features/quiz';
import type { Rng } from '@/features/quiz/rng';
import type { Deck, Grade } from '@/features/srs';

/** Rows of stones between the banks. */
export const CROSSING_LENGTH = 8;
export const STONES_PER_ROW = 3;
/** Longer words do not fit on a stone of a small phone. */
export const MAX_STONE_TEXT = 12;

export type Crossing = {
  rows: Question[];
  /** Rows already crossed; equal to rows.length on the far bank. */
  index: number;
  /** Stones of the current row that sank under a wrong step. */
  sunk: number[];
  grades: Grade[];
};

type StartInput = {
  bundle: ContentBundle;
  courseId: CourseId;
  deck: Deck;
  today: number;
  words: readonly string[];
  rng: Rng;
  /** Answers per row. */
  choices?: number;
  direction?: Direction;
};

/**
 * Each row asks a word and offers short answers. Stepping stones ask in the
 * native language; "catch the fish" says a word to learn and shows meanings.
 */
export function startCrossing({
  bundle,
  courseId,
  deck,
  today,
  words,
  rng,
  choices = STONES_PER_ROW,
  direction = 'nativeToTarget',
}: StartInput): Crossing {
  const rows: Question[] = [];
  for (const conceptId of planConcepts(deck, today, words)) {
    if (rows.length >= CROSSING_LENGTH) break;
    const row = buildQuestion({
      bundle,
      courseId,
      conceptId,
      direction,
      distractorIds: words,
      optionCount: choices,
      rng,
    });
    if (!row || row.options.length < choices) continue;
    if (row.options.some((o) => o.text.length > MAX_STONE_TEXT)) continue;
    rows.push(row);
  }
  return { rows, index: 0, sunk: [], grades: [] };
}

export function currentRow(c: Crossing): Question | null {
  return c.rows[c.index] ?? null;
}

/** A step onto a stone: the right one carries, a wrong one sinks (and the child stays dry). */
export function stepOn(
  c: Crossing,
  stone: number,
): { state: Crossing; result: 'hop' | 'splash' | 'ignored' } {
  const row = currentRow(c);
  if (!row || c.grades.length > c.index || c.sunk.includes(stone))
    return { state: c, result: 'ignored' };
  if (stone !== row.correctIndex)
    return { state: { ...c, sunk: [...c.sunk, stone] }, result: 'splash' };
  const grade: Grade = c.sunk.length === 0 ? 'good' : c.sunk.length === 1 ? 'hard' : 'again';
  return { state: { ...c, grades: [...c.grades, grade] }, result: 'hop' };
}

/** True between the hop and the next row. */
export function isLanded(c: Crossing): boolean {
  return c.grades.length > c.index;
}

export function nextRow(c: Crossing): Crossing {
  return isLanded(c) ? { ...c, index: c.index + 1, sunk: [] } : c;
}

export function isAcross(c: Crossing): boolean {
  return c.index >= c.rows.length;
}
