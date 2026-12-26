import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { CHARACTERS } from '@/components/art/characters';
import { Confetti } from '@/components/Confetti';
import { CloseButton } from '@/components/GameChrome';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { StoryStage } from '@/components/story/StoryStage';
import { ThemedText } from '@/components/ThemedText';
import { findStory } from '@/content/stories';
import { miniCanStart } from '@/features/games/mini';
import { findCourse } from '@/features/languages';
import { useActiveProfile, type Profile } from '@/features/profiles';
import {
  markRead,
  sceneOf,
  sentenceSeconds,
  shotAt,
  STAGE_HEIGHT,
  type Story,
} from '@/features/stories';
import { playFeedback } from '@/lib/feedback';
import { goHome } from '@/lib/goHome';
import { currentAccess } from '@/lib/purchases';
import { useStoryPlayer } from '@/lib/useStoryPlayer';
import { loadProgress } from '@/storage/progress';
import { loadReadStories, saveReadStories } from '@/storage/stories';
import { space } from '@/theme';

/** Largest part of the screen's height the moving picture may take. */
const STAGE_SHARE = 0.5;

/** One story as a cartoon: it starts by itself, there is nothing to read (LNG-60). */
export default function CartoonScreen() {
  const profile = useActiveProfile();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const story = profile ? findStory(profile.courseId, id ?? '') : undefined;
  if (!profile || profile.type !== 'mini' || story?.profileType !== 'kid') {
    return <Redirect href="/" />;
  }
  if (!miniCanStart(currentAccess(), loadProgress(profile.id).stats.sessions)) {
    return <Redirect href="/" />;
  }
  return <Cartoon key={story.id} story={story} profile={profile} />;
}

function Cartoon({ story, profile }: { story: Story; profile: Profile }) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const target = findCourse(profile.courseId)!.targetLang;
  const scene = sceneOf(story.id);
  const { sentences, narration, current, playing, finished, play, pause } = useStoryPlayer(
    story,
    target,
    () => {
      const seen = loadReadStories(profile.id, profile.courseId);
      saveReadStories(profile.id, profile.courseId, markRead(seen, story.id));
      playFeedback('complete');
    },
  );

  // Opening a cartoon is asking for it.
  useEffect(() => play(0), [play]);

  const crowd = Math.min((width - space.xl * 2) / 3, 130);
  return (
    <>
      <Screen
        top={
          <View style={styles.stage}>
            {scene ? (
              <StoryStage
                scene={scene}
                shot={shotAt(scene, current, finished)}
                playing={playing}
                seconds={narration ? sentenceSeconds(narration.starts, current ?? 0, 1) : undefined}
                width={Math.min(width, (height * STAGE_SHARE * 100) / STAGE_HEIGHT)}
              />
            ) : null}
            <View style={styles.close}>
              <CloseButton to="/cartoons" />
            </View>
          </View>
        }
        footer={
          <View style={styles.footer}>
            <PrimaryButton
              label={t(
                playing ? 'stories.pause' : finished ? 'mini.cartoonAgain' : 'stories.resume',
              )}
              icon={playing ? 'pause' : finished ? 'again' : 'play'}
              iconOnly={!profile.reads}
              onPress={() => (playing ? pause() : play(current ?? 0))}
            />
            {finished ? (
              <SecondaryButton
                label={t('mini.cartoonOther')}
                icon="list"
                iconOnly={!profile.reads}
                onPress={() => goHome('/cartoons')}
              />
            ) : null}
          </View>
        }
      >
        {profile.reads ? (
          // The sentence being read, large: the child follows it with the voice.
          <ThemedText variant="title" style={styles.sentence}>
            {current === null ? story.title : sentences[current].target}
          </ThemedText>
        ) : null}
        <View style={styles.crowd}>
          {(['zeynep', 'nehir', 'kerem'] as const).map((id) => {
            const { Component } = CHARACTERS[id];
            return (
              <Component
                key={id}
                size={crowd}
                framing="portrait"
                expression={finished ? 'happy' : 'idle'}
              />
            );
          })}
        </View>
      </Screen>
      {finished ? <Confetti /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
  },
  close: {
    position: 'absolute',
    left: space.md,
    top: space.md,
  },
  footer: {
    gap: space.md,
  },
  sentence: {
    textAlign: 'center',
  },
  crowd: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingTop: space.lg,
  },
});
