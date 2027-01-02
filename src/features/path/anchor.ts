import type { Theme } from '@/content';

import { parsePathProgress, type PathProgress } from './progress';

/**
 * A place on the path by theme id, so it survives new themes being added in
 * the middle (LNG-67). '>id' is the place right after a theme: a finished path.
 */
type Anchor = string;

const AFTER = '>';

/** What is stored: the progress, with the ids its theme numbers meant when saved. */
export type StoredPath = PathProgress & {
  anchor: Anchor;
  bookmarkAnchors?: Record<string, Anchor>;
};

/** Theme order of version 1.0, which stored theme numbers only. */
export const PATH_OF_1_0: Readonly<Record<'adult' | 'kid', readonly string[]>> = {
  adult: [
    'greetings',
    'people',
    'numbers',
    'food',
    'time',
    'calendar_colors',
    'home_clothes',
    'body_weather',
    'restaurant',
    'city_directions',
    'work_school',
    'describing',
    'daily_actions',
    'shopping',
    'work_tech',
    'travel',
    'health',
    'home_life',
    'people_feelings',
    'describing_2',
    'actions_2',
    'actions_3',
    'leisure_world',
    'time_links',
    'idioms',
    'restaurant_2',
    'idioms_2',
    'work_career',
    'money_banking',
    'housing',
    'media_news',
    'environment',
    'education',
    'meetings',
    'opinions',
    'science_health',
    'law_official',
    'relationships',
    'digital_future',
    'business_marketing',
    'phrasal_verbs',
    'academic_language',
    'character_nuance',
    'politics_economy',
    'mind_behavior',
    'argument_style',
    'idioms_3',
    'precise_adjectives',
    'arts_literature',
    'philosophy_ethics',
    'powerful_verbs',
  ].map((name) => `adult.${name}`),
  kid: [
    'greetings',
    'colors_shapes',
    'numbers',
    'fruits_vegetables',
    'food',
    'family',
    'pets_farm',
    'zoo',
    'body',
    'clothes',
    'home',
    'school',
    'toys',
    'days_time',
    'vehicles',
    'sports',
    'months_weather',
    'nature',
    'places',
    'actions',
    'describing',
    'jobs',
    'music_art',
    'space',
  ].map((name) => `kid.${name}`),
};

function anchorAt(ids: readonly string[], index: number): Anchor {
  return ids[index] ?? `${AFTER}${ids.at(-1) ?? ''}`;
}

/** The theme number an anchor has today, or null when the theme is gone. */
function indexOf(ids: readonly string[], anchor: Anchor): number | null {
  const after = anchor.startsWith(AFTER);
  const at = ids.indexOf(after ? anchor.slice(AFTER.length) : anchor);
  return at < 0 ? null : at + (after ? 1 : 0);
}

export function toStoredPath(p: PathProgress, themes: readonly Theme[]): StoredPath {
  const ids = themes.map((t) => t.id);
  return {
    ...p,
    anchor: anchorAt(ids, p.themeIndex),
    ...(p.bookmarks
      ? {
          bookmarkAnchors: Object.fromEntries(
            Object.entries(p.bookmarks).map(([band, b]) => [band, anchorAt(ids, b.themeIndex)]),
          ),
        }
      : {}),
  };
}

/**
 * Progress from stored JSON, moved to where its themes are today. A record of
 * version 1.0 has no ids: its numbers are read in the order of that version.
 */
export function fromStoredPath(
  data: unknown,
  themes: readonly Theme[],
  legacyOrder: readonly string[],
): PathProgress | null {
  const p = parsePathProgress(data);
  if (!p) return null;
  const stored = data as Partial<StoredPath>;
  const ids = themes.map((t) => t.id);
  const place = (index: number, anchor: unknown) =>
    indexOf(ids, typeof anchor === 'string' ? anchor : anchorAt(legacyOrder, index)) ?? index;
  return {
    ...p,
    themeIndex: place(p.themeIndex, stored.anchor),
    ...(p.bookmarks
      ? {
          bookmarks: Object.fromEntries(
            Object.entries(p.bookmarks).map(([band, b]) => [
              band,
              { ...b, themeIndex: place(b.themeIndex, stored.bookmarkAnchors?.[band]) },
            ]),
          ),
        }
      : {}),
  };
}
