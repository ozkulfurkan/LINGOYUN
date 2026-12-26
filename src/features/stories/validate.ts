import { findCourse } from '@/features/languages';

import type { StoryFile } from './types';
import { lookupWord, tokenize } from './words';

/** Problems in story content as readable strings (empty = fine). */
export function validateStories(files: readonly StoryFile[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const file of files) {
    const course = findCourse(file.courseId);
    if (!course) {
      errors.push(`${file.courseId}: unknown course`);
      continue;
    }
    for (const story of file.stories) {
      const at = story.id || '(no id)';
      if (!story.id.startsWith(`${story.profileType}.`)) {
        errors.push(`${at}: id must start with "${story.profileType}."`);
      }
      if (ids.has(story.id)) errors.push(`${at}: duplicate id`);
      ids.add(story.id);
      if (!course.levels[story.profileType]?.includes(story.band)) {
        errors.push(`${at}: band ${story.band} not in course scale`);
      }
      if (story.kind !== 'tale' && story.kind !== 'article') errors.push(`${at}: kind`);
      if (!story.title.trim() || !story.nativeTitle.trim() || !story.summary.trim()) {
        errors.push(`${at}: title, nativeTitle and summary needed`);
      }
      if (story.paragraphs.length === 0) errors.push(`${at}: no paragraphs`);
      story.paragraphs.forEach((p, i) => {
        if (p.length === 0) errors.push(`${at}: paragraph ${i + 1} is empty`);
        p.forEach((s, j) => {
          if (!s.target.trim() || !s.native.trim()) {
            errors.push(`${at}: paragraph ${i + 1} sentence ${j + 1} is empty`);
          }
        });
      });
      for (const key of Object.keys(story.glossary)) {
        if (key !== key.toLowerCase().trim())
          errors.push(`${at}: glossary key "${key}" must be lower case`);
        if (!story.glossary[key].trim()) errors.push(`${at}: glossary "${key}" has no meaning`);
      }
    }
  }
  return errors;
}

/** Share (0–1) of the story's words that show a meaning when tapped. */
export function storyCoverage(
  story: { paragraphs: { target: string }[][]; glossary: Record<string, string> },
  dictionary: ReadonlyMap<string, string>,
): { share: number; missing: string[] } {
  let total = 0;
  const missing = new Set<string>();
  for (const p of story.paragraphs) {
    for (const s of p) {
      for (const t of tokenize(s.target)) {
        if (!t.word || /^\d+$/.test(t.text)) continue;
        total++;
        if (!lookupWord(t.text, story.glossary, dictionary)) missing.add(t.text.toLowerCase());
      }
    }
  }
  const missed = story.paragraphs
    .flat()
    .flatMap((s) => tokenize(s.target))
    .filter((t) => t.word && missing.has(t.text.toLowerCase())).length;
  return { share: total === 0 ? 1 : 1 - missed / total, missing: [...missing] };
}
