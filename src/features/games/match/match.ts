import type { ContentBundle } from '@/content';
import { getEntry } from '@/content/query';
import {
  findCourse,
  getLanguage,
  normalizeAnswer,
  type CourseId,
  type LanguageCode,
} from '@/features/languages';
import { shuffle, type Rng } from '@/features/quiz/rng';
import type { Grade } from '@/features/srs';

/** Pairs on a board; at least this many must be unambiguous to build one. */
export const MATCH_PAIRS = 5;
export const MIN_MATCH_PAIRS = 3;

export type MatchPair = {
  conceptId: string;
  /** Target language (English), left column. */
  left: string;
  /** Native language (Turkish), right column. */
  right: string;
};

export type MatchSide = 'left' | 'right';

/**
 * Tap pairs: words on the left, their meanings on the right, each column in
 * its own order. A tap selects; a tap on the other column checks the pair.
 */
export type MatchBoard = {
  pairs: MatchPair[];
  leftOrder: string[];
  rightOrder: string[];
  matched: string[];
  selected: { side: MatchSide; conceptId: string } | null;
  /** Concepts that were part of a wrong pair. */
  missed: string[];
  /** Wrong pairs tried so far. */
  misses: number;
  /** The last wrong pair (left id, right id), for a short shake. */
  lastMiss: { left: string; right: string } | null;
  leftLang: LanguageCode;
  rightLang: LanguageCode;
};

type BuildInput = {
  bundle: ContentBundle;
  courseId: CourseId;
  conceptIds: readonly string[];
  rng: Rng;
  pairs?: number;
};

/**
 * A board from the given words, in their order. A word is left out when its
 * text, or its meaning, matches one already on the board ("o" is both "he" and
 * "she"): two right answers for one tap would be unfair.
 */
export function buildMatch({
  bundle,
  courseId,
  conceptIds,
  rng,
  pairs = MATCH_PAIRS,
}: BuildInput): MatchBoard | null {
  const course = findCourse(courseId);
  if (!course) return null;
  const leftLang = getLanguage(course.targetLang);
  const rightLang = getLanguage(course.nativeLang);
  const seenLeft = new Set<string>();
  const seenRight = new Set<string>();
  const chosen: MatchPair[] = [];
  for (const conceptId of new Set(conceptIds)) {
    if (chosen.length >= pairs) break;
    const left = getEntry(bundle, course.targetLang, conceptId);
    const right = getEntry(bundle, course.nativeLang, conceptId);
    if (!left || !right) continue;
    const lefts = [left.text, ...(left.alt ?? [])].map((t) => normalizeAnswer(leftLang, t));
    const rights = [right.text, ...(right.alt ?? [])].map((t) => normalizeAnswer(rightLang, t));
    if (lefts.some((t) => seenLeft.has(t)) || rights.some((t) => seenRight.has(t))) continue;
    lefts.forEach((t) => seenLeft.add(t));
    rights.forEach((t) => seenRight.add(t));
    chosen.push({ conceptId, left: left.text, right: right.text });
  }
  if (chosen.length < MIN_MATCH_PAIRS) return null;
  const ids = chosen.map((p) => p.conceptId);
  return {
    pairs: chosen,
    leftOrder: shuffle(ids, rng),
    rightOrder: shuffle(ids, rng),
    matched: [],
    selected: null,
    missed: [],
    misses: 0,
    lastMiss: null,
    leftLang: course.targetLang,
    rightLang: course.nativeLang,
  };
}

export type MatchTap = 'select' | 'match' | 'miss' | 'ignored';

export function tapMatch(
  board: MatchBoard,
  side: MatchSide,
  conceptId: string,
): { board: MatchBoard; result: MatchTap } {
  if (board.matched.includes(conceptId) || !board.pairs.some((p) => p.conceptId === conceptId)) {
    return { board, result: 'ignored' };
  }
  const { selected } = board;
  if (!selected || selected.side === side) {
    return { board: { ...board, selected: { side, conceptId }, lastMiss: null }, result: 'select' };
  }
  if (selected.conceptId === conceptId) {
    return {
      board: { ...board, matched: [...board.matched, conceptId], selected: null, lastMiss: null },
      result: 'match',
    };
  }
  const left = side === 'left' ? conceptId : selected.conceptId;
  const right = side === 'right' ? conceptId : selected.conceptId;
  const missed = [...new Set([...board.missed, left, right])];
  return {
    board: {
      ...board,
      selected: null,
      missed,
      misses: board.misses + 1,
      lastMiss: { left, right },
    },
    result: 'miss',
  };
}

export function isMatchDone(board: MatchBoard): boolean {
  return board.matched.length === board.pairs.length;
}

/** Per word: right first time is good; a word in a wrong pair comes back sooner. */
export function matchGrade(board: MatchBoard, conceptId: string): Grade {
  return board.missed.includes(conceptId) ? 'hard' : 'good';
}
