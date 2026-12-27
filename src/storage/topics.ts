import { NO_TOPICS, parseTopics, type Topics } from '@/features/games/mini/topics';
import type { CourseId } from '@/features/languages';

import { storage } from './storage';

// Topics and stages of ages 2–7, per profile and course (LNG-58).
const key = (profileId: string, courseId: CourseId) => `topics.v1.${profileId}.${courseId}`;

export function loadTopics(profileId: string, courseId: CourseId): Topics {
  const raw = storage.getString(key(profileId, courseId));
  if (raw === undefined) return NO_TOPICS;
  try {
    return parseTopics(JSON.parse(raw));
  } catch {
    return NO_TOPICS;
  }
}

export function saveTopics(profileId: string, courseId: CourseId, topics: Topics): void {
  storage.set(key(profileId, courseId), JSON.stringify(topics));
}

export function removeTopics(profileId: string): void {
  const prefix = `topics.v1.${profileId}.`;
  for (const k of storage.getAllKeys()) {
    if (k.startsWith(prefix)) storage.remove(k);
  }
}
