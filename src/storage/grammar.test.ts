import { loadGrammar, removeGrammar, saveGrammar } from './grammar';
import { storage } from './storage';

describe('grammar storage', () => {
  it('saves, loads and removes a profile’s progress', () => {
    expect(loadGrammar('p1', 'tr-en')).toEqual({});
    saveGrammar('p1', 'tr-en', { 'adult.to_be': 2 });
    expect(loadGrammar('p1', 'tr-en')).toEqual({ 'adult.to_be': 2 });
    removeGrammar('p1');
    expect(loadGrammar('p1', 'tr-en')).toEqual({});
  });

  it('ignores broken data', () => {
    storage.set('grammar.v1.p2.tr-en', '{nope');
    expect(loadGrammar('p2', 'tr-en')).toEqual({});
  });
});
