import { useEffect, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';

import { STAGE_HEIGHT, type Act, type Pose, type Shot, type StoryScene } from '@/features/stories';
import { useTheme } from '@/theme';
import { artPalette } from '@/theme/artPalette';

import { ClayGradient } from '../art/clay';
import { lionMouseCast } from './lionMouse';

type DrawingProps = { size: number; look: string };
/** An actor's drawing; with a Head, the head can move on its own. */
export type StoryDrawing = {
  Body: ComponentType<DrawingProps>;
  Head?: ComponentType<DrawingProps>;
};

const CASTS: Readonly<Record<string, Readonly<Record<string, StoryDrawing>>>> = {
  'kid.lion_mouse': lionMouseCast,
};

type Beat = 'tap' | 'feedback' | 'celebrate' | 'float';
/** One swing of an act: how far it moves (parts of the actor's size), turns and grows. */
type Swing = { beat: Beat; x?: number; y?: number; turn?: number; grow?: number; both?: boolean };

const ACTS: Readonly<Record<Act, Swing | null>> = {
  still: null,
  breathe: { beat: 'float', grow: 0.035 },
  hop: { beat: 'feedback', y: -0.22 },
  shiver: { beat: 'tap', x: 0.012, both: true },
  laugh: { beat: 'feedback', y: -0.03, turn: 4, both: true },
  talk: { beat: 'feedback', y: -0.03, grow: 0.04 },
  nod: { beat: 'feedback', turn: 9 },
  shake: { beat: 'feedback', turn: 4, x: 0.02, both: true },
  cheer: { beat: 'feedback', y: -0.12 },
  sway: { beat: 'celebrate', turn: 4, both: true },
  float: { beat: 'float', y: -0.3 },
  pulse: { beat: 'feedback', grow: 0.14 },
};

/** Repeats an act's swing on the UI thread for as long as it is on. */
function useAct(act: Act, on: boolean, size: number) {
  const { motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const t = useSharedValue(0);
  const swing = ACTS[act];
  const beat = swing ? motion[swing.beat] : 0;
  const start = swing?.both ? -1 : 0;

  useEffect(() => {
    if (!on || beat === 0 || reducedMotion) {
      t.set(withTiming(0, { duration: motion.tap }));
      return;
    }
    const step = { duration: beat, easing: Easing.inOut(Easing.sin) };
    t.set(withRepeat(withSequence(withTiming(1, step), withTiming(start, step)), -1));
  }, [t, on, beat, start, reducedMotion, motion.tap]);

  const { x = 0, y = 0, turn = 0, grow = 0 } = swing ?? {};
  return useAnimatedStyle(() => ({
    transform: [
      { translateX: x * size * t.get() },
      { translateY: y * size * (y < 0 ? Math.abs(t.get()) : t.get()) },
      { rotate: `${turn * t.get()}deg` },
      { scale: 1 + grow * t.get() },
    ],
  }));
}

type ActorProps = {
  drawing: StoryDrawing;
  pose: Pose;
  /** Width of the drawing, and one stage unit, in dp. */
  size: number;
  unit: number;
  playing: boolean;
};

function Actor({ drawing: { Body, Head }, pose, size, unit, playing }: ActorProps) {
  const { motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const [startX, startY] = pose.from ?? pose.at;
  const x = useSharedValue(startX);
  const y = useSharedValue(startY);

  useEffect(() => {
    const stops = [...(pose.via ?? []), pose.at];
    if (reducedMotion) {
      x.set(pose.at[0]);
      y.set(pose.at[1]);
      return;
    }
    // Several stops share the time of about two seconds that a sentence takes.
    const step = {
      duration: stops.length > 1 ? (motion.celebrate * 2.6) / stops.length : motion.celebrate,
      easing: stops.length > 1 ? Easing.linear : Easing.inOut(Easing.quad),
    };
    const go = (axis: 0 | 1) => {
      const legs = stops.map((p) => withTiming(p[axis], step));
      return pose.from
        ? withSequence(withTiming(pose.from[axis], { duration: 0 }), ...legs)
        : withSequence(...legs);
    };
    x.set(go(0));
    y.set(go(1));
  }, [pose, x, y, reducedMotion, motion.celebrate]);

  const place = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() * unit }, { translateY: y.get() * unit }],
  }));
  const body = useAct(pose.act ?? 'still', playing, size);
  const head = useAct(pose.head ?? 'still', playing, size);

  return (
    <Animated.View style={[styles.actor, { width: size, height: size }, place]}>
      <View style={pose.flip ? styles.flip : null}>
        <Animated.View style={[styles.onFeet, body]}>
          <Body size={size} look={pose.look} />
          {Head ? (
            <Animated.View style={[styles.head, head]}>
              <Head size={size} look={pose.look} />
            </Animated.View>
          ) : null}
        </Animated.View>
      </View>
    </Animated.View>
  );
}

/** Night falls and lifts again. */
function PassingNight() {
  const { motion } = useTheme();
  const dark = useSharedValue(0);
  useEffect(() => {
    dark.set(
      withSequence(
        withTiming(0.6, { duration: motion.celebrate }),
        withTiming(0, { duration: motion.celebrate * 1.6 }),
      ),
    );
  }, [dark, motion.celebrate]);
  const style = useAnimatedStyle(() => ({ opacity: dark.get() }));
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { backgroundColor: artPalette.tones.plum.shade }, style]}
    />
  );
}

const T = artPalette.tones;

function Meadow({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox={`0 0 100 ${STAGE_HEIGHT}`} accessible={false}>
      <Defs>
        <ClayGradient id="meadow-tree" tone={T.mint} />
        <ClayGradient id="meadow-trunk" tone={T.brown} />
      </Defs>
      <Rect width={100} height={STAGE_HEIGHT} fill={T.sky.light} />
      <G fill={T.cream.light}>
        <Ellipse cx={22} cy={12} rx={9} ry={3.6} />
        <Ellipse cx={29} cy={10} rx={7} ry={4} />
        <Ellipse cx={62} cy={7} rx={7} ry={2.6} />
      </G>
      <Ellipse cx={20} cy={60} rx={46} ry={22} fill={T.mint.light} />
      <Ellipse cx={84} cy={62} rx={50} ry={24} fill={T.mint.light} />
      <Path d="M8.2 45 V28 h3.6 V45 Z" fill="url(#meadow-trunk)" />
      <G fill="url(#meadow-tree)">
        <Circle cx={5} cy={27} r={6} />
        <Circle cx={15} cy={27} r={6} />
        <Circle cx={10} cy={21} r={7.6} />
      </G>
      <Rect y={50} width={100} height={12} fill={T.mint.face} />
      <Ellipse cx={50} cy={50.5} rx={60} ry={4.5} fill={T.mint.face} />
      <Path
        d="M4 60 l1.4 -4 l1.4 4 M34 61 l1.2 -3.6 l1.4 3.6 M92 60 l1.4 -4 l1.4 4"
        stroke={T.mint.shade}
        strokeWidth={0.9}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

type Props = {
  storyId: string;
  scene: StoryScene;
  shot: Shot;
  /** The voice is reading; paused, everyone stands still. */
  playing: boolean;
  width: number;
};

/**
 * A story's moving picture (LNG-59). Decorative: the text below says the same.
 * Under reduced motion it changes from picture to picture without moving.
 */
export function StoryStage({ storyId, scene, shot, playing, width }: Props) {
  const cast = CASTS[storyId];
  const unit = width / 100;
  const height = STAGE_HEIGHT * unit;
  if (!cast) return null;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="story-stage"
      style={[styles.stage, { width, height }]}
    >
      <Meadow width={width} height={height} />
      {shot.daysPass ? <PassingNight /> : null}
      {scene.cast.map(([name, size]) => {
        const pose = shot.actors[name];
        return pose ? (
          <Actor
            key={name}
            drawing={cast[name]}
            pose={pose}
            size={size * unit}
            unit={unit}
            playing={playing}
          />
        ) : null;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    overflow: 'hidden',
  },
  actor: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  flip: {
    transform: [{ scaleX: -1 }],
  },
  onFeet: {
    transformOrigin: '50% 90%',
  },
  head: {
    position: 'absolute',
    left: 0,
    top: 0,
    transformOrigin: '50% 60%',
  },
});
