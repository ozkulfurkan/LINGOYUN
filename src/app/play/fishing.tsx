import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Circle, Ellipse, Path } from 'react-native-svg';

import { ArcadeHost, ArcadeSummary, useAfter, type ArcadeGameProps } from '@/components/ArcadeGame';
import { CHARACTERS } from '@/components/art/characters';
import { ClayCanvas, Gloss } from '@/components/art/clay';
import { WordPicture } from '@/components/art/words/WordPicture';
import { GameFeedback } from '@/components/GameChrome';
import { GameHeader } from '@/components/GameHeader';
import { SpeakerIcon } from '@/components/illustrations';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import {
  currentRow,
  isLanded,
  nextRow,
  startCrossing,
  stepOn,
} from '@/features/games/stepping-stones';
import { seededRng } from '@/features/quiz/rng';
import { playFeedback } from '@/lib/feedback';
import { comboEvent, trailingRun } from '@/lib/feedbackEvents';
import { speak, stopSpeaking } from '@/lib/speech';
import { useArcadeRound } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { space, touchTarget, useTheme } from '@/theme';
import { artPalette, type ArtToneName } from '@/theme/artPalette';

const FISH = 4;
const FISH_TONES: readonly ArtToneName[] = ['lemon', 'mint', 'orange', 'cream'];
/** The catch is looked at and heard before the next word, in celebrate durations. */
const CATCH_PAUSE = 2.2;
/** Share of the sea a fish swims to and fro: slow and short, so it is easy to hit. */
const SWIM = 0.07;

export default function FishingScreen() {
  return <ArcadeHost game={Fishing} />;
}

/** Longer meanings get the whole side of the fish, on two lines, without the picture. */
const MAX_TEXT_WITH_PICTURE = 9;

/** Kerem fishes: a word is said, four fish carry meanings. A wrong fish swims away. */
function Fishing({ player, onPlayAgain }: ArcadeGameProps) {
  const { t } = useTranslation();
  const { colors, radii, motion } = useTheme();
  const { width, height } = useWindowDimensions();
  const game = useArcadeRound(player);
  const [round, setRound] = useState(() =>
    startCrossing({
      bundle: content,
      courseId: player.courseId,
      deck: loadDeck(player.profileId, player.courseId),
      today: game.today,
      words: player.words,
      rng: seededRng(Date.now()),
      choices: FISH,
      direction: 'targetToNative',
    }),
  );
  const row = currentRow(round);
  const caught = isLanded(round);

  useEffect(() => {
    if (row) speak(row.prompt, row.promptLang);
    return stopSpeaking;
    // Only when a new word comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row?.conceptId]);
  useAfter(caught, motion.celebrate * CATCH_PAUSE, () => {
    const next = nextRow(round);
    setRound(next);
    if (!currentRow(next)) game.finish(next.grades);
  });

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
  if (round.rows.length === 0) return <Redirect href="/games" />;
  if (!row) return null;

  const tap = (fish: number) => {
    const { state, result } = stepOn(round, fish);
    if (result === 'ignored') return;
    setRound(state);
    speak(row.prompt, row.promptLang);
    if (result === 'splash') return playFeedback('wrong');
    const grade = state.grades.at(-1)!;
    game.answer(row.conceptId, grade);
    playFeedback((grade === 'good' && comboEvent(trailingRun(state.grades))) || 'correct');
  };

  const sea = Math.min(width - space.lg * 2, 480);
  const depth = Math.max(300, Math.min(height * 0.5, 430));
  const fish = Math.min(sea * 0.54, 220);
  const lane = (depth - space.lg) / FISH;
  const { Component: Kerem } = CHARACTERS.kerem;
  // The word is written out once listening alone was not enough, and at the end.
  const feedback = caught
    ? t('fishing.caught', { word: row.prompt, meaning: row.options[row.correctIndex].text })
    : round.sunk.length > 0
      ? t('fishing.fled', { word: row.prompt })
      : null;
  return (
    <Screen footer={feedback ? <GameFeedback text={feedback} /> : null}>
      <GameHeader answered={round.grades.length} total={round.rows.length} gems={game.gems} />
      <View style={styles.pier}>
        <Kerem
          size={height < 700 ? 84 : 112}
          framing="portrait"
          expression={caught ? 'happy' : 'idle'}
        />
        <ThemedText variant="option" accessibilityRole="header" style={styles.grow}>
          {t('fishing.ask')}
        </ThemedText>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={t('fishing.listen')}
          onPress={() => speak(row.prompt, row.promptLang)}
          testID="fishing-listen"
          style={[styles.speaker, { backgroundColor: colors.info, borderRadius: radii.pill }]}
        >
          <SpeakerIcon />
        </PressScale>
      </View>
      <View
        style={[
          styles.sea,
          { width: sea, height: depth, borderRadius: radii.lg, backgroundColor: colors.info },
        ]}
      >
        <SeaBed width={sea} height={depth} />
        {row.options.map((option, i) => (
          <Swimmer
            key={`${round.index}:${option.conceptId}`}
            text={option.text}
            image={option.image}
            lane={i}
            top={space.sm + i * lane + (lane - fish * FISH_RATIO) / 2}
            left={i % 2 ? sea - fish - sea * SWIM - space.sm : sea * SWIM + space.sm}
            width={fish}
            swim={sea * SWIM}
            state={
              caught && i === row.correctIndex
                ? 'caught'
                : round.sunk.includes(i)
                  ? 'fled'
                  : 'swims'
            }
            disabled={caught || round.sunk.includes(i)}
            onPress={() => tap(i)}
          />
        ))}
      </View>
    </Screen>
  );
}

const FISH_BOX = { width: 150, height: 78 };
const FISH_RATIO = FISH_BOX.height / FISH_BOX.width;

type SwimmerProps = {
  text: string;
  image?: string;
  lane: number;
  top: number;
  left: number;
  width: number;
  swim: number;
  state: 'swims' | 'caught' | 'fled';
  disabled: boolean;
  onPress: () => void;
};

/** A clay fish with a meaning on its side. */
function Swimmer(props: SwimmerProps) {
  const { text, image, lane, top, left, width, swim, state, disabled, onPress } = props;
  const { t } = useTranslation();
  const { colors, motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const toRight = lane % 2 === 0;
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const shown = useSharedValue(1);

  useEffect(() => {
    if (state === 'fled') {
      shown.set(withTiming(0, { duration: motion.celebrate }));
      if (!reducedMotion)
        x.set(withTiming(width * (toRight ? 2.4 : -2.4), { duration: motion.celebrate }));
      return;
    }
    if (reducedMotion) return;
    if (state === 'caught') {
      x.set(withTiming(0, { duration: motion.feedback }));
      // Pulled up by the line, then bobbing at the surface of its lane.
      y.set(
        withSequence(
          withTiming(-space.md, { duration: motion.feedback }),
          withRepeat(withTiming(0, { duration: motion.feedback }), 4, true),
        ),
      );
      return;
    }
    // Neighbours swim at slightly different speeds, so the shoal looks alive.
    x.set(
      withRepeat(
        withTiming(toRight ? swim : -swim, {
          duration: motion.float * (1.4 + lane * 0.2),
          easing: Easing.inOut(Easing.quad),
        }),
        -1,
        true,
      ),
    );
  }, [state, reducedMotion, toRight, lane, swim, width, x, y, shown, motion]);

  const animated = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));
  const height = width * FISH_RATIO;
  const picture = image && text.length <= MAX_TEXT_WITH_PICTURE ? image : undefined;
  const tone = state === 'caught' ? 'mint' : FISH_TONES[lane];
  return (
    <Animated.View style={[styles.fish, { top, left, width, height }, animated]}>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={state === 'fled' ? t('fishing.gone', { meaning: text }) : text}
        accessibilityState={{ disabled, selected: state === 'caught' }}
        disabled={disabled}
        onPress={onPress}
        style={styles.fishButton}
      >
        <View style={[StyleSheet.absoluteFill, toRight ? null : styles.flipped]}>
          <FishArt tone={tone} width={width} caught={state === 'caught'} line={colors.accentText} />
        </View>
        <View
          style={[
            styles.label,
            toRight
              ? { paddingLeft: width * 0.12, paddingRight: width * 0.2 }
              : { paddingLeft: width * 0.2, paddingRight: width * 0.12 },
          ]}
        >
          {picture ? <WordPicture image={picture} size={height * 0.5} /> : null}
          <ThemedText
            variant="option"
            numberOfLines={picture ? 1 : 2}
            adjustsFontSizeToFit
            style={[styles.center, { maxWidth: width * 0.6 }]}
          >
            {text}
          </ThemedText>
        </View>
      </PressScale>
    </Animated.View>
  );
}

/** Swims to the right; room on its side for the meaning. */
function FishArt({
  tone,
  width,
  caught,
  line,
}: {
  tone: ArtToneName;
  width: number;
  caught: boolean;
  line: string;
}) {
  const { ink, gloss } = artPalette;
  return (
    <ClayCanvas box={FISH_BOX} height={width * FISH_RATIO} tones={[tone, 'berry']}>
      {(fill) => (
        <>
          <Path
            d="M24 40 C10 22 2 20 3 28 C5 36 5 44 3 52 C2 60 10 58 24 40 Z"
            fill={fill('berry')}
          />
          <Path d="M58 12 C66 0 88 0 96 10 Z" fill={fill('berry')} />
          <Path
            d="M16 40 C30 14 56 6 86 6 C122 6 146 24 146 40 C146 58 122 73 86 73 C56 73 30 64 16 40 Z"
            fill={fill(tone)}
            stroke={caught ? line : 'none'}
            strokeWidth={caught ? 4 : 0}
          />
          <Circle cx={126} cy={33} r={6.5} fill={gloss} />
          <Circle cx={128} cy={33} r={3.8} fill={ink} />
          <Path
            d={caught ? 'M126 45 Q134 58 142 45' : 'M129 47 Q135 54 141 47'}
            fill="none"
            stroke={ink}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <Gloss cx={66} cy={15} rx={16} ry={3.6} rotate={-8} />
        </>
      )}
    </ClayCanvas>
  );
}

/** Seaweed, pebbles and bubbles behind the fish; decoration only. */
function SeaBed({ width, height }: { width: number; height: number }) {
  const { colors } = useTheme();
  const box = { width: 300, height: (300 * height) / width };
  const floor = box.height;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <ClayCanvas box={box} height={height} tones={['mint', 'tan', 'grey']}>
        {(fill) => (
          <>
            <Path
              d={`M0 ${floor - 20} C60 ${floor - 34} 120 ${floor - 12} 180 ${floor - 22} C230 ${floor - 32} 270 ${floor - 20} 300 ${floor - 26} V${floor} H0 Z`}
              fill={fill('tan')}
            />
            {[22, 268, 284].map((x, i) => (
              <Path
                key={x}
                d={`M${x} ${floor - 14} q-9 -18 0 -34 t0 -${26 + i * 8}`}
                fill="none"
                stroke={artPalette.tones.mint.shade}
                strokeWidth={7}
                strokeLinecap="round"
                opacity={0.75}
              />
            ))}
            <Ellipse cx={58} cy={floor - 14} rx={14} ry={8} fill={fill('grey')} />
            {[
              [150, 40, 5],
              [162, 24, 3],
              [40, floor * 0.42, 4],
              [262, floor * 0.55, 5],
            ].map(([cx, cy, r]) => (
              <Circle
                key={`${cx}:${cy}`}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={colors.onInfo}
                strokeWidth={2}
                opacity={0.35}
              />
            ))}
          </>
        )}
      </ClayCanvas>
    </View>
  );
}

const styles = StyleSheet.create({
  pier: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  speaker: {
    width: touchTarget.mini,
    height: touchTarget.mini,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sea: {
    alignSelf: 'center',
    overflow: 'hidden',
  },
  fish: {
    position: 'absolute',
  },
  fishButton: {
    flex: 1,
  },
  flipped: {
    transform: [{ scaleX: -1 }],
  },
  label: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    textAlign: 'center',
  },
});
