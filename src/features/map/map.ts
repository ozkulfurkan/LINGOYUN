import { unitsFor, type ContentBundle, type Theme } from '@/content';
import { findCourse, type CourseId } from '@/features/languages';
import { MIN_LEVEL_CONCEPTS } from '@/features/placement/session';
import { masteryOf, type Deck } from '@/features/srs';

import { THEME_PICTURES } from './themePictures';

/** Share of a level's concepts in review box 3+ that opens the next level. */
export const LEVEL_DONE_MASTERY = 0.8;

export type LevelState = 'done' | 'current' | 'locked';

export type LevelNode = {
  level: string;
  /** Concepts of the level; 0 when its content is not written yet. */
  conceptCount: number;
  /**
   * Enough content to play the level (same bar as the placement test). A level
   * with only a few sample concepts is shown as "coming soon".
   */
  playable: boolean;
  /** 0–1, share of the level's concepts learned (box 3+). */
  mastery: number;
  state: LevelState;
  /** Spoken and shown name, e.g. "3. Numbers"; the level id when unset. */
  name?: string;
  /** Short name drawn under the stone, e.g. "Numbers" (LNG-48). */
  caption?: string;
  /** Id of the picture on the stop (src/components/art/words). */
  picture?: string;
  /** Hidden level of a theme (A1, L2…), set on the first theme of each band. */
  bandStart?: string;
};

type Leveled = 'kid' | 'adult';

/** A level can be played (and moved up to) only with this much content. */
export function hasEnoughContent(concepts: readonly string[]): boolean {
  return concepts.length >= MIN_LEVEL_CONCEPTS;
}

/** Concepts of one level, in course order, without duplicates. */
export function levelConcepts(
  bundle: ContentBundle,
  courseId: CourseId,
  profileType: Leveled,
  level: string,
): string[] {
  return [...new Set(unitsFor(bundle, courseId, profileType, level).flatMap((u) => u.concepts))];
}

/** Every level of the course for the map: below the current one done, above it locked. */
export function levelNodes(
  bundle: ContentBundle,
  courseId: CourseId,
  profileType: Leveled,
  deck: Deck,
  currentLevel: string,
): LevelNode[] {
  const scale = findCourse(courseId)?.levels[profileType] ?? [];
  const current = scale.indexOf(currentLevel);
  return scale.map((level, i) => {
    const concepts = levelConcepts(bundle, courseId, profileType, level);
    return {
      level,
      conceptCount: concepts.length,
      playable: hasEnoughContent(concepts),
      mastery: masteryOf(deck, concepts),
      state: i < current ? 'done' : i === current ? 'current' : 'locked',
    };
  });
}

/**
 * The level to move up to after practising, or null: the current level must be
 * mastered and the next level must have content.
 */
export function levelUpTarget(
  bundle: ContentBundle,
  courseId: CourseId,
  profileType: Leveled,
  deck: Deck,
  currentLevel: string,
): string | null {
  const scale = findCourse(courseId)?.levels[profileType] ?? [];
  const i = scale.indexOf(currentLevel);
  const next = scale[i + 1];
  if (i < 0 || !next) return null;
  const concepts = levelConcepts(bundle, courseId, profileType, currentLevel);
  if (concepts.length === 0 || masteryOf(deck, concepts) < LEVEL_DONE_MASTERY) return null;
  return hasEnoughContent(levelConcepts(bundle, courseId, profileType, next)) ? next : null;
}

/**
 * The learning path for the map: one stop per theme, numbered from 1. Themes
 * before the current one are done, later ones locked; `mastery` is the share
 * of the theme's words learned (box 3+).
 */
export function themeNodes(
  themes: readonly Theme[],
  currentIndex: number,
  deck: Deck,
  name: (theme: Theme, number: number) => string,
  caption?: (theme: Theme) => string,
): LevelNode[] {
  return themes.map((theme, i) => ({
    level: String(i + 1),
    name: name(theme, i + 1),
    ...(caption ? { caption: caption(theme) } : {}),
    picture: THEME_PICTURES[theme.title],
    ...(i === 0 || themes[i - 1].band !== theme.band ? { bandStart: theme.band } : {}),
    conceptCount: theme.words.length,
    playable: theme.words.length > 0,
    mastery: masteryOf(deck, theme.words),
    state: i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'locked',
  }));
}

export type Point = { x: number; y: number };

/** Stops side by side in one bend of the trail. */
export const TRAIL_COLUMNS = 3;

type TrailOptions = {
  width: number;
  /** Vertical distance between two rows of stops. */
  row: number;
  /** Extra height above a row that opens a new level, for its sign. */
  sign: number;
  /** Space above the first and below the last row. */
  padding: number;
  /** How near the river comes to the edge of the map in a bend. */
  margin: number;
};

export type Trail = {
  points: Point[];
  /** River from stop i to stop i + 1. */
  segments: string[];
  /** Middle of the sign of each new level, with the stop it stands before. */
  signs: { index: number; y: number }[];
  /** Free places in rows that are not full, for ornaments. */
  free: Point[];
  height: number;
};

const COLUMN_X = [0.2, 0.5, 0.8];

/**
 * Stops along a river that winds down the screen: three to a row, then a bend
 * and three back the other way. A new level (`starts`) opens a new row with
 * room for its sign. The middle stop hangs a little lower, so rows are waves.
 */
export function trailLayout(
  starts: readonly boolean[],
  { width, row, sign, padding, margin }: TrailOptions,
): Trail {
  const trail: Trail = { points: [], segments: [], signs: [], free: [], height: 0 };
  if (starts.length === 0) return trail;
  let direction = 1;
  let filled = 0;
  let y = padding;
  const place = (column: number): Point => {
    const c = direction > 0 ? column : TRAIL_COLUMNS - 1 - column;
    return { x: Math.round(width * COLUMN_X[c]), y: c === 1 ? y + Math.round(row * 0.1) : y };
  };
  const closeRow = () => {
    for (let c = filled; c < TRAIL_COLUMNS; c++) trail.free.push(place(c));
  };

  starts.forEach((start, i) => {
    const bend = i > 0 && (start || filled === TRAIL_COLUMNS);
    const side = direction > 0 ? width - margin : margin;
    if (bend) {
      closeRow();
      y += row;
      direction = -direction;
      filled = 0;
    }
    if (start) {
      y += sign;
      trail.signs.push({ index: i, y: y - Math.round(row * 0.6) });
    }
    const b = place(filled++);
    const a = trail.points.at(-1);
    trail.points.push(b);
    if (!a) return;
    // In a bend both control points lie beyond the edge, so that the curve
    // itself (a quarter short of them) turns exactly at the margin.
    const out = Math.round((side - (a.x + b.x) / 8) / 0.75);
    const half = Math.round((a.x + b.x) / 2);
    const [x1, x2] = bend ? [out, out] : [half, half];
    trail.segments.push(`M ${a.x} ${a.y} C ${x1} ${a.y} ${x2} ${b.y} ${b.x} ${b.y}`);
  });
  closeRow();
  trail.height = y + padding;
  return trail;
}
