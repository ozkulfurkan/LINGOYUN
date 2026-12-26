import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ARCADE_GAMES, ArcadeArt, type ArcadeGame } from '@/components/ArcadeArt';
import { CloseButton } from '@/components/GameChrome';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { useArcadePlayer } from '@/lib/useArcadeGame';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/** Preferred card width; decides the number of columns. */
const CARD_WIDTH = 170;

/** Free games for ages 7–12 (LNG-53): play any of them, with words from the path. */
export default function GamesScreen() {
  const { t } = useTranslation();
  const player = useArcadePlayer();
  const { width } = useWindowDimensions();
  if (!player) return <Redirect href="/" />;
  // Two columns on a phone, more on a tablet.
  const inner = width - space.xl * 2;
  const columns = Math.max(2, Math.floor((inner + space.md) / (CARD_WIDTH + space.md)));
  const card = (inner - space.md * (columns - 1)) / columns;
  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
      </View>
      <ThemedText variant="title" accessibilityRole="header">
        {t('arcade.title')}
      </ThemedText>
      <ThemedText color="textMuted">{t('arcade.intro')}</ThemedText>
      <View style={styles.grid}>
        {ARCADE_GAMES.map((game) => (
          <GameCard key={game} game={game} width={card} />
        ))}
      </View>
    </Screen>
  );
}

function GameCard({ game, width }: { game: ArcadeGame; width: number }) {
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
          width,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
          boxShadow: elevation.surface ?? undefined,
        },
      ]}
    >
      <ArcadeArt game={game} size={touchTarget.mini * 1.5} />
      <ThemedText variant="option" style={styles.center}>
        {name}
      </ThemedText>
      <ThemedText variant="label" color="textMuted" style={styles.center}>
        {detail}
      </ThemedText>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.md,
  },
  card: {
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: space.lg,
    borderWidth: stroke.thin,
  },
  center: {
    textAlign: 'center',
  },
});
