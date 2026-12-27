import { seededRng } from '@/features/quiz/rng';

import {
  badgeCount,
  boldRuns,
  buildLevelExam,
  GRAMMAR_LEVELS,
  hasBadge,
  isLevelOpen,
  parseGrammarProgress,
  PASS_MARK,
  QUESTIONS_PER_LEVEL,
  recordLevel,
  topicsByBand,
  topicState,
} from './exam';
import type { GrammarTopic } from './types';

const q = (n: number) => ({
  kind: 'gap' as const,
  prompt: `Q${n} ___.`,
  options: [`right${n}`, `wrong${n}a`, `wrong${n}b`],
  answer: 0,
});
const topic = (id: string, band = 'A1'): GrammarTopic => ({
  id,
  profileType: 'adult',
  band,
  title: id,
  summary: '-',
  badge: 'x',
  sections: [],
  levels: [1, 2, 3, 4].map((l) => Array.from({ length: 6 }, (_, i) => q(l * 10 + i))),
});

describe('grammar exams', () => {
  it('opens levels one by one and gives the badge after the fourth', () => {
    let p = {};
    expect(isLevelOpen(p, 't', 1)).toBe(true);
    expect(isLevelOpen(p, 't', 2)).toBe(false);
    expect(topicState(p, 't')).toBe('new');
    for (let level = 1; level <= GRAMMAR_LEVELS; level++) {
      p = recordLevel(p, 't', level, PASS_MARK);
      expect(isLevelOpen(p, 't', level + 1)).toBe(level < GRAMMAR_LEVELS);
    }
    expect(hasBadge(p, 't')).toBe(true);
    expect(topicState(p, 't')).toBe('badge');
    expect(badgeCount(p, [topic('t'), topic('u')])).toBe(1);
  });

  it('needs four right answers out of five; a fail or a locked level changes nothing', () => {
    const p = recordLevel({}, 't', 1, PASS_MARK - 1);
    expect(p).toEqual({});
    expect(recordLevel({}, 't', 3, 5)).toEqual({});
    const passed = recordLevel({ t: 2 }, 't', 1, 5);
    expect(passed).toEqual({ t: 2 });
  });

  it('asks five questions of the level, options shuffled with the answer following', () => {
    const exam = buildLevelExam(topic('t'), 2, seededRng(4));
    expect(exam).toHaveLength(QUESTIONS_PER_LEVEL);
    for (const question of exam) {
      expect(question.prompt).toMatch(/^Q2\d/);
      expect(question.options[question.answer]).toMatch(/^right/);
    }
  });

  it('reads stored progress and rejects broken data', () => {
    expect(parseGrammarProgress({ a: 2, b: 9, c: 'x', d: -1 })).toEqual({ a: 2, b: 4, d: 0 });
    expect(parseGrammarProgress(null)).toEqual({});
    expect(parseGrammarProgress([1])).toEqual({});
  });

  it('groups topics by band in course order', () => {
    const groups = topicsByBand([topic('b', 'A2'), topic('a', 'A1')], ['A1', 'A2', 'B1']);
    expect(groups.map((g) => g.band)).toEqual(['A1', 'A2']);
  });

  it('splits bold markup', () => {
    expect(boldRuns('Say **I am** here')).toEqual([
      { text: 'Say ', bold: false },
      { text: 'I am', bold: true },
      { text: ' here', bold: false },
    ]);
  });
});
