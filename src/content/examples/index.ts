import { getEntry } from '@/content/query';
import { content } from '@/content/bundle';
import { findCourse, type CourseId } from '@/features/languages';
import type { Sentence } from '@/features/saved-words';

import trEn from './tr-en.json';

/**
 * Word → the sentence that shows its use, in the sense the course teaches
 * (LNG-66). Checked by hand: a sentence that merely contains the word may use
 * another sense ("book" is not "rezervasyon yapmak" in "your book floats").
 */
const FILES: Partial<Record<CourseId, Readonly<Record<string, string>>>> = { 'tr-en': trEn };

export function examplesOf(courseId: CourseId): Readonly<Record<string, string>> {
  return FILES[courseId] ?? {};
}

export function exampleOf(courseId: CourseId, conceptId: string): Sentence | null {
  const course = findCourse(courseId);
  const id = examplesOf(courseId)[conceptId];
  if (!course || !id) return null;
  const target = getEntry(content, course.targetLang, id)?.text;
  const native = getEntry(content, course.nativeLang, id)?.text;
  return target && native ? { target, native } : null;
}
