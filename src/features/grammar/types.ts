import type { LeveledProfileType } from '@/features/languages';

/**
 * gap: a target-language sentence with "___" where the options go.
 * correct: the options are whole sentences; exactly one is right.
 * translate: the prompt is a native-language sentence; pick its translation.
 */
export type GrammarQuestionKind = 'gap' | 'correct' | 'translate';

export type GrammarQuestion = {
  kind: GrammarQuestionKind;
  /** Empty for "correct" questions (the options say it all). */
  prompt: string;
  options: string[];
  /** Index of the right option. */
  answer: number;
  /** Native-language note shown after answering: why the answer is right. */
  why?: string;
};

export type GrammarExample = {
  /** Target-language sentence. */
  target: string;
  /** Its native-language meaning. */
  native: string;
};

export type GrammarSection = {
  heading: string;
  /** Explanation in the course's native language; may use **bold** words. */
  body: string;
  examples: GrammarExample[];
};

/**
 * One grammar topic of a course: a lesson (sections with examples) and four
 * exam levels, easy to hard. Passing all four earns the topic's badge.
 */
export type GrammarTopic = {
  /** Stable id, e.g. "adult.present_simple". Never renamed once shipped. */
  id: string;
  profileType: LeveledProfileType;
  /** A level of the course scale (A1…, L1…); topics are listed by band. */
  band: string;
  /** Title in the native language, e.g. "Geniş zaman (Present Simple)". */
  title: string;
  /** One line under the title. */
  summary: string;
  /** Short form drawn on the badge, e.g. "-s", "will", "the". Max 6 characters. */
  badge: string;
  sections: GrammarSection[];
  /** Exactly GRAMMAR_LEVELS pools of questions (at least QUESTIONS_PER_LEVEL each). */
  levels: GrammarQuestion[][];
};

export type GrammarFile = {
  courseId: string;
  topics: GrammarTopic[];
};
