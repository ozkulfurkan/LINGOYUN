import { StyleSheet, View } from 'react-native';

import { space, stroke, touchTarget, useTheme } from '@/theme';

import { PressScale } from '../PressScale';
import { ThemedText } from '../ThemedText';

const COLUMNS = 3;

type Option<T> = { value: T; label: string; accessibilityLabel?: string };

type Props<T> = {
  title: string;
  /** The chosen value in words, beside the title. */
  value?: string;
  hint: string;
  options: readonly Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
};

/**
 * A few short choices side by side, three in a row. The chosen one is raised
 * with a thick border, so it does not depend on colour alone.
 */
export function SegmentPicker<T extends string | number>({
  title,
  value,
  hint,
  options,
  selected,
  onSelect,
}: Props<T>) {
  const { colors, radii } = useTheme();
  const rows = Array.from({ length: Math.ceil(options.length / COLUMNS) }, (_, r) =>
    options.slice(r * COLUMNS, (r + 1) * COLUMNS),
  );
  return (
    <View style={styles.group}>
      <View style={styles.head}>
        <ThemedText variant="option">{title}</ThemedText>
        {value ? <ThemedText color="accentText">{value}</ThemedText> : null}
      </View>
      <View style={styles.group} accessibilityRole="radiogroup">
        {rows.map((row) => (
          <View key={row[0].value} style={styles.row}>
            {row.map((o) => {
              const on = o.value === selected;
              return (
                <PressScale
                  key={o.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={o.accessibilityLabel ?? o.label}
                  onPress={() => onSelect(o.value)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: on ? colors.highlight : 'transparent',
                      borderColor: on ? colors.accentText : colors.border,
                      borderWidth: on ? stroke.thick : stroke.thin,
                      // The thicker border must not make the chosen one wider.
                      paddingHorizontal: on ? space.xs : space.xs + stroke.thick - stroke.thin,
                      borderRadius: radii.sm,
                    },
                  ]}
                >
                  <ThemedText
                    variant="option"
                    color={on ? 'text' : 'textMuted'}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {o.label}
                  </ThemedText>
                </PressScale>
              );
            })}
            {/* Keeps the columns the same width in a row that is not full. */}
            {Array.from({ length: COLUMNS - row.length }, (_, i) => (
              <View key={`gap${i}`} style={styles.fill} />
            ))}
          </View>
        ))}
      </View>
      <ThemedText color="textMuted">{hint}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: space.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.md,
  },
  row: {
    flexDirection: 'row',
    gap: space.sm,
  },
  fill: {
    flex: 1,
  },
  option: {
    flex: 1,
    minHeight: touchTarget.kid,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
