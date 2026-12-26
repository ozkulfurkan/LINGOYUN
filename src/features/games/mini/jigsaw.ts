import { shuffle, type Rng } from '@/features/quiz/rng';

/** A picture cut in four: piece n belongs in place n (0 1 on top, 2 3 below). */
export const JIGSAW_PIECES = 4;
/** Wrong places tried before the right place glows (kids-ux). */
const HINT_AFTER = 2;

export type JigsawState = {
  /** Pieces in the order they lie on the table. */
  tray: number[];
  placed: number[];
  /** Tapped piece waiting for a place (the way to play without dragging). */
  selected: number | null;
  /** Wrong places tried since the last piece fitted. */
  misses: number;
};

export function startJigsaw(rng: Rng): JigsawState {
  const pieces = Array.from({ length: JIGSAW_PIECES }, (_, i) => i);
  return { tray: shuffle(pieces, rng), placed: [], selected: null, misses: 0 };
}

export function selectPiece(s: JigsawState, piece: number): JigsawState {
  return s.placed.includes(piece) ? s : { ...s, selected: piece };
}

/** Puts a piece in a place. A piece only fits its own place; anything else is a harmless miss. */
export function placePiece(
  s: JigsawState,
  piece: number,
  place: number,
): { state: JigsawState; fits: boolean } {
  if (s.placed.includes(piece)) return { state: s, fits: false };
  if (piece !== place) return { state: { ...s, misses: s.misses + 1 }, fits: false };
  return {
    state: { ...s, placed: [...s.placed, piece], selected: null, misses: 0 },
    fits: true,
  };
}

/** The place that glows after a few misses, for the piece in hand. */
export function hintPlace(s: JigsawState): number | null {
  return s.misses >= HINT_AFTER ? s.selected : null;
}

export function isJigsawDone(s: JigsawState): boolean {
  return s.placed.length === JIGSAW_PIECES;
}
