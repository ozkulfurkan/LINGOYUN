import { CEFR, type Cefr, type ExamQuestion } from './types';

/**
 * Ability is estimated on a logit scale with a one-parameter (Rasch) model:
 * the chance of a right answer is 1 / (1 + e^-(θ − b)). Each CEFR level has a
 * difficulty b one logit apart; an item's `shift` fine-tunes it.
 */
export const LEVEL_DIFFICULTY: Readonly<Record<Cefr, number>> = {
  A1: -2.5,
  A2: -1.5,
  B1: -0.5,
  B2: 0.5,
  C1: 1.5,
  C2: 2.5,
};

/**
 * Multiple choice can be guessed: with four options a quarter of the time.
 * The model's floor (3PL-style c) keeps lucky guesses from inflating θ.
 */
export function guessFloor(options: number): number {
  return 1 / Math.max(2, options);
}

export function difficulty(level: Cefr, q: Pick<ExamQuestion, 'shift'>): number {
  return LEVEL_DIFFICULTY[level] + (q.shift ?? 0);
}

export function pCorrect(theta: number, b: number, floor = 0): number {
  return floor + (1 - floor) / (1 + Math.exp(-(theta - b)));
}

export type Response = { b: number; floor: number; right: boolean };

const GRID = Array.from({ length: 121 }, (_, i) => -4.5 + i * 0.075);
/** Prior: learners of our app, centred between A2 and B1 (normal, sd 2: wide, so it barely pulls). */
const PRIOR_MEAN = -0.5;
const PRIOR_SD = 2;

/**
 * Expected a posteriori ability and its standard error over a grid. EAP stays
 * finite for all-right or all-wrong answer patterns, unlike plain maximum
 * likelihood.
 */
export function estimate(responses: readonly Response[]): { theta: number; se: number } {
  const weights = GRID.map((t) => {
    let logL = -((t - PRIOR_MEAN) ** 2) / (2 * PRIOR_SD ** 2);
    for (const r of responses) {
      const p = pCorrect(t, r.b, r.floor);
      logL += Math.log(r.right ? p : 1 - p);
    }
    return logL;
  });
  const max = Math.max(...weights);
  const w = weights.map((l) => Math.exp(l - max));
  const sum = w.reduce((a, b) => a + b, 0);
  const theta = GRID.reduce((a, t, i) => a + t * w[i], 0) / sum;
  const variance = GRID.reduce((a, t, i) => a + (t - theta) ** 2 * w[i], 0) / sum;
  return { theta, se: Math.sqrt(variance) };
}

/** The CEFR level of an ability: the cut points lie halfway between level difficulties. */
export function levelOf(theta: number): Cefr {
  let level: Cefr = CEFR[0];
  for (const l of CEFR) if (theta >= LEVEL_DIFFICULTY[l] - 0.5) level = l;
  return level;
}

/** A 0–100 score: A1 bottom ≈ 0, C2 top ≈ 100, linear in θ. */
export function scoreOf(theta: number): number {
  const lo = LEVEL_DIFFICULTY.A1 - 0.5;
  const hi = LEVEL_DIFFICULTY.C2 + 0.5;
  return Math.round(Math.max(0, Math.min(100, ((theta - lo) / (hi - lo)) * 100)));
}

/**
 * The next item to ask: the unused one whose difficulty is nearest the current
 * ability (where an answer tells the most). Ties go to the first in the list,
 * which the caller shuffles, so tests differ between attempts.
 */
export function pickNearest<T>(
  pool: readonly T[],
  theta: number,
  b: (item: T) => number,
): T | undefined {
  let best: T | undefined;
  let gap = Infinity;
  for (const item of pool) {
    const d = Math.abs(b(item) - theta);
    if (d < gap) {
      gap = d;
      best = item;
    }
  }
  return best;
}
