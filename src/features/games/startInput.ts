import type { ContentBundle } from '@/content';
import type { CourseId } from '@/features/languages';
import type { Rng } from '@/features/quiz/rng';
import type { Deck } from '@/features/srs';

/** What every free game starts from. */
export type ArcadeInput = {
  bundle: ContentBundle;
  courseId: CourseId;
  deck: Deck;
  today: number;
  /** Words the child has reached (arcadeWords). */
  words: readonly string[];
  rng: Rng;
};
