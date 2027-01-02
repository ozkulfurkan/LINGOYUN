import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { findCourse, type CourseId } from '@/features/languages';
import {
  fromStoredPath,
  PATH_OF_1_0,
  startPath,
  toStoredPath,
  type PathProgress,
} from '@/features/path';
import type { Profile } from '@/features/profiles/types';

import { storage } from './storage';

// One path per profile and course.
const key = (profileId: string, courseId: CourseId) => `path.v1.${profileId}.${courseId}`;

/**
 * Where a profile is on its path. Without a stored record (a new profile, or one
 * created before the path existed) it starts at the first theme of the band its
 * level points to.
 */
export function loadPath(profile: Profile): PathProgress {
  const type = profile.type === 'mini' ? 'kid' : profile.type;
  const themes = pathOf(content, profile.courseId, type);
  const raw = storage.getString(key(profile.id, profile.courseId));
  if (raw !== undefined) {
    try {
      const parsed = fromStoredPath(JSON.parse(raw), themes, PATH_OF_1_0[type]);
      if (parsed) return parsed;
    } catch {
      // Broken data: fall through to a fresh start.
    }
  }
  const scale = findCourse(profile.courseId)?.levels[type] ?? [];
  const band = profile.courses[profile.courseId]?.level ?? scale[0] ?? '';
  return startPath(themes, scale, band);
}

export function savePath(
  owner: Pick<Profile, 'id' | 'type' | 'courseId'>,
  progress: PathProgress,
): void {
  const themes = pathOf(content, owner.courseId, owner.type === 'mini' ? 'kid' : owner.type);
  storage.set(key(owner.id, owner.courseId), JSON.stringify(toStoredPath(progress, themes)));
}

/** Removes every path of a profile (call when the profile is deleted). */
export function removePaths(profileId: string): void {
  const prefix = `path.v1.${profileId}.`;
  for (const k of storage.getAllKeys()) {
    if (k.startsWith(prefix)) storage.remove(k);
  }
}
