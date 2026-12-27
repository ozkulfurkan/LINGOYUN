import { planConcepts } from '@/features/games/multiple-choice/round';
import type { ArcadeInput } from '@/features/games/startInput';
import type { LanguageCode } from '@/features/languages';
import { buildQuestion } from '@/features/quiz';
import type { Grade } from '@/features/srs';

export const ECHO_CARDS = 6;
/** Words in the first row, and in the last one. */
export const ECHO_START = 2;
export const ECHO_END = 6;
const MAX_ECHO_TEXT = 12;

export type EchoCard = {
  conceptId: string;
  /** The word that is said. */
  word: string;
  lang: LanguageCode;
  /** What the card shows. */
  meaning: string;
  image?: string;
};

export type EchoGame = {
  cards: EchoCard[];
  /** The whole melody; the first `length` cards are played now. */
  order: number[];
  length: number;
  /** Cards repeated right so far. */
  position: number;
  /** Misses with the present length. */
  misses: number;
  grades: Grade[];
};

/**
 * Six cards show meanings, the voice says words. The row grows by one word a
 * time; that new word is only heard, so the child has to understand it.
 */
export function startEcho({ bundle, courseId, deck, today, words, rng }: ArcadeInput): EchoGame {
  const cards: EchoCard[] = [];
  const texts = new Set<string>();
  for (const conceptId of planConcepts(deck, today, words)) {
    if (cards.length >= ECHO_CARDS) break;
    const q = buildQuestion({
      bundle,
      courseId,
      conceptId,
      direction: 'targetToNative',
      distractorIds: words,
      optionCount: 2,
      rng,
    });
    if (!q) continue;
    const right = q.options[q.correctIndex];
    if (right.text.length > MAX_ECHO_TEXT || texts.has(right.text) || texts.has(q.prompt)) continue;
    texts.add(right.text).add(q.prompt);
    cards.push({
      conceptId,
      word: q.prompt,
      lang: q.promptLang,
      meaning: right.text,
      ...(right.image ? { image: right.image } : {}),
    });
  }
  // Every card comes once, in an order that says nothing about its place.
  const order = cards.map((_, i) => ({ i, r: rng() }));
  return {
    cards,
    order: order.sort((a, b) => a.r - b.r).map((o) => o.i),
    length: ECHO_START,
    position: 0,
    misses: 0,
    grades: [],
  };
}

export function echoDone(g: EchoGame): boolean {
  return g.length > ECHO_END;
}

/** Whether the nth word of the row lights its card up: known ones do, a new one only after a miss. */
export function lightsUp(g: EchoGame, nth: number): boolean {
  return nth < g.length - 1 || g.length === ECHO_START || g.misses > 0;
}

export function repeatCard(
  g: EchoGame,
  card: number,
): { state: EchoGame; result: 'next' | 'row' | 'miss' | 'ignored' } {
  if (echoDone(g) || !g.cards[card]) return { state: g, result: 'ignored' };
  if (card !== g.order[g.position])
    return { state: { ...g, position: 0, misses: g.misses + 1 }, result: 'miss' };
  if (g.position + 1 < g.length)
    return { state: { ...g, position: g.position + 1 }, result: 'next' };
  const grade: Grade = g.misses === 0 ? 'good' : g.misses === 1 ? 'hard' : 'again';
  // The first row brings two new words, every later one brings one.
  const fresh = g.length === ECHO_START ? ECHO_START : 1;
  return {
    state: {
      ...g,
      length: g.length + 1,
      position: 0,
      misses: 0,
      grades: [...g.grades, ...Array<Grade>(fresh).fill(grade)],
    },
    result: 'row',
  };
}
