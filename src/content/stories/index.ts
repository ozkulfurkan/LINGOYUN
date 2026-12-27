// Graded stories and articles (LNG-50). Metro needs static imports: every
// file is listed here. JSON is typed loosely; stories.test.ts checks the shape.
import { content } from '@/content/bundle';
import type { LeveledProfileType } from '@/features/languages';
import { buildDictionary, type Story, type StoryFile } from '@/features/stories';

import adult from './tr-en-adult.json';
import common from './tr-en-common.json';
import kid from './tr-en-kid.json';

export const storyFiles: readonly StoryFile[] = [kid, adult] as unknown as StoryFile[];

export function storiesFor(courseId: string, profileType: LeveledProfileType): Story[] {
  return storyFiles
    .filter((f) => f.courseId === courseId)
    .flatMap((f) => f.stories)
    .filter((s) => s.profileType === profileType);
}

export function findStory(courseId: string, id: string): Story | undefined {
  return storyFiles
    .filter((f) => f.courseId === courseId)
    .flatMap((f) => f.stories)
    .find((s) => s.id === id);
}

let dictionary: Map<string, string> | null = null;

/** English word → Turkish meaning: common small words, then the course word lists (built once). */
export function storyDictionary(): Map<string, string> {
  if (!dictionary) {
    // Small words first ("is", "the"): their meaning here is the grammatical one.
    dictionary = new Map(Object.entries(common.words));
    const words = buildDictionary({
      target: content.languages.en.words,
      native: content.languages.tr.words,
    });
    for (const [k, v] of words) if (!dictionary.has(k)) dictionary.set(k, v);
  }
  return dictionary;
}
