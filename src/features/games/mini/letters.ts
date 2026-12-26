import { getLanguage, type LanguageCode } from '@/features/languages';
import { shuffle, type Rng } from '@/features/quiz/rng';

// Letter games for children who have just started to read (LNG-61).

export const LETTER_OPTIONS = 3;
/** Words short enough to put together from letter tiles. */
const SPELL_MIN = 3;
const SPELL_MAX = 5;

const lettersOf = (word: string, language: LanguageCode) => [
  ...getLanguage(language).toLower(word),
];

export function firstLetter(word: string, language: LanguageCode): string {
  return lettersOf(word, language)[0] ?? '';
}

/** One short word of plain letters: "cat", not "ice cream" or "T-shirt". */
export function canSpell(word: string): boolean {
  return new RegExp(`^\\p{L}{${SPELL_MIN},${SPELL_MAX}}$`, 'u').test(word);
}

/** Letters that can start a word with the same sound: a child cannot hear which one is meant. */
function soundAlike(a: string, b: string, language: LanguageCode): boolean {
  return getLanguage(language).soundAlikes.some((group) => group.includes(a) && group.includes(b));
}

/** The first letter of `word` among others that start words of the same topic. */
export function letterOptions(
  word: string,
  words: readonly string[],
  language: LanguageCode,
  rng: Rng,
): string[] {
  const right = firstLetter(word, language);
  const others = [...new Set(words.map((w) => firstLetter(w, language)))].filter(
    (l) => l !== right && !soundAlike(l, right, language),
  );
  return shuffle([right, ...shuffle(others, rng).slice(0, LETTER_OPTIONS - 1)], rng);
}

/** "Build the word": letters are tapped in reading order; a wrong one stays on the table. */
export type SpellState = {
  letters: readonly string[];
  tiles: readonly { id: number; letter: string }[];
  /** Tile ids in the order they were placed. */
  placed: readonly number[];
  /** Different tiles tried in vain for the letter whose turn it is. */
  wrong: readonly number[];
};
export type SpellResult = 'placed' | 'done' | 'wrong' | 'ignored';

export function startSpell(word: string, language: LanguageCode, rng: Rng): SpellState {
  const letters = lettersOf(word, language);
  const tiles = letters.map((letter, id) => ({ id, letter }));
  let mixed = shuffle(tiles, rng);
  // Never already in order (a word of one repeated letter has no other order).
  for (let i = 0; i < 20 && mixed.map((t) => t.letter).join('') === letters.join(''); i++) {
    mixed = shuffle(tiles, rng);
  }
  return { letters, tiles: mixed, placed: [], wrong: [] };
}

export function isSpelled(s: SpellState): boolean {
  return s.placed.length === s.letters.length;
}

export function tapLetter(s: SpellState, id: number): { state: SpellState; result: SpellResult } {
  const tile = s.tiles.find((t) => t.id === id);
  if (!tile || isSpelled(s) || s.placed.includes(id) || s.wrong.includes(id)) {
    return { state: s, result: 'ignored' };
  }
  if (tile.letter !== s.letters[s.placed.length]) {
    return { state: { ...s, wrong: [...s.wrong, id] }, result: 'wrong' };
  }
  const state = { ...s, placed: [...s.placed, id], wrong: [] };
  return { state, result: isSpelled(state) ? 'done' : 'placed' };
}

/** kids-ux: after two misses the right letter glows. */
export function spellHint(s: SpellState): number | null {
  if (s.wrong.length < 2) return null;
  const next = s.letters[s.placed.length];
  return s.tiles.find((t) => t.letter === next && !s.placed.includes(t.id))?.id ?? null;
}
