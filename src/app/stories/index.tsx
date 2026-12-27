import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { StoryArt } from '@/components/art/StoryArt';
import { CloseButton } from '@/components/GameChrome';
import { CheckMark } from '@/components/illustrations';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { storiesFor } from '@/content/stories';
import { findCourse } from '@/features/languages';
import { useActiveProfile } from '@/features/profiles';
import { storySentences, type Story, type StoryKind } from '@/features/stories';
import { levelName } from '@/lib/levelName';
import { loadReadStories } from '@/storage/stories';
import { space, stroke, touchTarget, useTheme } from '@/theme';

type Filter = 'all' | StoryKind;
const FILTERS: readonly Filter[] = ['all', 'tale', 'article'];

/** Graded tales and articles of the profile, by level (LNG-50). */
export default function StoriesScreen() {
  const { t } = useTranslation();
  const profile = useActiveProfile();
  const [filter, setFilter] = useState<Filter>('all');
  const read = useCallback(
    () => (profile ? loadReadStories(profile.id, profile.courseId) : []),
    [profile],
  );
  const [done, setDone] = useState(read);
  useFocusEffect(useCallback(() => setDone(read()), [read]));

  if (!profile || profile.type === 'mini') return <Redirect href="/" />;
  const scale = findCourse(profile.courseId)?.levels[profile.type] ?? [];
  const stories = storiesFor(profile.courseId, profile.type).filter(
    (s) => filter === 'all' || s.kind === filter,
  );
  const groups = scale
    .map((band) => ({ band, stories: stories.filter((s) => s.band === band) }))
    .filter((g) => g.stories.length > 0);

  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
      </View>
      <ThemedText variant="title" accessibilityRole="header">
        {t('stories.title')}
      </ThemedText>
      <View style={styles.filters} accessibilityRole="tablist">
        {FILTERS.map((f) => (
          <Chip
            key={f}
            label={t(
              f === 'all' ? 'stories.all' : f === 'tale' ? 'stories.tales' : 'stories.articles',
            )}
            selected={filter === f}
            onPress={() => setFilter(f)}
          />
        ))}
      </View>
      {groups.map((group) => (
        <View key={group.band} style={styles.group}>
          <ThemedText variant="label" color="accentText" accessibilityRole="header">
            {levelName(t, group.band)}
          </ThemedText>
          {group.stories.map((story) => (
            <StoryRow key={story.id} story={story} read={done.includes(story.id)} />
          ))}
        </View>
      ))}
    </Screen>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors, radii } = useTheme();
  return (
    <PressScale
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.highlight : colors.surface,
          borderColor: selected ? colors.accentText : colors.border,
          borderWidth: selected ? stroke.thick : stroke.thin,
          borderRadius: radii.pill,
        },
      ]}
    >
      <ThemedText variant="option">{label}</ThemedText>
    </PressScale>
  );
}

function StoryRow({ story, read }: { story: Story; read: boolean }) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const count = storySentences(story).length;
  const detail = `${story.summary} · ${t('stories.sentences', { count })}`;
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={`${story.title}, ${story.nativeTitle}, ${detail}${read ? `, ${t('stories.read')}` : ''}`}
      onPress={() => router.push({ pathname: '/stories/read', params: { id: story.id } })}
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.md,
          boxShadow: elevation.surface ?? undefined,
        },
      ]}
    >
      <StoryArt id={story.id} size={touchTarget.mini * 1.35} />
      <View style={styles.grow}>
        <ThemedText variant="option">{story.title}</ThemedText>
        <ThemedText color="textMuted">{story.nativeTitle}</ThemedText>
        <ThemedText variant="label" color="textMuted">
          {detail}
        </ThemedText>
      </View>
      {read ? <CheckMark /> : null}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  chip: {
    minHeight: touchTarget.mini * 0.75,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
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
    borderWidth: stroke.thin,
  },
  grow: {
    flex: 1,
    gap: space.xs,
  },
});
