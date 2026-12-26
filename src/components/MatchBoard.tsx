import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { MatchBoard as Board, MatchSide } from '@/features/games/match';
import { dimmedOpacity, space, stroke, touchTarget, useTheme } from '@/theme';

import { CardFace } from './CardFace';
import { Bounce, Shake } from './Motion';
import { PressScale } from './PressScale';
import { ThemedText } from './ThemedText';

type Props = {
  board: Board;
  /** Step question id, so a new board gets fresh tiles. */
  boardKey: string;
  onTap: (side: MatchSide, conceptId: string) => void;
};

/**
 * Tap the pairs: English on the left, meanings on the right. The selected tile
 * is marked by colour and a thick border; a matched pair turns "correct" and
 * fades back, a wrong pair shakes (LNG-48).
 */
export function MatchBoard({ board, boardKey, onTap }: Props) {
  const text = (side: MatchSide, id: string) => {
    const pair = board.pairs.find((p) => p.conceptId === id);
    return pair ? (side === 'left' ? pair.left : pair.right) : '';
  };
  const column = (side: MatchSide, order: readonly string[]) => (
    <View style={styles.column}>
      {order.map((id) => (
        <Tile
          key={`${boardKey}:${side}:${id}`}
          testID={`match-${side}-${id}`}
          label={text(side, id)}
          selected={board.selected?.side === side && board.selected.conceptId === id}
          matched={board.matched.includes(id)}
          wrong={board.lastMiss?.[side] === id}
          missCount={board.misses}
          onPress={() => onTap(side, id)}
        />
      ))}
    </View>
  );
  return (
    <View style={styles.board} testID="match-board">
      {column('left', board.leftOrder)}
      {column('right', board.rightOrder)}
    </View>
  );
}

type TileProps = {
  label: string;
  testID: string;
  selected: boolean;
  matched: boolean;
  wrong: boolean;
  missCount: number;
  onPress: () => void;
};

function Tile({ label, testID, selected, matched, wrong, missCount, onPress }: TileProps) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const background = matched
    ? colors.correct
    : wrong
      ? colors.incorrect
      : selected
        ? colors.highlight
        : colors.surface;
  const color = matched ? 'onCorrect' : wrong ? 'onIncorrect' : 'text';
  return (
    <Shake trigger={wrong ? missCount : 0}>
      <Bounce trigger={matched}>
        <PressScale
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint={matched ? t('match.done') : selected ? t('match.selected') : undefined}
          accessibilityState={{ disabled: matched, selected }}
          disabled={matched}
          onPress={onPress}
          style={[styles.tile, { borderRadius: radii.md, opacity: matched ? dimmedOpacity : 1 }]}
        >
          <CardFace
            backgroundColor={background}
            borderColor={selected ? colors.accentText : colors.border}
            borderWidth={selected ? stroke.thick : stroke.thin}
            borderRadius={radii.md}
            boxShadow={matched || selected ? undefined : (elevation.surface ?? undefined)}
          />
          <ThemedText variant="option" color={color} style={styles.text}>
            {label}
          </ThemedText>
        </PressScale>
      </Bounce>
    </Shake>
  );
}

const styles = StyleSheet.create({
  board: {
    flexDirection: 'row',
    gap: space.md,
  },
  column: {
    flex: 1,
    gap: space.md,
  },
  tile: {
    minHeight: touchTarget.mini,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
  },
  text: {
    textAlign: 'center',
  },
});
