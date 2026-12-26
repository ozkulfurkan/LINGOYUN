import { shuffle, type Rng } from '@/features/quiz/rng';

import {
  difficulty,
  estimate,
  guessFloor,
  levelOf,
  pickNearest,
  scoreOf,
  type Response,
} from './irt';
import type {
  Cefr,
  ExamBank,
  ExamMistake,
  ExamQuestion,
  ExamSection,
  ListeningPassage,
  ReadingPassage,
} from './types';

/**
 * The exam, section by section (multistage adaptive): each section starts
 * from the ability estimated so far and picks every next item or passage near
 * it. Each section has its own clock.
 */
export const SECTIONS: readonly ExamSection[] = ['structure', 'reading', 'listening'];
export const PLAN: Readonly<Record<ExamSection, { units: number; minutes: number }>> = {
  /** Single questions. */
  structure: { units: 20, minutes: 15 },
  /** Passages of 3–5 questions. */
  reading: { units: 3, minutes: 20 },
  /** Talks of 2–4 questions. */
  listening: { units: 3, minutes: 15 },
};

export type Shown = {
  section: ExamSection;
  level: Cefr;
  /** Options shuffled; `answer` follows them. */
  question: ExamQuestion;
  /** The passage or talk, for reading and listening. */
  passage?: ReadingPassage | ListeningPassage;
  /** Index of the question inside its passage. */
  index: number;
};

export type ExamState = {
  section: number;
  /** Units (items or passages) finished in the current section. */
  units: number;
  responses: Record<ExamSection, Response[]>;
  /** Shown to the learner after the exam, in the order asked. */
  mistakes: ExamMistake[];
  used: string[];
  current: Shown | null;
  /** When the current section began (ms). */
  sectionStart: number;
  done: boolean;
};

const questionOf = (q: ExamQuestion, rng: Rng): ExamQuestion => {
  const order = shuffle(
    q.options.map((_, i) => i),
    rng,
  );
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
};

/** Mean difficulty of a passage's questions. */
const passageB = (p: ReadingPassage | ListeningPassage) =>
  p.questions.reduce((a, q) => a + difficulty(p.level, q), 0) / p.questions.length;

function allResponses(s: Pick<ExamState, 'responses'>): Response[] {
  return SECTIONS.flatMap((k) => s.responses[k]);
}

/** Picks the next unit of the current section near the current ability, or null when none is left. */
function nextUnit(state: ExamState, bank: ExamBank, rng: Rng): Shown | null {
  const section = SECTIONS[state.section];
  const { theta } = estimate(allResponses(state));
  if (section === 'structure') {
    const pool = shuffle(
      bank.structure.filter((i) => !state.used.includes(i.id)),
      rng,
    );
    const item = pickNearest(pool, theta, (i) => difficulty(i.level, i));
    return item
      ? {
          section,
          level: item.level,
          question: questionOf(item, rng),
          index: 0,
          ...{ id: item.id },
        }
      : null;
  }
  const passages: (ReadingPassage | ListeningPassage)[] =
    section === 'reading' ? bank.reading : bank.listening;
  const pool = shuffle(
    passages.filter((p) => !state.used.includes(p.id)),
    rng,
  );
  const passage = pickNearest(pool, theta, passageB);
  return passage
    ? {
        section,
        level: passage.level,
        passage,
        question: questionOf(passage.questions[0], rng),
        index: 0,
      }
    : null;
}

function unitId(shown: Shown & { id?: string }): string {
  return shown.passage ? shown.passage.id : (shown.id ?? '');
}

function missed(shown: Shown, choice: number | null): ExamMistake {
  return {
    section: shown.section,
    unit: unitId(shown),
    index: shown.index,
    choice: choice === null ? null : (shown.question.options[choice] ?? null),
  };
}

export function startExam(bank: ExamBank, rng: Rng, now: number): ExamState {
  const state: ExamState = {
    section: 0,
    units: 0,
    responses: { structure: [], reading: [], listening: [] },
    mistakes: [],
    used: [],
    current: null,
    sectionStart: now,
    done: false,
  };
  return withCurrent(state, bank, rng);
}

function withCurrent(state: ExamState, bank: ExamBank, rng: Rng): ExamState {
  const current = nextUnit(state, bank, rng);
  if (!current) return closeSection(state, bank, rng, state.sectionStart);
  return { ...state, current, used: [...state.used, unitId(current)] };
}

function closeSection(state: ExamState, bank: ExamBank, rng: Rng, now: number): ExamState {
  if (state.section + 1 >= SECTIONS.length) return { ...state, current: null, done: true };
  return withCurrent(
    { ...state, section: state.section + 1, units: 0, current: null, sectionStart: now },
    bank,
    rng,
  );
}

/**
 * Records an answer (null = "I don't know", counted wrong) and moves on: the
 * passage's next question, the next unit, or the next section.
 */
export function answerExam(
  state: ExamState,
  choice: number | null,
  bank: ExamBank,
  rng: Rng,
  now: number,
): ExamState {
  const shown = state.current;
  if (state.done || !shown) return state;
  if (timeLeft(state, now) <= 0) return timeUp(state, bank, rng, now);
  const response: Response = {
    b: difficulty(shown.level, shown.question),
    floor: guessFloor(shown.question.options.length),
    right: choice === shown.question.answer,
  };
  const responses = {
    ...state.responses,
    [shown.section]: [...state.responses[shown.section], response],
  };
  const mistakes = response.right ? state.mistakes : [...state.mistakes, missed(shown, choice)];
  const next = { ...state, responses, mistakes };
  const questions = shown.passage?.questions ?? [];
  if (shown.passage && shown.index + 1 < questions.length) {
    const index = shown.index + 1;
    return { ...next, current: { ...shown, index, question: questionOf(questions[index], rng) } };
  }
  const units = state.units + 1;
  if (units >= PLAN[shown.section].units) return closeSection({ ...next, units }, bank, rng, now);
  return withCurrent({ ...next, units }, bank, rng);
}

/** Milliseconds left in the current section. */
export function timeLeft(state: ExamState, now: number): number {
  const section = SECTIONS[state.section];
  return Math.max(0, state.sectionStart + PLAN[section].minutes * 60_000 - now);
}

/**
 * The clock ran out: questions not reached count as wrong at the current
 * ability (so waiting for the clock never helps), and the next section starts.
 */
export function timeUp(state: ExamState, bank: ExamBank, rng: Rng, now: number): ExamState {
  if (state.done) return state;
  const section = SECTIONS[state.section];
  const { theta } = estimate(allResponses(state));
  const shown = state.current;
  const leftInPassage = shown?.passage ? shown.passage.questions.length - shown.index : 1;
  const perUnit = section === 'structure' ? 1 : 3;
  const missing = leftInPassage + Math.max(0, PLAN[section].units - state.units - 1) * perUnit;
  const wrong: Response[] = Array.from({ length: missing }, () => ({
    b: theta,
    floor: 0.25,
    right: false,
  }));
  const responses = { ...state.responses, [section]: [...state.responses[section], ...wrong] };
  // Only the question on screen was seen; the ones never reached are not listed.
  const mistakes = shown ? [...state.mistakes, missed(shown, null)] : state.mistakes;
  return closeSection({ ...state, responses, mistakes }, bank, rng, now);
}

export type Band = { theta: number; se: number; level: Cefr; score: number };
export type ExamResult = { overall: Band; sections: Record<ExamSection, Band> };

const band = (responses: Response[]): Band => {
  const { theta, se } = estimate(responses);
  return { theta, se, level: levelOf(theta), score: scoreOf(theta) };
};

export function examResult(state: Pick<ExamState, 'responses'>): ExamResult {
  return {
    overall: band(allResponses(state)),
    sections: {
      structure: band(state.responses.structure),
      reading: band(state.responses.reading),
      listening: band(state.responses.listening),
    },
  };
}

/** Questions asked so far and the planned total, for the progress bar. */
export function examProgress(state: ExamState): {
  section: ExamSection;
  units: number;
  total: number;
} {
  const section = SECTIONS[Math.min(state.section, SECTIONS.length - 1)];
  return { section, units: state.units, total: PLAN[section].units };
}

/** Starts the current section's clock (after its intro screen). */
export function beginSection(state: ExamState, now: number): ExamState {
  return { ...state, sectionStart: now };
}
