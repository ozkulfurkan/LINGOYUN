import { loadReadStories, removeStories, saveReadStories } from './stories';
import { storage } from './storage';

describe('story storage', () => {
  it('saves, loads and removes the stories read', () => {
    saveReadStories('p1', 'tr-en', ['kid.tortoise_hare']);
    expect(loadReadStories('p1', 'tr-en')).toEqual(['kid.tortoise_hare']);
    removeStories('p1');
    expect(loadReadStories('p1', 'tr-en')).toEqual([]);
  });

  it('ignores broken data', () => {
    storage.set('stories.v1.p2.tr-en', 'nope');
    expect(loadReadStories('p2', 'tr-en')).toEqual([]);
  });
});
