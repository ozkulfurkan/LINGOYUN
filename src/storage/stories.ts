import type { CourseId } from '@/features/languages';
import { parseReadStories } from '@/features/stories';

import { storage } from './storage';

// Stories read to the end, per profile and course (LNG-50).
const key = (profileId: string, courseId: CourseId) => `stories.v1.${profileId}.${courseId}`;

export function loadReadStories(profileId: string, courseId: CourseId): string[] {
  const raw = storage.getString(key(profileId, courseId));
  if (raw === undefined) return [];
  try {
    return parseReadStories(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveReadStories(
  profileId: string,
  courseId: CourseId,
  ids: readonly string[],
): void {
  storage.set(key(profileId, courseId), JSON.stringify(ids));
}

export function removeStories(profileId: string): void {
  const prefix = `stories.v1.${profileId}.`;
  for (const k of storage.getAllKeys()) {
    if (k.startsWith(prefix)) storage.remove(k);
  }
}
