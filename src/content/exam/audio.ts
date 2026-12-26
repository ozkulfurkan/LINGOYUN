// Recorded exam talks (LNG-54, scripts/story-voices.py). Metro needs static
// requires: a new recording gets one line here.
import type { Narration } from '@/lib/speech';

import timings from './timings.json';

const SOURCES: Readonly<Record<string, number>> = {
  'l.A1.1': require('../../../assets/audio/exam/l.A1.1.m4a'),
  'l.A1.2': require('../../../assets/audio/exam/l.A1.2.m4a'),
  'l.A1.3': require('../../../assets/audio/exam/l.A1.3.m4a'),
  'l.A2.1': require('../../../assets/audio/exam/l.A2.1.m4a'),
  'l.A2.2': require('../../../assets/audio/exam/l.A2.2.m4a'),
  'l.A2.3': require('../../../assets/audio/exam/l.A2.3.m4a'),
  'l.B1.1': require('../../../assets/audio/exam/l.B1.1.m4a'),
  'l.B1.2': require('../../../assets/audio/exam/l.B1.2.m4a'),
  'l.B1.3': require('../../../assets/audio/exam/l.B1.3.m4a'),
  'l.B2.1': require('../../../assets/audio/exam/l.B2.1.m4a'),
  'l.B2.2': require('../../../assets/audio/exam/l.B2.2.m4a'),
  'l.B2.3': require('../../../assets/audio/exam/l.B2.3.m4a'),
  'l.C1.1': require('../../../assets/audio/exam/l.C1.1.m4a'),
  'l.C1.2': require('../../../assets/audio/exam/l.C1.2.m4a'),
  'l.C1.3': require('../../../assets/audio/exam/l.C1.3.m4a'),
  'l.C2.1': require('../../../assets/audio/exam/l.C2.1.m4a'),
  'l.C2.2': require('../../../assets/audio/exam/l.C2.2.m4a'),
  'l.C2.3': require('../../../assets/audio/exam/l.C2.3.m4a'),
};

/** The recording of a talk, or null when the phone has to read it. */
export function talkNarration(talkId: string): Narration | null {
  if (!Object.hasOwn(SOURCES, talkId) || !Object.hasOwn(timings, talkId)) return null;
  return { source: SOURCES[talkId], starts: timings[talkId as keyof typeof timings].starts };
}
