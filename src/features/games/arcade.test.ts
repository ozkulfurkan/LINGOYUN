import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { startPath, type PathProgress } from '@/features/path';
import { seededRng } from '@/features/quiz/rng';
import type { Deck } from '@/features/srs';

import { arcadeWords, MIN_POOL } from './arcade';
import {
  currentRow,
  CROSSING_LENGTH,
  isAcross,
  isLanded,
  MAX_STONE_TEXT,
  nextRow,
  startCrossing,
  stepOn,
} from './stepping-stones';
import {
  claimGrades,
  currentClaim,
  judge,
  nextClaim,
  startClaims,
  TRUE_FALSE_LENGTH,
  verdict,
} from './true-false';
import {
  BOARDS_PER_ROUND,
  buildSearchRound,
  GRID_SIDE,
  isBoardDone,
  lineBetween,
  markFound,
  occurrences,
  searchCandidates,
  searchGrades,
  showNext,
  START_SEARCH,
  wordOn,
  WORDS_PER_BOARD,
} from './word-search';

const themes = pathOf(content, 'tr-en', 'kid');
const start: PathProgress = startPath(themes, ['L1', 'L2', 'L3'], 'L1');
const at = (themeIndex: number, stepIndex = 0): PathProgress => ({
  ...start,
  themeIndex,
  stepIndex,
});
const EMPTY: Deck = {};
const base = { bundle: content, courseId: 'tr-en' as const, deck: EMPTY, today: 100 };
const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);

describe('arcadeWords', () => {
  it('only words the path has reached, each once', () => {
    // The first step borrows a few of the next words of its own theme.
    expect(arcadeWords(themes, at(0))).toEqual(themes[0].words.slice(0, MIN_POOL));
    const later = arcadeWords(themes, at(2, 1));
    expect(later).toEqual(expect.arrayContaining(themes[1].words));
    // What the child is learning now comes first.
    expect(later.slice(0, 20)).toEqual(themes[2].words.slice(0, 20));
    expect(new Set(later).size).toBe(later.length);
    expect(arcadeWords(themes, at(themes.length)).length).toBeGreaterThan(500);
  });
});

describe('every free game has a full round from the very first step of each theme', () => {
  it.each(themes.map((theme, i) => [theme.id, i] as const))('%s', (_id, i) => {
    const words = arcadeWords(themes, at(i));
    const rng = seededRng(i + 1);
    expect(startCrossing({ ...base, words, rng }).rows.length).toBe(CROSSING_LENGTH);
    expect(startClaims({ ...base, words, rng }).claims.length).toBe(TRUE_FALSE_LENGTH);
    const boards = buildSearchRound(searchCandidates(content, 'tr-en', words), {
      diagonal: false,
      rng,
    });
    expect(boards).toHaveLength(BOARDS_PER_ROUND);
  });
});

describe('word search', () => {
  const candidates = searchCandidates(content, 'tr-en', arcadeWords(themes, at(6)));

  it('takes single words that fit the grid, upper-cased', () => {
    for (const c of candidates) expect(c.text).toMatch(/^\p{Lu}{3,6}$/u);
  });

  it('hides each word once, where it says it is', () => {
    for (const seed of SEEDS) {
      for (const diagonal of [false, true]) {
        const boards = buildSearchRound(candidates, { diagonal, rng: seededRng(seed) });
        expect(boards).toHaveLength(BOARDS_PER_ROUND);
        for (const board of boards) {
          expect(board.letters).toHaveLength(GRID_SIDE * GRID_SIDE);
          expect(board.words).toHaveLength(WORDS_PER_BOARD);
          for (const w of board.words) {
            expect(w.cells.map((c) => board.letters[c]).join('')).toBe(w.text);
            expect(lineBetween(w.cells[0], w.cells.at(-1)!)).toEqual(w.cells);
            const places = occurrences(board.letters, w.text).map((c) => String([...c].sort()));
            expect(new Set(places).size).toBe(1);
          }
        }
      }
    }
  });

  it('never shows a word unfit for children by accident', () => {
    for (const seed of SEEDS) {
      for (const board of buildSearchRound(candidates, { diagonal: true, rng: seededRng(seed) })) {
        for (const bad of ['SEX', 'ASS', 'SIK']) {
          for (const cells of occurrences(board.letters, bad)) {
            expect(board.words.some((w) => cells.every((c) => w.cells.includes(c)))).toBe(true);
          }
        }
      }
    }
  });

  it('lines run straight or diagonally only', () => {
    expect(lineBetween(0, 3)).toEqual([0, 1, 2, 3]);
    expect(lineBetween(12, 0)).toEqual([12, 6, 0]);
    expect(lineBetween(0, 14)).toEqual([0, 7, 14]);
    expect(lineBetween(0, 8)).toBeNull();
    expect(lineBetween(4, 4)).toEqual([4]);
  });

  it('finds a word from either end, once; showing one costs its grade', () => {
    const [board] = buildSearchRound(candidates, { diagonal: false, rng: seededRng(4) });
    const [first] = board.words;
    expect(wordOn(board, START_SEARCH, [...first.cells].reverse())).toBe(first);
    expect(wordOn(board, START_SEARCH, first.cells.slice(0, -1))).toBeNull();
    let state = markFound(START_SEARCH, first.conceptId);
    expect(wordOn(board, state, first.cells)).toBeNull();
    state = showNext(board, state);
    expect(isBoardDone(board, state)).toBe(false);
    for (const w of board.words) state = markFound(state, w.conceptId);
    expect(isBoardDone(board, state)).toBe(true);
    expect(searchGrades(board, state)).toEqual(['good', 'again', 'good', 'good']);
    expect(showNext(board, state)).toBe(state);
  });
});

describe('stepping stones', () => {
  const crossing = (seed = 1) =>
    startCrossing({ ...base, words: arcadeWords(themes, at(4)), rng: seededRng(seed) });

  it('has rows of three short, different words', () => {
    for (const seed of SEEDS) {
      const { rows } = crossing(seed);
      expect(rows).toHaveLength(CROSSING_LENGTH);
      for (const row of rows) {
        expect(new Set(row.options.map((o) => o.text)).size).toBe(3);
        expect(row.options.every((o) => o.text.length <= MAX_STONE_TEXT)).toBe(true);
      }
    }
  });

  it('a wrong stone sinks, the right one carries; grades follow the misses', () => {
    let c = crossing();
    const wrong = [0, 1, 2].filter((i) => i !== currentRow(c)!.correctIndex);
    const splash = stepOn(c, wrong[0]);
    expect(splash.result).toBe('splash');
    expect(nextRow(splash.state)).toBe(splash.state);
    expect(stepOn(splash.state, wrong[0]).result).toBe('ignored');
    const hop = stepOn(splash.state, currentRow(c)!.correctIndex);
    expect(hop.result).toBe('hop');
    expect(isLanded(hop.state)).toBe(true);
    expect(stepOn(hop.state, wrong[1]).result).toBe('ignored');
    c = nextRow(hop.state);
    expect(c).toMatchObject({ index: 1, sunk: [], grades: ['hard'] });
    while (!isAcross(c)) c = nextRow(stepOn(c, currentRow(c)!.correctIndex).state);
    expect(c.grades.slice(1).every((g) => g === 'good')).toBe(true);
    expect(currentRow(c)).toBeNull();
  });
});

describe('true or false', () => {
  const round = (seed = 1) =>
    startClaims({ ...base, words: arcadeWords(themes, at(4)), rng: seededRng(seed) });

  it('is half true, and a false meaning is really wrong', () => {
    for (const seed of SEEDS) {
      const { claims } = round(seed);
      expect(claims).toHaveLength(TRUE_FALSE_LENGTH);
      expect(claims.filter((c) => c.isTrue)).toHaveLength(TRUE_FALSE_LENGTH / 2);
      for (const c of claims) expect(c.meaning === c.truth).toBe(c.isTrue);
    }
  });

  it('never pairs a word with the meaning of a phrase that contains it', () => {
    const en = content.languages.en.words;
    const tr = content.languages.tr.words;
    for (const seed of SEEDS) {
      const words = arcadeWords(themes, at(0));
      for (const c of startClaims({ ...base, words, rng: seededRng(seed) }).claims) {
        if (c.isTrue) continue;
        const owners = words.filter((id) => tr[id].text === c.meaning);
        expect(owners.some((id) => en[id].text.includes(c.word))).toBe(false);
      }
    }
  });

  it('judges each claim once', () => {
    let r = round();
    expect(nextClaim(r)).toBe(r);
    r = judge(r, currentClaim(r)!.isTrue);
    expect(verdict(r)).toBe(true);
    expect(judge(r, false)).toBe(r);
    r = nextClaim(r);
    r = judge(r, !currentClaim(r)!.isTrue);
    expect(verdict(r)).toBe(false);
    expect(claimGrades(r)).toEqual(['good', 'again']);
  });
});
