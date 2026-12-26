import { CEFR, type ExamBank, type ExamQuestion } from './types';

export const GAP = '___';

function checkQuestion(q: ExamQuestion, where: string, errors: string[], gap: boolean) {
  if (!q.prompt.trim()) errors.push(`${where}: prompt needed`);
  if (q.options.length < 3 || q.options.length > 4) errors.push(`${where}: 3-4 options`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) {
    errors.push(`${where}: answer out of range`);
  }
  const norm = q.options.map((o) => o.trim().toLowerCase());
  if (norm.some((o) => !o)) errors.push(`${where}: empty option`);
  if (new Set(norm).size !== norm.length) errors.push(`${where}: duplicate options`);
  if (gap && q.prompt.includes(GAP) && q.prompt.split(GAP).length !== 2) {
    errors.push(`${where}: at most one ${GAP}`);
  }
  if (q.shift !== undefined && (q.shift < -0.5 || q.shift > 0.5))
    errors.push(`${where}: shift -0.5…0.5`);
}

/** Problems in the exam bank as readable strings (empty = fine). */
export function validateExamBank(bank: ExamBank): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const id = (value: string, where: string) => {
    if (!value.trim()) errors.push(`${where}: id needed`);
    if (ids.has(value)) errors.push(`${value}: duplicate id`);
    ids.add(value);
  };
  const level = (value: string, where: string) => {
    if (!(CEFR as readonly string[]).includes(value)) errors.push(`${where}: level ${value}`);
  };
  for (const item of bank.structure) {
    id(item.id, 'structure');
    level(item.level, item.id);
    if (!item.skill.trim()) errors.push(`${item.id}: skill needed`);
    checkQuestion(item, item.id, errors, true);
  }
  for (const p of bank.reading) {
    id(p.id, 'reading');
    level(p.level, p.id);
    if (!p.title.trim() || p.paragraphs.length === 0) errors.push(`${p.id}: title and text needed`);
    if (p.questions.length < 3 || p.questions.length > 5) errors.push(`${p.id}: 3-5 questions`);
    p.questions.forEach((q, i) => checkQuestion(q, `${p.id} q${i + 1}`, errors, false));
  }
  for (const p of bank.listening) {
    id(p.id, 'listening');
    level(p.level, p.id);
    if (!p.context.trim() || p.lines.length === 0) errors.push(`${p.id}: context and lines needed`);
    if (p.lines.some((l) => !l.text.trim() || !l.speaker.trim()))
      errors.push(`${p.id}: empty line`);
    if (p.questions.length < 2 || p.questions.length > 4) errors.push(`${p.id}: 2-4 questions`);
    p.questions.forEach((q, i) => checkQuestion(q, `${p.id} q${i + 1}`, errors, false));
  }
  return errors;
}
