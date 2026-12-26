import { StyleSheet } from 'react-native';

import { space, touchTarget, useTheme } from '@/theme';

import { ButtonIcon, type ButtonIconName } from './ButtonIcon';
import { PressScale } from './PressScale';
import { ThemedText } from './ThemedText';

type Props = {
  label: string;
  onPress: () => void;
  /** Drawn before the label. */
  icon?: ButtonIconName;
  /** For children who cannot read: only the icon shows, screen readers still say the label. */
  iconOnly?: boolean;
};

/** The screen's main action. Sits at the bottom, within reach of either hand. */
export function PrimaryButton({ label, onPress, icon, iconOnly = false }: Props) {
  const { colors, radii, elevation } = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: colors.accent,
          borderRadius: radii.lg,
          boxShadow: elevation.accent ?? undefined,
        },
      ]}
    >
      {icon ? <ButtonIcon name={icon} color="onAccent" size={iconOnly ? 40 : 26} /> : null}
      {icon && iconOnly ? null : (
        <ThemedText variant="button" color="onAccent" style={styles.label}>
          {label}
        </ThemedText>
      )}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget.mini,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
  },
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
});
