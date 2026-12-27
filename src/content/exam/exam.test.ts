import { CEFR, validateExamBank } from '@/features/exam';

import { examBank } from '.';

describe('exam bank', () => {
  it('passes validation', () => {
    expect(validateExamBank(examBank)).toEqual([]);
  });

  it('covers every level in every section', () => {
    for (const level of CEFR) {
      expect(examBank.structure.filter((i) => i.level === level).length).toBeGreaterThanOrEqual(12);
      expect(examBank.reading.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(2);
      expect(examBank.listening.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('answer-length clue', () => {
  // A test-wise learner picks the longest option. If that wins far more often
  // than chance, the level comes out too high (translation review, B5).
  const longestShare = (questions: { options: string[]; answer: number }[]) => {
    const longest = questions.filter((q) => {
      const len = q.options[q.answer].length;
      return q.options.every((o, i) => i === q.answer || o.length < len);
    });
    return longest.length / questions.length;
  };

  it.each([
    ['structure', () => examBank.structure],
    ['reading', () => examBank.reading.flatMap((p) => p.questions)],
    ['listening', () => examBank.listening.flatMap((p) => p.questions)],
  ])('%s: the right answer is rarely the only longest option', (_name, questions) => {
    expect(longestShare(questions())).toBeLessThanOrEqual(0.35);
  });
});

describe('listening speakers', () => {
  it('names speakers instead of letters, so questions can refer to them', () => {
    for (const p of examBank.listening) {
      for (const line of p.lines) expect(line.speaker).toMatch(/^[A-Z][a-z]+$/);
      const names = new Set(p.lines.map((l) => l.speaker));
      // At most two voices per talk: the app gives each a different pitch.
      expect(names.size).toBeLessThanOrEqual(2);
    }
  });
});
