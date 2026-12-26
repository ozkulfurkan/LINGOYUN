import { StyleSheet } from 'react-native';

import { space, stroke, touchTarget, useTheme } from '@/theme';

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

/** A quiet way out of the main choice, such as "I don't know". */
export function SecondaryButton({ label, onPress, icon, iconOnly = false }: Props) {
  const { colors, radii } = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.button, { borderColor: colors.textMuted, borderRadius: radii.lg }]}
    >
      {icon ? <ButtonIcon name={icon} color="textMuted" size={iconOnly ? 40 : 26} /> : null}
      {icon && iconOnly ? null : (
        <ThemedText variant="option" color="textMuted" style={styles.label}>
          {label}
        </ThemedText>
      )}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget.kid,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thin,
    paddingHorizontal: space.xl,
    paddingVertical: space.sm,
  },
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
});
