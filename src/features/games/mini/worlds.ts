import type { ContentBundle } from '@/content';
import type { CourseId } from '@/features/languages';

/** Every topic is played in this many stages, easy words first (LNG-58). */
export const STAGE_COUNT = 4;

/** A topic of ages 2–7 (`mini.*` unit), e.g. animals. */
export type MiniWorld = {
  /** Topic key, the part after `mini.` (also the i18n key under `mini.worlds`). */
  id: string;
  /** Concepts of the topic, in course order (easy first); every one has a picture. */
  concepts: string[];
  /** The same concepts cut into the four stages that teach them. */
  stages: string[][];
  /** Image id shown on the topic's card: its first word. */
  cover: string;
};

/** Cuts a topic's words into stages; without sizes into even parts, the first ones larger. */
export function cutStages(concepts: readonly string[], sizes?: readonly number[]): string[][] {
  const even = (i: number) =>
    Math.floor(concepts.length / STAGE_COUNT) + (i < concepts.length % STAGE_COUNT ? 1 : 0);
  let from = 0;
  return Array.from({ length: STAGE_COUNT }, (_, i) => {
    const start = from;
    from += sizes?.[i] ?? even(i);
    return concepts.slice(start, from);
  });
}

/** The topics of a course for ages 2–7, in course order. */
export function miniWorlds(bundle: ContentBundle, courseId: CourseId): MiniWorld[] {
  const course = bundle.courses.find((c) => c.id === courseId);
  const images = new Map(bundle.concepts.map((c) => [c.id, c.image]));
  return (course?.units ?? [])
    .filter((u) => u.profileType === 'mini' && !u.theme && u.concepts.length > 0)
    .map((u) => ({
      id: u.id.replace(/^mini\./, ''),
      // The validator makes sure every mini concept has a picture.
      concepts: u.concepts,
      stages: cutStages(u.concepts, u.stageSizes),
      cover: images.get(u.concepts[0]) ?? '',
    }));
}

export function findWorld(
  bundle: ContentBundle,
  courseId: CourseId,
  id: string,
): MiniWorld | undefined {
  return miniWorlds(bundle, courseId).find((w) => w.id === id);
}

/** Words a stage plays with: its own and those of the stages before it. */
export function stagePool(world: Pick<MiniWorld, 'stages'>, stage: number): string[] {
  return world.stages.slice(0, stage).flat();
}
