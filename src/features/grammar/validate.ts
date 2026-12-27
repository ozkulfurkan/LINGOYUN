import { findCourse } from '@/features/languages';

import { GAP, GRAMMAR_LEVELS, QUESTIONS_PER_LEVEL } from './exam';
import type { GrammarFile } from './types';

/** Problems in grammar content, as readable strings (empty = fine). */
export function validateGrammar(files: readonly GrammarFile[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const file of files) {
    const course = findCourse(file.courseId);
    if (!course) {
      errors.push(`${file.courseId}: unknown course`);
      continue;
    }
    for (const topic of file.topics) {
      const at = topic.id || '(no id)';
      if (!topic.id.startsWith(`${topic.profileType}.`))
        errors.push(`${at}: id must start with "${topic.profileType}."`);
      if (ids.has(topic.id)) errors.push(`${at}: duplicate id`);
      ids.add(topic.id);
      if (!course.levels[topic.profileType]?.includes(topic.band))
        errors.push(`${at}: band ${topic.band} not in course scale`);
      if (!topic.title.trim() || !topic.summary.trim())
        errors.push(`${at}: title and summary needed`);
      if (!topic.badge.trim() || [...topic.badge].length > 6)
        errors.push(`${at}: badge must be 1-6 characters`);
      if (topic.sections.length === 0) errors.push(`${at}: needs at least one section`);
      topic.sections.forEach((s, i) => {
        if (!s.heading.trim() || !s.body.trim())
          errors.push(`${at}: section ${i + 1} needs heading and body`);
        if (s.examples.length === 0) errors.push(`${at}: section ${i + 1} needs examples`);
        s.examples.forEach((e, j) => {
          if (!e.target.trim() || !e.native.trim())
            errors.push(`${at}: section ${i + 1} example ${j + 1} is empty`);
        });
      });
      if (topic.levels.length !== GRAMMAR_LEVELS)
        errors.push(`${at}: needs ${GRAMMAR_LEVELS} levels`);
      topic.levels.forEach((pool, l) => {
        if (pool.length < QUESTIONS_PER_LEVEL)
          errors.push(`${at}: level ${l + 1} needs ${QUESTIONS_PER_LEVEL}+ questions`);
        pool.forEach((q, k) => {
          const where = `${at}: level ${l + 1} question ${k + 1}`;
          if (q.options.length < 2 || q.options.length > 4) errors.push(`${where}: 2-4 options`);
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length)
            errors.push(`${where}: answer out of range`);
          const norm = q.options.map((o) => o.trim().toLowerCase());
          if (new Set(norm).size !== norm.length) errors.push(`${where}: duplicate options`);
          if (norm.some((o) => !o)) errors.push(`${where}: empty option`);
          if (q.kind === 'gap' && q.prompt.split(GAP).length !== 2)
            errors.push(`${where}: gap prompt needs one ${GAP}`);
          if (q.kind !== 'correct' && !q.prompt.trim()) errors.push(`${where}: prompt needed`);
          if (q.kind === 'correct' && q.prompt.trim())
            errors.push(`${where}: "correct" questions have no prompt`);
        });
      });
    }
  }
  return errors;
}
