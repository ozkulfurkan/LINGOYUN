import { type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { goHome } from '@/lib/goHome';
import { stopSpeaking } from '@/lib/speech';
import { space, useTheme } from '@/theme';

import { RiverHero } from './illustrations';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';
import { ThemedText } from './ThemedText';

/**
 * Shown when a screen crashes while rendering, instead of Expo's technical
 * English one: a child may be holding the phone. It uses few parts on purpose,
 * so that the thing that broke is unlikely to break it as well.
 */
export function ErrorScreen({ retry }: Pick<ErrorBoundaryProps, 'retry'>) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  useEffect(() => {
    stopSpeaking();
    // The error may have come before the first screen: never leave the splash up.
    void SplashScreen.hideAsync();
  }, []);
  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <RiverHero />
      <View style={styles.body}>
        <ThemedText variant="title" accessibilityRole="header">
          {t('error.title')}
        </ThemedText>
        <ThemedText>{t('error.body')}</ThemedText>
        <PrimaryButton label={t('error.retry')} onPress={() => void retry()} />
        <SecondaryButton
          label={t('error.home')}
          onPress={() => {
            goHome();
            void retry();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
  body: {
    gap: space.lg,
    padding: space.xl,
  },
});
