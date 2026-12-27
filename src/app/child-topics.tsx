import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { WordPicture } from '@/components/art/words/WordPicture';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { ToggleRow } from '@/components/ToggleRow';
import { content } from '@/content/bundle';
import {
  miniWorlds,
  openTopics,
  setTopicOpen,
  STAGE_COUNT,
  topicState,
  type Topics,
} from '@/features/games/mini';
import { useProfiles, type Profile } from '@/features/profiles';
import { useGateAllowed } from '@/lib/useGateAllowed';
import { loadTopics, saveTopics } from '@/storage/topics';
import { touchTarget } from '@/theme';

/** A grown-up picks the topics a 2–7 child sees (LNG-58). Behind the gate, like settings. */
export default function ChildTopicsScreen() {
  const allowed = useGateAllowed();
  const { profile: id } = useLocalSearchParams<{ profile?: string }>();
  const child = useProfiles().profiles.find((p) => p.id === id && p.type === 'mini');
  if (!allowed) return <Redirect href="/parent-gate" />;
  if (!child) return <Redirect href="/settings" />;
  return <ChildTopics key={child.id} child={child} />;
}

function ChildTopics({ child }: { child: Profile }) {
  const { t } = useTranslation();
  const worlds = miniWorlds(content, child.courseId);
  const [topics, setTopics] = useState(() => loadTopics(child.id, child.courseId));
  const open = openTopics(worlds, topics).map((w) => w.id);

  const update = (next: Topics) => {
    saveTopics(child.id, child.courseId, next);
    setTopics(next);
  };

  return (
    <Screen
      footer={
        <PrimaryButton label={t('topics.back')} onPress={() => router.dismissTo('/settings')} />
      }
    >
      <ThemedText variant="title" accessibilityRole="header">
        {t('topics.title', { nickname: child.nickname })}
      </ThemedText>
      <ThemedText color="textMuted">{t(topics.chosen ? 'topics.own' : 'topics.auto')}</ThemedText>
      {topics.chosen ? (
        <SecondaryButton
          label={t('topics.reset')}
          onPress={() => update({ ...topics, chosen: null })}
        />
      ) : null}
      {worlds.map((w) => {
        const isOpen = open.includes(w.id);
        return (
          <ToggleRow
            key={w.id}
            picture={<WordPicture image={w.cover} size={touchTarget.mini} />}
            label={t(`mini.worlds.${w.id}` as 'mini.worlds.animals')}
            detail={t('topics.stars', { done: topicState(topics, w.id).done, total: STAGE_COUNT })}
            value={isOpen}
            // The child always keeps one topic to play.
            disabled={isOpen && open.length === 1}
            onChange={(value) => update(setTopicOpen(worlds, topics, w.id, value))}
          />
        );
      })}
    </Screen>
  );
}
