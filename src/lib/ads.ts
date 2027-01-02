import { Platform } from 'react-native';
import mobileAds, {
  AdEventType,
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  AgeRestrictedTreatment,
  InterstitialAd,
  MaxAdContentRating,
  TestIds,
} from 'react-native-google-mobile-ads';

import { adDue, adsFor, noteAd, noteGame } from '@/features/ads';
import type { ProfileType } from '@/features/profiles';
import { localDay } from '@/features/srs';
import { loadAdLog, saveAdLog } from '@/storage/ads';

import { currentAccess } from './purchases';

/**
 * AdMob units (LNG-68): one full-screen ad per platform. Unit ids are public.
 * Empty until Furkan creates them in AdMob; a store build without an id asks
 * for no ads at all. The matching app ids are in app.config.ts.
 */
const AD_UNITS: Partial<Record<typeof Platform.OS, string>> = {
  // ios: 'ca-app-pub-…/…',
  // android: 'ca-app-pub-…/…',
};

/** Google does not serve an ad more than an hour after it was loaded. */
const FRESH_MS = 55 * 60_000;

/** Development builds only ever ask for Google's test ad (real ones would break its rules). */
function unitId(): string | null {
  return __DEV__ ? TestIds.INTERSTITIAL : (AD_UNITS[Platform.OS] ?? null);
}

type Player = 'kid' | 'adult';
type Held = { ad: InterstitialAd; player: Player; at: number; loaded: boolean };

let held: Held | null = null;
let setUp: { player: Player; done: Promise<boolean> } | null = null;

/**
 * Consent, then the rules for this player, then the SDK: in that order, because
 * the SDK may already fetch ads while it starts. Every request is
 * non-personalised; a child's requests also carry the child tag (COPPA, GDPR-K)
 * and only bring ads rated for everyone.
 */
async function prepareSdk(player: Player): Promise<boolean> {
  const child = player === 'kid';
  // In Europe Google's form asks for consent. A child is never asked: with the
  // under-age tag there is no form.
  await AdsConsent.requestInfoUpdate({ tagForUnderAgeOfConsent: child });
  if (!child) await AdsConsent.loadAndShowConsentFormIfRequired();
  if (!(await AdsConsent.getConsentInfo()).canRequestAds) return false;
  await mobileAds().setRequestConfiguration({
    ageRestrictedTreatment: child
      ? AgeRestrictedTreatment.CHILD
      : AgeRestrictedTreatment.UNSPECIFIED,
    maxAdContentRating: child ? MaxAdContentRating.G : MaxAdContentRating.PG,
    publisherPrivacyPersonalizationState: 'disabled',
  });
  await mobileAds().initialize();
  // An ad must not talk over the lesson or startle anyone.
  mobileAds().setAppMuted(true);
  return true;
}

function load(player: Player, unit: string): void {
  const ad = InterstitialAd.createForAdRequest(unit, { requestNonPersonalizedAdsOnly: true });
  const mine: Held = { ad, player, at: Date.now(), loaded: false };
  held = mine;
  ad.addAdEventListener(AdEventType.LOADED, () => {
    mine.loaded = true;
    mine.at = Date.now();
  });
  // No ad to show or no connection: nothing to tell the player.
  ad.addAdEventListener(AdEventType.ERROR, () => {
    if (held === mine) held = null;
  });
  ad.load();
}

const fits = (h: Held | null, player: Player): h is Held =>
  h !== null && h.player === player && Date.now() - h.at < FRESH_MS;

/**
 * Loads an ad when the next finished game may end with one. Families on the
 * trial or a subscription, and ages 2–7, never reach Google at all.
 */
export async function prepareAd(profileType: ProfileType): Promise<void> {
  const unit = unitId();
  if (!unit || profileType === 'mini' || !adsFor(currentAccess(), profileType)) return;
  if (!adDue(noteGame(loadAdLog()), Date.now(), localDay(new Date()))) return;
  if (fits(held, profileType)) return;
  try {
    if (setUp?.player !== profileType) {
      // After the other player's setup, never beside it: whichever ends last
      // decides the rules, and a child must not get an adult's.
      const before = setUp?.done.catch(() => false) ?? Promise.resolve(false);
      setUp = { player: profileType, done: before.then(() => prepareSdk(profileType)) };
    }
    const mine = setUp;
    if (!(await mine.done) || setUp !== mine || fits(held, profileType)) return;
    load(profileType, unit);
  } catch {
    // Offline or the SDK failed: try again after the next game.
    setUp = null;
  }
}

/** A game was finished: counts towards the next ad. */
export function countGame(profileType: ProfileType): void {
  if (adsFor(currentAccess(), profileType)) saveAdLog(noteGame(loadAdLog()));
}

/**
 * Runs `then`, after an ad when one is due and ready. It never waits for an ad
 * to load, and `then` always runs exactly once.
 */
export function afterAd(profileType: ProfileType, then: () => void): void {
  const now = Date.now();
  const day = localDay(new Date(now));
  const log = loadAdLog();
  const ad = held;
  if (
    profileType === 'mini' ||
    !adsFor(currentAccess(), profileType) ||
    !adDue(log, now, day) ||
    !fits(ad, profileType) ||
    !ad.loaded
  ) {
    return then();
  }
  held = null;
  let left = false;
  const leave = () => {
    if (left) return;
    left = true;
    then();
  };
  ad.ad.addAdEventListener(AdEventType.CLOSED, leave);
  ad.ad.addAdEventListener(AdEventType.ERROR, leave);
  saveAdLog(noteAd(log, now, day));
  ad.ad.show().catch(leave);
}

/** Whether this grown-up must be able to change their ad consent later (Europe). */
export async function adPrivacyRequired(profileType: ProfileType): Promise<boolean> {
  // Only adults are asked for consent, so only they can have something to change.
  if (!unitId() || profileType !== 'adult' || !adsFor(currentAccess(), profileType)) return false;
  try {
    await AdsConsent.requestInfoUpdate({ tagForUnderAgeOfConsent: false });
    const info = await AdsConsent.getConsentInfo();
    return (
      info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
    );
  } catch {
    return false;
  }
}

export async function showAdPrivacy(): Promise<void> {
  try {
    await AdsConsent.showPrivacyOptionsForm();
  } catch {
    // Offline: the button can be pressed again.
  }
}
