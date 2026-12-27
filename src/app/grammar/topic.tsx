import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { CloseButton } from '@/components/GameChrome';
import { GrammarBadge } from '@/components/GrammarBadge';
import { CheckMark, SpeakerIcon } from '@/components/illustrations';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { findGrammarTopic } from '@/content/grammar';
import {
  boldRuns,
  GRAMMAR_LEVELS,
  hasBadge,
  isLevelOpen,
  passedLevels,
  type GrammarExample,
  type GrammarSection,
} from '@/features/grammar';
import { findCourse } from '@/features/languages';
import { useActiveProfile } from '@/features/profiles';
import { levelName } from '@/lib/levelName';
import { speak } from '@/lib/speech';
import { loadGrammar } from '@/storage/grammar';
import { dimmedOpacity, space, stroke, touchTarget, useTheme } from '@/theme';

/** A grammar topic: the lesson, then its four exam levels (LNG-49). */
export default function GrammarTopicScreen() {
  const { t } = useTranslation();
  const profile = useActiveProfile();
  const params = useLocalSearchParams<{ id?: string }>();
  const read = useCallback(
    () => (profile ? loadGrammar(profile.id, profile.courseId) : {}),
    [profile],
  );
  const [progress, setProgress] = useState(read);
  useFocusEffect(useCallback(() => setProgress(read()), [read]));

  const topic = profile ? findGrammarTopic(profile.courseId, params.id ?? '') : undefined;
  if (!profile || !topic || topic.profileType !== profile.type) return <Redirect href="/" />;
  const course = findCourse(profile.courseId)!;
  const passed = passedLevels(progress, topic.id);

  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
      </View>
      <View style={styles.titleRow}>
        <GrammarBadge
          label={topic.badge}
          earned={hasBadge(progress, topic.id)}
          passed={passed}
          size={touchTarget.mini * 1.5}
        />
        <View style={styles.grow}>
          <ThemedText variant="label" color="accentText">
            {levelName(t, topic.band)}
          </ThemedText>
          <ThemedText variant="title" accessibilityRole="header">
            {topic.title}
          </ThemedText>
        </View>
      </View>
      <ThemedText color="textMuted">{topic.summary}</ThemedText>

      {topic.sections.map((section, i) => (
        <Section key={i} section={section} onSpeak={(e) => speak(e.target, course.targetLang)} />
      ))}

      <ThemedText variant="option" accessibilityRole="header">
        {t('grammar.exams')}
      </ThemedText>
      {Array.from({ length: GRAMMAR_LEVELS }, (_, i) => i + 1).map((level) => (
        <LevelRow
          key={level}
          level={level}
          done={level <= passed}
          open={isLevelOpen(progress, topic.id, level)}
          onPress={() =>
            router.push({
              pathname: '/grammar/exam',
              params: { id: topic.id, level: String(level) },
            })
          }
        />
      ))}
    </Screen>
  );
}

function Section({
  section,
  onSpeak,
}: {
  section: GrammarSection;
  onSpeak: (e: GrammarExample) => void;
}) {
  const { t } = useTranslation();
  const { colors, radii, elevation, text, fonts } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          boxShadow: elevation.surface ?? undefined,
        },
      ]}
    >
      <ThemedText variant="option" accessibilityRole="header">
        {section.heading}
      </ThemedText>
      {/* Plain Text: bold runs are nested, which ThemedText (string only) cannot hold. */}
      <Text style={[text.body, { color: colors.text }]}>
        {boldRuns(section.body).map((run, i) =>
          run.bold ? (
            <Text key={i} style={{ fontFamily: fonts.bodyBold, color: colors.accentText }}>
              {run.text}
            </Text>
          ) : (
            run.text
          ),
        )}
      </Text>
      {section.examples.map((example, i) => (
        <PressScale
          key={i}
          accessibilityRole="button"
          accessibilityLabel={`${example.target} ${example.native}`}
          accessibilityHint={t('grammar.listen')}
          onPress={() => onSpeak(example)}
          style={[styles.example, { borderColor: colors.border, borderRadius: radii.md }]}
        >
          <SpeakerIcon on="surface" />
          <View style={styles.grow}>
            <ThemedText variant="option">{example.target}</ThemedText>
            <ThemedText color="textMuted">{example.native}</ThemedText>
          </View>
        </PressScale>
      ))}
    </View>
  );
}

function LevelRow({
  level,
  done,
  open,
  onPress,
}: {
  level: number;
  done: boolean;
  open: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const current = open && !done;
  const label = done
    ? t('grammar.levelDone', { n: level })
    : open
      ? t('grammar.levelOpen', { n: level })
      : t('grammar.levelLocked', { n: level });
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !open }}
      disabled={!open}
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: current ? colors.highlight : colors.surface,
          borderColor: current ? colors.accentText : colors.border,
          borderWidth: current ? stroke.thick : stroke.thin,
          borderRadius: radii.md,
          boxShadow: open ? (elevation.surface ?? undefined) : undefined,
          opacity: open ? 1 : dimmedOpacity,
        },
      ]}
    >
      <ThemedText variant="option" style={styles.grow}>
        {t('grammar.level', { n: level })}
      </ThemedText>
      {done ? <CheckMark /> : null}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
    gap: space.xs,
  },
  card: {
    borderWidth: stroke.thin,
    padding: space.lg,
    gap: space.md,
  },
  example: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderWidth: stroke.thin,
    minHeight: touchTarget.mini,
  },
  row: {
    minHeight: touchTarget.mini,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
  },
});
