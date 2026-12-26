import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { CloseButton } from '@/components/GameChrome';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { PLAN, SECTIONS } from '@/features/exam';
import { loadExamMistakes, loadExamRecord } from '@/storage/exam';
import { space, stroke, useTheme } from '@/theme';

/** Intro of the free proficiency test: what it has, how long, the rules (LNG-52). */
export default function LevelTestIntro() {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  const last = loadExamRecord();
  const mistakes = loadExamMistakes().length;
  return (
    <Screen
      footer={
        <PrimaryButton
          label={t('levelTest.start')}
          onPress={() => router.push('/level-test/run')}
        />
      }
    >
      <View style={styles.header}>
        <CloseButton />
      </View>
      <ThemedText variant="title" accessibilityRole="header">
        {t('levelTest.title')}
      </ThemedText>
      <ThemedText color="textMuted">{t('levelTest.body')}</ThemedText>
      <View style={styles.list}>
        {SECTIONS.map((section, i) => (
          <View
            key={section}
            style={[
              styles.row,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.md,
              },
            ]}
          >
            <ThemedText variant="word" color="accentText">
              {String(i + 1)}
            </ThemedText>
            <View style={styles.grow}>
              <ThemedText variant="option">{t(`levelTest.sections.${section}`)}</ThemedText>
              <ThemedText color="textMuted">
                {t(`levelTest.plan.${section}`, {
                  count: PLAN[section].units,
                  minutes: PLAN[section].minutes,
                })}
              </ThemedText>
            </View>
          </View>
        ))}
      </View>
      <ThemedText variant="option">{t('levelTest.rules.title')}</ThemedText>
      {(['quiet', 'noBack', 'dontKnow', 'clock', 'free'] as const).map((rule) => (
        <ThemedText key={rule}>{`• ${t(`levelTest.rules.${rule}`)}`}</ThemedText>
      ))}
      {last ? (
        <ThemedText variant="label" color="accentText">
          {t('levelTest.last', { level: last.level, score: last.score })}
        </ThemedText>
      ) : null}
      {last && mistakes > 0 ? (
        <SecondaryButton
          label={t('levelTest.review.open', { count: mistakes })}
          onPress={() => router.push('/level-test/review')}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row' },
  list: { gap: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.lg,
    borderWidth: stroke.thin,
  },
  grow: { flex: 1 },
});
