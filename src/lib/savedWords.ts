import { useSyncExternalStore } from 'react';

import { getEntry } from '@/content';
import { content } from '@/content/bundle';
import { exampleOf } from '@/content/examples';
import { findCourse, getLanguage, type CourseId } from '@/features/languages';
import type { Profile } from '@/features/profiles';
import { savedKey, type SavedWord, type Sentence, type WordCard } from '@/features/saved-words';
import { loadSavedWords, subscribeSavedWords } from '@/storage/savedWords';

/** The marked words of a profile, kept up to date. */
export function useSavedWords(profile: Profile): readonly SavedWord[] {
  const read = () => loadSavedWords(profile.id, profile.courseId);
  return useSyncExternalStore(subscribeSavedWords, read, read);
}

/** Word, meaning and example of a marked word; null when the content no longer has it. */
export function wordCard(courseId: CourseId, saved: SavedWord): WordCard | null {
  const key = savedKey(saved);
  if (!('conceptId' in saved)) return { ...saved, key, sentence: saved.sentence ?? null };
  const course = findCourse(courseId);
  const word = course && content.languages[course.targetLang].words[saved.conceptId]?.text;
  const meaning = course && getEntry(content, course.nativeLang, saved.conceptId)?.text;
  if (!word || !meaning) return null;
  return { key, word, meaning, sentence: exampleOf(courseId, saved.conceptId) };
}

export function wordCards(courseId: CourseId, saved: readonly SavedWord[]): WordCard[] {
  return saved.map((s) => wordCard(courseId, s)).filter((c) => c !== null);
}

/**
 * What to mark for a word tapped in a story: the course word with the same
 * text and meaning, so a mark set in a game shows here too, or else the word
 * with the sentence it was read in.
 */
export function storyWord(
  courseId: CourseId,
  word: string,
  meaning: string,
  sentence: Sentence,
): SavedWord {
  const course = findCourse(courseId);
  if (course) {
    const { toLower } = getLanguage(course.targetLang);
    const target = content.languages[course.targetLang].words;
    const native = content.languages[course.nativeLang].words;
    const conceptId = Object.keys(target).find(
      (id) => toLower(target[id].text) === toLower(word) && native[id]?.text === meaning,
    );
    if (conceptId) return { conceptId };
  }
  return { word, meaning, sentence };
}
