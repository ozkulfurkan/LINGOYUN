import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ClayCanvas, Gloss } from '@/components/art/clay';
import { WordPicture } from '@/components/art/words/WordPicture';
import { Shake } from '@/components/Motion';
import { PopIn } from '@/components/PopIn';
import {
  board,
  isAboard,
  startTrain,
  trainGrade,
  trainHint,
  type TrainState,
} from '@/features/games/mini';
import type { Grade } from '@/features/srs';
import { space, useTheme } from '@/theme';
import type { ArtToneName } from '@/theme/artPalette';

import { PictureCard } from './MiniParts';

const WAGON_TONES: readonly ArtToneName[] = ['sky', 'lemon', 'mint'];
const BOX = { width: 100, height: 110 };

type Props = {
  order: string[];
  options: string[];
  label: (id: string) => string;
  image: (id: string) => string | undefined;
  /** A right picture boarded and wagons are still empty: say what comes next. */
  onBoarded: (state: TrainState) => void;
  onWrong: (state: TrainState) => void;
  onSolved: (grade: Grade) => void;
};

/** Words are said in a row; tap their pictures in that order to fill the train. */
export function TrainGame({ order, options, label, image, onBoarded, onWrong, onSolved }: Props) {
  const { t } = useTranslation();
  const { motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const [state, setState] = useState(() => startTrain(order));
  const done = state.loaded === order.length;
  const row = width - space.xl * 2;
  const car = Math.min(row / (order.length + 1), 110);
  const card = Math.min((row - space.lg) / 2, 150);
  const hint = trainHint(state);

  // The train rolls in from the right, and tugs forward when it is full.
  const x = useSharedValue(reducedMotion ? 0 : width);
  useEffect(() => {
    x.set(withSpring(0, motion.spring));
  }, [x, motion.spring]);
  useEffect(() => {
    if (!done || reducedMotion) return;
    x.set(
      withSequence(
        withTiming(space.sm, { duration: motion.tap }),
        withTiming(-space.lg, { duration: motion.feedback }),
        withSpring(0, motion.spring),
      ),
    );
  }, [done, reducedMotion, x, motion]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const tap = (id: string) => {
    const { state: next, result } = board(state, id);
    if (result === 'ignored') return;
    setState(next);
    if (result === 'wrong') onWrong(next);
    else if (result === 'boarded') onBoarded(next);
    else onSolved(trainGrade(next));
  };

  return (
    <View style={styles.game}>
      <Animated.View
        accessible
        accessibilityLabel={t('mini.trainLabel', { count: state.loaded, total: order.length })}
        style={[styles.train, animated]}
      >
        {/* The engine leads on the left, so the words stand in reading order behind it. */}
        <View style={styles.facingLeft}>
          <Engine width={car} />
        </View>
        {order.map((id, i) => (
          <Wagon key={id} width={car} tone={WAGON_TONES[i % WAGON_TONES.length]}>
            {i < state.loaded ? (
              <PopIn>
                <WordPicture image={image(id)} size={car * 0.72} />
              </PopIn>
            ) : null}
          </Wagon>
        ))}
      </Animated.View>
      <View style={styles.cards}>
        {options.map((id) =>
          isAboard(state, id) ? (
            <View key={id} style={{ width: card, height: card }} />
          ) : (
            <Shake key={id} trigger={state.wrong.includes(id) ? state.wrong.indexOf(id) + 1 : 0}>
              <PictureCard
                image={image(id)}
                label={label(id)}
                size={card}
                state={state.wrong.includes(id) ? 'wrong' : hint === id ? 'hint' : 'idle'}
                disabled={done}
                onPress={() => tap(id)}
              />
            </Shake>
          ),
        )}
      </View>
    </View>
  );
}

function Wheels({ fill }: { fill: (tone: ArtToneName) => string }) {
  return (
    <>
      {[26, 74].map((cx) => (
        <Circle key={cx} cx={cx} cy={96} r={11} fill={fill('charcoal')} />
      ))}
      {[26, 74].map((cx) => (
        <Circle key={cx} cx={cx} cy={96} r={4} fill={fill('cream')} />
      ))}
    </>
  );
}

function Wagon({
  width,
  tone,
  children,
}: {
  width: number;
  tone: ArtToneName;
  children: ReactNode;
}) {
  return (
    <View style={styles.car}>
      <View style={[styles.passenger, { bottom: width * 0.42 }]}>{children}</View>
      <ClayCanvas
        box={BOX}
        height={(width * BOX.height) / BOX.width}
        tones={[tone, 'charcoal', 'cream', 'brown']}
      >
        {(fill) => (
          <>
            <Rect x={-4} y={80} width={14} height={6} fill={fill('brown')} />
            <Path
              d="M8 62 L92 62 L88 88 C88 91 86 92 83 92 L17 92 C14 92 12 91 12 88 Z"
              fill={fill(tone)}
            />
            <Rect x={4} y={57} width={92} height={9} rx={4.5} fill={fill(tone)} />
            <Wheels fill={fill} />
            <Gloss cx={24} cy={71} rx={8} ry={3} opacity={0.45} />
          </>
        )}
      </ClayCanvas>
    </View>
  );
}

function Engine({ width }: { width: number }) {
  return (
    <ClayCanvas
      box={BOX}
      height={(width * BOX.height) / BOX.width}
      tones={['berry', 'lemon', 'glass', 'charcoal', 'cream', 'grey']}
    >
      {(fill) => (
        <>
          <Circle cx={74} cy={12} r={8} fill={fill('cream')} />
          <Circle cx={62} cy={5} r={5} fill={fill('cream')} />
          <Path d="M66 26 L84 26 L80 50 L70 50 Z" fill={fill('charcoal')} />
          <Rect x={42} y={46} width={52} height={44} rx={18} fill={fill('berry')} />
          <Rect x={8} y={26} width={44} height={64} rx={8} fill={fill('berry')} />
          <Rect x={4} y={20} width={52} height={11} rx={5.5} fill={fill('lemon')} />
          <Rect x={17} y={38} width={26} height={22} rx={6} fill={fill('glass')} />
          <Circle cx={93} cy={66} r={6} fill={fill('lemon')} />
          <Path d="M86 84 L99 96 L80 96 Z" fill={fill('grey')} />
          <Wheels fill={fill} />
          <Gloss cx={60} cy={54} rx={8} ry={3} opacity={0.5} />
        </>
      )}
    </ClayCanvas>
  );
}

const styles = StyleSheet.create({
  game: {
    gap: space.xl,
  },
  train: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  facingLeft: {
    transform: [{ scaleX: -1 }],
  },
  car: {
    alignItems: 'center',
  },
  passenger: {
    position: 'absolute',
  },
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.lg,
  },
});
