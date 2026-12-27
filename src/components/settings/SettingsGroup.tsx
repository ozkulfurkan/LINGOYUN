import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { space, stroke, touchTarget, useTheme } from '@/theme';

import { ButtonIcon, type ButtonIconName } from '../ButtonIcon';
import { PressScale } from '../PressScale';
import { ThemedText } from '../ThemedText';

/** One subject of the settings screen: a small heading and a card with ruled rows. */
export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  const { colors, radii, elevation } = useTheme();
  return (
    <View style={styles.group}>
      <ThemedText variant="label" color="accentText" accessibilityRole="header">
        {title}
      </ThemedText>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radii.md,
            boxShadow: elevation.surface ?? undefined,
          },
        ]}
      >
        {Children.toArray(children).map((child, i) => (
          <Fragment key={i}>
            {i > 0 ? <View style={[styles.line, { backgroundColor: colors.border }]} /> : null}
            {child}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

/** A small glazed tile with the sign of a row. */
export function RowIcon({ name }: { name: ButtonIconName }) {
  const { colors, radii } = useTheme();
  return (
    <View style={[styles.icon, { backgroundColor: colors.highlight, borderRadius: radii.sm }]}>
      <ButtonIcon name={name} color="accentText" size={22} />
    </View>
  );
}

type RowProps = {
  title: string;
  detail?: string;
  icon?: ButtonIconName;
  /** Instead of an icon, e.g. the picture of a profile. */
  picture?: ReactNode;
  /** Right: goes somewhere. Down and up: opens and closes in place. */
  chevron?: 'right' | 'down' | 'up';
  /** For a row that opens in place. */
  expanded?: boolean;
  accessibilityLabel?: string;
  onPress: () => void;
};

/** A row that can be tapped. */
export function SettingsRow({
  title,
  detail,
  icon,
  picture,
  chevron = 'right',
  expanded,
  accessibilityLabel,
  onPress,
}: RowProps) {
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (detail ? `${title}, ${detail}` : title)}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      style={styles.row}
    >
      {picture ?? (icon ? <RowIcon name={icon} /> : null)}
      <View style={styles.grow}>
        <ThemedText variant="option">{title}</ThemedText>
        {detail ? <ThemedText color="textMuted">{detail}</ThemedText> : null}
      </View>
      <ButtonIcon name={chevron} color="textMuted" size={18} />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: space.sm,
  },
  card: {
    borderWidth: stroke.thin,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    // Room for the darker edge at the bottom of the card.
    paddingBottom: space.lg,
    gap: space.md,
  },
  line: {
    height: stroke.thin,
  },
  row: {
    minHeight: touchTarget.adult,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: {
    flex: 1,
  },
});
