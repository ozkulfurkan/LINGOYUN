import { Redirect } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';

import { HomeArt } from '@/components/art/HomeArt';
import { CloseButton } from '@/components/GameChrome';
import { Screen } from '@/components/Screen';
import { SettingsGroup, SettingsRow } from '@/components/settings/SettingsGroup';
import { ThemedText } from '@/components/ThemedText';
import { WordRow } from '@/components/WordRow';
import { useActiveProfile, type Profile } from '@/features/profiles';
import { canPlay } from '@/features/subscription';
import { useSavedWords, wordCard } from '@/lib/savedWords';
import { useAccess } from '@/lib/useAccess';
import { space } from '@/theme';

const ART = 96;

/** "My words": what a grown-up marked, and how to put it on the lock screen (LNG-66). */
export default function WordsScreen() {
  const profile = useActiveProfile();
  const access = useAccess();
  // The widget opens this page directly, also while a child plays or the games are locked.
  if (profile?.type !== 'adult' || !canPlay(access)) return <Redirect href="/" />;
  return <Words key={profile.id} profile={profile} />;
}

function Words({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const saved = useSavedWords(profile);
  // A word whose mark is taken off stays until the page is left, so a slip can be undone.
  const [shown] = useState(saved);
  const cards = shown.flatMap((word) => {
    const card = wordCard(profile.courseId, word);
    return card ? [{ word, card }] : [];
  });
  return (
    <Screen>
      <View style={styles.header}>
        <CloseButton />
      </View>
      <ThemedText variant="title" accessibilityRole="header">
        {t('words.title')}
      </ThemedText>
      {cards.length === 0 ? (
        <>
          <HomeArt kind="words" size={ART} />
          <ThemedText variant="option">{t('words.empty')}</ThemedText>
          <ThemedText color="textMuted">{t('words.emptyHint')}</ThemedText>
        </>
      ) : (
        <ThemedText color="textMuted">{t('words.undoHint')}</ThemedText>
      )}
      {/* The widget exists on the iPhone only; Android widgets cannot turn cards by themselves. */}
      {Platform.OS === 'ios' ? <WidgetHelp /> : null}
      {cards.length > 0 ? (
        <SettingsGroup title={t('words.count', { count: saved.length })}>
          {cards.map(({ word, card }) => (
            <WordRow key={card.key} profile={profile} card={card} saved={word} withSentence />
          ))}
        </SettingsGroup>
      ) : null}
    </Screen>
  );
}

function WidgetHelp() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <SettingsGroup title={t('words.widget.detail')}>
      <SettingsRow
        icon="phone"
        title={t('words.widget.open')}
        chevron={open ? 'up' : 'down'}
        expanded={open}
        onPress={() => setOpen(!open)}
      />
      {open ? (
        <View style={styles.help}>
          <ThemedText>{t('words.widget.lock')}</ThemedText>
          <ThemedText>{t('words.widget.homeScreen')}</ThemedText>
          <ThemedText color="textMuted">{t('words.widget.turns')}</ThemedText>
        </View>
      ) : null}
    </SettingsGroup>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
  },
  help: {
    gap: space.md,
  },
});
