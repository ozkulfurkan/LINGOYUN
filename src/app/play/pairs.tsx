import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Path } from 'react-native-svg';

import { ArcadeHost, ArcadeSummary, useAfter, type ArcadeGameProps } from '@/components/ArcadeGame';
import { ClayCanvas, Gloss } from '@/components/art/clay';
import { WordPicture } from '@/components/art/words/WordPicture';
import { GameFeedback } from '@/components/GameChrome';
import { GameHeader } from '@/components/GameHeader';
import { Bounce } from '@/components/Motion';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import {
  closePair,
  flip,
  PAIR_COUNT,
  pairGrades,
  pairsDone,
  startPairs,
  type PairCard,
} from '@/features/games/pairs';
import { seededRng } from '@/features/quiz/rng';
import { playFeedback } from '@/lib/feedback';
import { speak, stopSpeaking } from '@/lib/speech';
import { useArcadeRound } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { space, stroke, useTheme } from '@/theme';

const COLUMNS = 3;
/** How long a wrong pair stays open, in celebrate durations: long enough to read both. */
const MISS_PAUSE = 2;

export default function PairsScreen() {
  return <ArcadeHost game={Pairs} />;
}

/** Twelve cards face down: a word and its meaning (picture) make a pair. */
function Pairs({ player, onPlayAgain }: ArcadeGameProps) {
  const { t } = useTranslation();
  const { motion } = useTheme();
  const { width, height } = useWindowDimensions();
  const game = useArcadeRound(player);
  const [board, setBoard] = useState(() =>
    startPairs({
      bundle: content,
      courseId: player.courseId,
      deck: loadDeck(player.profileId, player.courseId),
      today: game.today,
      words: player.words,
      rng: seededRng(Date.now()),
    }),
  );
  const [said, setSaid] = useState<string | null>(null);
  useEffect(() => stopSpeaking, []);

  const missed = board.open.length === 2;
  const done = board.cards.length > 0 && pairsDone(board);
  useAfter(missed, motion.celebrate * MISS_PAUSE, () => {
    setBoard(closePair(board));
    setSaid(null);
  });
  // The last pair is seen and heard before the summary.
  useAfter(done, motion.celebrate * MISS_PAUSE, () => game.finish(pairGrades(board)));

  if (game.result) {
    return (
      <ArcadeSummary
        player={player}
        onPlayAgain={onPlayAgain}
        result={game.result}
        grades={pairGrades(board)}
      />
    );
  }
  if (board.cards.length < 4) return <Redirect href="/games" />;

  const turn = (index: number) => {
    const { state, result } = flip(board, index);
    if (result === 'ignored') return;
    setBoard(state);
    const card = board.cards[index];
    const word = board.cards.find((c) => c.conceptId === card.conceptId && c.side === 'word')!;
    if (result === 'match') {
      const meaning = board.cards.find((c) => c.conceptId === card.conceptId && c !== word)!;
      setSaid(t('pairs.match', { word: word.text, meaning: meaning.text }));
      // Remembering a place proves little about the word: gems yes, review plan no.
      game.answer(card.conceptId, 'good', { keepDeck: true });
      playFeedback('correct');
      speak(word.text, word.lang);
      return;
    }
    setSaid(result === 'miss' ? t('pairs.miss') : null);
    if (card.side === 'word') speak(card.text, card.lang);
  };

  const cardWidth = Math.min((width - space.xl * 2 - space.md * (COLUMNS - 1)) / COLUMNS, 150);
  // Four rows between header and message, also on a small phone.
  const cardHeight = Math.max(80, Math.min(cardWidth * 1.15, (height - 310) / 4));
  return (
    <Screen footer={said ? <GameFeedback text={said} /> : null}>
      <GameHeader answered={board.found.length} total={PAIR_COUNT} gems={game.gems} />
      <ThemedText variant="option" accessibilityRole="header">
        {t('pairs.ask')}
      </ThemedText>
      <View style={styles.grid}>
        {board.cards.map((card, i) => (
          <Card
            key={`${card.conceptId}:${card.side}`}
            card={card}
            n={i + 1}
            up={board.open.includes(i) || board.found.includes(card.conceptId)}
            found={board.found.includes(card.conceptId)}
            width={cardWidth}
            height={cardHeight}
            onPress={() => turn(i)}
          />
        ))}
      </View>
    </Screen>
  );
}

type CardProps = {
  card: PairCard;
  n: number;
  up: boolean;
  found: boolean;
  width: number;
  height: number;
  onPress: () => void;
};

/** A clay card that turns around its middle; under reduced motion the face just appears. */
function Card({ card, n, up, found, width, height, onPress }: CardProps) {
  const { t } = useTranslation();
  const { colors, radii, elevation, motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const turn = useSharedValue(up ? 1 : 0);
  useEffect(() => {
    turn.set(withTiming(up ? 1 : 0, { duration: reducedMotion ? 0 : motion.feedback }));
  }, [up, reducedMotion, turn, motion.feedback]);
  const back = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 1 : 0,
    transform: [{ scaleX: Math.max(0.02, 1 - turn.get() * 2) }],
  }));
  const face = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 0 : 1,
    transform: [{ scaleX: Math.max(0.02, turn.get() * 2 - 1) }],
  }));
  const frame = { borderRadius: radii.md, boxShadow: elevation.surface ?? undefined };
  return (
    <Bounce trigger={found}>
      <PressScale
        accessibilityRole="button"
        // The face stays secret for a screen reader too.
        accessibilityLabel={up ? card.text : t('pairs.closed', { n })}
        accessibilityState={{ disabled: up, selected: found }}
        disabled={up}
        onPress={onPress}
        style={{ width, height }}
      >
        <Animated.View
          style={[styles.side, frame, { backgroundColor: colors.accent }, back]}
          pointerEvents="none"
        >
          <CardBack size={Math.min(width, height) * 0.62} />
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.side,
            frame,
            {
              backgroundColor: found ? colors.correct : colors.surface,
              borderColor: found ? colors.accentText : colors.border,
              borderWidth: found ? stroke.thick : stroke.thin,
            },
            face,
          ]}
        >
          {card.image ? <WordPicture image={card.image} size={height * 0.56} /> : null}
          <ThemedText
            variant="option"
            color={found ? 'onCorrect' : card.side === 'word' ? 'accentText' : 'text'}
            numberOfLines={card.image ? 1 : 2}
            adjustsFontSizeToFit
            style={styles.text}
          >
            {card.text}
          </ThemedText>
        </Animated.View>
      </PressScale>
    </Bounce>
  );
}

/** Two halves of a heart that belong together. */
function CardBack({ size }: { size: number }) {
  return (
    <ClayCanvas box={{ width: 100, height: 100 }} height={size} tones={['lemon', 'sky']}>
      {(fill) => (
        <>
          <Path
            d="M47 30 C40 14 12 16 12 42 C12 62 32 74 47 86 L42 68 L51 54 L42 42 Z"
            fill={fill('lemon')}
          />
          <Path
            d="M55 30 C62 14 90 16 90 42 C90 62 70 74 55 86 L50 68 L59 54 L50 42 Z"
            fill={fill('sky')}
          />
          <Gloss cx={25} cy={32} rx={7} ry={4} />
          <Gloss cx={67} cy={28} rx={6} ry={3.5} />
        </>
      )}
    </ClayCanvas>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.md,
  },
  side: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xs,
  },
  text: {
    textAlign: 'center',
  },
});
