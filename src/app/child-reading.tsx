import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PrimaryButton } from '@/components/PrimaryButton';
import { ReadingChoices } from '@/components/ReadingChoices';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { profilesStore, readingStage, setReadingStage, useProfiles } from '@/features/profiles';
import { useGateAllowed } from '@/lib/useGateAllowed';

/** A grown-up says how far a child reads (LNG-60). Behind the gate, like settings. */
export default function ChildReadingScreen() {
  const { t } = useTranslation();
  const allowed = useGateAllowed();
  const { profile: id } = useLocalSearchParams<{ profile?: string }>();
  const child = useProfiles().profiles.find((p) => p.id === id);
  const stage = child ? readingStage(child) : null;
  if (!allowed) return <Redirect href="/parent-gate" />;
  if (!child || !stage) return <Redirect href="/settings" />;
  return (
    <Screen
      footer={
        <PrimaryButton label={t('child.back')} onPress={() => router.dismissTo('/settings')} />
      }
    >
      <ThemedText variant="title" accessibilityRole="header">
        {t('reading.titleFor', { nickname: child.nickname })}
      </ThemedText>
      <ThemedText color="textMuted">{t('reading.keep')}</ThemedText>
      <ReadingChoices
        selected={stage}
        onSelect={(next) =>
          profilesStore.update((s) => ({ ok: true, value: setReadingStage(s, child.id, next) }))
        }
      />
    </Screen>
  );
}
