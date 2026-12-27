import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { GapSentence } from '@/components/GapSentence';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { examBank } from '@/content/exam';
import { GAP, reviewOf, type ReviewUnit } from '@/features/exam';
import { goHome } from '@/lib/goHome';
import { loadExamMistakes } from '@/storage/exam';
import { space, stroke, useTheme } from '@/theme';

/** The wrong answers of the last exam, each with the right one (LNG-62). */
export default function LevelTestReview() {
  const { t } = useTranslation();
  const [units] = useState(() => reviewOf(examBank, loadExamMistakes()));
  if (units.length === 0) return <Redirect href="/level-test" />;
  return (
    <Screen
      footer={
        <PrimaryButton
          label={t('levelTest.review.back')}
          onPress={() => (router.canGoBack() ? router.back() : goHome())}
        />
      }
    >
      <ThemedText variant="title" accessibilityRole="header">
        {t('levelTest.review.title')}
      </ThemedText>
      <ThemedText color="textMuted">{t('levelTest.review.body')}</ThemedText>
      {units.map((unit) => (
        <Unit key={`${unit.section}:${unit.id}`} unit={unit} />
      ))}
    </Screen>
  );
}

function Unit({ unit }: { unit: ReviewUnit }) {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  // Long texts stay closed until asked for.
  const [open, setOpen] = useState(false);
  const { reading, listening } = unit;
  return (
    <View
      style={[
        styles.unit,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.md },
      ]}
    >
      <ThemedText variant="label" color="textMuted">
        {`${t(`levelTest.sections.${unit.section}`)} · ${unit.level}`}
      </ThemedText>
      {reading ? <ThemedText variant="option">{reading.title}</ThemedText> : null}
      {listening ? <ThemedText variant="option">{listening.context}</ThemedText> : null}
      {reading || listening ? (
        <SecondaryButton
          label={t(open ? 'levelTest.review.hideText' : 'levelTest.review.showText')}
          onPress={() => setOpen(!open)}
        />
      ) : null}
      {open ? reading?.paragraphs.map((p, i) => <ThemedText key={i}>{p}</ThemedText>) : null}
      {open
        ? listening?.lines.map((l, i) => (
            <ThemedText key={i}>{`${l.speaker}: ${l.text}`}</ThemedText>
          ))
        : null}
      {unit.items.map(({ question, right, choice }) => {
        const [before, after] = question.prompt.split(GAP);
        return (
          <View key={question.prompt} style={styles.item}>
            {after !== undefined ? (
              <GapSentence before={before} after={after} filled={right} />
            ) : (
              <ThemedText variant="option">{question.prompt}</ThemedText>
            )}
            <ThemedText color="textMuted">
              {choice === null
                ? t('levelTest.review.skipped')
                : `✕ ${t('levelTest.review.yours', { answer: choice })}`}
            </ThemedText>
            <ThemedText variant="option" color="accentText">
              {`✓ ${t('levelTest.review.right', { answer: right })}`}
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  unit: { gap: space.md, padding: space.lg, borderWidth: stroke.thin },
  item: { gap: space.xs },
});
