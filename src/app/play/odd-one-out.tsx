import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ArcadeHost, ArcadeSummary, type ArcadeGameProps } from '@/components/ArcadeGame';
import { WordPicture } from '@/components/art/words/WordPicture';
import { GameFeedback, withCombo } from '@/components/GameChrome';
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
  currentSet,
  isFound,
  nextSet,
  pickOdd,
  startOdd,
  type OddCard,
} from '@/features/games/odd-one-out';
import { seededRng } from '@/features/quiz/rng';
import { playFeedback } from '@/lib/feedback';
import { comboEvent, trailingRun } from '@/lib/feedbackEvents';
import { speak, stopSpeaking } from '@/lib/speech';
import { useArcadeRound } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { dimmedOpacity, space, stroke, useTheme } from '@/theme';

/** Easy picture words of the youngest, for a child whose path has few groups yet. */
const SPARE = content.concepts.filter((c) => c.ageGroups.includes('mini')).map((c) => c.id);

export default function OddOneOutScreen() {
  return <ArcadeHost game={OddOneOut} />;
}

/**
 * Four words to learn, three of one kind. Pictures and meanings stay hidden
 * until it is solved: they are the reward and the check.
 */
function OddOneOut({ player, onPlayAgain }: ArcadeGameProps) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const game = useArcadeRound(player);
  const [round, setRound] = useState(() =>
    startOdd({
      bundle: content,
      courseId: player.courseId,
      deck: loadDeck(player.profileId, player.courseId),
      today: game.today,
      words: player.words,
      spare: SPARE,
      rng: seededRng(Date.now()),
    }),
  );
  const set = currentSet(round);
  const found = isFound(round);
  useEffect(() => stopSpeaking, []);

  if (game.result) {
    return (
      <ArcadeSummary
        player={player}
        onPlayAgain={onPlayAgain}
        result={game.result}
        grades={round.grades}
      />
    );
  }
  if (round.sets.length === 0) return <Redirect href="/games" />;
  if (!set) return null;

  const pick = (i: number) => {
    // Every tap says the word: hearing it is part of finding out.
    speak(set.cards[i].word, set.lang);
    const { state, result } = pickOdd(round, i);
    if (result === 'ignored') return;
    setRound(state);
    if (result === 'wrong') return playFeedback('wrong');
    const grade = state.grades.at(-1)!;
    game.answer(set.cards[i].conceptId, grade);
    playFeedback((grade === 'good' && comboEvent(trailingRun(state.grades))) || 'correct');
  };
  const goOn = () => {
    const next = nextSet(round);
    setRound(next);
    if (!currentSet(next)) game.finish(next.grades);
  };

  const run = trailingRun(round.grades);
  const size = Math.min((width - space.xl * 2 - space.lg) / 2, 200, (height - 390) / 2);
  return (
    <Screen
      footer={
        <View style={styles.footer}>
          {found ? (
            <GameFeedback
              text={withCombo(t(`odd.rest.${set.group}`), comboEvent(run) ? run : null, t)}
            />
          ) : round.wrong.length > 0 ? (
            <GameFeedback text={t('odd.again')} />
          ) : null}
          {found ? <PrimaryButton label={t('common.continue')} onPress={goOn} /> : null}
        </View>
      }
    >
      <GameHeader answered={round.grades.length} total={round.sets.length} gems={game.gems} />
      <ThemedText variant="title" accessibilityRole="header">
        {t('odd.ask')}
      </ThemedText>
      <View style={styles.grid} testID={`odd:${round.index}`}>
        {set.cards.map((card, i) => (
          <PopIn key={`${round.index}:${card.conceptId}`}>
            <Card
              card={card}
              size={size}
              state={
                found && i === set.odd
                  ? 'odd'
                  : found
                    ? 'rest'
                    : round.wrong.includes(i)
                      ? 'wrong'
                      : 'open'
              }
              onPress={() => pick(i)}
            />
          </PopIn>
        ))}
      </View>
    </Screen>
  );
}

type CardProps = {
  card: OddCard;
  size: number;
  state: 'open' | 'wrong' | 'rest' | 'odd';
  onPress: () => void;
};

function Card({ card, size, state, onPress }: CardProps) {
  const { colors, radii, elevation } = useTheme();
  const solved = state === 'odd' || state === 'rest';
  const odd = state === 'odd';
  return (
    <Shake trigger={state === 'wrong'}>
      <Bounce trigger={odd}>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={solved ? `${card.word}: ${card.meaning}` : card.word}
          accessibilityState={{ selected: odd }}
          onPress={onPress}
          style={[
            styles.card,
            {
              width: size,
              height: size,
              backgroundColor: odd
                ? colors.correct
                : state === 'wrong'
                  ? colors.incorrect
                  : colors.surface,
              borderColor: odd ? colors.accentText : colors.border,
              borderWidth: odd ? stroke.thick : stroke.thin,
              borderRadius: radii.lg,
              boxShadow: elevation.surface ?? undefined,
              opacity: state === 'wrong' ? dimmedOpacity + 0.3 : 1,
            },
          ]}
        >
          {solved && card.image ? (
            <PopIn>
              <WordPicture image={card.image} size={size * 0.46} />
            </PopIn>
          ) : null}
          {state === 'wrong' ? <AnswerMark kind="wrong" /> : null}
          <ThemedText
            variant={solved ? 'option' : 'title'}
            color={odd ? 'onCorrect' : state === 'wrong' ? 'onIncorrect' : 'accentText'}
            numberOfLines={1}
            adjustsFontSizeToFit
            style={styles.center}
          >
            {card.word}
          </ThemedText>
          {solved ? (
            <ThemedText
              color={odd ? 'onCorrect' : 'text'}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.center}
            >
              {card.meaning}
            </ThemedText>
          ) : null}
        </PressScale>
      </Bounce>
    </Shake>
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: space.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.lg,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
  },
  center: {
    textAlign: 'center',
  },
});
