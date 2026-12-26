import { foxGrapes, lionMouse, pandas, turtleRabbit } from './level1';
import { antGrasshopper, boyWolf, theMoon, townCountryMouse } from './level2';
import { elvesShoemaker, hocaCoat, ourTeeth, uglyDuckling } from './level3';
import type { Shot, StoryScene } from './types';

export * from './types';

const SCENES: Readonly<Record<string, StoryScene>> = {
  'kid.tortoise_hare': turtleRabbit,
  'kid.lion_mouse': lionMouse,
  'kid.fox_grapes': foxGrapes,
  'kid.pandas': pandas,
  'kid.ant_grasshopper': antGrasshopper,
  'kid.boy_wolf': boyWolf,
  'kid.town_country_mouse': townCountryMouse,
  'kid.the_moon': theMoon,
  'kid.ugly_duckling': uglyDuckling,
  'kid.elves_shoemaker': elvesShoemaker,
  'kid.hoca_coat': hocaCoat,
  'kid.our_teeth': ourTeeth,
};

/** The moving picture of a story; undefined for stories with a still one. */
export function sceneOf(storyId: string): StoryScene | undefined {
  return SCENES[storyId];
}

/** The shot for a sentence: the first one before reading, the last one after the end. */
export function shotAt(scene: StoryScene, sentence: number | null, finished: boolean): Shot {
  const last = scene.shots.length - 1;
  return scene.shots[finished ? last : Math.min(Math.max(sentence ?? 0, 0), last)];
}

/** How long the voice takes for a sentence; undefined for the last one (its end is not known). */
export function sentenceSeconds(
  starts: readonly number[],
  sentence: number,
  rate = 1,
): number | undefined {
  const next = starts[sentence + 1];
  return next === undefined ? undefined : (next - starts[sentence]) / rate;
}
