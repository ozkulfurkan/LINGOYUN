import type { Grade } from '@/features/srs';

/** "Word train": the words are said in a row; their pictures board in that order. */
export type TrainState = {
  /** Words in the order they were said. */
  order: readonly string[];
  /** How many have boarded. */
  loaded: number;
  /** Wrong pictures tried for the word whose turn it is. */
  wrong: readonly string[];
  /** Misses on the whole train. */
  misses: number;
};

export type BoardResult = 'boarded' | 'done' | 'wrong' | 'ignored';

export function startTrain(order: readonly string[]): TrainState {
  return { order, loaded: 0, wrong: [], misses: 0 };
}

/** The word whose turn it is, or null once every wagon is full. */
export function nextPassenger(s: TrainState): string | null {
  return s.order[s.loaded] ?? null;
}

export function isAboard(s: TrainState, id: string): boolean {
  return s.order.slice(0, s.loaded).includes(id);
}

export function board(s: TrainState, id: string): { state: TrainState; result: BoardResult } {
  const next = nextPassenger(s);
  if (next === null || isAboard(s, id)) return { state: s, result: 'ignored' };
  if (id !== next) {
    if (s.wrong.includes(id)) return { state: s, result: 'ignored' };
    return {
      state: { ...s, wrong: [...s.wrong, id], misses: s.misses + 1 },
      result: 'wrong',
    };
  }
  const state = { ...s, loaded: s.loaded + 1, wrong: [] };
  return { state, result: state.loaded === s.order.length ? 'done' : 'boarded' };
}

/** kids-ux: after two misses the right picture glows. */
export function trainHint(s: TrainState): string | null {
  return s.wrong.length >= 2 ? nextPassenger(s) : null;
}

export function trainGrade(s: TrainState): Grade {
  return s.misses === 0 ? 'good' : s.misses === 1 ? 'hard' : 'again';
}
