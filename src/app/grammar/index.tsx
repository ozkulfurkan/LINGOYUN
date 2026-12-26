import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { CloseButton } from '@/components/GameChrome';
import { GrammarBadge } from '@/components/GrammarBadge';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { grammarTopics } from '@/content/grammar';
import {
  badgeCount,
  passedLevels,
  topicsByBand,
  topicState,
  type GrammarTopic,
} from '@/features/grammar';
import { findCourse } from '@/features/languages';
import { useActiveProfile } from '@/features/profiles';
import { levelName } from '@/lib/levelName';
import { loadGrammar } from '@/storage/grammar';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/** Every grammar topic of the profile, by level, with its badge (LNG-49). */
export default function GrammarScreen() {
  const { t } = useTranslation();
  const profile = useActiveProfile();
  const type = profile?.type === 'mini' ? null : (profile?.type ?? null);
  const read = useCallback(
    () => (profile ? loadGrammar(profile.id, profile.courseId) : {}),
    [profile],
  );
  const [progress, setProgress] = useState(read);
  useFocusEffect(useCallback(() => setProgress(read()), [read]));

  if (!profile || !type) return <Redirect href="/" />;
  const topics = grammarTopics(profile.courseId, type);
  const scale = findCourse(profile.courseId)?.levels[type] ?? [];

  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
      </View>
      <ThemedText variant="title" accessibilityRole="header">
        {t('grammar.title')}
      </ThemedText>
      <ThemedText color="textMuted">
        {t('grammar.badges', { count: badgeCount(progress, topics), total: topics.length })}
      </ThemedText>
      {topicsByBand(topics, scale).map((group) => (
        <View key={group.band} style={styles.group}>
          <ThemedText variant="label" color="accentText" accessibilityRole="header">
            {levelName(t, group.band)}
          </ThemedText>
          {group.topics.map((topic) => (
            <TopicRow
              key={topic.id}
              topic={topic}
              passed={passedLevels(progress, topic.id)}
              state={topicState(progress, topic.id)}
            />
          ))}
        </View>
      ))}
    </Screen>
  );
}

function TopicRow({
  topic,
  passed,
  state,
}: {
  topic: GrammarTopic;
  passed: number;
  state: ReturnType<typeof topicState>;
}) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const status =
    state === 'badge'
      ? t('grammar.badge')
      : state === 'started'
        ? t('grammar.started', { passed })
        : t('grammar.new');
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={`${topic.title}, ${status}`}
      onPress={() => router.push({ pathname: '/grammar/topic', params: { id: topic.id } })}
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: stroke.thin,
          borderRadius: radii.md,
          boxShadow: elevation.surface ?? undefined,
        },
      ]}
    >
      <GrammarBadge label={topic.badge} earned={state === 'badge'} passed={passed} />
      <View style={styles.grow}>
        <ThemedText variant="option">{topic.title}</ThemedText>
        <ThemedText color="textMuted">{status}</ThemedText>
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
  },
  group: {
    gap: space.md,
  },
  row: {
    minHeight: touchTarget.mini,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
  },
  grow: {
    flex: 1,
    gap: space.xs,
  },
});
