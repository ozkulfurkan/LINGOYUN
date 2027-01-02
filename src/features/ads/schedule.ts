import type { ProfileType } from '@/features/profiles';
import { canPlay, type Access } from '@/features/subscription';

// When a family without a subscription sees an ad (LNG-68). Few on purpose
// (Furkan: "not very often"): only after a finished game, never inside one,
// never near the lives, never at ages 2–7.

/** All numbers in one place, to tune how often ads come. */
export const AD_RULES = {
  /** Finished games before the very first ad. */
  graceGames: 5,
  /** Finished games between two ads. */
  gamesBetween: 4,
  minutesBetween: 10,
  perDay: 4,
} as const;

/** One log per device: it is the phone that shows ads, not a profile. */
export type AdLog = {
  /** Finished games ever, counted only while ads are on. */
  games: number;
  gamesSinceAd: number;
  lastAdAt: number | null;
  /** Ads shown on the local day `day`. */
  today: { day: number; count: number } | null;
};

export const EMPTY_AD_LOG: AdLog = { games: 0, gamesSinceAd: 0, lastAdAt: null, today: null };

export function parseAdLog(data: unknown): AdLog {
  if (typeof data !== 'object' || data === null) return EMPTY_AD_LOG;
  const d = data as Partial<Record<keyof AdLog, unknown>>;
  const count = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null);
  const today = (d.today ?? {}) as { day?: unknown; count?: unknown };
  const [day, shown] = [count(today.day), count(today.count)];
  return {
    games: count(d.games) ?? 0,
    gamesSinceAd: count(d.gamesSinceAd) ?? 0,
    lastAdAt: count(d.lastAdAt),
    today: day !== null && shown !== null ? { day, count: shown } : null,
  };
}

/** Ads are for families without the trial or a subscription, and never for ages 2–7. */
export function adsFor(access: Access, profileType: ProfileType): boolean {
  return !canPlay(access) && profileType !== 'mini';
}

/** A game or step was finished. */
export function noteGame(log: AdLog): AdLog {
  return { ...log, games: log.games + 1, gamesSinceAd: log.gamesSinceAd + 1 };
}

export function adDue(log: AdLog, now: number, day: number): boolean {
  if (log.games < AD_RULES.graceGames) return false;
  if (log.lastAdAt !== null) {
    if (log.gamesSinceAd < AD_RULES.gamesBetween) return false;
    const since = now - log.lastAdAt;
    // A last ad in the "future" means the clock was moved back: do not wait for it.
    if (since >= 0 && since < AD_RULES.minutesBetween * 60_000) return false;
  }
  return log.today?.day !== day || log.today.count < AD_RULES.perDay;
}

/** An ad was shown. */
export function noteAd(log: AdLog, now: number, day: number): AdLog {
  const count = log.today?.day === day ? log.today.count : 0;
  return { ...log, gamesSinceAd: 0, lastAdAt: now, today: { day, count: count + 1 } };
}
