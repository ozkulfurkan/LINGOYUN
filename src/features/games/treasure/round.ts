import { getEntry } from '@/content';
import { planConcepts } from '@/features/games/multiple-choice/round';
import type { ArcadeInput } from '@/features/games/startInput';
import { findCourse, getLanguage, type LanguageCode } from '@/features/languages';
import { shuffle } from '@/features/quiz/rng';
import type { Grade } from '@/features/srs';

export const CHESTS_PER_ROUND = 6;
export const MIN_CHEST_LETTERS = 3;
export const MAX_CHEST_LETTERS = 8;
/** Keys on offer: the letters of the word and some that are not in it. */
export const KEY_COUNT = 12;
/** After so many wrong keys the next right one is shown. */
export const HINT_AFTER_MISSES = 3;

export type Chest = {
  conceptId: string;
  /** The meaning the child reads. */
  clue: string;
  image?: string;
  /** The word to learn as written, and its letters in capitals. */
  word: string;
  lang: LanguageCode;
  letters: string[];
  keys: string[];
};

export type TreasureRound = {
  chests: Chest[];
  index: number;
  /** Keys tried on the current chest. */
  tried: string[];
  grades: Grade[];
};

/** Chests locked with a word: every right letter opens its locks, wherever it stands. */
export function startTreasure({
  bundle,
  courseId,
  deck,
  today,
  words,
  rng,
}: ArcadeInput): TreasureRound {
  const course = findCourse(courseId);
  const chests: Chest[] = [];
  if (!course) return { chests, index: 0, tried: [], grades: [] };
  const lang = getLanguage(course.targetLang);
  // Decoys come from the words themselves, so they are letters of this language.
  const alphabet = new Set<string>();
  for (const id of words) {
    const text = getEntry(bundle, course.targetLang, id)?.text ?? '';
    for (const c of lang.toUpper(text)) if (/\p{L}/u.test(c)) alphabet.add(c);
  }
  for (const conceptId of planConcepts(deck, today, words)) {
    if (chests.length >= CHESTS_PER_ROUND) break;
    const word = getEntry(bundle, course.targetLang, conceptId)?.text;
    const clue = getEntry(bundle, course.nativeLang, conceptId)?.text;
    if (!word || !clue) continue;
    const letters = [...lang.toUpper(word)];
    if (letters.length < MIN_CHEST_LETTERS || letters.length > MAX_CHEST_LETTERS) continue;
    if (!letters.every((c) => /\p{L}/u.test(c))) continue;
    const own = [...new Set(letters)];
    const decoys = shuffle(
      [...alphabet].filter((c) => !own.includes(c)),
      rng,
    ).slice(0, KEY_COUNT - own.length);
    const image = bundle.concepts.find((c) => c.id === conceptId)?.image;
    chests.push({
      conceptId,
      clue,
      ...(image ? { image } : {}),
      word,
      lang: course.targetLang,
      letters,
      // In alphabetical order, as on a keyboard a child can search.
      keys: [...own, ...decoys].sort(),
    });
  }
  return { chests, index: 0, tried: [], grades: [] };
}

export function currentChest(r: TreasureRound): Chest | null {
  return r.chests[r.index] ?? null;
}

export function isOpen(r: TreasureRound): boolean {
  return r.grades.length > r.index;
}

export function wrongKeys(r: TreasureRound): string[] {
  const chest = currentChest(r);
  return chest ? r.tried.filter((k) => !chest.letters.includes(k)) : [];
}

/** The key to point at after some misses, or null. */
export function hintKey(r: TreasureRound): string | null {
  const chest = currentChest(r);
  if (!chest || isOpen(r) || wrongKeys(r).length < HINT_AFTER_MISSES) return null;
  return chest.letters.find((l) => !r.tried.includes(l)) ?? null;
}

export function tryKey(
  r: TreasureRound,
  key: string,
): { state: TreasureRound; result: 'fits' | 'opens' | 'wrong' | 'ignored' } {
  const chest = currentChest(r);
  if (!chest || isOpen(r) || r.tried.includes(key) || !chest.keys.includes(key))
    return { state: r, result: 'ignored' };
  const state = { ...r, tried: [...r.tried, key] };
  if (!chest.letters.includes(key)) return { state, result: 'wrong' };
  if (!chest.letters.every((l) => state.tried.includes(l))) return { state, result: 'fits' };
  const misses = wrongKeys(state).length;
  const grade: Grade = misses <= 1 ? 'good' : misses <= HINT_AFTER_MISSES ? 'hard' : 'again';
  return { state: { ...state, grades: [...state.grades, grade] }, result: 'opens' };
}

export function nextChest(r: TreasureRound): TreasureRound {
  return isOpen(r) ? { ...r, index: r.index + 1, tried: [] } : r;
}
