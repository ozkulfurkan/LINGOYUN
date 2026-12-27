import { Redirect } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Ellipse, Path } from 'react-native-svg';

import { CHARACTERS } from '@/components/art/characters';
import { ClayCanvas, Gloss } from '@/components/art/clay';
import { WordPicture } from '@/components/art/words/WordPicture';
import { GameFeedback, RoundSummary, withCombo } from '@/components/GameChrome';
import { GameHeader } from '@/components/GameHeader';
import { PopIn } from '@/components/PopIn';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import {
  currentRow,
  isAcross,
  isLanded,
  nextRow,
  startCrossing,
  stepOn,
  STONES_PER_ROW,
  type Crossing,
} from '@/features/games/stepping-stones';
import { seededRng } from '@/features/quiz/rng';
import { comboEvent, trailingRun } from '@/lib/feedbackEvents';
import { playFeedback } from '@/lib/feedback';
import { speak, stopSpeaking } from '@/lib/speech';
import { useArcadePlayer, useArcadeRound, type ArcadePlayer } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { space, useTheme } from '@/theme';
import type { ArtToneName } from '@/theme/artPalette';

const STONE_TONES: readonly ArtToneName[] = ['lemon', 'cream', 'lemon'];
/** Time on the new stone before the next row, in celebrate durations: the word is heard. */
const LANDED_PAUSE = 1.6;

export default function SteppingStonesScreen() {
  const player = useArcadePlayer();
  const [round, setRound] = useState(0);
  if (!player) return <Redirect href="/" />;
  return <Game key={round} player={player} onPlayAgain={() => setRound((n) => n + 1)} />;
}

/**
 * Nehir crosses the river: each row asks a word, three stones carry answers.
 * The right one holds, a wrong one sinks. No clock and no falling in.
 */
function Game({ player, onPlayAgain }: { player: ArcadePlayer; onPlayAgain: () => void }) {
  const { t } = useTranslation();
  const { colors, radii, motion } = useTheme();
  const { width } = useWindowDimensions();
  const game = useArcadeRound(player);
  const [crossing, setCrossing] = useState<Crossing>(() =>
    startCrossing({
      bundle: content,
      courseId: player.courseId,
      deck: loadDeck(player.profileId, player.courseId),
      today: game.today,
      words: player.words,
      rng: seededRng(Date.now()),
    }),
  );
  const row = currentRow(crossing);
  const landed = isLanded(crossing);

  // The question is read out, as in the other games for this age (kids-ux).
  useEffect(() => {
    if (row) speak(row.prompt, row.promptLang);
    return stopSpeaking;
    // Only when a new row comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row?.conceptId]);

  // After a hop the next row comes by itself, once the word has been heard.
  const onward = useRef(() => {});
  useEffect(() => {
    onward.current = () => {
      const next = nextRow(crossing);
      setCrossing(next);
      if (isAcross(next)) game.finish(next.grades);
    };
  });
  useEffect(() => {
    if (!landed) return;
    const timer = setTimeout(() => onward.current(), motion.celebrate * LANDED_PAUSE);
    return () => clearTimeout(timer);
  }, [landed, crossing.index, motion.celebrate]);

  if (game.result) {
    return (
      <RoundSummary
        nickname={player.nickname}
        reward={game.result.reward}
        newLevel={game.result.newLevel}
        correct={crossing.grades.filter((g) => g !== 'again').length}
        total={crossing.grades.length}
        onPlayAgain={onPlayAgain}
        doneTo="/games"
      />
    );
  }
  if (crossing.rows.length === 0) return <Redirect href="/" />;
  if (!row) return null;

  const step = (stone: number) => {
    const { state, result } = stepOn(crossing, stone);
    if (result === 'ignored') return;
    setCrossing(state);
    if (result === 'splash') return playFeedback('wrong');
    const grade = state.grades[state.grades.length - 1];
    game.answer(row.conceptId, grade);
    playFeedback((grade === 'good' && comboEvent(trailingRun(state.grades))) || 'correct');
    speak(row.options[row.correctIndex].text, row.answerLang);
  };

  const river = width - space.lg * 2;
  const stone = (river - space.sm * (STONES_PER_ROW + 1)) / STONES_PER_ROW;
  const child = Math.min(river * 0.42, 170);
  const run = trailingRun(crossing.grades);
  const feedback = landed
    ? crossing.sunk.length === 0
      ? withCombo(t('game.correct.kid'), comboEvent(run) ? run : null, t)
      : t('stones.across')
    : crossing.sunk.length > 0
      ? t('stones.splash')
      : null;

  return (
    <Screen footer={feedback ? <GameFeedback text={feedback} /> : null}>
      <GameHeader answered={crossing.grades.length} total={crossing.rows.length} gems={game.gems} />
      <View style={styles.question}>
        {row.image ? <WordPicture image={row.image} size={96} /> : null}
        <View style={styles.grow}>
          <ThemedText color="textMuted">{t(`stones.ask.${row.answerLang}`)}</ThemedText>
          <ThemedText
            variant="title"
            color="accentText"
            accessibilityRole="header"
            testID="stones-prompt"
          >
            {row.prompt}
          </ThemedText>
        </View>
      </View>
      <View
        style={[
          styles.river,
          {
            width: river,
            // Room above the stones for Nehir standing on one.
            paddingTop: child * 0.85,
            borderRadius: radii.lg,
            backgroundColor: colors.info,
          },
        ]}
      >
        <Waves width={river} />
        <View style={styles.row} key={crossing.index}>
          {row.options.map((option, i) => (
            <PopIn key={option.conceptId}>
              <Stone
                text={option.text}
                width={stone}
                tone={STONE_TONES[i]}
                sunk={crossing.sunk.includes(i)}
                right={landed && i === row.correctIndex}
                disabled={landed || crossing.sunk.includes(i)}
                onPress={() => step(i)}
              />
            </PopIn>
          ))}
        </View>
        <Hopper
          key={`hop:${crossing.index}`}
          landed={landed}
          // From the middle of the near side to the middle of the chosen stone.
          dx={(row.correctIndex - (STONES_PER_ROW - 1) / 2) * (stone + space.sm)}
          // Her feet go from the near side to the middle of the stone.
          dy={-(child + space.lg + (stone * STONE_BOX.height) / STONE_BOX.width / 2)}
          size={child}
        />
      </View>
    </Screen>
  );
}

/** Nehir waiting on the near side, then hopping onto the right stone. */
function Hopper({
  landed,
  dx,
  dy,
  size,
}: {
  landed: boolean;
  dx: number;
  dy: number;
  size: number;
}) {
  const { motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const { Component } = CHARACTERS.nehir;
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  useEffect(() => {
    if (!landed) return;
    if (reducedMotion) {
      x.set(dx);
      y.set(dy);
      return;
    }
    x.set(withTiming(dx, { duration: motion.feedback * 1.5 }));
    y.set(
      withSequence(
        withTiming(dy * 1.15, { duration: motion.feedback }),
        withTiming(dy, { duration: motion.feedback / 2 }),
      ),
    );
  }, [landed, reducedMotion, dx, dy, x, y, motion.feedback]);

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.hopper, animated]}>
      <Component size={size} expression={landed ? 'happy' : 'idle'} />
    </Animated.View>
  );
}

type StoneProps = {
  text: string;
  width: number;
  tone: ArtToneName;
  sunk: boolean;
  right: boolean;
  disabled: boolean;
  onPress: () => void;
};

const STONE_BOX = { width: 100, height: 78 };

/** A flat clay stone with a word on it; a wrong one goes under, leaving rings. */
function Stone({ text, width, tone, sunk, right, disabled, onPress }: StoneProps) {
  const { t } = useTranslation();
  const { colors, motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const down = useSharedValue(0);
  useEffect(() => {
    down.set(withTiming(sunk ? 1 : 0, { duration: motion.feedback }));
  }, [sunk, down, motion.feedback]);
  const height = (width * STONE_BOX.height) / STONE_BOX.width;
  const animated = useAnimatedStyle(() => ({
    opacity: 1 - down.get(),
    transform: [{ translateY: reducedMotion ? 0 : down.get() * height * 0.35 }],
  }));
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={sunk ? t('stones.sunk', { word: text }) : text}
      accessibilityState={{ disabled, selected: right }}
      disabled={disabled}
      onPress={onPress}
      style={{ width, height }}
    >
      <View style={StyleSheet.absoluteFill}>
        <ClayCanvas box={STONE_BOX} height={height} tones={[]}>
          {() => (
            <Ellipse
              cx={50}
              cy={50}
              rx={sunk ? 34 : 48}
              ry={sunk ? 14 : 25}
              fill="none"
              stroke={colors.onInfo}
              strokeWidth={2}
              opacity={0.6}
            />
          )}
        </ClayCanvas>
      </View>
      <Animated.View style={[styles.stone, { width, height }, animated]}>
        <View style={StyleSheet.absoluteFill}>
          <ClayCanvas box={STONE_BOX} height={height} tones={[right ? 'mint' : tone]}>
            {(fill) => (
              <>
                <Path
                  d="M4 40 C2 14 26 5 52 5 C80 5 98 16 96 42 C94 64 74 70 48 70 C22 70 6 62 4 40 Z"
                  fill={fill(right ? 'mint' : tone)}
                  stroke={right ? colors.accentText : 'none'}
                  strokeWidth={right ? 4 : 0}
                />
                <Gloss cx={27} cy={17} rx={9} ry={4} />
              </>
            )}
          </ClayCanvas>
        </View>
        <ThemedText
          variant="option"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.word, { width: width * 0.86 }]}
        >
          {text}
        </ThemedText>
      </Animated.View>
    </PressScale>
  );
}

/** Light wave lines on the water; decoration only. */
function Waves({ width }: { width: number }) {
  const { colors } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <ClayCanvas box={{ width: 300, height: 300 }} height={width} tones={[]}>
        {() =>
          [26, 128, 182, 246].map((y, i) => (
            <Path
              key={y}
              d={`M${i % 2 ? 150 : 18} ${y} q12 -9 24 0 t24 0 t24 0 t24 0`}
              fill="none"
              stroke={colors.onInfo}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.35}
            />
          ))
        }
      </ClayCanvas>
    </View>
  );
}

const styles = StyleSheet.create({
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 96,
  },
  grow: {
    flex: 1,
  },
  river: {
    alignSelf: 'center',
    overflow: 'hidden',
    paddingBottom: space.md,
    gap: space.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.sm,
  },
  hopper: {
    alignSelf: 'center',
  },
  stone: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  word: {
    textAlign: 'center',
  },
});
