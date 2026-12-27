/** CEFR levels of the proficiency exam, lowest first. */
export const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Cefr = (typeof CEFR)[number];

export type ExamSection = 'structure' | 'reading' | 'listening';

/** A multiple-choice question; exactly one option is right. */
export type ExamQuestion = {
  /** For "structure": an English sentence with "___", or a question. */
  prompt: string;
  options: string[];
  answer: number;
  /**
   * Fine difficulty inside the level, -0.5 (easy) … +0.5 (hard); 0 when unset.
   * Lets two B1 questions differ a little.
   */
  shift?: number;
};

/** Grammar and vocabulary: one question on its own. */
export type StructureItem = ExamQuestion & {
  id: string;
  level: Cefr;
  /** What it tests, for the content review, e.g. "present perfect". */
  skill: string;
};

/** A reading text with its questions. */
export type ReadingPassage = {
  id: string;
  level: Cefr;
  title: string;
  /** Paragraphs of the text. */
  paragraphs: string[];
  questions: ExamQuestion[];
};

/** A recorded talk (read by the phone's voice) with its questions. Text is hidden. */
export type ListeningPassage = {
  id: string;
  level: Cefr;
  /** Short situation shown before listening, in English, e.g. "Two friends talk about a trip." */
  context: string;
  /** Lines in speaking order; a speaker letter lets the screen show who talks. */
  lines: { speaker: string; text: string }[];
  questions: ExamQuestion[];
};

/** A question answered wrong or left open; the texts stay in the bank. */
export type ExamMistake = {
  section: ExamSection;
  /** Id of the single question, text or talk. */
  unit: string;
  /** Index of the question inside its text or talk; 0 for a single question. */
  index: number;
  /** The option picked, or null ("I don't know" or out of time). */
  choice: string | null;
};

export type ExamBank = {
  structure: StructureItem[];
  reading: ReadingPassage[];
  listening: ListeningPassage[];
};
