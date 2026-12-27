import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { findCourse } from '@/features/languages';
import type { Profile } from '@/features/profiles';
import type { SavedWord, WordCard } from '@/features/saved-words';
import { speak } from '@/lib/speech';
import { space, touchTarget } from '@/theme';

import { SpeakerIcon } from './illustrations';
import { MarkButton } from './MarkButton';
import { PressScale } from './PressScale';
import { ThemedText } from './ThemedText';

type Props = {
  profile: Profile;
  card: WordCard;
  saved: SavedWord;
  /** Also shows the example sentence and its translation. */
  withSentence?: boolean;
};

/** A word with its meaning, its sound and its mark. */
export function WordRow({ profile, card, saved, withSentence = false }: Props) {
  const { t } = useTranslation();
  const target = findCourse(profile.courseId)?.targetLang;
  return (
    <View style={styles.row}>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={t('words.listen', { word: card.word })}
        onPress={() => target && speak(card.word, target)}
        style={styles.speaker}
      >
        <SpeakerIcon on="surface" />
      </PressScale>
      <View style={styles.grow}>
        <ThemedText variant="option">{card.word}</ThemedText>
        <ThemedText color="textMuted">{card.meaning}</ThemedText>
        {withSentence && card.sentence ? (
          <View style={styles.sentence}>
            <ThemedText>{card.sentence.target}</ThemedText>
            <ThemedText color="textMuted">{card.sentence.native}</ThemedText>
          </View>
        ) : null}
      </View>
      <MarkButton profile={profile} word={saved} label={card.word} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  speaker: {
    width: touchTarget.adult,
    height: touchTarget.adult,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: {
    flex: 1,
  },
  sentence: {
    paddingTop: space.sm,
  },
});
