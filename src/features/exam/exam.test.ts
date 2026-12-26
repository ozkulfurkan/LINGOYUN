import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { pathBands } from '@/features/path';
import { seededRng } from '@/features/quiz/rng';

import {
  CEFR,
  parseExamRecord,
  toRecord,
  LEVEL_DIFFICULTY,
  PLAN,
  SECTIONS,
  answerExam,
  beginSection,
  difficulty,
  estimate,
  examResult,
  levelOf,
  pCorrect,
  scoreOf,
  startExam,
  timeLeft,
  timeUp,
  validateExamBank,
  type Cefr,
  type ExamBank,
  type ExamState,
} from '.';

/** A bank big enough for the plan: 30 items, 6 passages and 6 talks per level. */
function syntheticBank(): ExamBank {
  const q = (n: number, shift = 0) => ({
    prompt: `Question ${n} ___.`,
    options: ['alpha', 'beta', 'gamma', 'delta'],
    answer: n % 4,
    shift,
  });
  const bank: ExamBank = { structure: [], reading: [], listening: [] };
  for (const level of CEFR) {
    for (let i = 0; i < 30; i++) {
      bank.structure.push({ ...q(i, ((i % 5) - 2) / 5), id: `s.${level}.${i}`, level, skill: 'x' });
    }
    for (let i = 0; i < 6; i++) {
      bank.reading.push({
        id: `r.${level}.${i}`,
        level,
        title: 'T',
        paragraphs: ['Text.'],
        questions: [q(1), q(2), q(3), q(4)],
      });
      bank.listening.push({
        id: `l.${level}.${i}`,
        level,
        context: 'Talk.',
        lines: [{ speaker: 'A', text: 'Hello.' }],
        questions: [q(1), q(2), q(3)],
      });
    }
  }
  return bank;
}

/** Plays the whole exam as a learner of ability θ who answers by the model. */
function simulate(theta: number, seed: number): ExamState {
  const bank = syntheticBank();
  const rng = seededRng(seed);
  const learner = seededRng(seed * 7 + 1);
  let state = startExam(bank, rng, 0);
  let guard = 0;
  while (!state.done && guard++ < 200) {
    const shown = state.current!;
    const p = pCorrect(theta, difficulty(shown.level, shown.question), 0.25);
    const choice = learner() < p ? shown.question.answer : (shown.question.answer + 1) % 4;
    state = answerExam(state, choice, bank, rng, 1000);
  }
  return state;
}

describe('ability estimate', () => {
  it('rises with right answers and falls with wrong ones', () => {
    const base = estimate([]).theta;
    expect(estimate([{ b: 0, floor: 0.25, right: true }]).theta).toBeGreaterThan(base);
    expect(estimate([{ b: 0, floor: 0.25, right: false }]).theta).toBeLessThan(base);
  });

  it('stays finite when everything is right or wrong', () => {
    const all = (right: boolean) =>
      estimate(Array.from({ length: 30 }, () => ({ b: 2.5, floor: 0.25, right })));
    expect(levelOf(all(true).theta)).toBe('C2');
    expect(Number.isFinite(all(false).theta)).toBe(true);
  });

  it('maps ability to a level and a 0-100 score', () => {
    for (const level of CEFR) expect(levelOf(LEVEL_DIFFICULTY[level])).toBe(level);
    expect(levelOf(-10)).toBe('A1');
    expect(scoreOf(-10)).toBe(0);
    expect(scoreOf(10)).toBe(100);
    expect(scoreOf(0)).toBe(50);
  });
});

describe('adaptive exam', () => {
  it('runs every section to its plan and finishes', () => {
    const state = simulate(0, 1);
    expect(state.done).toBe(true);
    expect(state.responses.structure).toHaveLength(PLAN.structure.units);
    expect(state.responses.reading).toHaveLength(PLAN.reading.units * 4);
    expect(state.responses.listening).toHaveLength(PLAN.listening.units * 3);
    expect(new Set(state.used).size).toBe(state.used.length);
  });

  it.each(CEFR.map((l) => [l]))('places a simulated %s learner within one level', (level) => {
    const index = (l: Cefr) => CEFR.indexOf(l);
    let exact = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const result = examResult(simulate(LEVEL_DIFFICULTY[level], seed));
      const off = Math.abs(index(result.overall.level) - index(level));
      expect(off).toBeLessThanOrEqual(1);
      if (off === 0) exact++;
    }
    // Simulations (200 learners per level) put 70-85% on their own level; SE ≈ 0.43 logit.
    expect(exact).toBeGreaterThanOrEqual(9);
  });

  it('moves toward harder items after right answers', () => {
    const bank = syntheticBank();
    const rng = seededRng(3);
    let state = startExam(bank, rng, 0);
    const first = CEFR.indexOf(state.current!.level);
    for (let i = 0; i < 6; i++)
      state = answerExam(state, state.current!.question.answer, bank, rng, 0);
    expect(CEFR.indexOf(state.current!.level)).toBeGreaterThan(first);
  });

  it('keeps the answer on the right option after shuffling', () => {
    const bank = syntheticBank();
    const state = startExam(bank, seededRng(9), 0);
    const shown = state.current!;
    const original = bank.structure.find(
      (i) => i.prompt === shown.question.prompt && i.level === shown.level,
    )!;
    expect(shown.question.options[shown.question.answer]).toBe(original.options[original.answer]);
  });

  it('counts "I don\'t know" as wrong', () => {
    const bank = syntheticBank();
    const rng = seededRng(4);
    const state = answerExam(startExam(bank, rng, 0), null, bank, rng, 0);
    expect(state.responses.structure[0].right).toBe(false);
  });

  it('closes a section when its clock runs out, counting the rest as wrong', () => {
    const bank = syntheticBank();
    const rng = seededRng(5);
    const start = startExam(bank, rng, 0);
    const minutes = PLAN.structure.minutes * 60_000;
    expect(timeLeft(start, minutes - 1000)).toBe(1000);
    const late = answerExam(start, start.current!.question.answer, bank, rng, minutes + 1);
    expect(late.section).toBe(1);
    expect(late.responses.structure).toHaveLength(PLAN.structure.units);
    expect(late.responses.structure.every((r) => !r.right)).toBe(true);
    expect(SECTIONS[late.section]).toBe('reading');
    expect(timeUp(late, bank, rng, minutes * 10).section).toBe(2);
  });

  it('reports a level per section', () => {
    const result = examResult(simulate(LEVEL_DIFFICULTY.B2, 2));
    expect(Object.keys(result.sections)).toEqual(['structure', 'reading', 'listening']);
  });
});

describe('exam bank validation', () => {
  it('accepts the synthetic bank and flags broken items', () => {
    expect(validateExamBank(syntheticBank())).toEqual([]);
    const broken = syntheticBank();
    broken.structure[0] = { ...broken.structure[0], answer: 9, options: ['a', 'a', 'b'] };
    broken.reading[0] = { ...broken.reading[0], level: 'D1' as Cefr, questions: [] };
    broken.listening[1] = { ...broken.listening[1], id: broken.listening[0].id };
    const errors = validateExamBank(broken);
    expect(errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining('answer out of range'),
        expect.stringContaining('duplicate options'),
        expect.stringContaining('level D1'),
        expect.stringContaining('3-5 questions'),
        expect.stringContaining('duplicate id'),
      ]),
    );
  });
});

describe('exam record', () => {
  it('keeps levels and scores and reads them back', () => {
    const record = toRecord(examResult(simulate(LEVEL_DIFFICULTY.B1, 3)), 42);
    expect(parseExamRecord(JSON.parse(JSON.stringify(record)))).toEqual(record);
    expect(parseExamRecord({ ...record, score: 120 })).toBeNull();
    expect(parseExamRecord(null)).toBeNull();
  });

  it('gives only levels the adult path has themes for', () => {
    expect(pathBands(pathOf(content, 'tr-en', 'adult'))).toEqual([...CEFR]);
  });
});

describe('section clock', () => {
  it('starts again when the section begins', () => {
    const bank = syntheticBank();
    const state = beginSection(startExam(bank, seededRng(1), 0), 60_000);
    expect(timeLeft(state, 60_000)).toBe(PLAN.structure.minutes * 60_000);
  });
});
