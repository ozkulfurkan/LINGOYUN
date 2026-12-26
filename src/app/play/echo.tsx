import { Redirect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ArcadeHost, ArcadeSummary, type ArcadeGameProps } from '@/components/ArcadeGame';
import { CHARACTERS } from '@/components/art/characters';
import { WordPicture } from '@/components/art/words/WordPicture';
import { GameHeader } from '@/components/GameHeader';
import { Bounce } from '@/components/Motion';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import {
  ECHO_CARDS,
  ECHO_END,
  echoDone,
  lightsUp,
  repeatCard,
  startEcho,
  type EchoCard,
  type EchoGame,
} from '@/features/games/echo';
import { seededRng } from '@/features/quiz/rng';
import { playFeedback } from '@/lib/feedback';
import { readAloud, speak, stopSpeaking } from '@/lib/speech';
import { useArcadeRound } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { space, stroke, useTheme } from '@/theme';

/** A phone without a voice never reports the end of a word: the child's turn comes anyway. */
const LONGEST_WORD_MS = 2_500;

export default function EchoScreen() {
  return <ArcadeHost game={Echo} />;
}

type Mood = 'start' | 'miss' | 'row';

/** Hear a growing row of words, then tap their cards in the same order. */
function Echo({ player, onPlayAgain }: ArcadeGameProps) {
  const { t } = useTranslation();
  const { motion } = useTheme();
  const { width, height } = useWindowDimensions();
  const game = useArcadeRound(player);
  const [echo, setEcho] = useState<EchoGame>(() =>
    startEcho({
      bundle: content,
      courseId: player.courseId,
      deck: loadDeck(player.profileId, player.courseId),
      today: game.today,
      words: player.words,
      rng: seededRng(Date.now()),
    }),
  );
  const [mood, setMood] = useState<Mood>('start');
  /** Card lit up right now: by the voice, or by the child's tap. */
  const [lit, setLit] = useState<number | null>(null);
  const [listening, setListening] = useState(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const later = useCallback((ms: number, then: () => void) => {
    timers.current.push(setTimeout(then, ms));
  }, []);
  const quiet = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    stopSpeaking();
  }, []);

  /** Says the row; then it is the child's turn. */
  const play = useCallback(
    (g: EchoGame, wait: number) => {
      quiet();
      later(wait, () => {
        const row = g.order.slice(0, g.length);
        const turn = () => {
          setLit(null);
          setListening(false);
        };
        later(row.length * LONGEST_WORD_MS, turn);
        readAloud(
          row.map((i) => ({ text: g.cards[i].word, language: g.cards[i].lang })),
          {
            onPart: (n) => setLit(lightsUp(g, n) ? row[n] : null),
            onDone: () => {
              timers.current.forEach(clearTimeout);
              timers.current = [];
              turn();
            },
          },
        );
      });
    },
    [later, quiet],
  );

  useEffect(() => {
    if (echo.cards.length === ECHO_CARDS) play(echo, motion.celebrate);
    return quiet;
    // Only on the way in; later rows are started by the child's taps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (game.result) {
    return (
      <ArcadeSummary
        player={player}
        onPlayAgain={onPlayAgain}
        result={game.result}
        grades={echo.grades}
      />
    );
  }
  if (echo.cards.length < ECHO_CARDS) return <Redirect href="/games" />;

  const tap = (card: number) => {
    const { state, result } = repeatCard(echo, card);
    if (result === 'ignored') return;
    setEcho(state);
    setLit(card);
    speak(echo.cards[card].word, echo.cards[card].lang);
    later(motion.celebrate / 2, () => setLit(null));
    if (result === 'next') return;
    setListening(true);
    if (result === 'miss') {
      setMood('miss');
      playFeedback('wrong');
      return later(motion.celebrate, () => play(state, motion.celebrate));
    }
    setMood('row');
    playFeedback('correct');
    // The words that were new in this row; the grade is the same for all of them.
    const grade = state.grades.at(-1)!;
    const fresh = echo.order.slice(echo.grades.length, state.grades.length);
    fresh.forEach((i) => game.answer(echo.cards[i].conceptId, grade));
    if (echoDone(state)) return later(motion.celebrate * 1.5, () => game.finish(state.grades));
    later(motion.celebrate, () => play(state, motion.celebrate));
  };

  const { Component: Zeynep } = CHARACTERS.zeynep;
  const message = !listening
    ? t('echo.ask')
    : t(mood === 'miss' ? 'echo.again' : mood === 'row' ? 'echo.grow' : 'echo.listen');
  const cardWidth = Math.min((width - space.xl * 2 - space.md) / 2, 200);
  const cardHeight = Math.max(84, Math.min(cardWidth * 0.82, (height - 400) / 3));
  return (
    <Screen
      footer={
        <SecondaryButton
          label={t('echo.replay')}
          onPress={() => {
            if (listening) return;
            setListening(true);
            setMood('start');
            const again = { ...echo, position: 0 };
            setEcho(again);
            play(again, 0);
          }}
        />
      }
    >
      <GameHeader answered={echo.grades.length} total={ECHO_END} gems={game.gems} />
      <View style={styles.teacher}>
        <Zeynep
          size={height < 700 ? 84 : 112}
          framing="portrait"
          expression={listening ? 'talking' : 'idle'}
        />
        <View style={styles.grow}>
          <ThemedText variant="option" accessibilityRole="header" accessibilityLiveRegion="polite">
            {message}
          </ThemedText>
          <Steps length={Math.min(echo.length, ECHO_END)} done={listening ? 0 : echo.position} />
        </View>
      </View>
      <View style={styles.grid}>
        {echo.cards.map((card, i) => (
          <Card
            key={card.conceptId}
            card={card}
            lit={lit === i}
            width={cardWidth}
            height={cardHeight}
            disabled={listening}
            onPress={() => tap(i)}
          />
        ))}
      </View>
    </Screen>
  );
}

/** One dot per word of the row; filled as the child repeats it. */
function Steps({ length, done }: { length: number; done: number }) {
  const { colors } = useTheme();
  return (
    <View style={styles.steps} testID={`echo-row:${length}`}>
      {Array.from({ length }, (_, i) => (
        <View
          key={i}
          style={[
            styles.step,
            {
              backgroundColor: i < done ? colors.correct : colors.surface,
              borderColor: colors.accentText,
            },
          ]}
        />
      ))}
    </View>
  );
}

type CardProps = {
  card: EchoCard;
  lit: boolean;
  width: number;
  height: number;
  disabled: boolean;
  onPress: () => void;
};

function Card({ card, lit, width, height, disabled, onPress }: CardProps) {
  const { colors, radii, elevation } = useTheme();
  return (
    <Bounce trigger={lit}>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={card.meaning}
        accessibilityState={{ disabled, selected: lit }}
        disabled={disabled}
        onPress={onPress}
        style={[
          styles.card,
          {
            width,
            height,
            backgroundColor: lit ? colors.highlight : colors.surface,
            borderColor: lit ? colors.accentText : colors.border,
            borderWidth: lit ? stroke.thick : stroke.thin,
            borderRadius: radii.md,
            boxShadow: elevation.surface ?? undefined,
          },
        ]}
      >
        {card.image ? <WordPicture image={card.image} size={height * 0.58} /> : null}
        <ThemedText variant="option" numberOfLines={1} adjustsFontSizeToFit style={styles.center}>
          {card.meaning}
        </ThemedText>
      </PressScale>
    </Bounce>
  );
}

const styles = StyleSheet.create({
  teacher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
  },
  grow: {
    flex: 1,
    gap: space.sm,
  },
  steps: {
    flexDirection: 'row',
    gap: space.sm,
  },
  step: {
    width: space.lg,
    height: space.lg,
    borderRadius: space.sm,
    borderWidth: stroke.thin,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.md,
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
