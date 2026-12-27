import type { Profile } from '@/features/profiles';

import {
  isSaved,
  MAX_SENTENCE,
  parseSavedWords,
  toggleSaved,
  widgetCards,
  widgetOwner,
  widgetTimeline,
  type SavedWord,
  type WordCard,
} from '.';

const apple: SavedWord = { conceptId: 'fruit.apple' };
const asleep: SavedWord = { word: 'fell asleep', meaning: 'uyuyakaldı' };
const card = (word: string, target?: string): WordCard => ({
  key: word,
  word,
  meaning: `${word} meaning`,
  sentence: target ? { target, native: 'native' } : null,
});

describe('marks', () => {
  it('puts a new word first and takes the mark off again', () => {
    const list = toggleSaved(toggleSaved([], apple), asleep);
    expect(list).toEqual([asleep, apple]);
    expect(isSaved(list, { ...asleep, meaning: 'other' })).toBe(true);
    expect(toggleSaved(list, asleep)).toEqual([apple]);
  });

  it('reads stored marks and drops broken or doubled ones', () => {
    const sentence = { target: 'a', native: 'b' };
    expect(
      parseSavedWords([
        apple,
        apple,
        null,
        { word: 'x' },
        { ...asleep, sentence: { target: 'a' } },
        { word: 'y', meaning: 'z', sentence },
      ]),
    ).toEqual([apple, asleep, { word: 'y', meaning: 'z', sentence }]);
    expect(parseSavedWords({})).toEqual([]);
  });
});

describe('widget cards', () => {
  it('turns from the meaning to the sentence, word by word', () => {
    const cards = widgetCards([card('one', 'Short.'), card('two')]);
    expect(cards.map((c) => [c.word, c.side])).toEqual([
      ['one', 'meaning'],
      ['one', 'sentence'],
      ['two', 'meaning'],
    ]);
    expect(cards[0]).toMatchObject({ sentence: 'Short.', native: 'native' });
  });

  it('leaves out a sentence too long for the lock screen, never with null', () => {
    const [only, ...rest] = widgetCards([card('one', 'x'.repeat(MAX_SENTENCE + 1))]);
    expect(rest).toEqual([]);
    expect(only).toMatchObject({ sentence: '', native: '' });
  });
});

describe('widget timeline', () => {
  const quarter = 15 * 60_000;
  const cards = widgetCards([card('one', 'Short.'), card('two')]);
  const now = 1_000_000 * quarter + 5_000;

  it('shows a card at once, changes every 15 minutes, then hourly for a week', () => {
    const line = widgetTimeline(cards, now);
    const at = line.map((e) => e.date.getTime());
    expect(at[0]).toBeLessThanOrEqual(now);
    expect(at[1]).toBeGreaterThan(now);
    expect(new Set(at.slice(1, 97).map((d, i) => d - at[i]))).toEqual(new Set([quarter]));
    expect(new Set(at.slice(97).map((d, i) => d - at[i + 96]))).toEqual(new Set([4 * quarter]));
    expect(at.at(-1)! - now).toBeGreaterThan(6.9 * 96 * quarter);
  });

  it('shows every card in order', () => {
    const line = widgetTimeline(cards, now).map((e) => cards.indexOf(e.card));
    line.slice(1).forEach((c, i) => expect(c).toBe((line[i] + 1) % cards.length));
  });

  it('goes on at the same place when the app is opened again', () => {
    const first = widgetTimeline(cards, now);
    const later = widgetTimeline(cards, now + 2 * quarter);
    expect(later[0]).toEqual(first[2]);
  });

  it('is empty without words', () => {
    expect(widgetTimeline([], now)).toEqual([]);
  });
});

describe('widget owner', () => {
  const profile = (id: string, type: Profile['type']) => ({ id, type }) as Profile;
  const family = [profile('a', 'adult'), profile('b', 'adult'), profile('k', 'kid')];

  it('is the grown-up playing, or the last one while a child plays', () => {
    expect(widgetOwner(family, 'b', 'a')?.id).toBe('b');
    expect(widgetOwner(family, 'k', 'b')?.id).toBe('b');
    expect(widgetOwner(family, 'k', 'gone')?.id).toBe('a');
    expect(widgetOwner([family[2]], 'k', 'k')).toBeNull();
  });
});
