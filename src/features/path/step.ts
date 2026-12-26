import type { ContentBundle, Theme, ThemeTier } from '@/content';
import { getEntry } from '@/content/query';
import { findCourse, type CourseId } from '@/features/languages';
import { buildBlank, type BlankItem } from '@/features/games/blank';
import { buildTypingItem, type TypingItem } from '@/features/games/free-typing/round';
import { buildMatch, type MatchBoard } from '@/features/games/match';
import { buildPuzzle, type Puzzle } from '@/features/games/letter-order/puzzle';
import { DECOYS } from '@/features/games/sentence-builder/round';
import { buildSentencePuzzle, type SentencePuzzle } from '@/features/games/sentence-builder/puzzle';
import { buildQuestion } from '@/features/quiz/generate';
import { shuffle, type Rng } from '@/features/quiz/rng';
import type { Question } from '@/features/quiz/types';
import type { Deck } from '@/features/srs';

/** Steps per theme: four that teach ten new words each, then the theme exam. */
export const STEP_COUNT = 5;
export const EXAM_STEP = STEP_COUNT - 1;
export const WORDS_PER_STEP = 10;
/** Words of the step typed in English after their multiple choice (letters for kids). */
export const TYPING_PER_STEP = 3;
export const LISTEN_PER_STEP = 2;
/** One board of tap-the-pairs after the words (LNG-48). */
export const MATCH_PER_STEP = 1;
/** Sentence slots: one gap to fill (when a sentence has a taught word), the rest built from blocks. */
export const SENTENCES_PER_STEP = 2;
/** 10 + 3 + 2 + 1 + 2. */
export const QUESTIONS_PER_STEP =
  WORDS_PER_STEP + TYPING_PER_STEP + LISTEN_PER_STEP + MATCH_PER_STEP + SENTENCES_PER_STEP;

/**
 * What a teaching step asks at each difficulty, always eighteen questions
 * (LNG-62). Harder means less recognizing and more producing: fewer multiple
 * choice, more words written and more sentences built. At 3 the choices are
 * always asked Turkish → English. Each of the ten words is still asked: the
 * ones without a choice question are met in the pairs, then written.
 */
export const STEP_MIX: Readonly<
  Record<Difficulty, { choices: number; typing: number; sentences: number }>
> = {
  1: { choices: WORDS_PER_STEP, typing: TYPING_PER_STEP, sentences: SENTENCES_PER_STEP },
  2: { choices: 8, typing: 4, sentences: 3 },
  3: { choices: 5, typing: 6, sentences: 4 },
};

/**
 * The exam: 7 words (3 with letter tiles) + 5 typed + 2 listening + 1 pairs
 * board + 3 sentences = 18.
 */
export const EXAM_WORDS = 7;
export const EXAM_LETTER_QUESTIONS = 3;
export const EXAM_TYPING = 5;
export const EXAM_SENTENCES = 3;

export type Difficulty = 1 | 2 | 3;
export const DIFFICULTIES: readonly Difficulty[] = [1, 2, 3];

/**
 * choice: multiple choice in either direction. listen: the English word is only
 * heard (text hidden), options in Turkish. letters: spell the word with tiles.
 * typing: write the English word for the Turkish prompt (adults).
 * sentence: rebuild the English sentence from word blocks.
 * match: tap English words and their Turkish meanings in pairs.
 * blank: pick the word missing from an English sentence.
 */
export type StepItem =
  | { kind: 'choice'; conceptId: string; question: Question }
  | { kind: 'listen'; conceptId: string; question: Question }
  | { kind: 'letters'; conceptId: string; puzzle: Puzzle }
  | { kind: 'typing'; conceptId: string; item: TypingItem }
  | { kind: 'sentence'; conceptId: string; puzzle: SentencePuzzle }
  | { kind: 'match'; conceptId: string; board: MatchBoard }
  | { kind: 'blank'; conceptId: string; item: BlankItem };

/** The ten new words of a teaching step (fewer when the theme is short). */
export function stepWords(theme: Theme, stepIndex: number): string[] {
  if (stepIndex >= EXAM_STEP) return [];
  return theme.words.slice(stepIndex * WORDS_PER_STEP, (stepIndex + 1) * WORDS_PER_STEP);
}

/** Words taught up to and including a step: everything the exam may ask. */
export function wordsUpTo(theme: Theme, stepIndex: number): string[] {
  return theme.words.slice(0, Math.min(stepIndex + 1, EXAM_STEP) * WORDS_PER_STEP);
}

/**
 * The hardest sentence tier a band may see. Tiers are written the same way in
 * every band (tier 3 is 10–12 words for kids, 16–23 for adults, with linked
 * clauses), so the lower bands stop at tier 2: an A1 learner who did well in
 * placement gets longer simple sentences, not B1 grammar (LNG-48). Bands not
 * listed (L3, B1 and up) use every tier.
 */
export const MAX_SENTENCE_TIER: Readonly<Record<string, Difficulty>> = {
  L1: 2,
  L2: 2,
  A1: 2,
  A2: 2,
};

export function sentenceTier(band: string, difficulty: Difficulty): Difficulty {
  return Math.min(difficulty, MAX_SENTENCE_TIER[band] ?? 3) as Difficulty;
}

/**
 * Sentences for a difficulty (capped by the theme's band): that tier, else the
 * nearest easier one, else the nearest harder one, so a theme with any
 * sentences always has some.
 */
export function themeSentences(theme: Theme, difficulty: Difficulty): string[] {
  const tier = sentenceTier(theme.band, difficulty);
  const order = [tier, ...[3, 2, 1].filter((t) => t < tier), ...[1, 2, 3].filter((t) => t > tier)];
  for (const tier of order) {
    const list = theme.sentences[String(tier) as ThemeTier] ?? [];
    if (list.length > 0) return list;
  }
  return [];
}

/**
 * Sentences that use a word of the theme first, the rest after (order kept
 * within each group): a greetings step should practise greetings, not "My
 * daughter reads a book every day".
 */
export function relatedFirst(
  bundle: ContentBundle,
  courseId: CourseId,
  theme: Theme,
  sentences: readonly string[],
): string[] {
  const lang = findCourse(courseId)?.targetLang;
  if (!lang) return [...sentences];
  const words = theme.words
    .map((id) => getEntry(bundle, lang, id)?.text.toLowerCase().trim())
    .filter((w): w is string => !!w);
  const uses = (id: string) => {
    const text = ` ${(getEntry(bundle, lang, id)?.text ?? '').toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, ' ')} `;
    return words.some((w) => text.includes(` ${w} `));
  };
  return [...sentences.filter(uses), ...sentences.filter((id) => !uses(id))];
}

type BuildInput = {
  bundle: ContentBundle;
  courseId: CourseId;
  profileType: 'kid' | 'adult';
  theme: Theme;
  stepIndex: number;
  difficulty: Difficulty;
  /** Concepts missed in the previous step: asked first. */
  mistakes: readonly string[];
  /** Sentences of other themes of the same band, used when the theme has too few. */
  extraSentences?: readonly string[];
  /** Spaced-repetition deck; the exam prefers the weakest words. */
  deck?: Deck;
  rng: Rng;
};

/**
 * The eighteen questions of a step. Previous mistakes come first and take the
 * place of listening (words) or sentence slots, so a step never grows longer.
 * Missing words are filled from earlier steps of the theme.
 */
export function buildStep(input: BuildInput): StepItem[] {
  const { bundle, courseId, profileType, theme, stepIndex, difficulty, rng } = input;
  const exam = stepIndex >= EXAM_STEP;
  const known = new Set(bundle.concepts.map((c) => c.id));
  const isSentence = (id: string) => bundle.concepts.find((c) => c.id === id)?.kind === 'sentence';
  const mistakes = [...new Set(input.mistakes)].filter((id) => known.has(id));
  const wrongWords = exam ? [] : mistakes.filter((id) => !isSentence(id));
  const wrongSentences = exam ? [] : mistakes.filter(isSentence);

  const mix = STEP_MIX[difficulty];
  const taught = wordsUpTo(theme, stepIndex);
  let words: string[];
  let typed: string[];
  if (exam) {
    // The weakest words first: some are recognized, others typed.
    const box = (id: string) => input.deck?.[id]?.box ?? -1;
    const weakest = shuffle(taught, rng).sort((a, b) => box(a) - box(b));
    words = weakest.slice(0, EXAM_WORDS);
    // A short theme has too few other words: its exam words are typed again.
    typed = [...new Set([...weakest.slice(EXAM_WORDS), ...words])];
  } else {
    words = stepWords(theme, stepIndex);
    const filler = shuffle(
      taught.filter((id) => !words.includes(id)),
      rng,
    );
    words = [...words, ...filler].slice(0, WORDS_PER_STEP);
    // Typed only after they were met in this same step: the words without a
    // choice question first, so that every word is asked.
    typed = [
      ...shuffle(words.slice(mix.choices), rng),
      ...shuffle(words.slice(0, mix.choices), rng),
    ];
  }
  const typingCount = exam ? EXAM_TYPING : mix.typing;
  const sentenceCount = exam ? EXAM_SENTENCES : mix.sentences;
  // Wrong options come from the theme, so they share its subject.
  const distractors = theme.words;

  const choice = (conceptId: string, kind: 'choice' | 'listen'): StepItem | null => {
    const question = buildQuestion({
      bundle,
      courseId,
      conceptId,
      direction:
        kind === 'listen'
          ? 'targetToNative'
          : difficulty < 3 && rng() < 0.5
            ? 'targetToNative'
            : 'nativeToTarget',
      distractorIds: distractors,
      rng,
    });
    if (!question) return null;
    return kind === 'listen'
      ? { kind: 'listen', conceptId, question }
      : { kind: 'choice', conceptId, question };
  };
  const letters = (conceptId: string): StepItem | null => {
    const puzzle = buildPuzzle({ bundle, courseId, conceptId, rng });
    return puzzle ? { kind: 'letters', conceptId, puzzle } : null;
  };
  // Adults type on the keyboard; kids spell with letter tiles instead.
  const typing = (conceptId: string): StepItem | null => {
    if (profileType === 'kid') return letters(conceptId);
    const item = buildTypingItem(bundle, courseId, conceptId);
    return item ? { kind: 'typing', conceptId, item } : null;
  };

  const sentencePool = [
    ...new Set([
      ...relatedFirst(bundle, courseId, theme, themeSentences(theme, difficulty)),
      ...(input.extraSentences ?? []),
    ]),
  ];
  const sentence = (conceptId: string): StepItem | null => {
    const puzzle = buildSentencePuzzle({
      bundle,
      courseId,
      conceptId,
      decoys: DECOYS[profileType],
      decoyPool: sentencePool,
      rng,
    });
    return puzzle ? { kind: 'sentence', conceptId, puzzle } : null;
  };

  const match = (ids: readonly string[]): StepItem | null => {
    const board = buildMatch({ bundle, courseId, conceptIds: ids, rng });
    return board ? { kind: 'match', conceptId: board.pairs[0].conceptId, board } : null;
  };
  const blank = (conceptId: string): StepItem | null => {
    const item = buildBlank({ bundle, courseId, sentenceId: conceptId, wordIds: taught, rng });
    return item ? { kind: 'blank', conceptId, item } : null;
  };

  const items: StepItem[] = [];
  const push = (item: StepItem | null) => item && items.push(item);
  const count = (...kinds: StepItem['kind'][]) =>
    items.filter((i) => kinds.includes(i.kind)).length;

  // 1. Previous mistakes: missed words take listening slots, missed sentences
  // take sentence slots.
  wrongWords.slice(0, LISTEN_PER_STEP).forEach((id) => push(choice(id, 'choice')));
  wrongSentences.slice(0, sentenceCount).forEach((id) => push(sentence(id)));
  const reviewWords = count('choice');

  // 2. Words: the exam spells some of them with letter tiles.
  let tiles = exam ? EXAM_LETTER_QUESTIONS : 0;
  for (const id of exam ? words : words.slice(0, mix.choices)) {
    const tiled = tiles > 0 ? letters(id) : null;
    if (tiled) {
      tiles--;
      items.push(tiled);
    } else push(choice(id, 'choice'));
  }

  // 3. Pairs: the words just met, tapped with their meanings.
  push(match(exam ? shuffle(words, rng) : typed));

  // 4. Typing: words already met, written in English (letter tiles for kids).
  let typedSoFar = 0;
  for (const id of typed) {
    if (typedSoFar >= typingCount) break;
    const item = typing(id) ?? choice(id, 'choice');
    if (item) {
      items.push(item);
      typedSoFar++;
    }
  }

  // 5. Listening: words of the step again, heard only.
  const listenCount = LISTEN_PER_STEP - reviewWords;
  for (const id of shuffle(words, rng)) {
    if (count('listen') >= listenCount) break;
    push(choice(id, 'listen'));
  }

  // 6. Sentences: the step's own, then any other of the theme's tier, then the band.
  // One of them is a gap to fill, in the first sentence that holds a taught word.
  const own = Math.max(1, themeSentences(theme, difficulty).length);
  const ownStart = ((exam ? Math.floor(rng() * 4) : stepIndex) * mix.sentences) % own;
  const ordered = [
    ...sentencePool.slice(ownStart),
    ...shuffle(sentencePool.slice(0, ownStart), rng),
  ].filter((id) => !wrongSentences.includes(id));
  if (count('sentence') < sentenceCount) {
    for (const id of ordered) {
      if (push(blank(id))) break;
    }
  }
  const gapId = items.find((i) => i.kind === 'blank')?.conceptId;
  for (const id of ordered) {
    if (count('sentence', 'blank') >= sentenceCount) break;
    if (id !== gapId) push(sentence(id));
  }

  return items.slice(0, QUESTIONS_PER_STEP);
}
