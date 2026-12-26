import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { space, useTheme } from '@/theme';

import { ThemedText } from './ThemedText';

// A drawn line. Underlined spaces do not work: iOS draws nothing under them and
// drops them at the end of a line (BUG-3).
const GAP = '_______';
/** Ending that belongs to the word before the gap: I + 'll. */
const ATTACHED = /^['’]/;

type Props = {
  before: string;
  after: string;
  /** The word shown in the gap once answered; empty gap until then. */
  filled?: string;
};

/** Each speaker of "A: … B: …" on a line of their own. */
const asDialogue = (text: string) => text.replace(/ (?=[B-D]: )/g, '\n');

/** An English sentence with one word missing: a line in the accent colour, then the word. */
export function GapSentence({ before, after, filled }: Props) {
  const { t } = useTranslation();
  const { colors, text } = useTheme();
  const gap = filled ?? GAP;
  const start = filled && ATTACHED.test(filled) ? before.trimEnd() : before;
  return (
    <View
      style={styles.line}
      testID="gap-sentence"
      accessible
      accessibilityLabel={`${start}${filled ?? t('blank.gap')}${after}`}
    >
      {/* Plain Text outside: ThemedText takes only a string, and the gap is nested. */}
      <Text style={[text.option, { color: colors.text }]}>
        {asDialogue(start)}
        <ThemedText
          variant="option"
          color="accentText"
          style={filled ? [styles.gap, { textDecorationColor: colors.accentText }] : undefined}
        >
          {gap}
        </ThemedText>
        {asDialogue(after)}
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
