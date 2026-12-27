import type {
  Cefr,
  ExamBank,
  ExamMistake,
  ExamQuestion,
  ListeningPassage,
  ReadingPassage,
} from './types';

/** Wrong answers of one text, talk or single question, ready to show. */
export type ReviewUnit = {
  id: string;
  section: ExamMistake['section'];
  level: Cefr;
  reading?: ReadingPassage;
  listening?: ListeningPassage;
  items: { question: ExamQuestion; right: string; choice: string | null }[];
};

/**
 * The mistakes of an exam with their questions, in the order asked; questions
 * of one text or talk stand together. A question no longer in the bank (after
 * an app update) is left out.
 */
export function reviewOf(bank: ExamBank, mistakes: readonly ExamMistake[]): ReviewUnit[] {
  const units: ReviewUnit[] = [];
  for (const m of mistakes) {
    const single = m.section === 'structure' ? bank.structure.find((q) => q.id === m.unit) : null;
    const reading = m.section === 'reading' ? bank.reading.find((p) => p.id === m.unit) : undefined;
    const listening =
      m.section === 'listening' ? bank.listening.find((p) => p.id === m.unit) : undefined;
    const source = single ?? reading ?? listening;
    const question = single ?? (reading ?? listening)?.questions[m.index];
    if (!source || !question) continue;
    let unit = units.find((u) => u.id === m.unit && u.section === m.section);
    if (!unit) {
      unit = {
        id: m.unit,
        section: m.section,
        level: source.level,
        ...(reading ? { reading } : {}),
        ...(listening ? { listening } : {}),
        items: [],
      };
      units.push(unit);
    }
    unit.items.push({ question, right: question.options[question.answer], choice: m.choice });
  }
  return units;
}

const SECTION_NAMES: readonly unknown[] = ['structure', 'reading', 'listening'];

/** Reads stored mistakes; anything broken is dropped. */
export function parseMistakes(raw: unknown): ExamMistake[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (m): m is ExamMistake =>
      typeof m === 'object' &&
      m !== null &&
      SECTION_NAMES.includes(m.section) &&
      typeof m.unit === 'string' &&
      Number.isInteger(m.index) &&
      m.index >= 0 &&
      (m.choice === null || typeof m.choice === 'string'),
  );
}
