// Recorded stories (LNG-54, scripts/story-voices.py). Metro needs static
// requires: a new recording gets one line here.
import type { Narration } from '@/lib/speech';

import timings from './timings.json';

const SOURCES: Readonly<Record<string, number>> = {
  'adult.crow_pitcher': require('../../../assets/audio/stories/adult.crow_pitcher.m4a'),
  'adult.hoca_pot': require('../../../assets/audio/stories/adult.hoca_pot.m4a'),
  'adult.why_we_sleep': require('../../../assets/audio/stories/adult.why_we_sleep.m4a'),
  'adult.bosphorus': require('../../../assets/audio/stories/adult.bosphorus.m4a'),
  'adult.north_wind_sun': require('../../../assets/audio/stories/adult.north_wind_sun.m4a'),
  'adult.hoca_lost_ring': require('../../../assets/audio/stories/adult.hoca_lost_ring.m4a'),
  'adult.coffee': require('../../../assets/audio/stories/adult.coffee.m4a'),
  'adult.how_bees_talk': require('../../../assets/audio/stories/adult.how_bees_talk.m4a'),
  'adult.emperors_new_clothes': require('../../../assets/audio/stories/adult.emperors_new_clothes.m4a'),
  'adult.golden_goose': require('../../../assets/audio/stories/adult.golden_goose.m4a'),
  'adult.history_of_paper': require('../../../assets/audio/stories/adult.history_of_paper.m4a'),
  'adult.volcanoes': require('../../../assets/audio/stories/adult.volcanoes.m4a'),
  'adult.fisherman_wife': require('../../../assets/audio/stories/adult.fisherman_wife.m4a'),
  'adult.plastic_ocean': require('../../../assets/audio/stories/adult.plastic_ocean.m4a'),
  'adult.brain_habits': require('../../../assets/audio/stories/adult.brain_habits.m4a'),
  'adult.silk_road': require('../../../assets/audio/stories/adult.silk_road.m4a'),
};

/** The recording of a story, or null when the phone has to read it. */
export function narrationOf(storyId: string): Narration | null {
  if (!Object.hasOwn(SOURCES, storyId) || !Object.hasOwn(timings, storyId)) return null;
  return { source: SOURCES[storyId], starts: timings[storyId as keyof typeof timings].starts };
}
