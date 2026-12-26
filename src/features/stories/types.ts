import type { LeveledProfileType } from '@/features/languages';

export type StoryKind = 'tale' | 'article';

export type StorySentence = {
  /** Target-language sentence (English). */
  target: string;
  /** Its native-language meaning, shown on a long press. */
  native: string;
};

/**
 * A graded text read aloud sentence by sentence (LNG-50). Tales are retold
 * public-domain stories; articles are short original non-fiction.
 */
export type Story = {
  /** Stable id, e.g. "kid.tortoise_hare". */
  id: string;
  profileType: LeveledProfileType;
  /** A level of the course scale; listed by band. */
  band: string;
  kind: StoryKind;
  /** Title in the target language. */
  title: string;
  /** Title in the native language. */
  nativeTitle: string;
  /** One native-language line under the title, e.g. "Ezop masalı". */
  summary: string;
  /** Paragraphs of sentences. */
  paragraphs: StorySentence[][];
  /**
   * Meanings of words and short phrases as used in this text, lower case,
   * e.g. { "hare": "tavşan", "fell asleep": "uyuyakaldı" }. Words not listed
   * here are looked up in the course dictionary.
   */
  glossary: Record<string, string>;
};

export type StoryFile = {
  courseId: string;
  stories: Story[];
};
