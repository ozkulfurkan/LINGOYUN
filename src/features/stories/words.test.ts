import { content } from '@/content/bundle';

import { buildDictionary, lemmaCandidates, lookupWord, phraseAt, tokenize } from './words';

describe('story words', () => {
  it('splits a sentence into words and the marks between them', () => {
    const tokens = tokenize('"Wait!" said the hare, who’s fast.');
    expect(tokens.map((t) => t.text).join('')).toBe('"Wait!" said the hare, who’s fast.');
    expect(tokens.filter((t) => t.word).map((t) => t.text)).toEqual([
      'Wait',
      'said',
      'the',
      'hare',
      'who’s',
      'fast',
    ]);
  });

  it('tries dictionary forms without English endings', () => {
    expect(lemmaCandidates('Running')).toContain('run');
    expect(lemmaCandidates('stories')).toContain('story');
    expect(lemmaCandidates('baked')).toContain('bake');
    expect(lemmaCandidates('jumped')).toContain('jump');
    expect(lemmaCandidates('went')).toContain('go');
    expect(lemmaCandidates("fox's")).toContain('fox');
    expect(lemmaCandidates('boxes')).toContain('box');
    expect(lemmaCandidates('happier')).toContain('happy');
  });

  it('prefers the story glossary, then the course dictionary', () => {
    const dictionary = buildDictionary({
      target: content.languages.en.words,
      native: content.languages.tr.words,
    });
    expect(lookupWord('Apples', {}, dictionary)?.meaning).toBe(dictionary.get('apple'));
    expect(lookupWord('hare', { hare: 'tavşan' }, dictionary)).toEqual({
      lemma: 'hare',
      meaning: 'tavşan',
    });
    expect(lookupWord('zzzx', {}, dictionary)).toBeNull();
  });

  it('shows a glossary phrase around the tapped word', () => {
    const tokens = tokenize('The hare fell asleep under a tree.');
    const at = tokens.findIndex((t) => t.text === 'asleep');
    expect(phraseAt(tokens, at, { 'fell asleep': 'uyuyakaldı' })).toEqual({
      phrase: 'fell asleep',
      meaning: 'uyuyakaldı',
    });
    expect(phraseAt(tokens, 0, { 'fell asleep': 'uyuyakaldı' })).toBeNull();
  });
});

describe('review fixes (2026-12-26)', () => {
  it('does not read "thing" as "the" + -ing', () => {
    expect(lemmaCandidates('thing')).not.toContain('the');
    expect(lemmaCandidates('making')).toContain('make');
    expect(lemmaCandidates('running')).toContain('run');
  });

  it('finds phrases of up to six words', () => {
    const tokens = tokenize('Slow and steady wins the race.');
    expect(
      phraseAt(tokens, 0, { 'slow and steady wins the race': 'ağır ağır giden yol alır' }),
    ).toEqual({
      phrase: 'slow and steady wins the race',
      meaning: 'ağır ağır giden yol alır',
    });
  });
});
