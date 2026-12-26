import { examBank } from '@/content/exam';
import { seededRng } from '@/features/quiz/rng';

import { answerExam, parseMistakes, reviewOf, startExam, timeUp } from '.';

const bank = examBank;

describe('exam review', () => {
  it('lists each wrong and skipped answer with the right one', () => {
    const rng = seededRng(3);
    let state = startExam(bank, rng, 0);
    const wrong = (state.current!.question.answer + 1) % state.current!.question.options.length;
    const first = state.current!.question;
    state = answerExam(state, wrong, bank, rng, 0);
    state = answerExam(state, state.current!.question.answer, bank, rng, 0);
    state = answerExam(state, null, bank, rng, 0);

    const items = reviewOf(bank, state.mistakes).flatMap((u) => u.items);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      right: first.options[first.answer],
      choice: first.options[wrong],
    });
    expect(items[1].choice).toBeNull();
  });

  it('keeps the questions of one text together', () => {
    const rng = seededRng(4);
    let state = startExam(bank, rng, 0);
    while (!state.done) state = answerExam(state, null, bank, rng, 0);
    const units = reviewOf(bank, state.mistakes);
    expect(units.flatMap((u) => u.items)).toHaveLength(state.mistakes.length);
    for (const u of units.filter((x) => x.section !== 'structure')) {
      expect(u.reading ?? u.listening).toBeTruthy();
      expect(u.items).toHaveLength((u.reading ?? u.listening)!.questions.length);
    }
  });

  it('lists only the question on screen when the time runs out', () => {
    const rng = seededRng(5);
    const state = timeUp(startExam(bank, rng, 0), bank, rng, 0);
    expect(state.mistakes).toHaveLength(1);
    expect(state.mistakes[0].choice).toBeNull();
  });

  it('drops stored mistakes that are broken or no longer in the bank', () => {
    const good = { section: 'reading', unit: 'gone', index: 0, choice: null };
    expect(parseMistakes([good, { section: 'x' }, null, 3])).toEqual([good]);
    expect(parseMistakes('no')).toEqual([]);
    expect(reviewOf(bank, parseMistakes([good]))).toEqual([]);
  });
});
