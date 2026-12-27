import { getEntry, findConcept, type ContentBundle } from '@/content';
import { findCourse, getLanguage, type CourseId } from '@/features/languages';
import { shuffle, type Rng } from '@/features/quiz/rng';
import type { Grade } from '@/features/srs';

/** Letters along each side: six keep every cell near 48 pt on a small phone (kids-ux). */
export const GRID_SIDE = 6;
export const WORDS_PER_BOARD = 4;
export const BOARDS_PER_ROUND = 2;
const MIN_WORD = 3;
/** Tries per word list before a word is left out. */
const TRIES = 60;

export type HiddenWord = {
  conceptId: string;
  /** Upper-cased in its language, as written in the grid. */
  text: string;
  /** The clue: the word in the native language, with its picture if it has one. */
  clue: string;
  image?: string;
  /** Grid cells from the first letter to the last. */
  cells: number[];
};

export type SearchBoard = { letters: string[]; words: HiddenWord[] };

type Step = { dx: number; dy: number };
const STRAIGHT: readonly Step[] = [
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
];
/** Words also run downhill once a child reads well (diagonal boards). */
const DIAGONAL: readonly Step[] = [...STRAIGHT, { dx: 1, dy: 1 }];

/**
 * Letter runs that must never appear by accident in a children's game, in any
 * direction (Turkish and English).
 */
const NOT_FOR_CHILDREN = [
  'SEX',
  'ASS',
  'TIT',
  'CUM',
  'FUK',
  'FUC',
  'FAG',
  'SIK',
  'SİK',
  'GÖT',
  'PIÇ',
  'PİÇ',
  'PIC',
  'AMK',
];

type Candidate = Omit<HiddenWord, 'cells'>;

/** Words of the pool that fit a grid: one plain word of 3 to 6 letters. */
export function searchCandidates(
  bundle: ContentBundle,
  courseId: CourseId,
  ids: readonly string[],
): Candidate[] {
  const course = findCourse(courseId);
  if (!course) return [];
  return ids.flatMap((conceptId): Candidate[] => {
    const word = getEntry(bundle, course.targetLang, conceptId)?.text.normalize('NFC');
    const clue = getEntry(bundle, course.nativeLang, conceptId)?.text;
    const length = word ? [...word].length : 0;
    if (!word || !clue || !/^\p{L}+$/u.test(word)) return [];
    if (length < MIN_WORD || length > GRID_SIDE) return [];
    const image = findConcept(bundle, conceptId)?.image;
    const text = getLanguage(course.targetLang).toUpper(word);
    return [{ conceptId, text, clue, ...(image ? { image } : {}) }];
  });
}

/** Cells from one to another in a straight or diagonal line, or null. */
export function lineBetween(from: number, to: number): number[] | null {
  const [x0, y0] = [from % GRID_SIDE, Math.floor(from / GRID_SIDE)];
  const [x1, y1] = [to % GRID_SIDE, Math.floor(to / GRID_SIDE)];
  const [dx, dy] = [x1 - x0, y1 - y0];
  if (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) return null;
  const length = Math.max(Math.abs(dx), Math.abs(dy));
  return Array.from(
    { length: length + 1 },
    (_, i) => (y0 + Math.sign(dy) * i) * GRID_SIDE + x0 + Math.sign(dx) * i,
  );
}

const sameCells = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((c, i) => c === b[i]);

/** Every place where `text` can be read in the grid, in all eight directions. */
export function occurrences(letters: readonly string[], text: string): number[][] {
  const chars = [...text];
  const found: number[][] = [];
  for (let from = 0; from < letters.length; from++) {
    if (letters[from] !== chars[0]) continue;
    const [x, y] = [from % GRID_SIDE, Math.floor(from / GRID_SIDE)];
    for (const dx of [-1, 0, 1]) {
      for (const dy of [-1, 0, 1]) {
        const [ex, ey] = [x + dx * (chars.length - 1), y + dy * (chars.length - 1)];
        if ((dx === 0 && dy === 0) || ex < 0 || ey < 0 || ex >= GRID_SIDE || ey >= GRID_SIDE)
          continue;
        const cells = chars.map((_, i) => (y + dy * i) * GRID_SIDE + x + dx * i);
        if (cells.every((c, i) => letters[c] === chars[i])) found.push(cells);
      }
    }
  }
  return found;
}

function placeWords(words: readonly Candidate[], steps: readonly Step[], rng: Rng) {
  const letters: (string | null)[] = Array(GRID_SIDE * GRID_SIDE).fill(null);
  const placed: HiddenWord[] = [];
  // Long words first: they have the fewest places left.
  for (const word of [...words].sort((a, b) => b.text.length - a.text.length)) {
    const chars = [...word.text];
    const spots: number[][] = [];
    for (const { dx, dy } of steps) {
      for (let y = 0; y + dy * (chars.length - 1) < GRID_SIDE; y++) {
        for (let x = 0; x + dx * (chars.length - 1) < GRID_SIDE; x++) {
          const cells = chars.map((_, i) => (y + dy * i) * GRID_SIDE + x + dx * i);
          if (cells.every((c, i) => letters[c] === null || letters[c] === chars[i]))
            spots.push(cells);
        }
      }
    }
    if (spots.length === 0) return null;
    const cells = spots[Math.floor(rng() * spots.length)];
    cells.forEach((c, i) => (letters[c] = chars[i]));
    placed.push({ ...word, cells });
  }
  return { letters, placed };
}

/** Each word can be found in exactly one place, and nothing unfit for children shows up. */
function isClean(letters: readonly string[], words: readonly HiddenWord[]): boolean {
  const once = words.every((w) => {
    const back = [...w.cells].reverse();
    return occurrences(letters, w.text).every(
      (cells) => sameCells(cells, w.cells) || sameCells(cells, back),
    );
  });
  return (
    once &&
    NOT_FOR_CHILDREN.every((bad) =>
      occurrences(letters, bad).every((cells) =>
        // Inside a word of the lesson ("gl-ass") it is just that word.
        words.some((w) => cells.every((c) => w.cells.includes(c))),
      ),
    )
  );
}

/**
 * A grid hiding the given words. The empty cells get letters of the words
 * themselves, so no rare letter gives a gap away. Null when they do not fit.
 */
export function buildBoard(
  words: readonly Candidate[],
  { diagonal, rng }: { diagonal: boolean; rng: Rng },
): SearchBoard | null {
  if (words.length === 0) return null;
  const pool = words.flatMap((w) => [...w.text]);
  for (let i = 0; i < TRIES; i++) {
    const grid = placeWords(words, diagonal ? DIAGONAL : STRAIGHT, rng);
    if (!grid) continue;
    const letters = grid.letters.map((l) => l ?? pool[Math.floor(rng() * pool.length)]);
    if (!isClean(letters, grid.placed)) continue;
    const order = words.map((w) => grid.placed.find((p) => p.conceptId === w.conceptId)!);
    return { letters, words: order };
  }
  return null;
}

/**
 * The boards of a round, words in the given order of priority. Words sharing a
 * text or hiding inside each other ("cat" in "cattle") never meet on a board.
 */
export function buildSearchRound(
  candidates: readonly Candidate[],
  { diagonal, rng }: { diagonal: boolean; rng: Rng },
): SearchBoard[] {
  const boards: SearchBoard[] = [];
  let left = [...candidates];
  while (boards.length < BOARDS_PER_ROUND) {
    const chosen: Candidate[] = [];
    for (const c of left) {
      if (chosen.length >= WORDS_PER_BOARD) break;
      const clash = chosen.some(
        (o) => o.text.includes(c.text) || c.text.includes(o.text) || o.clue === c.clue,
      );
      if (!clash) chosen.push(c);
    }
    if (chosen.length < WORDS_PER_BOARD) break;
    left = left.filter((c) => !chosen.includes(c));
    const board = buildBoard(shuffle(chosen, rng), { diagonal, rng });
    if (board) boards.push(board);
  }
  return boards;
}

export type SearchState = { found: string[]; shown: string[] };
export const START_SEARCH: SearchState = { found: [], shown: [] };

/** The hidden word on exactly these cells (either way round), still to be found. */
export function wordOn(
  board: SearchBoard,
  state: SearchState,
  cells: readonly number[],
): HiddenWord | null {
  const back = [...cells].reverse();
  return (
    board.words.find(
      (w) =>
        !isFound(state, w.conceptId) && (sameCells(w.cells, cells) || sameCells(w.cells, back)),
    ) ?? null
  );
}

export function isFound(state: SearchState, conceptId: string): boolean {
  return state.found.includes(conceptId) || state.shown.includes(conceptId);
}

export function markFound(state: SearchState, conceptId: string): SearchState {
  return isFound(state, conceptId) ? state : { ...state, found: [...state.found, conceptId] };
}

/** "Show me": gives away the next word that is still hidden. */
export function showNext(board: SearchBoard, state: SearchState): SearchState {
  const next = board.words.find((w) => !isFound(state, w.conceptId));
  return next ? { ...state, shown: [...state.shown, next.conceptId] } : state;
}

export function isBoardDone(board: SearchBoard, state: SearchState): boolean {
  return board.words.every((w) => isFound(state, w.conceptId));
}

/** Found alone: good. Shown: again, so the word comes back soon. */
export function searchGrades(board: SearchBoard, state: SearchState): Grade[] {
  return board.words.map((w) => (state.shown.includes(w.conceptId) ? 'again' : 'good'));
}
