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
