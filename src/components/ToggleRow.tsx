import type { ReactNode } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { space, stroke, touchTarget, useTheme } from '@/theme';

type Props = {
  label: string;
  /** A second line under the label. */
  detail?: string;
  /** Shown before the label. */
  picture?: ReactNode;
  value: boolean;
  disabled?: boolean;
  /** The line above the row; off inside a card that draws its own lines. */
  divider?: boolean;
  onChange: (value: boolean) => void;
};

/** A setting that is on or off, for grown-ups' screens. */
export function ToggleRow({
  label,
  detail,
  picture,
  value,
  disabled = false,
  divider = true,
  onChange,
}: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.row, divider ? [styles.divider, { borderTopColor: colors.border }] : null]}
    >
      {picture}
      <View style={styles.grow}>
        <ThemedText variant="option">{label}</ThemedText>
        {detail ? <ThemedText color="textMuted">{detail}</ThemedText> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{ true: colors.correct, false: colors.surfaceShade }}
        // Light in every theme; the dark theme's surface would vanish on the card.
        thumbColor={colors.onSurfaceInverse}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touchTarget.adult,
  },
  divider: {
    borderTopWidth: stroke.thin,
    paddingTop: space.md,
  },
  grow: {
    flex: 1,
  },
});
