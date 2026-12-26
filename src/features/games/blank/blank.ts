import type { ContentBundle } from '@/content';
import { findConcept, getEntry } from '@/content/query';
import {
  findCourse,
  getLanguage,
  normalizeAnswer,
  type CourseId,
  type LanguageCode,
} from '@/features/languages';
import { shuffle, type Rng } from '@/features/quiz/rng';
import type { QuizOption } from '@/features/quiz/types';

export const BLANK_OPTIONS = 3;

/**
 * Fill the blank: an English sentence with one theme word left out, its
 * Turkish meaning above it (so only one option fits), three words to pick.
 */
export type BlankItem = {
  /** The sentence concept. */
  conceptId: string;
  /** The word left out. */
  wordId: string;
  /** The sentence in the native language. */
  prompt: string;
  promptLang: LanguageCode;
  answerLang: LanguageCode;
  /** Target-language text before and after the gap. */
  before: string;
  after: string;
  options: QuizOption[];
  correctIndex: number;
};

type BuildInput = {
  bundle: ContentBundle;
  courseId: CourseId;
  sentenceId: string;
  /** Words that may be left out (taught words of the theme); also the wrong options. */
  wordIds: readonly string[];
  rng: Rng;
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Where a word stands in a sentence as whole words, ignoring case; null if absent. */
export function findWord(sentence: string, word: string): { index: number; length: number } | null {
  if (!word.trim()) return null;
  const match = new RegExp(
    `(^|[^\\p{L}\\p{N}'])(${escape(word.trim())})(?=$|[^\\p{L}\\p{N}'])`,
    'iu',
  ).exec(sentence);
  return match ? { index: match.index + match[1].length, length: match[2].length } : null;
}

/**
 * A gap for the longest theme word found in the sentence ("good morning"
 * before "good"). Wrong options are other words of the same kind and part of
 * speech that are not in the sentence and not spelled like the answer.
 */
export function buildBlank({
  bundle,
  courseId,
  sentenceId,
  wordIds,
  rng,
}: BuildInput): BlankItem | null {
  const course = findCourse(courseId);
  if (!course) return null;
  const sentence = getEntry(bundle, course.targetLang, sentenceId);
  const meaning = getEntry(bundle, course.nativeLang, sentenceId);
  if (!sentence || !meaning) return null;
  const lang = getLanguage(course.targetLang);
  const norm = (s: string) => normalizeAnswer(lang, s);

  const found = [...new Set(wordIds)]
    .map((id) => ({ id, text: getEntry(bundle, course.targetLang, id)?.text ?? '' }))
    .map((w) => ({ ...w, at: findWord(sentence.text, w.text) }))
    .filter((w): w is { id: string; text: string; at: { index: number; length: number } } => !!w.at)
    .sort((a, b) => b.text.length - a.text.length);
  const pick = found[0];
  if (!pick) return null;

  const concept = findConcept(bundle, pick.id);
  const pos = concept?.tags?.find((t) =>
    [
      'noun',
      'verb',
      'adjective',
      'adverb',
      'pronoun',
      'interjection',
      'preposition',
      'conjunction',
    ].includes(t),
  );
  const answerText = sentence.text.slice(pick.at.index, pick.at.index + pick.at.length);
  const used = new Set([norm(answerText)]);
  const candidates = shuffle(
    [...new Set(wordIds)].filter((id) => id !== pick.id),
    rng,
  )
    .map((id) => ({
      id,
      concept: findConcept(bundle, id),
      text: getEntry(bundle, course.targetLang, id)?.text ?? '',
    }))
    .filter(
      (c) =>
        c.concept && c.concept.kind === concept?.kind && c.text && !findWord(sentence.text, c.text),
    )
    // Same part of speech first, so the gap cannot be solved by grammar alone.
    .sort(
      (a, b) =>
        Number(!pos || !a.concept!.tags?.includes(pos)) -
        Number(!pos || !b.concept!.tags?.includes(pos)),
    );
  const distractors: QuizOption[] = [];
  for (const c of candidates) {
    if (distractors.length >= BLANK_OPTIONS - 1) break;
    if (used.has(norm(c.text))) continue;
    used.add(norm(c.text));
    distractors.push({ conceptId: c.id, text: pick.at.index === 0 ? capitalize(c.text) : c.text });
  }
  if (distractors.length < BLANK_OPTIONS - 1) return null;
  const correct: QuizOption = { conceptId: pick.id, text: answerText };
  const options = shuffle([correct, ...distractors], rng);
  return {
    conceptId: sentenceId,
    wordId: pick.id,
    prompt: meaning.text,
    promptLang: course.nativeLang,
    answerLang: course.targetLang,
    before: sentence.text.slice(0, pick.at.index),
    after: sentence.text.slice(pick.at.index + pick.at.length),
    options,
    correctIndex: options.indexOf(correct),
  };
}

/** At the start of the sentence the answer is capitalized: options follow it so case gives nothing away. */
function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
