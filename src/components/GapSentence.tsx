import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { space, useTheme } from '@/theme';

import { ThemedText } from './ThemedText';

// Room for a short word, so the line does not jump when the answer comes in.
const GAP = '\u2003\u2003\u2003\u2003';

type Props = {
  before: string;
  after: string;
  /** The word shown in the gap once answered; empty gap until then. */
  filled?: string;
};

/** An English sentence with one word missing, underlined in the accent colour. */
export function GapSentence({ before, after, filled }: Props) {
  const { t } = useTranslation();
  const { colors, text } = useTheme();
  const gap = filled ?? GAP;
  return (
    <View
      style={styles.line}
      testID="gap-sentence"
      accessible
      accessibilityLabel={`${before}${filled ?? t('blank.gap')}${after}`}
    >
      {/* Plain Text outside: ThemedText takes only a string, and the gap is nested. */}
      <Text style={[text.option, { color: colors.text }]}>
        {before}
        <ThemedText
          variant="option"
          color={filled ? 'accentText' : 'text'}
          style={[styles.gap, { textDecorationColor: colors.accentText }]}
        >
          {gap}
        </ThemedText>
        {after}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    paddingVertical: space.md,
    paddingHorizontal: space.sm,
  },
  gap: {
    textDecorationLine: 'underline',
  },
});
