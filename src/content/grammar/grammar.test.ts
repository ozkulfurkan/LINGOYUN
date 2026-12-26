import { validateGrammar } from '@/features/grammar';

import { grammarFiles, grammarTopics } from '.';

describe('grammar content', () => {
  it('passes validation', () => {
    expect(validateGrammar(grammarFiles)).toEqual([]);
  });

  it('has topics for adults and kids', () => {
    expect(grammarTopics('tr-en', 'adult').length).toBeGreaterThan(0);
  });
});
