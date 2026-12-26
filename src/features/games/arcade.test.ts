import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { startPath, type PathProgress } from '@/features/path';
import { seededRng } from '@/features/quiz/rng';
import type { Deck } from '@/features/srs';

import { arcadeWords, MIN_POOL } from './arcade';
import { ECHO_CARDS, ECHO_END, echoDone, lightsUp, repeatCard, startEcho } from './echo';
import {
  currentSet,
  groupOf,
  nextSet,
  ODD_CARDS,
  ODD_LENGTH,
  pickOdd,
  startOdd,
} from './odd-one-out';
import { closePair, flip, PAIR_COUNT, pairGrades, pairsDone, startPairs } from './pairs';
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
  CHESTS_PER_ROUND,
  currentChest,
  hintKey,
  isOpen,
  KEY_COUNT,
  nextChest,
  startTreasure,
  tryKey,
} from './treasure';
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

/** Every place on the path a child can stand on, sampled. */
const PLACES = themes.flatMap((_, i) => (i % 3 === 0 ? [at(i)] : []));

describe('pairs (LNG-55)', () => {
  it('deals six clear pairs anywhere on the path', () => {
    for (const [n, place] of PLACES.entries()) {
      const b = startPairs({ ...base, words: arcadeWords(themes, place), rng: seededRng(n + 1) });
      expect(b.cards).toHaveLength(PAIR_COUNT * 2);
      expect(new Set(b.cards.map((c) => c.text)).size).toBe(PAIR_COUNT * 2);
    }
  });

  it('keeps a pair, closes a miss, and ignores cards already up', () => {
    let b = startPairs({ ...base, words: arcadeWords(themes, at(0)), rng: seededRng(3) });
    const mate = b.cards.findIndex((c, i) => i > 0 && c.conceptId === b.cards[0].conceptId);
    const other = b.cards.findIndex((c) => c.conceptId !== b.cards[0].conceptId);
    b = flip(b, 0).state;
    expect(flip(b, 0).result).toBe('ignored');
    const missed = flip(b, other);
    expect(missed.result).toBe('miss');
    expect(closePair(missed.state).open).toEqual([]);
    // The next card may be turned without waiting for the miss to close.
    b = flip(missed.state, 0).state;
    expect(b.open).toEqual([0]);
    const hit = flip(b, mate);
    expect(hit.result).toBe('match');
    expect(flip(hit.state, mate).result).toBe('ignored');
    b = hit.state;
    for (const c of b.cards)
      b.cards.forEach((d, i) => {
        if (d.conceptId === c.conceptId) b = flip(b, i).state;
      });
    expect(pairsDone(b)).toBe(true);
    expect(pairGrades(b)).toHaveLength(PAIR_COUNT);
  });
});

describe('treasure chest (LNG-55)', () => {
  it('locks six words with their own letters among the keys, anywhere on the path', () => {
    for (const [n, place] of PLACES.entries()) {
      const r = startTreasure({
        ...base,
        words: arcadeWords(themes, place),
        rng: seededRng(n + 1),
      });
      expect(r.chests).toHaveLength(CHESTS_PER_ROUND);
      for (const c of r.chests) {
        expect(c.keys).toEqual(expect.arrayContaining(c.letters));
        expect(new Set(c.keys).size).toBe(c.keys.length);
        expect(c.keys.length).toBeLessThanOrEqual(KEY_COUNT);
        expect(c.keys.length).toBeGreaterThanOrEqual(KEY_COUNT - 1);
      }
    }
  });

  it('opens with the right letters, hints after three misses and never locks the child out', () => {
    let r = startTreasure({ ...base, words: arcadeWords(themes, at(0)), rng: seededRng(4) });
    const chest = currentChest(r)!;
    const wrong = chest.keys.filter((k) => !chest.letters.includes(k));
    for (const k of wrong.slice(0, 3)) {
      expect(hintKey(r)).toBeNull();
      const step = tryKey(r, k);
      expect(step.result).toBe('wrong');
      r = step.state;
    }
    expect(hintKey(r)).toBe(chest.letters[0]);
    expect(tryKey(r, wrong[0]).result).toBe('ignored');
    for (const l of new Set(chest.letters)) r = tryKey(r, l).state;
    expect(isOpen(r)).toBe(true);
    expect(r.grades).toEqual(['hard']);
    r = nextChest(r);
    expect(r.tried).toEqual([]);
    for (const l of new Set(currentChest(r)!.letters)) r = tryKey(r, l).state;
    expect(r.grades).toEqual(['hard', 'good']);
  });
});

describe('odd one out (LNG-55)', () => {
  const spare = content.concepts.filter((c) => c.ageGroups.includes('mini')).map((c) => c.id);

  it('three of a kind and one other, anywhere on the path', () => {
    for (const [n, place] of PLACES.entries()) {
      const words = arcadeWords(themes, place);
      const { sets } = startOdd({ ...base, words, spare, rng: seededRng(n + 1) });
      expect(sets).toHaveLength(ODD_LENGTH);
      for (const s of sets) {
        expect(new Set(s.cards.map((c) => c.word)).size).toBe(ODD_CARDS);
        s.cards.forEach((c, i) => expect(groupOf(c.conceptId) === s.group).toBe(i !== s.odd));
      }
    }
  });

  it('leaves out words that fit two groups, and sentences', () => {
    for (const id of ['animal.chicken', 'toy.toy_car', 'fruit.orange', 'kid_zoo.s1_lion_big'])
      expect(groupOf(id)).toBeNull();
    expect(groupOf('animal.cat')).toBe('animals');
    expect(groupOf('kid_sports.trophy')).toBeNull();
  });

  it('lets the child try again after a miss', () => {
    let r = startOdd({ ...base, words: arcadeWords(themes, at(0)), spare, rng: seededRng(2) });
    const { odd } = currentSet(r)!;
    const step = pickOdd(r, (odd + 1) % ODD_CARDS);
    expect(step.result).toBe('wrong');
    r = pickOdd(step.state, odd).state;
    expect(r.grades).toEqual(['hard']);
    expect(nextSet(r)).toMatchObject({ index: 1, wrong: [] });
  });
});

describe('echo (LNG-55)', () => {
  it('has six different cards anywhere on the path', () => {
    for (const [n, place] of PLACES.entries()) {
      const g = startEcho({ ...base, words: arcadeWords(themes, place), rng: seededRng(n + 1) });
      expect(g.cards).toHaveLength(ECHO_CARDS);
      expect([...g.order].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    }
  });

  it('grows by one word, says the new one without showing it, and helps after a miss', () => {
    let g = startEcho({ ...base, words: arcadeWords(themes, at(0)), rng: seededRng(5) });
    expect([lightsUp(g, 0), lightsUp(g, 1)]).toEqual([true, true]);
    g = repeatCard(g, g.order[0]).state;
    const row = repeatCard(g, g.order[1]);
    expect(row.result).toBe('row');
    g = row.state;
    expect([0, 1, 2].map((n) => lightsUp(g, n))).toEqual([true, true, false]);
    const miss = repeatCard(g, g.order[5]);
    expect(miss.result).toBe('miss');
    g = miss.state;
    expect(lightsUp(g, 2)).toBe(true);
    while (!echoDone(g)) g = repeatCard(g, g.order[g.position]).state;
    expect(g.grades).toEqual(['good', 'good', 'hard', 'good', 'good', 'good']);
    expect(g.grades).toHaveLength(ECHO_END);
    expect(repeatCard(g, 0).result).toBe('ignored');
  });
});

describe('catch the fish (LNG-55)', () => {
  it('says a word and offers four meanings', () => {
    for (const [n, place] of PLACES.entries()) {
      const { rows } = startCrossing({
        ...base,
        words: arcadeWords(themes, place),
        rng: seededRng(n + 1),
        choices: 4,
        direction: 'targetToNative',
      });
      expect(rows).toHaveLength(CROSSING_LENGTH);
      for (const row of rows) {
        expect(row.options).toHaveLength(4);
        expect(row.promptLang).toBe('en');
      }
    }
  });
});
