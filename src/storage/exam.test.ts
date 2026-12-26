import { loadExamRecord, saveExamRecord } from './exam';
import { storage } from './storage';

const record = {
  at: 1,
  level: 'B1' as const,
  score: 48,
  sections: {
    structure: { level: 'B1' as const, score: 50 },
    reading: { level: 'A2' as const, score: 40 },
    listening: { level: 'B2' as const, score: 60 },
  },
};

describe('exam storage', () => {
  it('saves and loads the last record', () => {
    saveExamRecord(record);
    expect(loadExamRecord()).toEqual(record);
  });

  it('ignores broken data', () => {
    storage.set('exam.v1.last', '{"level":"Z9"}');
    expect(loadExamRecord()).toBeNull();
    storage.set('exam.v1.last', 'nope');
    expect(loadExamRecord()).toBeNull();
  });
});
