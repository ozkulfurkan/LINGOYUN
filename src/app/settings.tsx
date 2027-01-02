import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AdultArt, KidArt, LettersArt, MiniArt } from '@/components/illustrations';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { SegmentPicker } from '@/components/settings/SegmentPicker';
import { RowIcon, SettingsGroup, SettingsRow } from '@/components/settings/SettingsGroup';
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
import { adPrivacyRequired, showAdPrivacy } from '@/lib/ads';
import { changeLevel } from '@/lib/changeLevel';
import { goHome } from '@/lib/goHome';
import { levelName, shortLevelName } from '@/lib/levelName';
import { manageSubscription } from '@/lib/purchases';
import { useAccess } from '@/lib/useAccess';
import { useGateAllowed } from '@/lib/useGateAllowed';
import { loadPath, savePath } from '@/storage/path';
import { loadSettings, saveSettings, type Settings } from '@/storage/settings';
import { space } from '@/theme';

const ART = { mini: MiniArt, kid: KidArt, adult: AdultArt } as const;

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
  const profile = useActiveProfile();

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

      {/* A new key per profile and stage: the pickers read their start values once. */}
      {profile ? <LearningGroup key={`${profile.id}:${profile.type}`} profile={profile} /> : null}

      <SettingsGroup title={t('settings.profiles')}>
        {state.profiles.map((p) => (
          <ProfileRow key={p.id} profile={p} active={p.id === state.activeId} />
        ))}
        {state.profiles.length > 1 ? (
          <SettingsRow
            icon="swap"
            title={t('who.switch')}
            onPress={() => {
              closeGate();
              router.push('/who');
            }}
          />
        ) : null}
        {canAddProfile(state) ? (
          <SettingsRow
            icon="add"
            title={t('settings.addChild')}
            onPress={() => router.push('/child-new')}
          />
        ) : (
          <ThemedText color="textMuted">
            {t('profileErrors.limitReached', { limit: MAX_PROFILES })}
          </ThemedText>
        )}
      </SettingsGroup>

      <SettingsGroup title={t('settings.feel')}>
        <ToggleRow
          divider={false}
          picture={<RowIcon name="listen" />}
          label={t('settings.sound')}
          value={settings.sound}
          onChange={(sound) => update({ sound })}
        />
        <ToggleRow
          divider={false}
          picture={<RowIcon name="vibrate" />}
          label={t('settings.haptics')}
          value={settings.haptics}
          onChange={(haptics) => update({ haptics })}
        />
      </SettingsGroup>

      <SubscriptionGroup />
    </Screen>
  );
}

/** Europe: a grown-up who sees ads can change their consent at any time (LNG-68). */
function AdPrivacyRow() {
  const { t } = useTranslation();
  const type = useActiveProfile()?.type;
  const [required, setRequired] = useState(false);
  useEffect(() => {
    let open = true;
    if (type) void adPrivacyRequired(type).then((yes) => open && setRequired(yes));
    return () => {
      open = false;
    };
  }, [type]);
  if (!required) return null;
  return <SettingsRow title={t('subscription.adPrivacy')} onPress={() => void showAdPrivacy()} />;
}

/** The family subscription or trial, with a way to the plans or the store page. */
function SubscriptionGroup() {
  const { t, i18n } = useTranslation();
  const access = useAccess();
  const date = (ms: number) =>
    new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date(ms));

  let status: string;
  let detail: string | undefined;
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
    <SettingsGroup title={t('subscription.title')}>
      <View style={styles.status}>
        <RowIcon name="ticket" />
        <View style={styles.grow}>
          <ThemedText variant="option" testID="subscription-status">
            {status}
          </ThemedText>
          {detail ? <ThemedText color="textMuted">{detail}</ThemedText> : null}
        </View>
      </View>
      {access.kind === 'subscribed' ? (
        <SettingsRow title={t('subscription.manage')} onPress={() => void manageSubscription()} />
      ) : (
        <>
          <SettingsRow title={t('subscription.plans')} onPress={() => router.push('/paywall')} />
          <AdPrivacyRow />
        </>
      )}
    </SettingsGroup>
  );
}

/** What the active profile learns: level and difficulty, or reading stage and topics. */
function LearningGroup({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  return (
    <SettingsGroup title={t('settings.learning', { nickname: profile.nickname })}>
      {profile.type === 'mini' ? null : <LevelPicker profile={profile} type={profile.type} />}
      {profile.type === 'mini' ? null : <DifficultyPicker profile={profile} />}
      {readingStage(profile) ? <ReadingRow profile={profile} /> : null}
      {profile.type === 'mini' ? <TopicsRow profile={profile} /> : null}
    </SettingsGroup>
  );
}

/** The level the profile learns at. Each level remembers where it was left. */
function LevelPicker({ profile, type }: { profile: Profile; type: 'kid' | 'adult' }) {
  const { t } = useTranslation();
  const themes = pathOf(content, profile.courseId, type);
  const [band, setBand] = useState(() => bandAt(themes, loadPath(profile).themeIndex));
  if (!band) return null;
  return (
    <SegmentPicker
      title={t('settings.level.title')}
      // "C1 · İleri"; a kid's "Seviye 2" would only repeat the title.
      value={type === 'adult' ? levelName(t, band) : undefined}
      hint={t('settings.level.body')}
      options={pathBands(themes).map((level) => ({
        value: level,
        label: shortLevelName(level),
        accessibilityLabel: levelName(t, level),
      }))}
      selected={band}
      onSelect={(level) => setBand(changeLevel(profile, level) ?? band)}
    />
  );
}

/** Difficulty of the profile's content; it also adapts on its own. */
function DifficultyPicker({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const [difficulty, setChosen] = useState<Difficulty>(() => loadPath(profile).difficulty);
  return (
    <SegmentPicker
      title={t('settings.difficulty.title')}
      hint={t(`settings.difficulty.hint${difficulty}`)}
      options={DIFFICULTIES.map((level) => ({
        value: level,
        label: t(`settings.difficulty.${level}`),
      }))}
      selected={difficulty}
      onSelect={(next) => {
        savePath(profile, setDifficulty(loadPath(profile), next));
        setChosen(next);
      }}
    />
  );
}

function ReadingRow({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const stage = readingStage(profile);
  if (!stage) return null;
  return (
    <SettingsRow
      icon="book"
      title={t('settings.reading')}
      detail={t(`reading.${stage}.title`)}
      accessibilityLabel={t('reading.open', { nickname: profile.nickname })}
      onPress={() => router.push({ pathname: '/child-reading', params: { profile: profile.id } })}
    />
  );
}

function TopicsRow({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  return (
    <SettingsRow
      icon="list"
      title={t('settings.topics')}
      detail={t('settings.topicsDetail')}
      accessibilityLabel={t('topics.open', { nickname: profile.nickname })}
      onPress={() => router.push({ pathname: '/child-topics', params: { profile: profile.id } })}
    />
  );
}

/**
 * One profile; a tap opens what can be done with it. The active child's reading
 * stage and topics are in the learning card, so they are not repeated here.
 */
function ProfileRow({ profile, active }: { profile: Profile; active: boolean }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const stage = readingStage(profile);
  const kind = stage ? t(`reading.${stage}.title`) : t('settings.adult');
  const Art = profile.reads ? LettersArt : ART[profile.type];
  return (
    <View style={styles.profile}>
      <SettingsRow
        picture={<Art size={44} />}
        title={profile.nickname}
        detail={active ? t('settings.active') : kind}
        chevron={open ? 'up' : 'down'}
        expanded={open}
        onPress={() => {
          setOpen(!open);
          setConfirming(false);
        }}
      />
      {open && !confirming ? (
        <View style={styles.actions}>
          {active ? null : (
            <SettingsRow
              icon="swap"
              title={t('settings.switchTo')}
              onPress={() => profilesStore.update((s) => setActiveProfile(s, profile.id))}
            />
          )}
          {stage && !active ? <ReadingRow profile={profile} /> : null}
          {profile.type === 'mini' && !active ? <TopicsRow profile={profile} /> : null}
          <SettingsRow
            icon="trash"
            title={t('settings.deleteProfile')}
            accessibilityLabel={`${t('settings.delete')}: ${profile.nickname}`}
            onPress={() => setConfirming(true)}
          />
        </View>
      ) : null}
      {confirming ? (
        <View style={styles.actions}>
          <ThemedText accessibilityRole="alert">
            {t('settings.confirmDelete', { nickname: profile.nickname })}
          </ThemedText>
          <SecondaryButton label={t('settings.confirmNo')} onPress={() => setConfirming(false)} />
          <PrimaryButton
            label={t('settings.confirmYes')}
            onPress={() => deleteProfile(profile.id)}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  profile: {
    gap: space.md,
  },
  actions: {
    gap: space.md,
    paddingLeft: space.lg,
  },
});
