import type { Profile } from '@/features/profiles/types';

import type { WordCard } from './words';

const MINUTE = 60_000;
/** iOS decides the exact moment; faster changes than this are not granted. */
export const CARD_MINUTES = 15;
/** Cards every quarter of an hour for a day, then hourly until a week is full. */
export const QUICK_CARDS = 96;
export const SLOW_CARDS = 144;

/** Longest sentence that fits the three short lines of the lock screen. */
export const MAX_SENTENCE = 80;

/** What the widget shows at one moment. Empty text, never null: iOS cannot store null here. */
export type WidgetCard = {
  /** The lock screen shows one side of the card; the home screen shows all of it. */
  side: 'meaning' | 'sentence';
  word: string;
  meaning: string;
  sentence: string;
  native: string;
};

/** Each word in turn: its meaning, then its use in a sentence when there is a short one. */
export function widgetCards(words: readonly WordCard[]): WidgetCard[] {
  return words.flatMap(({ word, meaning, sentence }): WidgetCard[] => {
    const fits = sentence !== null && sentence.target.length <= MAX_SENTENCE;
    const card = {
      word,
      meaning,
      sentence: fits ? sentence.target : '',
      native: fits ? sentence.native : '',
    };
    return fits
      ? [
          { ...card, side: 'meaning' },
          { ...card, side: 'sentence' },
        ]
      : [{ ...card, side: 'meaning' }];
  });
}

/**
 * The cards of the coming week. The place in the round follows the clock, so
 * opening the app does not start again at the first word. When the week runs
 * out the last card stays until the app is opened again.
 */
export function widgetTimeline(
  cards: readonly WidgetCard[],
  now: number,
): { date: Date; card: WidgetCard }[] {
  if (cards.length === 0) return [];
  const step = CARD_MINUTES * MINUTE;
  const slot = Math.floor(now / step);
  return Array.from({ length: QUICK_CARDS + SLOW_CARDS }, (_, i) => {
    const slots = i <= QUICK_CARDS ? i : QUICK_CARDS + (i - QUICK_CARDS) * (60 / CARD_MINUTES);
    return { date: new Date((slot + slots) * step), card: cards[(slot + i) % cards.length] };
  });
}

/**
 * Whose words the widget shows: the grown-up playing now, or while a child
 * plays the grown-up it showed last. Children have no saved words yet.
 */
export function widgetOwner(
  profiles: readonly Profile[],
  activeId: string | null,
  lastId: string | null,
): Profile | null {
  const adults = profiles.filter((p) => p.type === 'adult');
  return (
    adults.find((p) => p.id === activeId) ??
    adults.find((p) => p.id === lastId) ??
    adults[0] ??
    null
  );
}
