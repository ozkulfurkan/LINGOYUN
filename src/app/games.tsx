import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ARCADE_GAMES, ArcadeArt, type ArcadeGame } from '@/components/ArcadeArt';
import { CloseButton } from '@/components/GameChrome';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useArcadePlayer } from '@/lib/useArcadeGame';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/** Free games for ages 7–12 (LNG-53): play any of them, with words from the path. */
export default function GamesScreen() {
  const { t } = useTranslation();
  const player = useArcadePlayer();
  if (!player) return <Redirect href="/" />;
  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
      </View>
      <ThemedText variant="title" accessibilityRole="header">
        {t('arcade.title')}
      </ThemedText>
      <ThemedText color="textMuted">{t('arcade.intro')}</ThemedText>
      {ARCADE_GAMES.map((game) => (
        <GameCard key={game} game={game} />
      ))}
    </Screen>
  );
}

function GameCard({ game }: { game: ArcadeGame }) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const name = t(`arcade.games.${game}.name`);
  const detail = t(`arcade.games.${game}.detail`);
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${detail}`}
      onPress={() => router.push(`/play/${game}`)}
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
      <ArcadeArt game={game} size={touchTarget.mini * 1.4} />
      <View style={styles.grow}>
        <ThemedText variant="option">{name}</ThemedText>
        <ThemedText color="textMuted">{detail}</ThemedText>
      </View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.lg,
    borderWidth: stroke.thin,
  },
  grow: {
    flex: 1,
    gap: space.xs,
  },
});
