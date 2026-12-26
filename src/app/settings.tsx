import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ChoiceCard } from '@/components/ChoiceCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { ToggleRow } from '@/components/ToggleRow';
import { closeGate } from '@/features/parental-gate';
import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { bandAt, DIFFICULTIES, pathBands, setDifficulty, type Difficulty } from '@/features/path';
import {
  canAddProfile,
  deleteProfile,
  MAX_PROFILES,
  profilesStore,
  readingStage,
  setActiveProfile,
  useActiveProfile,
  useProfiles,
  type Profile,
} from '@/features/profiles';
import { changeLevel } from '@/lib/changeLevel';
import { goHome } from '@/lib/goHome';
import { levelName } from '@/lib/levelName';
import { manageSubscription } from '@/lib/purchases';
import { useAccess } from '@/lib/useAccess';
import { useGateAllowed } from '@/lib/useGateAllowed';
import { loadPath, savePath } from '@/storage/path';
import { loadSettings, saveSettings, type Settings } from '@/storage/settings';
import { space, stroke, useTheme } from '@/theme';

/** Grown-ups' settings. Behind the parental gate while a child plays. */
export default function SettingsScreen() {
  // A direct link without the gate is sent there (not on a grown-up's profile).
  const allowed = useGateAllowed();
  if (!allowed) return <Redirect href="/parent-gate" />;
  return <SettingsBody />;
}

function SettingsBody() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const state = useProfiles();

  const update = (change: Partial<Settings>) => {
    const next = { ...settings, ...change };
    saveSettings(next);
    setSettings(next);
  };

  const close = () => {
    closeGate();
    goHome();
  };

  return (
    <Screen footer={<PrimaryButton label={t('settings.close')} onPress={close} />}>
      <ThemedText variant="title" accessibilityRole="header">
        {t('settings.title')}
      </ThemedText>
      <ToggleRow
        label={t('settings.sound')}
        value={settings.sound}
        onChange={(sound) => update({ sound })}
      />
      <ToggleRow
        label={t('settings.haptics')}
        value={settings.haptics}
        onChange={(haptics) => update({ haptics })}
      />

      <SubscriptionPanel />

      <LevelPicker />

      <DifficultyPicker />

      <ThemedText variant="label" color="accentText">
        {t('settings.profiles')}
      </ThemedText>
      {state.profiles.map((p) => (
        <ProfileRow key={p.id} profile={p} active={p.id === state.activeId} />
      ))}
      {state.profiles.length > 1 ? (
        <SecondaryButton
          label={t('who.switch')}
          onPress={() => {
            closeGate();
            router.push('/who');
          }}
        />
      ) : null}
      {canAddProfile(state) ? (
        <PrimaryButton label={t('settings.addChild')} onPress={() => router.push('/child-new')} />
      ) : (
        <ThemedText color="textMuted">
          {t('profileErrors.limitReached', { limit: MAX_PROFILES })}
        </ThemedText>
      )}
    </Screen>
  );
}

/** The family subscription or trial, with a way to the plans or the store page. */
function SubscriptionPanel() {
  const { t, i18n } = useTranslation();
  const access = useAccess();
  const date = (ms: number) =>
    new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date(ms));

  let status: string;
  let detail: string | null = null;
  if (access.kind === 'subscribed') {
    status = t('subscription.subscribed');
    if (access.expiresAt !== null) {
      const key = access.willRenew ? 'subscription.renews' : 'subscription.ends';
      detail = t(key, { date: date(access.expiresAt) });
    }
  } else if (access.kind === 'trial') {
    status = t('subscription.trial', { count: access.daysLeft });
  } else if (access.kind === 'trialEnded') {
    status = t('subscription.trialEnded');
  } else {
    status = t('subscription.notStarted');
  }

  return (
    <View style={styles.profile}>
      <ThemedText variant="label" color="accentText">
        {t('subscription.title')}
      </ThemedText>
      <ThemedText variant="option" testID="subscription-status">
        {status}
      </ThemedText>
      {detail ? <ThemedText color="textMuted">{detail}</ThemedText> : null}
      {access.kind === 'subscribed' ? (
        <SecondaryButton
          label={t('subscription.manage')}
          onPress={() => void manageSubscription()}
        />
      ) : (
        <SecondaryButton label={t('subscription.plans')} onPress={() => router.push('/paywall')} />
      )}
    </View>
  );
}

/** The level the active profile learns at. Each level remembers where it was left. */
function LevelPicker() {
  const { t } = useTranslation();
  const profile = useActiveProfile();
  const themes =
    profile && profile.type !== 'mini' ? pathOf(content, profile.courseId, profile.type) : [];
  const [band, setBand] = useState(() =>
    profile && themes.length > 0 ? bandAt(themes, loadPath(profile).themeIndex) : undefined,
  );
  if (!profile || !band) return null;

  return (
    <View style={styles.profile}>
      <ThemedText variant="label" color="accentText">
        {t('settings.level.title')}
      </ThemedText>
      <ThemedText color="textMuted">{t('settings.level.body')}</ThemedText>
      {pathBands(themes).map((level) => (
        <ChoiceCard
          key={level}
          title={levelName(t, level)}
          selected={band === level}
          onPress={() => setBand(changeLevel(profile, level) ?? band)}
        />
      ))}
    </View>
  );
}

/** Difficulty of the active profile's content; it also adapts on its own. */
function DifficultyPicker() {
  const { t } = useTranslation();
  const profile = useActiveProfile();
  const [difficulty, setChosen] = useState<Difficulty | null>(() =>
    profile && profile.type !== 'mini' ? loadPath(profile).difficulty : null,
  );
  if (!profile || profile.type === 'mini' || difficulty === null) return null;

  const choose = (next: Difficulty) => {
    savePath(profile.id, profile.courseId, setDifficulty(loadPath(profile), next));
    setChosen(next);
  };

  return (
    <View style={styles.profile}>
      <ThemedText variant="label" color="accentText">
        {t('settings.difficulty.title')}
      </ThemedText>
      <ThemedText color="textMuted">{t('settings.difficulty.body')}</ThemedText>
      {DIFFICULTIES.map((level) => (
        <ChoiceCard
          key={level}
          title={t(`settings.difficulty.${level}`)}
          selected={difficulty === level}
          onPress={() => choose(level)}
        />
      ))}
    </View>
  );
}

function ProfileRow({ profile, active }: { profile: Profile; active: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [confirming, setConfirming] = useState(false);
  const stage = readingStage(profile);
  const kind = stage ? t(`reading.${stage}.title`) : t('settings.adult');
  return (
    <View style={[styles.profile, { borderTopColor: colors.border }]}>
      <ThemedText variant="option">{profile.nickname}</ThemedText>
      <ThemedText color="textMuted">
        {active ? `${kind} · ${t('settings.active')}` : kind}
      </ThemedText>
      {stage && !confirming ? (
        <SecondaryButton
          label={t('reading.open', { nickname: profile.nickname })}
          onPress={() =>
            router.push({ pathname: '/child-reading', params: { profile: profile.id } })
          }
        />
      ) : null}
      {profile.type === 'mini' && !confirming ? (
        <SecondaryButton
          label={t('topics.open', { nickname: profile.nickname })}
          onPress={() =>
            router.push({ pathname: '/child-topics', params: { profile: profile.id } })
          }
        />
      ) : null}
      {confirming ? (
        <>
          <ThemedText accessibilityRole="alert">
            {t('settings.confirmDelete', { nickname: profile.nickname })}
          </ThemedText>
          <SecondaryButton label={t('settings.confirmNo')} onPress={() => setConfirming(false)} />
          <PrimaryButton
            label={t('settings.confirmYes')}
            onPress={() => deleteProfile(profile.id)}
          />
        </>
      ) : (
        <View style={styles.actions}>
          {active ? null : (
            <View style={styles.grow}>
              <SecondaryButton
                label={t('settings.switchTo')}
                onPress={() => profilesStore.update((s) => setActiveProfile(s, profile.id))}
              />
            </View>
          )}
          <View style={styles.grow}>
            <SecondaryButton
              label={`${t('settings.delete')}: ${profile.nickname}`}
              onPress={() => setConfirming(true)}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  profile: {
    gap: space.sm,
    borderTopWidth: stroke.thin,
    paddingTop: space.md,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
});
