import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { StoryArt } from '@/components/art/StoryArt';
import { CartoonArt } from '@/components/art/HomeArt';
import { CloseButton } from '@/components/GameChrome';
import { StageStars } from '@/components/mini/MiniParts';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { storiesFor } from '@/content/stories';
import { miniCanStart } from '@/features/games/mini';
import { findCourse, isLanguageCode } from '@/features/languages';
import { useActiveProfile, type Profile } from '@/features/profiles';
import { clipFor, speakSequence } from '@/lib/speech';
import { useAccess } from '@/lib/useAccess';
import { loadProgress } from '@/storage/progress';
import { loadReadStories } from '@/storage/stories';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/** The moving stories as cartoons, for children who do not read them (LNG-60). */
export default function CartoonsScreen() {
  const profile = useActiveProfile();
  const access = useAccess();
  if (!profile || profile.type !== 'mini') return <Redirect href="/" />;
  if (!miniCanStart(access, loadProgress(profile.id).stats.sessions)) return <Redirect href="/" />;
  return <Cartoons profile={profile} />;
}

function Cartoons({ profile }: { profile: Profile }) {
  const { t, i18n } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const { width } = useWindowDimensions();
  const load = useCallback(() => loadReadStories(profile.id, profile.courseId), [profile]);
  const [seen, setSeen] = useState(load);
  const uiLang = isLanguageCode(i18n.language)
    ? i18n.language
    : findCourse(profile.courseId)!.nativeLang;

  useFocusEffect(
    useCallback(() => {
      setSeen(load());
      // Only once recorded: the children always hear the same voice.
      const line = t('mini.cartoonsHello');
      return clipFor(line, uiLang) ? speakSequence([{ text: line, language: uiLang }]) : undefined;
    }, [load, t, uiLang]),
  );

  const size = Math.min((width - space.xl * 2 - space.lg) / 2, 220);
  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
        {profile.reads ? (
          <ThemedText variant="title" accessibilityRole="header" style={styles.grow}>
            {t('mini.cartoons')}
          </ThemedText>
        ) : (
          <View
            style={styles.picture}
            accessible
            accessibilityRole="header"
            accessibilityLabel={t('mini.cartoons')}
          >
            <CartoonArt size={touchTarget.mini * 1.4} />
          </View>
        )}
        {/* As wide as the close button, so the picture stands in the middle. */}
        {profile.reads ? null : <View style={styles.balance} />}
      </View>
      <View style={styles.grid}>
        {/* The course order: easy stories first. */}
        {storiesFor(profile.courseId, 'kid').map((story) => {
          const watched = seen.includes(story.id);
          return (
            <PressScale
              key={story.id}
              accessibilityRole="button"
              accessibilityLabel={
                watched ? t('mini.cartoonSeen', { title: story.nativeTitle }) : story.nativeTitle
              }
              onPress={() => router.push({ pathname: '/cartoon', params: { id: story.id } })}
              style={[
                styles.card,
                {
                  width: size,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                  boxShadow: elevation.surface ?? undefined,
                },
              ]}
            >
              <StoryArt id={story.id} size={size - space.md * 2} />
              {profile.reads ? (
                <ThemedText variant="option" style={styles.center}>
                  {story.title}
                </ThemedText>
              ) : null}
              {watched ? (
                <View style={styles.star}>
                  <StageStars done={1} total={1} size={size * 0.24} />
                </View>
              ) : null}
            </PressScale>
          );
        })}
      </View>
    </Screen>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.lg,
  },
  card: {
    alignItems: 'center',
    borderWidth: stroke.thin,
    padding: space.md,
    gap: space.sm,
  },
  center: {
    textAlign: 'center',
  },
  star: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
  },
});
