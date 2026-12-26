import { Redirect } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { WordPicture } from '@/components/art/words/WordPicture';
import { GameFeedback, RoundSummary, withCombo } from '@/components/GameChrome';
import { GameHeader } from '@/components/GameHeader';
import { AnswerMark } from '@/components/illustrations';
import { Bounce, Shake } from '@/components/Motion';
import { PopIn } from '@/components/PopIn';
import { PressScale } from '@/components/PressScale';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import {
  claimGrades,
  currentClaim,
  judge,
  nextClaim,
  startClaims,
  verdict,
  type ClaimRound,
} from '@/features/games/true-false';
import { seededRng } from '@/features/quiz/rng';
import { comboEvent, trailingRun } from '@/lib/feedbackEvents';
import { playFeedback } from '@/lib/feedback';
import { speak, stopSpeaking } from '@/lib/speech';
import { useArcadePlayer, useArcadeRound, type ArcadePlayer } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/** Size of the picture on the claim card (art direction: the picture is the hero). */
const PICTURE = 170;

export default function TrueFalseScreen() {
  const player = useArcadePlayer();
  const [round, setRound] = useState(0);
  if (!player) return <Redirect href="/" />;
  return <Game key={round} player={player} onPlayAgain={() => setRound((n) => n + 1)} />;
}

/** An English word and a meaning: do they belong together? Quick, but without a clock. */
function Game({ player, onPlayAgain }: { player: ArcadePlayer; onPlayAgain: () => void }) {
  const { t } = useTranslation();
  const { colors, radii, elevation, motion } = useTheme();
  const game = useArcadeRound(player);
  const [round, setRound] = useState<ClaimRound>(() =>
    startClaims({
      bundle: content,
      courseId: player.courseId,
      deck: loadDeck(player.profileId, player.courseId),
      today: game.today,
      words: player.words,
      rng: seededRng(Date.now()),
    }),
  );
  const claim = currentClaim(round);
  const right = verdict(round);

  useEffect(() => {
    if (claim) speak(claim.word, claim.wordLang);
    return stopSpeaking;
    // Only when a new claim comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.index]);

  // A right answer moves on by itself; after a miss the child reads the truth first.
  const onward = useRef(() => {});
  const goOn = () => {
    const next = nextClaim(round);
    setRound(next);
    if (!currentClaim(next)) game.finish(claimGrades(next));
  };
  useEffect(() => {
    onward.current = goOn;
  });
  useEffect(() => {
    if (!right) return;
    const timer = setTimeout(() => onward.current(), motion.celebrate);
    return () => clearTimeout(timer);
  }, [right, round.index, motion.celebrate]);

  if (game.result) {
    const grades = claimGrades(round);
    return (
      <RoundSummary
        nickname={player.nickname}
        reward={game.result.reward}
        newLevel={game.result.newLevel}
        correct={grades.filter((g) => g !== 'again').length}
        total={grades.length}
        onPlayAgain={onPlayAgain}
        doneTo="/games"
      />
    );
  }
  if (round.claims.length === 0) return <Redirect href="/" />;
  if (!claim) return null;

  const answer = (says: boolean) => {
    const next = judge(round, says);
    if (next === round) return;
    setRound(next);
    const ok = verdict(next);
    // Half of all guesses are right, so only a miss changes the review plan.
    game.answer(claim.conceptId, ok ? 'good' : 'again', { keepDeck: !!ok });
    playFeedback(ok ? (comboEvent(trailingRun(claimGrades(next))) ?? 'correct') : 'wrong');
  };

  const run = trailingRun(claimGrades(round));
  return (
    <Screen
      footer={
        <View style={styles.footer}>
          {right === null ? null : (
            <GameFeedback
              text={
                right
                  ? withCombo(t('game.correct.kid'), comboEvent(run) ? run : null, t)
                  : t('trueFalse.truth', { word: claim.word, meaning: claim.truth })
              }
            />
          )}
          {right === false ? (
            <PrimaryButton label={t('common.continue')} onPress={goOn} />
          ) : (
            <View style={styles.buttons}>
              <Judge kind="wrong" disabled={right !== null} onPress={() => answer(false)} />
              <Judge kind="right" disabled={right !== null} onPress={() => answer(true)} />
            </View>
          )}
        </View>
      }
    >
      <GameHeader answered={round.answers.length} total={round.claims.length} gems={game.gems} />
      <ThemedText variant="option" accessibilityRole="header">
        {t('trueFalse.ask')}
      </ThemedText>
      <PopIn key={round.index}>
        <Shake trigger={right === false}>
          <Bounce trigger={right === true}>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel={t('trueFalse.claim', {
                word: claim.word,
                meaning: claim.meaning,
              })}
              accessibilityHint={t('quiz.speak')}
              onPress={() => speak(claim.word, claim.wordLang)}
              testID="claim"
              style={[
                styles.card,
                {
                  backgroundColor: right ? colors.correct : colors.surface,
                  borderColor: right ? colors.accentText : colors.border,
                  borderWidth: right ? stroke.thick : stroke.thin,
                  borderRadius: radii.lg,
                  boxShadow: elevation.surface ?? undefined,
                },
              ]}
            >
              <ThemedText
                variant="title"
                color={right ? 'onCorrect' : 'accentText'}
                style={styles.center}
              >
                {claim.word}
              </ThemedText>
              {claim.image ? <WordPicture image={claim.image} size={PICTURE} /> : null}
              <ThemedText
                variant="title"
                color={right ? 'onCorrect' : 'text'}
                style={styles.center}
              >
                {claim.meaning}
              </ThemedText>
            </PressScale>
          </Bounce>
        </Shake>
      </PopIn>
    </Screen>
  );
}

/** Big tick or cross button: shape and colour say the same thing. */
function Judge({
  kind,
  disabled,
  onPress,
}: {
  kind: 'right' | 'wrong';
  disabled: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const right = kind === 'right';
  const label = t(right ? 'trueFalse.yes' : 'trueFalse.no');
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.judge,
        {
          backgroundColor: right ? colors.correct : colors.incorrect,
          borderRadius: radii.pill,
          boxShadow: (right ? elevation.correct : elevation.surface) ?? undefined,
        },
      ]}
    >
      <AnswerMark kind={kind} />
      <ThemedText variant="option" color={right ? 'onCorrect' : 'onIncorrect'}>
        {label}
      </ThemedText>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: space.md,
  },
  buttons: {
    flexDirection: 'row',
    gap: space.lg,
  },
  judge: {
    flex: 1,
    minHeight: touchTarget.mini * 1.1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    minHeight: 220,
    padding: space.xl,
  },
  center: {
    textAlign: 'center',
  },
});
