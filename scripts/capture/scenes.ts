import { Settings } from 'react-native';

import { localDay } from '@/features/srs/days';

// Sample families for store screenshots. Copied into the app only on the CI
// machine that takes them (scripts/capture/patch.mjs), never into a store build.
const today = localDay(new Date());
const now = Date.now();
const C = 'tr-en';

const profile = (type: string, nickname: string, level: string | null, extra = {}) => ({
  'profiles.v1': {
    activeId: 'p1',
    profiles: [
      {
        id: 'p1',
        nickname,
        type,
        courseId: C,
        courses: { [C]: { level } },
        createdAt: now - 20 * 86_400_000,
        ...extra,
      },
    ],
  },
});
const trial = {
  'subscription.v1': { entitlement: null, storeTrialAt: now - 3_600_000, checkedAt: now },
};
const progress = (count: number, gems: number) => ({
  'progress.v1.p1': {
    xp: gems * 9,
    gems,
    streak: { count, best: count, lastDay: today, freezes: 1 },
    stats: { sessions: 24, perfectSessions: 6, goodAnswers: 210, bestStreak: count, wordsLearned: 60, levelUps: 0 },
    badges: [],
  },
});
const path = (themeIndex: number, stepIndex: number, difficulty = 2) => ({
  [`path.v1.p1.${C}`]: { themeIndex, stepIndex, lastMistakes: [], difficulty, perfectRun: 0 },
});

const ANIMALS =
  'cat dog bird fish cow horse sheep chicken duck rabbit lion elephant monkey tiger bear giraffe zebra frog turtle snake bee butterfly';
const mini = {
  ...trial,
  ...progress(5, 86),
  [`topics.v1.p1.${C}`]: {
    chosen: ['animals', 'numbers', 'produce', 'vehicles', 'colors', 'toys'],
    progress: {
      animals: { done: 2, met: [] },
      numbers: { done: 1, met: [] },
      produce: { done: 3, met: [] },
      colors: { done: 4, met: [] },
      vehicles: { done: 1, met: [] },
    },
  },
  'stickers.v1.p1': {
    owned: Object.fromEntries(ANIMALS.split(' ').map((a) => [`animal.${a}`, today])),
  },
};

const FAMILIES: Record<string, Record<string, unknown>> = {
  mini: { ...mini, ...profile('mini', 'Ada', null) },
  reader: { ...mini, ...profile('mini', 'Ada', null, { reads: true }) },
  kid: { ...trial, ...progress(7, 148), ...path(5, 2), ...profile('kid', 'Deniz', 'L1') },
  adult: { ...trial, ...progress(12, 236), ...path(5, 2), ...profile('adult', 'Ece', 'A1') },
  // Before the free trial: the plans screen a new family sees.
  fresh: { ...profile('adult', 'Ece', 'A1') },
};

type Store = { clearAll(): void; set(key: string, value: string): void };

export const captureRoute: string | undefined = Settings.get('captureRoute');
export const realStore = Settings.get('captureFamily') === 'fresh';

export function seedFamily(storage: Store): void {
  const family = FAMILIES[Settings.get('captureFamily')];
  if (!family) return;
  storage.clearAll();
  for (const [key, value] of Object.entries(family)) storage.set(key, JSON.stringify(value));
}
