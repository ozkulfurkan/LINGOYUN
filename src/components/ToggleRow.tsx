import type { ReactNode } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { space, stroke, useTheme } from '@/theme';

type Props = {
  label: string;
  /** A second line under the label. */
  detail?: string;
  /** Shown before the label. */
  picture?: ReactNode;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
};

/** A setting that is on or off, for grown-ups' screens. */
export function ToggleRow({ label, detail, picture, value, disabled = false, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { borderTopColor: colors.border }]}>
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
        thumbColor={colors.surface}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderTopWidth: stroke.thin,
    paddingTop: space.md,
  },
  grow: {
    flex: 1,
  },
});
