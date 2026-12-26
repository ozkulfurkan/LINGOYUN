import type { CourseId } from '@/features/languages';
import { parseGrammarProgress, type GrammarProgress } from '@/features/grammar';

import { storage } from './storage';

// Grammar badges and exam levels, per profile and course (LNG-49).
const key = (profileId: string, courseId: CourseId) => `grammar.v1.${profileId}.${courseId}`;

export function loadGrammar(profileId: string, courseId: CourseId): GrammarProgress {
  const raw = storage.getString(key(profileId, courseId));
  if (raw === undefined) return {};
  try {
    return parseGrammarProgress(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function saveGrammar(
  profileId: string,
  courseId: CourseId,
  progress: GrammarProgress,
): void {
  storage.set(key(profileId, courseId), JSON.stringify(progress));
}

/** Removes a profile's grammar progress (call when the profile is deleted). */
export function removeGrammar(profileId: string): void {
  const prefix = `grammar.v1.${profileId}.`;
  for (const k of storage.getAllKeys()) {
    if (k.startsWith(prefix)) storage.remove(k);
  }
}
