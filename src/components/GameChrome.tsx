import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { SessionReward } from '@/features/progress';
import { playFeedback } from '@/lib/feedback';
import { goHome } from '@/lib/goHome';
import { space, stroke, touchTarget, useTheme } from '@/theme';

import { Confetti } from './Confetti';
import { CloseIcon, GemIcon, LevelMedal } from './illustrations';
import { MarkConcept } from './MarkButton';
import { Pulse } from './Motion';
import { PopIn } from './PopIn';
import { PressScale } from './PressScale';
import { PrimaryButton } from './PrimaryButton';
import { Screen } from './Screen';
import { SecondaryButton } from './SecondaryButton';
import { ThemedText } from './ThemedText';

type Page = Parameters<typeof goHome>[0];

/** Leaves a screen for the home screen, or a free game for the games page. */
export function CloseButton({ to = '/' }: { to?: Page }) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={t('game.close')}
      onPress={() => goHome(to)}
      style={[
        styles.close,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.sm,
          boxShadow: elevation.surface ?? undefined,
        },
      ]}
    >
      <CloseIcon />
    </PressScale>
  );
}

export function GemCount({ gems }: { gems: number }) {
  const { t } = useTranslation();
  return (
    <View style={styles.gems} accessible accessibilityLabel={t('game.gemsLabel', { n: gems })}>
      <Pulse value={gems}>
        <GemIcon />
      </Pulse>
      <ThemedText variant="option">{String(gems)}</ThemedText>
    </View>
  );
}

/**
 * The verdict above the continue button, announced to screen readers. With
 * `conceptId`, a grown-up can mark the word that was asked (LNG-66).
 */
export function GameFeedback({ text, conceptId }: { text: string; conceptId?: string }) {
  const { colors, radii } = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.feedback, { backgroundColor: colors.surfaceInverse, borderRadius: radii.md }]}
    >
      <ThemedText
        variant="option"
        color="onSurfaceInverse"
        accessibilityRole="alert"
        style={styles.feedbackText}
      >
        {text}
      </ThemedText>
      {conceptId ? <MarkConcept conceptId={conceptId} /> : null}
    </View>
  );
}

type SummaryProps = {
  nickname: string;
  reward: SessionReward;
  /** Level just unlocked by this round, if any. */
  newLevel?: string | null;
  correct: number;
  total: number;
  onPlayAgain: () => void;
  /** Where "done" leads. */
  doneTo?: Page;
};

/** End-of-round screen shared by every game. */
export function RoundSummary({
  nickname,
  reward,
  newLevel = null,
  correct,
  total,
  onPlayAgain,
  doneTo = '/',
}: SummaryProps) {
  const { t } = useTranslation();
  const celebrate = reward.perfect || newLevel !== null;
  useEffect(() => {
    playFeedback(newLevel ? 'levelUp' : 'complete');
  }, [newLevel]);
  return (
    <>
      <Screen
        footer={
          <View style={styles.footer}>
            <PrimaryButton label={t('game.summary.again')} onPress={onPlayAgain} />
            <SecondaryButton label={t('game.summary.done')} onPress={() => goHome(doneTo)} />
          </View>
        }
      >
        <View style={styles.medal}>
          <PopIn>
            <LevelMedal />
          </PopIn>
        </View>
        <ThemedText variant="label" color="accentText">
          {t('game.summary.eyebrow')}
        </ThemedText>
        <ThemedText variant="title" accessibilityRole="header">
          {reward.perfect
            ? t('game.summary.perfect', { nickname })
            : t('game.summary.finished', { nickname })}
        </ThemedText>
        {newLevel ? <Stat text={t('game.summary.levelUp', { level: newLevel })} /> : null}
        <Stat text={t('game.summary.score', { correct, total })} />
        <Stat text={t('game.summary.xp', { n: reward.xp })} />
        <Stat text={t('game.summary.gems', { n: reward.gems })} />
        <Stat text={t('game.summary.streak', { n: reward.streak })} />
        {reward.usedFreezes > 0 ? <Stat text={t('game.summary.freezeUsed')} /> : null}
        {reward.newBadges.length > 0 ? (
          <Stat text={t('game.summary.badges', { n: reward.newBadges.length })} />
        ) : null}
      </Screen>
      {celebrate ? <Confetti /> : null}
    </>
  );
}

function Stat({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.stat, { borderTopColor: colors.border }]}>
      <ThemedText variant="option">{text}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  close: {
    width: touchTarget.kid,
    height: touchTarget.kid,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thin,
  },
  gems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  feedbackText: {
    flex: 1,
  },
  footer: {
    gap: space.md,
  },
  medal: {
    alignItems: 'flex-start',
    paddingVertical: space.lg,
  },
  stat: {
    borderTopWidth: stroke.thin,
    paddingTop: space.sm,
  },
});

/** Praise plus the run of right answers at a combo moment, e.g. "Aferin! 3 doğru üst üste!". */
export function withCombo(
  praise: string,
  run: number | null,
  t: ReturnType<typeof useTranslation>['t'],
): string {
  return run ? `${praise} ${t('game.combo', { n: run })}` : praise;
}
