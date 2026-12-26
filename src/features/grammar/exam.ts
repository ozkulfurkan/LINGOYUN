import { shuffle, type Rng } from '@/features/quiz/rng';

import type { GrammarQuestion, GrammarTopic } from './types';

/** Exam levels per topic, easy to hard. */
export const GRAMMAR_LEVELS = 4;
export const QUESTIONS_PER_LEVEL = 5;
/** Right answers needed to pass a level. */
export const PASS_MARK = 4;
export const GAP = '___';

/**
 * Highest level passed per topic id (0 = none, GRAMMAR_LEVELS = badge earned).
 * Missing topics count as 0.
 */
export type GrammarProgress = Record<string, number>;

export function passedLevels(progress: GrammarProgress, topicId: string): number {
  const n = progress[topicId] ?? 0;
  return Math.max(0, Math.min(GRAMMAR_LEVELS, Math.floor(n)));
}

export function hasBadge(progress: GrammarProgress, topicId: string): boolean {
  return passedLevels(progress, topicId) >= GRAMMAR_LEVELS;
}

/** Levels are 1-based. A level opens when the one before it is passed. */
export function isLevelOpen(progress: GrammarProgress, topicId: string, level: number): boolean {
  return level >= 1 && level <= GRAMMAR_LEVELS && level <= passedLevels(progress, topicId) + 1;
}

export type TopicState = 'new' | 'started' | 'badge';

export function topicState(progress: GrammarProgress, topicId: string): TopicState {
  const n = passedLevels(progress, topicId);
  return n >= GRAMMAR_LEVELS ? 'badge' : n > 0 ? 'started' : 'new';
}

/** Badges earned among the given topics. */
export function badgeCount(progress: GrammarProgress, topics: readonly GrammarTopic[]): number {
  return topics.filter((t) => hasBadge(progress, t.id)).length;
}

/**
 * The questions of one exam level: QUESTIONS_PER_LEVEL picked from the level's
 * pool, each with its options shuffled (the answer index follows).
 */
export function buildLevelExam(topic: GrammarTopic, level: number, rng: Rng): GrammarQuestion[] {
  const pool = topic.levels[level - 1] ?? [];
  return shuffle(pool, rng)
    .slice(0, QUESTIONS_PER_LEVEL)
    .map((q) => {
      const order = shuffle(
        q.options.map((_, i) => i),
        rng,
      );
      return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
    });
}

export function isLevelPassed(rightAnswers: number): boolean {
  return rightAnswers >= PASS_MARK;
}

/** Progress after finishing a level; never goes down. */
export function recordLevel(
  progress: GrammarProgress,
  topicId: string,
  level: number,
  rightAnswers: number,
): GrammarProgress {
  if (!isLevelPassed(rightAnswers) || !isLevelOpen(progress, topicId, level)) return progress;
  const passed = Math.max(passedLevels(progress, topicId), level);
  return { ...progress, [topicId]: passed };
}

/** Stored progress, or {} for anything broken. */
export function parseGrammarProgress(raw: unknown): GrammarProgress {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: GrammarProgress = {};
  for (const [id, n] of Object.entries(raw)) {
    if (typeof n === 'number' && Number.isFinite(n)) {
      out[id] = Math.max(0, Math.min(GRAMMAR_LEVELS, Math.floor(n)));
    }
  }
  return out;
}

/** Topics of a profile type, grouped by band in course order. */
export function topicsByBand(
  topics: readonly GrammarTopic[],
  scale: readonly string[],
): { band: string; topics: GrammarTopic[] }[] {
  return scale
    .map((band) => ({ band, topics: topics.filter((t) => t.band === band) }))
    .filter((g) => g.topics.length > 0);
}

/** Splits "**bold**" markup into plain and bold runs. */
export function boldRuns(text: string): { text: string; bold: boolean }[] {
  return text
    .split(/(\*\*[^*]+\*\*)/)
    .filter((s) => s !== '')
    .map((s) =>
      s.startsWith('**') && s.endsWith('**')
        ? { text: s.slice(2, -2), bold: true }
        : { text: s, bold: false },
    );
}
