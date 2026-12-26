import { getEntry } from '@/content';
import { planConcepts } from '@/features/games/multiple-choice/round';
import type { ArcadeInput } from '@/features/games/startInput';
import { findCourse, type LanguageCode } from '@/features/languages';
import { shuffle } from '@/features/quiz/rng';
import type { Grade } from '@/features/srs';

import { groupOf, type GroupId } from './groups';

export { GROUPS, groupOf, type GroupId } from './groups';

export const ODD_LENGTH = 8;
export const ODD_CARDS = 4;
const MAX_ODD_TEXT = 14;

export type OddCard = { conceptId: string; word: string; meaning: string; image?: string };
export type OddSet = {
  cards: OddCard[];
  /** Index of the card that does not belong. */
  odd: number;
  /** What the other three are. */
  group: GroupId;
  lang: LanguageCode;
};
export type OddRound = {
  sets: OddSet[];
  index: number;
  /** Cards of the current set tried in vain. */
  wrong: number[];
  grades: Grade[];
};

type Input = ArcadeInput & {
  /** Easy words to fill up with while the path has not reached two groups yet. */
  spare: readonly string[];
};

/** Eight sets of four words: three of one group and one of another. */
export function startOdd({ bundle, courseId, deck, today, words, spare, rng }: Input): OddRound {
  const course = findCourse(courseId);
  const none: OddRound = { sets: [], index: 0, wrong: [], grades: [] };
  if (!course) return none;
  const cardOf = (conceptId: string): OddCard | null => {
    const word = getEntry(bundle, course.targetLang, conceptId)?.text;
    const meaning = getEntry(bundle, course.nativeLang, conceptId)?.text;
    if (!word || !meaning || word.length > MAX_ODD_TEXT) return null;
    const image = bundle.concepts.find((c) => c.id === conceptId)?.image;
    return { conceptId, word, meaning, ...(image ? { image } : {}) };
  };

  // Words due today first, then the rest of the path, then the spare ones.
  const order = [
    ...new Set([...planConcepts(deck, today, words), ...words, ...shuffle(spare, rng)]),
  ];
  const pools = new Map<GroupId, OddCard[]>();
  for (const id of order) {
    const group = groupOf(id);
    const card = group && cardOf(id);
    if (!group || !card) continue;
    const pool = pools.get(group) ?? [];
    if (!pool.some((c) => c.word === card.word)) pools.set(group, [...pool, card]);
  }

  const used = new Map<GroupId, number>();
  /** The next words of a group; starts over when all have had their turn. */
  const take = (group: GroupId, n: number): OddCard[] => {
    const pool = pools.get(group)!;
    const from = used.get(group) ?? 0;
    used.set(group, from + n);
    return Array.from({ length: n }, (_, i) => pool[(from + i) % pool.length]);
  };

  const big = [...pools].filter(([, p]) => p.length >= ODD_CARDS - 1).map(([g]) => g);
  if (big.length === 0 || pools.size < 2) return none;
  const groups = shuffle(big, rng);
  const sets: OddSet[] = [];
  let last: GroupId | null = null;
  for (let i = 0; i < ODD_LENGTH; i++) {
    const group = groups[i % groups.length];
    // Not the group of the set before, where there is a choice.
    const others = shuffle([...pools.keys()], rng).filter((g) => g !== group);
    const other: GroupId = others.find((g) => g !== last) ?? others[0];
    last = other;
    const same = take(group, ODD_CARDS - 1);
    const odd = take(other, 1)[0];
    const cards = shuffle([...same, odd], rng);
    sets.push({ cards, odd: cards.indexOf(odd), group, lang: course.targetLang });
  }
  return { ...none, sets };
}

export function currentSet(r: OddRound): OddSet | null {
  return r.sets[r.index] ?? null;
}

export function isFound(r: OddRound): boolean {
  return r.grades.length > r.index;
}

export function pickOdd(
  r: OddRound,
  card: number,
): { state: OddRound; result: 'found' | 'wrong' | 'ignored' } {
  const set = currentSet(r);
  if (!set || isFound(r) || r.wrong.includes(card)) return { state: r, result: 'ignored' };
  if (card !== set.odd) return { state: { ...r, wrong: [...r.wrong, card] }, result: 'wrong' };
  const grade: Grade = r.wrong.length === 0 ? 'good' : r.wrong.length === 1 ? 'hard' : 'again';
  return { state: { ...r, grades: [...r.grades, grade] }, result: 'found' };
}

export function nextSet(r: OddRound): OddRound {
  return isFound(r) ? { ...r, index: r.index + 1, wrong: [] } : r;
}
