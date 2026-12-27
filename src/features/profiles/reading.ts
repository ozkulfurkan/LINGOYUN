import type { Profile, ProfilesState, ProfileType } from './types';

/**
 * What a child can read (LNG-60). A grown-up answers this instead of an age:
 * some read at five, some not yet at seven.
 * none: pictures, sounds and touch only, nothing to read on screen.
 * starting: the same topics with written words and letter games.
 * fluent: the leveled mode with words, sentences and stories.
 */
export const READING_STAGES = ['none', 'starting', 'fluent'] as const;
export type ReadingStage = (typeof READING_STAGES)[number];

/** The profile a reading stage plays with. */
export function profileFor(stage: ReadingStage): { type: ProfileType; reads?: boolean } {
  if (stage === 'fluent') return { type: 'kid' };
  return { type: 'mini', reads: stage === 'starting' };
}

/** null for adults. */
export function readingStage(profile: Pick<Profile, 'type' | 'reads'>): ReadingStage | null {
  if (profile.type === 'adult') return null;
  if (profile.type === 'kid') return 'fluent';
  return profile.reads ? 'starting' : 'none';
}

/**
 * Moves a child to another stage. Nothing is deleted: the topics of the picture
 * mode and the level of the 7–12 mode both wait for the child to come back.
 */
export function setReadingStage(
  state: ProfilesState,
  id: string,
  stage: ReadingStage,
): ProfilesState {
  return {
    ...state,
    profiles: state.profiles.map((p) => {
      if (p.id !== id || p.type === 'adult') return p;
      const { reads: _old, ...rest } = p;
      return { ...rest, ...profileFor(stage) };
    }),
  };
}
