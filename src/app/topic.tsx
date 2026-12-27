import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { WordPicture } from '@/components/art/words/WordPicture';
import { CardFace } from '@/components/CardFace';
import { CloseButton } from '@/components/GameChrome';
import { StageDots, StageLock, StageStars } from '@/components/mini/MiniParts';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import {
  currentStage,
  findWorld,
  miniCanStart,
  STAGE_COUNT,
  topicState,
  type MiniWorld,
} from '@/features/games/mini';
import { findCourse, isLanguageCode } from '@/features/languages';
import { useActiveProfile, type Profile } from '@/features/profiles';
import { speakSequence } from '@/lib/speech';
import { useAccess } from '@/lib/useAccess';
import { loadProgress } from '@/storage/progress';
import { loadTopics } from '@/storage/topics';
import { dimmedOpacity, space, stroke, touchTarget, useTheme } from '@/theme';

/** The four stages of one topic for ages 2–7 (LNG-58). */
export default function TopicScreen() {
  const profile = useActiveProfile();
  const access = useAccess();
  const { world: worldId } = useLocalSearchParams<{ world?: string }>();
  const world = worldId ? findWorld(content, profile?.courseId ?? 'tr-en', worldId) : undefined;
  if (!profile || profile.type !== 'mini' || !world) return <Redirect href="/" />;
  if (!miniCanStart(access, loadProgress(profile.id).stats.sessions)) return <Redirect href="/" />;
  return <Stages profile={profile} world={world} />;
}

function Stages({ profile, world }: { profile: Profile; world: MiniWorld }) {
  const { t, i18n } = useTranslation();
  const { width } = useWindowDimensions();
  const [topics] = useState(() => loadTopics(profile.id, profile.courseId));
  const { done } = topicState(topics, world.id);
  const current = currentStage(topics, world.id);
  const uiLang = isLanguageCode(i18n.language)
    ? i18n.language
    : findCourse(profile.courseId)!.nativeLang;
  const name = t(`mini.worlds.${world.id}` as 'mini.worlds.animals');

  useEffect(() => speakSequence([{ text: name, language: uiLang }]), [name, uiLang]);

  const size = Math.min((width - space.xl * 2 - space.lg) / 2, 220);
  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
        {profile.reads ? (
          <ThemedText variant="title" accessibilityRole="header" style={styles.grow}>
            {name}
          </ThemedText>
        ) : (
          // The topic's picture instead of its name, which is said out loud.
          <View
            style={styles.picture}
            accessible
            accessibilityRole="header"
            accessibilityLabel={name}
          >
            <WordPicture image={world.cover} size={touchTarget.mini * 1.6} />
          </View>
        )}
        {/* As wide as the close button, so the picture stands in the middle. */}
        {profile.reads ? null : <View style={styles.balance} />}
      </View>
      <View style={styles.center}>
        <StageStars done={done} total={STAGE_COUNT} size={touchTarget.mini * 0.6} />
      </View>
      <View style={styles.stages}>
        {world.stages.map((words, i) => {
          const stage = i + 1;
          return (
            <StageCard
              key={stage}
              stage={stage}
              reads={!!profile.reads}
              image={content.concepts.find((c) => c.id === words[0])?.image}
              state={stage <= done ? 'done' : stage === current ? 'current' : 'locked'}
              size={size}
              onPress={() =>
                router.push({ pathname: '/play/mini', params: { world: world.id, stage } })
              }
            />
          );
        })}
      </View>
    </Screen>
  );
}

type StageCardProps = {
  stage: number;
  /** Written name, or dots to count for a child who cannot read. */
  reads: boolean;
  image: string | undefined;
  state: 'done' | 'current' | 'locked';
  size: number;
  onPress: () => void;
};

/** A stage: its first new word's picture; a star when done, a padlock when closed. */
function StageCard({ stage, reads, image, state, size, onPress }: StageCardProps) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const name = t(`mini.stages.${stage}` as 'mini.stages.1');
  const label = t('mini.stageLabel', { n: stage, name });
  const locked = state === 'locked';
  const mark = size * 0.24;
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={
        locked
          ? t('mini.stageLocked', { label })
          : state === 'done'
            ? t('mini.stageDone', { label })
            : label
      }
      accessibilityState={{ disabled: locked }}
      disabled={locked}
      onPress={onPress}
      style={[styles.card, { width: size, borderRadius: radii.lg }]}
    >
      <CardFace
        backgroundColor={state === 'current' ? colors.highlight : colors.surface}
        borderColor={state === 'current' ? colors.accentText : colors.border}
        borderWidth={state === 'current' ? stroke.thick : stroke.thin}
        borderRadius={radii.lg}
        boxShadow={elevation.surface ?? undefined}
      />
      <View style={{ opacity: locked ? dimmedOpacity : 1 }}>
        <WordPicture image={image} size={size * 0.62} />
      </View>
      {reads ? (
        <ThemedText
          variant="option"
          color={locked ? 'textMuted' : 'text'}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {`${stage}. ${name}`}
        </ThemedText>
      ) : (
        <View style={{ opacity: locked ? dimmedOpacity : 1 }}>
          <StageDots stage={stage} size={space.md} />
        </View>
      )}
      {state === 'current' ? null : (
        <View style={styles.mark}>
          {locked ? <StageLock size={mark} /> : <StageStars done={1} total={1} size={mark} />}
        </View>
      )}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  picture: {
    flex: 1,
    alignItems: 'center',
  },
  balance: {
    width: touchTarget.kid,
  },
  center: {
    alignItems: 'center',
  },
  stages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.lg,
  },
  card: {
    alignItems: 'center',
    padding: space.md,
    gap: space.sm,
  },
  mark: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
  },
});
