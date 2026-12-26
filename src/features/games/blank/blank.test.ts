import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { seededRng } from '@/features/quiz/rng';

import { BLANK_OPTIONS, buildBlank, findWord } from './blank';

const adult = pathOf(content, 'tr-en', 'adult');
const kid = pathOf(content, 'tr-en', 'kid');

describe('fill the blank', () => {
  it('finds whole words only, ignoring case', () => {
    expect(findWord('I have two eyes.', 'eye')).toBeNull();
    expect(findWord('I have two eyes.', 'eyes')).toEqual({ index: 11, length: 4 });
    expect(findWord('Good morning, my friend.', 'good morning')).toEqual({ index: 0, length: 12 });
    expect(findWord("It's late.", 'it')).toBeNull();
  });

  it('leaves out one theme word, with the sentence meaning as the prompt', () => {
    const body = kid.find((t) => t.id === 'kid.body')!;
    // "I have two eyes." has no gap ("eye" is the theme word); "I wash my face." has.
    expect(
      buildBlank({
        bundle: content,
        courseId: 'tr-en',
        sentenceId: 'kid_body.s1_two_eyes',
        wordIds: body.words,
        rng: seededRng(3),
      }),
    ).toBeNull();
    const sentenceId = body.sentences['1']!.find((id) =>
      content.languages.en.sentences[id].text.includes('face'),
    )!;
    const item = buildBlank({
      bundle: content,
      courseId: 'tr-en',
      sentenceId,
      wordIds: body.words,
      rng: seededRng(3),
    })!;
    expect(item.options[item.correctIndex].text).toBe('face');
    const answer = item.options[item.correctIndex];
    expect(`${item.before}${answer.text}${item.after}`).toBe(
      content.languages.en.sentences[item.conceptId].text,
    );
    expect(item.prompt).toBe(content.languages.tr.sentences[item.conceptId].text);
    expect(item.options).toHaveLength(BLANK_OPTIONS);
  });

  it('never offers a wrong option that is already in the sentence or spelled like the answer', () => {
    for (const theme of [...adult, ...kid]) {
      for (const tier of ['1', '2'] as const) {
        for (const sentenceId of theme.sentences[tier] ?? []) {
          const item = buildBlank({
            bundle: content,
            courseId: 'tr-en',
            sentenceId,
            wordIds: theme.words,
            rng: seededRng(7),
          });
          if (!item) continue;
          const texts = item.options.map((o) => o.text.toLowerCase());
          expect(new Set(texts).size).toBe(texts.length);
          const sentence = content.languages.en.sentences[sentenceId].text;
          item.options.forEach((o, i) => {
            if (i !== item.correctIndex) expect(findWord(sentence, o.text)).toBeNull();
          });
        }
      }
    }
  });

  it('gives most theme sentences a gap', () => {
    let built = 0;
    let total = 0;
    for (const theme of adult) {
      for (const sentenceId of theme.sentences['1'] ?? []) {
        total++;
        if (
          buildBlank({
            bundle: content,
            courseId: 'tr-en',
            sentenceId,
            wordIds: theme.words,
            rng: seededRng(1),
          })
        )
          built++;
      }
    }
    expect(built / total).toBeGreaterThan(0.6);
  });
});
