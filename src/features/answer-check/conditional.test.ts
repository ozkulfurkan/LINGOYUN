import { content } from '@/content';
import { getLanguage } from '@/features/languages';

import { acceptedAnswers } from './accepted';
import { checkAnswer } from './check';
import { withConditionLast } from './conditional';

const en = getLanguage('en');
const tr = getLanguage('tr');

describe('withConditionLast', () => {
  it('also accepts the condition at the end', () => {
    expect(withConditionLast(en, ['If it rains, we will stay at home.'])).toEqual([
      'If it rains, we will stay at home.',
      'We will stay at home if it rains.',
    ]);
    expect(withConditionLast(en, ['If I pay, is there room for him?'])).toContain(
      'Is there room for him if I pay?',
    );
  });

  it('splits at the first comma', () => {
    expect(withConditionLast(en, ['If it rains, we will eat, read and rest.'])).toContain(
      'We will eat, read and rest if it rains.',
    );
  });

  it('leaves everything else alone', () => {
    const texts = [
      'We will stay at home.',
      'If only I had known, I would have come.',
      'If so, call us.',
      'If it rains, stay. If not, come.',
      'When it rains, we stay at home.',
    ];
    expect(withConditionLast(en, texts)).toEqual(texts);
    expect(withConditionLast(tr, ['If it rains, we stay.'])).toHaveLength(1);
  });

  it('reaches the answers of the content, without accepting swapped clauses', () => {
    const accepted = acceptedAnswers(content, 'en', 'digital_future.s2_unplug');
    const verdict = (s: string) => checkAnswer(en, s, accepted).verdict;
    expect(verdict('Unplug it and call us if the machine makes a strange noise')).toBe('correct');
    expect(verdict('If you unplug it and call us, the machine makes a strange noise')).toBe(
      'wrong',
    );
  });
});
