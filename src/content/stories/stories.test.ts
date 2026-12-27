import { storyCoverage, validateStories } from '@/features/stories';

import { storiesFor, storyDictionary, storyFiles } from '.';

describe('story content', () => {
  it('passes validation', () => {
    expect(validateStories(storyFiles)).toEqual([]);
  });

  it('shows a meaning for almost every word a learner can tap', () => {
    const dictionary = storyDictionary();
    for (const story of storyFiles.flatMap((f) => f.stories)) {
      const { share, missing } = storyCoverage(story, dictionary);
      // Names and a few rare words may stay without a meaning.
      expect(share >= 0.95 ? [] : [story.id, ...missing]).toEqual([]);
    }
  });

  it('has stories for kids', () => {
    expect(storiesFor('tr-en', 'kid').length).toBeGreaterThan(0);
  });
});
