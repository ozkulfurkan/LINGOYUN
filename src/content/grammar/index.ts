// Grammar lessons and exams (LNG-49). Metro needs static imports: every file
// is listed here. JSON is typed loosely; grammar.test.ts checks the shape.
import type { GrammarFile, GrammarTopic } from '@/features/grammar/types';
import type { LeveledProfileType } from '@/features/languages';

import adultA1 from './tr-en-adult-a1.json';
import adultA2 from './tr-en-adult-a2.json';
import adultB from './tr-en-adult-b.json';
import kid from './tr-en-kid.json';

export const grammarFiles: readonly GrammarFile[] = [
  adultA1,
  adultA2,
  adultB,
  kid,
] as unknown as GrammarFile[];

/** Topics of a course and profile type, in file order. */
export function grammarTopics(courseId: string, profileType: LeveledProfileType): GrammarTopic[] {
  return grammarFiles
    .filter((f) => f.courseId === courseId)
    .flatMap((f) => f.topics)
    .filter((t) => t.profileType === profileType);
}

export function findGrammarTopic(courseId: string, id: string): GrammarTopic | undefined {
  return grammarFiles
    .filter((f) => f.courseId === courseId)
    .flatMap((f) => f.topics)
    .find((t) => t.id === id);
}
