/* eslint-env jest */
// Stand-in for react-native-google-mobile-ads in Jest: an ad that loads at once
// and closes when the test calls `closeAd()`.
const sdk = {
  initialize: jest.fn(async () => []),
  setRequestConfiguration: jest.fn(async () => undefined),
  setAppMuted: jest.fn(),
};
let listeners = {};
const ad = {
  addAdEventListener: jest.fn((type, listener) => {
    listeners[type] = listener;
    return () => undefined;
  }),
  load: jest.fn(() => listeners.loaded?.()),
  show: jest.fn(async () => undefined),
};

module.exports = {
  __esModule: true,
  default: () => sdk,
  sdk,
  ad,
  closeAd: () => listeners.closed?.(),
  failAd: () => listeners.error?.(new Error('no fill')),
  AdEventType: { LOADED: 'loaded', ERROR: 'error', CLOSED: 'closed' },
  AgeRestrictedTreatment: { CHILD: 'child', UNSPECIFIED: 'unspecified' },
  MaxAdContentRating: { G: 'G', PG: 'PG' },
  TestIds: { INTERSTITIAL: 'test-interstitial' },
  AdsConsentPrivacyOptionsRequirementStatus: { REQUIRED: 'REQUIRED' },
  AdsConsent: {
    requestInfoUpdate: jest.fn(async () => ({})),
    loadAndShowConsentFormIfRequired: jest.fn(async () => ({})),
    getConsentInfo: jest.fn(async () => ({
      canRequestAds: true,
      privacyOptionsRequirementStatus: 'NOT_REQUIRED',
    })),
    showPrivacyOptionsForm: jest.fn(async () => ({})),
  },
  InterstitialAd: {
    createForAdRequest: jest.fn(() => {
      listeners = {};
      return ad;
    }),
  },
};
