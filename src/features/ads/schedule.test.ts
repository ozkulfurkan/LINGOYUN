import {
  AD_RULES,
  adDue,
  adsFor,
  EMPTY_AD_LOG,
  noteAd,
  noteGame,
  parseAdLog,
  type AdLog,
} from './schedule';

const MINUTE = 60_000;
const NOW = 1_800_000_000_000;
const play = (log: AdLog, games: number) =>
  Array.from({ length: games }).reduce<AdLog>((l) => noteGame(l), log);

describe('who sees ads', () => {
  const ended = { kind: 'trialEnded', endedAt: 0 } as const;
  const trial = { kind: 'trial', endsAt: NOW, daysLeft: 3, endingSoon: false } as const;
  const member = { kind: 'subscribed', expiresAt: null, willRenew: true } as const;

  it('shows none in the free trial or with a subscription', () => {
    for (const type of ['mini', 'kid', 'adult'] as const) {
      expect(adsFor(trial, type)).toBe(false);
      expect(adsFor(member, type)).toBe(false);
    }
  });

  it('shows them without a plan, but never at ages 2–7', () => {
    for (const access of [ended, { kind: 'notStarted' } as const]) {
      expect(adsFor(access, 'adult')).toBe(true);
      expect(adsFor(access, 'kid')).toBe(true);
      expect(adsFor(access, 'mini')).toBe(false);
    }
  });
});

describe('how often', () => {
  it('leaves the first games alone', () => {
    expect(adDue(play(EMPTY_AD_LOG, AD_RULES.graceGames - 1), NOW, 1)).toBe(false);
    expect(adDue(play(EMPTY_AD_LOG, AD_RULES.graceGames), NOW, 1)).toBe(true);
  });

  it('needs both enough games and enough minutes after an ad', () => {
    const shown = noteAd(play(EMPTY_AD_LOG, 5), NOW, 1);
    const later = NOW + AD_RULES.minutesBetween * MINUTE;
    expect(adDue(play(shown, AD_RULES.gamesBetween), NOW + MINUTE, 1)).toBe(false);
    expect(adDue(play(shown, AD_RULES.gamesBetween - 1), later, 1)).toBe(false);
    expect(adDue(play(shown, AD_RULES.gamesBetween), later, 1)).toBe(true);
  });

  it('stops for the day at the limit and starts again the next day', () => {
    let log = play(EMPTY_AD_LOG, 5);
    let now = NOW;
    for (let i = 0; i < AD_RULES.perDay; i++) {
      expect(adDue(log, now, 1)).toBe(true);
      log = play(noteAd(log, now, 1), 10);
      now += 60 * MINUTE;
    }
    expect(adDue(log, now, 1)).toBe(false);
    expect(adDue(log, now, 2)).toBe(true);
  });

  it('a whole day of play shows only a few', () => {
    let log = EMPTY_AD_LOG;
    let ads = 0;
    // 60 games of three minutes each.
    for (let i = 0; i < 60; i++) {
      log = noteGame(log);
      const now = NOW + i * 3 * MINUTE;
      if (!adDue(log, now, 1)) continue;
      ads++;
      log = noteAd(log, now, 1);
    }
    expect(ads).toBe(AD_RULES.perDay);
  });

  it('does not wait for a last ad in the future (clock moved back)', () => {
    const shown = play(noteAd(play(EMPTY_AD_LOG, 5), NOW, 1), 4);
    expect(adDue(shown, NOW - 1000 * MINUTE, 0)).toBe(true);
  });

  it('reads stored logs and ignores broken ones', () => {
    const log = noteAd(play(EMPTY_AD_LOG, 7), NOW, 3);
    expect(parseAdLog(JSON.parse(JSON.stringify(log)))).toEqual(log);
    expect(parseAdLog(null)).toEqual(EMPTY_AD_LOG);
    expect(parseAdLog({ games: 'x', gamesSinceAd: -2, today: { day: 1 } })).toEqual(EMPTY_AD_LOG);
  });
});
