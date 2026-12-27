import type { CourseId } from '@/features/languages';
import { parseSavedWords, type SavedWord } from '@/features/saved-words';

import { storage } from './storage';

// Words marked by the learner, per profile and course (LNG-66).
const key = (profileId: string, courseId: CourseId) => `savedWords.v1.${profileId}.${courseId}`;
const OWNER_KEY = 'wordWidget.owner';

const NONE: readonly SavedWord[] = [];
const listeners = new Set<() => void>();
// The parsed list of each key, so an unchanged list keeps its identity (React needs that).
const parsed = new Map<string, { raw: string; words: readonly SavedWord[] }>();

export function loadSavedWords(profileId: string, courseId: CourseId): readonly SavedWord[] {
  const k = key(profileId, courseId);
  const raw = storage.getString(k);
  if (raw === undefined) return NONE;
  const known = parsed.get(k);
  if (known?.raw === raw) return known.words;
  let words = NONE;
  try {
    words = parseSavedWords(JSON.parse(raw));
  } catch {
    // Broken data counts as no marks.
  }
  parsed.set(k, { raw, words });
  return words;
}

export function saveSavedWords(
  profileId: string,
  courseId: CourseId,
  words: readonly SavedWord[],
): void {
  storage.set(key(profileId, courseId), JSON.stringify(words));
  listeners.forEach((l) => l());
}

export function removeSavedWords(profileId: string): void {
  const prefix = `savedWords.v1.${profileId}.`;
  for (const k of storage.getAllKeys()) {
    if (!k.startsWith(prefix)) continue;
    storage.remove(k);
    parsed.delete(k);
  }
  listeners.forEach((l) => l());
}

/** Calls back after every change of any list. */
export function subscribeSavedWords(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The profile whose words the widget showed last. */
export function loadWidgetOwner(): string | null {
  return storage.getString(OWNER_KEY) ?? null;
}

export function saveWidgetOwner(profileId: string | null): void {
  if (profileId === null) storage.remove(OWNER_KEY);
  else storage.set(OWNER_KEY, profileId);
}
