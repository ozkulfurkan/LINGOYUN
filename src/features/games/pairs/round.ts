import { planConcepts } from '@/features/games/multiple-choice/round';
import type { ArcadeInput } from '@/features/games/startInput';
import type { LanguageCode } from '@/features/languages';
import { buildQuestion } from '@/features/quiz';
import { shuffle } from '@/features/quiz/rng';
import type { Grade } from '@/features/srs';

export const PAIR_COUNT = 6;
/** Longer texts do not fit on a card of a small phone. */
export const MAX_CARD_TEXT = 12;
/** Misses with a word before it counts as "hard". */
const EASY_MISSES = 2;

export type PairCard = {
  conceptId: string;
  side: 'word' | 'meaning';
  text: string;
  lang: LanguageCode;
  /** Picture on the meaning side, where the word has one. */
  image?: string;
};

export type PairBoard = {
  cards: PairCard[];
  /** Turned-over cards that are not a pair (yet): at most two. */
  open: number[];
  /** Concepts already paired, in the order they were found. */
  found: string[];
  misses: Record<string, number>;
};

/** Six words and their six meanings, face down. No two cards say the same or contain each other. */
export function startPairs({ bundle, courseId, deck, today, words, rng }: ArcadeInput): PairBoard {
  const cards: PairCard[] = [];
  const texts: string[] = [];
  for (const conceptId of planConcepts(deck, today, words)) {
    if (cards.length >= PAIR_COUNT * 2) break;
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
    const pair = [q.prompt, right.text];
    if (pair.some((t) => t.length > MAX_CARD_TEXT)) continue;
    // "robot" is "robot" in Turkish too: two equal cards are no puzzle.
    if (q.prompt.toLowerCase() === right.text.toLowerCase()) continue;
    if (pair.some((t) => texts.some((other) => other.includes(t) || t.includes(other)))) continue;
    texts.push(...pair);
    cards.push(
      { conceptId, side: 'word', text: q.prompt, lang: q.promptLang },
      {
        conceptId,
        side: 'meaning',
        text: right.text,
        lang: q.answerLang,
        ...(right.image ? { image: right.image } : {}),
      },
    );
  }
  return { cards: shuffle(cards, rng), open: [], found: [], misses: {} };
}

export type FlipResult = 'first' | 'match' | 'miss' | 'ignored';

/** Turns a card over. Two cards that do not match stay open until closePair or the next flip. */
export function flip(b: PairBoard, index: number): { state: PairBoard; result: FlipResult } {
  const board = b.open.length === 2 ? closePair(b) : b;
  const card = board.cards[index];
  if (!card || board.found.includes(card.conceptId) || board.open.includes(index))
    return { state: b, result: 'ignored' };
  if (board.open.length === 0) return { state: { ...board, open: [index] }, result: 'first' };
  const first = board.cards[board.open[0]];
  if (first.conceptId === card.conceptId)
    return {
      state: { ...board, open: [], found: [...board.found, card.conceptId] },
      result: 'match',
    };
  const misses = { ...board.misses };
  for (const id of [first.conceptId, card.conceptId]) misses[id] = (misses[id] ?? 0) + 1;
  return { state: { ...board, open: [...board.open, index], misses }, result: 'miss' };
}

export function closePair(b: PairBoard): PairBoard {
  return b.open.length === 2 ? { ...b, open: [] } : b;
}

export function pairsDone(b: PairBoard): boolean {
  return b.found.length * 2 === b.cards.length;
}

/** Finding a card is mostly memory, so nothing here is ever "again". */
export function pairGrades(b: PairBoard): Grade[] {
  return b.found.map((id) => ((b.misses[id] ?? 0) <= EASY_MISSES ? 'good' : 'hard'));
}
