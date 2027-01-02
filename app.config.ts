import type { ConfigContext, ExpoConfig } from 'expo/config';

// Store identity (LNG-3). Never change BUNDLE_ID once the app is in a store.
const BUNDLE_ID = 'com.ozkulfurkan.lingoyun';
// AdMob app ids (public, LNG-68). The SDK crashes at start without one, so
// Google's own sample ids stand here until Furkan's AdMob apps exist. The ad
// unit ids are in src/lib/ads.ts.
const ADMOB_IOS_APP_ID = 'ca-app-pub-3940256099942544~1458002511';
const ADMOB_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const EAS_PROJECT_ID = '3fa95618-9566-4b1b-bd92-6b7d09a0c320';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'LINGOYUN',
  slug: 'lingoyun',
  owner: 'ozkulfurkan',
  scheme: 'lingoyun',
  version: '1.0.1',
  orientation: 'portrait',
  icon: './assets/icon.png',
  // Kids profiles use a single light theme; the adult profile follows the
  // system light/dark setting, so the native UI style must be automatic.
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    // iPhone only for the first release: the layouts are not tested on iPad, and
    // an iPad app needs its own App Store screenshots. iPads still run it in
    // iPhone mode.
    supportsTablet: false,
    config: {
      // Only standard HTTPS (Apple's exemption): no export compliance question per build.
      usesNonExemptEncryption: false,
    },
  },
  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#FFE6CF',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // Children play here too: the ads SDK must not read the advertising id (LNG-68).
    blockedPermissions: [
      'com.google.android.gms.permission.AD_ID',
      'android.permission.ACCESS_ADSERVICES_AD_ID',
    ],
  },
  plugins: [
    'expo-router',
    // Uploads source maps on EAS builds; the token comes from SENTRY_AUTH_TOKEN.
    ['@sentry/react-native/expo', { organization: 'ozkulfurkan', project: 'lingoyun' }],
    [
      'expo-splash-screen',
      {
        // Clay peach of the kids theme, the first thing every family sees.
        backgroundColor: '#FFE6CF',
        image: './assets/splash-icon.png',
        imageWidth: 200,
      },
    ],
    [
      'react-native-google-mobile-ads',
      {
        iosAppId: ADMOB_IOS_APP_ID,
        androidAppId: ADMOB_ANDROID_APP_ID,
        // Nothing is measured or sent before the app starts the SDK itself,
        // which never happens during the trial or with a subscription.
        delayAppMeasurementInit: true,
        // Google's own id: lets advertisers count installs without tracking anyone.
        skAdNetworkItems: ['cstr6suwn9.skadnetwork'],
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    ...config.extra,
    eas: { projectId: EAS_PROJECT_ID },
  },
});
