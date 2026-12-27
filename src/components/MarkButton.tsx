import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { useActiveProfile, type Profile } from '@/features/profiles';
import { isSaved, toggleSaved, type SavedWord } from '@/features/saved-words';
import { useSavedWords, wordCard } from '@/lib/savedWords';
import { loadSavedWords, saveSavedWords } from '@/storage/savedWords';
import { touchTarget } from '@/theme';

import { ButtonIcon } from './ButtonIcon';
import { PressScale } from './PressScale';

type Props = {
  profile: Profile;
  word: SavedWord;
  /** The word itself, for screen readers. */
  label: string;
  /** The ground it lies on. */
  on?: 'surface' | 'inverse';
};

/** The ribbon that marks a word for "My words" and the widget (LNG-66). */
export function MarkButton({ profile, word, label, on = 'surface' }: Props) {
  const { t } = useTranslation();
  const marked = isSaved(useSavedWords(profile), word);
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={t(marked ? 'words.unmark' : 'words.mark', { word: label })}
      accessibilityState={{ selected: marked }}
      onPress={() =>
        saveSavedWords(
          profile.id,
          profile.courseId,
          toggleSaved(loadSavedWords(profile.id, profile.courseId), word),
        )
      }
      style={styles.button}
    >
      <ButtonIcon
        name={marked ? 'marked' : 'mark'}
        color={on === 'surface' ? 'accentText' : 'onSurfaceInverse'}
        size={28}
      />
    </PressScale>
  );
}

/** Marks a word of the course by its id. Nothing for children or for a whole sentence. */
export function MarkConcept({ conceptId }: { conceptId: string }) {
  const profile = useActiveProfile();
  if (profile?.type !== 'adult') return null;
  const card = wordCard(profile.courseId, { conceptId });
  if (!card) return null;
  return <MarkButton profile={profile} word={{ conceptId }} label={card.word} on="inverse" />;
}

const styles = StyleSheet.create({
  button: {
    width: touchTarget.adult,
    height: touchTarget.adult,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
