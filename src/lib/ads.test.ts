/* eslint-disable @typescript-eslint/no-require-imports -- each test needs its own copy of the service */
import { EMPTY_AD_LOG } from '@/features/ads';

type Sdk = typeof import('react-native-google-mobile-ads') & {
  sdk: Record<'initialize' | 'setRequestConfiguration' | 'setAppMuted', jest.Mock>;
  ad: Record<'load' | 'show', jest.Mock>;
  closeAd: () => void;
};

/** Fresh modules per test: the service holds the loaded ad. */
function fresh() {
  jest.resetModules();
  return {
    google: require('react-native-google-mobile-ads') as Sdk,
    ads: require('./ads') as typeof import('./ads'),
    log: require('@/storage/ads') as typeof import('@/storage/ads'),
    access: require('../../test-support/access') as typeof import('../../test-support/access'),
  };
}

const almostDue = { ...EMPTY_AD_LOG, games: 4, gamesSinceAd: 4 };

describe('ads for families without a plan', () => {
  let google: Sdk;
  let ads: typeof import('./ads');
  let log: typeof import('@/storage/ads');
  let access: typeof import('../../test-support/access');

  beforeEach(() => {
    ({ google, ads, log, access } = fresh());
    access.clearTestAccess();
    log.saveAdLog(almostDue);
  });

  it('shows a loaded ad after the game, then moves on once', async () => {
    await ads.prepareAd('adult');
    ads.countGame('adult');
    const next = jest.fn();
    ads.afterAd('adult', next);
    expect(google.ad.show).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
    google.closeAd();
    google.closeAd();
    expect(next).toHaveBeenCalledTimes(1);
    expect(log.loadAdLog()).toMatchObject({ gamesSinceAd: 0, today: { count: 1 } });
  });

  it('never talks to Google during the trial or for ages 2–7', async () => {
    await ads.prepareAd('mini');
    access.startTestTrial();
    await ads.prepareAd('adult');
    ads.countGame('adult');
    expect(google.sdk.initialize).not.toHaveBeenCalled();
    expect(google.AdsConsent.requestInfoUpdate).not.toHaveBeenCalled();
    expect(log.loadAdLog()).toEqual(almostDue);
    const next = jest.fn();
    ads.afterAd('adult', next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('asks for child-safe, non-personalised ads on a child profile, without a consent form', async () => {
    await ads.prepareAd('kid');
    expect(google.AdsConsent.requestInfoUpdate).toHaveBeenCalledWith({
      tagForUnderAgeOfConsent: true,
    });
    expect(google.AdsConsent.loadAndShowConsentFormIfRequired).not.toHaveBeenCalled();
    expect(google.sdk.setRequestConfiguration).toHaveBeenCalledWith({
      ageRestrictedTreatment: 'child',
      maxAdContentRating: 'G',
      publisherPrivacyPersonalizationState: 'disabled',
    });
    expect(google.InterstitialAd.createForAdRequest).toHaveBeenCalledWith('test-interstitial', {
      requestNonPersonalizedAdsOnly: true,
    });
  });

  it("does not show a child an ad that was loaded for an adult's profile", async () => {
    await ads.prepareAd('adult');
    ads.countGame('kid');
    const next = jest.fn();
    ads.afterAd('kid', next);
    expect(google.ad.show).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('asks for no ads when consent does not allow them', async () => {
    jest
      .mocked(google.AdsConsent.getConsentInfo)
      .mockResolvedValueOnce({ canRequestAds: false } as never);
    await ads.prepareAd('adult');
    expect(google.sdk.initialize).not.toHaveBeenCalled();
    expect(google.InterstitialAd.createForAdRequest).not.toHaveBeenCalled();
  });

  it('never holds anyone up: no ad, no connection or a failed show just moves on', async () => {
    const next = jest.fn();
    ads.countGame('adult');
    ads.afterAd('adult', next);
    expect(next).toHaveBeenCalledTimes(1);

    jest.mocked(google.AdsConsent.requestInfoUpdate).mockRejectedValueOnce(new Error('offline'));
    await ads.prepareAd('adult');
    ads.afterAd('adult', next);
    expect(next).toHaveBeenCalledTimes(2);

    await ads.prepareAd('adult');
    google.ad.show.mockRejectedValueOnce(new Error('not ready'));
    ads.afterAd('adult', next);
    await Promise.resolve();
    await Promise.resolve();
    expect(next).toHaveBeenCalledTimes(3);
  });
});
