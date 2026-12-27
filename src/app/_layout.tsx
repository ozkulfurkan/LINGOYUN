import '@/i18n';

import * as Sentry from '@sentry/react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppStack } from '@/components/AppStack';
import { ErrorScreen } from '@/components/ErrorScreen';
import { useActiveProfile } from '@/features/profiles';
import { ANONYMOUS_USER, buildSentryOptions } from '@/lib/monitoring';
import { useChildBackLock } from '@/lib/useChildBackLock';
import { useWordWidget } from '@/lib/useWordWidget';
import { FONT_ASSETS, ThemeProvider, useTheme } from '@/theme';

Sentry.init(buildSentryOptions({ dsn: process.env.EXPO_PUBLIC_SENTRY_DSN, isDev: __DEV__ }));
Sentry.setUser(ANONYMOUS_USER);

// Reports render errors in any route to Sentry, then shows a friendly screen with a way back.
export const ErrorBoundary = Sentry.wrapExpoRouterErrorBoundary(ErrorScreen);

// Keep the native splash screen up until the fonts are ready, so no screen
// ever renders in a fallback font.
void SplashScreen.preventAutoHideAsync();

function ThemedStack() {
  const theme = useTheme();
  useChildBackLock();
  useWordWidget();
  return (
    <>
      <AppStack />
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  const activeProfile = useActiveProfile();
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  // Before any profile exists (first launch), the kids theme is used.
  return (
    <ThemeProvider profileType={activeProfile?.type ?? null}>
      <ThemedStack />
    </ThemeProvider>
  );
}

export default Sentry.wrap(RootLayout);
