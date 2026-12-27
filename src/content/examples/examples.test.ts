import { content } from '@/content/bundle';
import { MAX_SENTENCE } from '@/features/saved-words';

import { exampleOf, examplesOf } from '.';

const examples = Object.entries(examplesOf('tr-en'));

it('shows each word itself in a short translated sentence', () => {
  const broken = examples.filter(([id]) => {
    const word = content.languages.en.words[id]?.text.toLowerCase();
    const sentence = exampleOf('tr-en', id);
    if (!word || !sentence || sentence.target.length > MAX_SENTENCE) return true;
    const plain = sentence.target.toLowerCase().replace(/[^a-z0-9' -]/g, ' ');
    return !` ${plain.replace(/\s+/g, ' ')} `.includes(` ${word} `);
  });
  expect(broken).toEqual([]);
});

it('covers more than half of the grown-up path', () => {
  const path = content.courses[0].paths!.adult!.flatMap((t) => t.words);
  const known = path.filter((id) => exampleOf('tr-en', id));
  expect(known.length / path.length).toBeGreaterThan(0.5);
});
