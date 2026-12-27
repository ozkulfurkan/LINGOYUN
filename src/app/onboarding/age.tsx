import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChoiceCard } from '@/components/ChoiceCard';
import { AdultArt } from '@/components/illustrations';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ReadingChoices } from '@/components/ReadingChoices';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { defaultCourseId } from '@/features/onboarding/flow';
import {
  addProfile,
  MAX_PROFILES,
  NICKNAME_MAX_LENGTH,
  profileFor,
  profilesStore,
  type ProfileError,
  type ReadingStage,
} from '@/features/profiles';
import { goHome } from '@/lib/goHome';

/** Who is it for: a child, by how far they read (LNG-60), or an adult. */
export default function AgeGroupScreen() {
  const { t, i18n } = useTranslation();
  const { nickname } = useLocalSearchParams<{ nickname?: string }>();
  const [choice, setChoice] = useState<ReadingStage | 'adult' | null>(null);
  const [error, setError] = useState<ProfileError | null>(null);

  if (!nickname) return <Redirect href="/onboarding" />;

  const submit = () => {
    if (!choice) return;
    const chosen = choice === 'adult' ? { type: choice } : profileFor(choice);
    const result = profilesStore.update((state, deps) =>
      addProfile(state, { nickname, ...chosen, courseId: defaultCourseId(i18n.language) }, deps),
    );
    if (result.ok) goHome();
    else setError(result.error);
  };

  return (
    <Screen
      footer={choice ? <PrimaryButton label={t('common.continue')} onPress={submit} /> : undefined}
    >
      <ThemedText variant="title" accessibilityRole="header">
        {t('onboarding.age.title', { nickname })}
      </ThemedText>
      <ThemedText color="textMuted">{t('onboarding.age.body')}</ThemedText>
      <ReadingChoices selected={choice === 'adult' ? null : choice} onSelect={setChoice} />
      <ChoiceCard
        title={t('onboarding.age.adult.title')}
        body={t('onboarding.age.adult.body')}
        art={<AdultArt />}
        selected={choice === 'adult'}
        onPress={() => setChoice('adult')}
      />
      {error ? (
        <ThemedText color="accentText" accessibilityRole="alert">
          {t(`profileErrors.${error}`, { max: NICKNAME_MAX_LENGTH, limit: MAX_PROFILES })}
        </ThemedText>
      ) : null}
    </Screen>
  );
}
