import { useEffect } from 'react';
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

import { STAGE_HEIGHT, type Act, type Pose, type Shot, type StoryScene } from '@/features/stories';
import { useTheme } from '@/theme';
import { artPalette } from '@/theme/artPalette';

import { CHARACTERS, EXPRESSIONS, type CharacterId, type Expression } from '../art/characters';
import { animals } from './animals';
import type { StoryDrawing } from './drawing';
import { lionMouse } from './lionMouse';
import { people } from './people';
import { Backdrop } from './places';
import { things } from './things';

/** The three children of the app; the look is the expression. */
const child = (id: CharacterId): StoryDrawing => {
  const { Component } = CHARACTERS[id];
  return {
    Body: ({ size, look }) => (
      <View style={styles.child}>
        <Component size={size * 0.92} expression={look as Expression} />
      </View>
    ),
    looks: EXPRESSIONS,
  };
};

/** Every actor a scene can cast, by the name of its drawing. */
export const DRAWINGS: Readonly<Record<string, StoryDrawing>> = {
  ...animals,
  ...lionMouse,
  ...people,
  ...things,
  zeynep: child('zeynep'),
  nehir: child('nehir'),
  kerem: child('kerem'),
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
  drift: { beat: 'float', y: 0.1, x: 0.04 },
  leap: { beat: 'celebrate', y: -0.4 },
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

/** Where drawings touch the ground, as a part of their height. */
const FEET = 0.92;

type ActorProps = {
  drawing: StoryDrawing;
  pose: Pose;
  /** Width of the drawing, and one stage unit, in dp. */
  size: number;
  unit: number;
  playing: boolean;
  /** Time for a long way, in ms. */
  walk: number;
  /** Stand in the new spot at once. */
  cut: boolean;
};

function Actor({ drawing: { Body, Head }, pose, size, unit, playing, walk, cut }: ActorProps) {
  const { motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const [startX, startY] = (playing && pose.from) || pose.at;
  const x = useSharedValue(startX);
  const y = useSharedValue(startY);
  const endScale = pose.scale ?? 1;
  const scale = useSharedValue(playing ? (pose.fromScale ?? endScale) : endScale);

  useEffect(() => {
    const stops = [...(pose.via ?? []), pose.at];
    if (reducedMotion) {
      x.set(pose.at[0]);
      y.set(pose.at[1]);
      scale.set(endScale);
      return;
    }
    if (!playing) {
      // Paused: stop on the spot. Going on reads the sentence, and moves, anew.
      for (const value of [x, y, scale]) value.set(value.get());
      return;
    }
    // A long way takes as long as its sentence, shared by all its stops.
    const long = pose.slow || stops.length > 1;
    const time = long ? walk : motion.celebrate;
    const step = {
      duration: time / stops.length,
      easing: long ? Easing.linear : Easing.inOut(Easing.quad),
    };
    const from = pose.from ?? (cut ? pose.at : undefined);
    const go = (axis: 0 | 1) => {
      const legs = stops.map((p) => withTiming(p[axis], step));
      return from
        ? withSequence(withTiming(from[axis], { duration: 0 }), ...legs)
        : withSequence(...legs);
    };
    x.set(go(0));
    y.set(go(1));
    if (pose.fromScale !== undefined) scale.set(pose.fromScale);
    scale.set(withTiming(endScale, { duration: time }));
  }, [pose, x, y, scale, endScale, playing, walk, cut, reducedMotion, motion.celebrate]);

  const place = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() * unit - size / 2 },
      { translateY: y.get() * unit - size * FEET },
      { scale: scale.get() },
    ],
  }));
  const body = useAct(pose.act ?? 'still', playing, size);
  const head = useAct(pose.head ?? 'still', playing, size);

  return (
    <Animated.View style={[styles.actor, styles.onFeet, { width: size, height: size }, place]}>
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

type Props = {
  scene: StoryScene;
  shot: Shot;
  /** The voice is reading; paused, everyone stands still. */
  playing: boolean;
  /** How long the voice takes for this sentence, if known. */
  seconds?: number;
  width: number;
};

/**
 * A story's moving picture (LNG-59). Decorative: the text below says the same.
 * Under reduced motion it changes from picture to picture without moving.
 */
export function StoryStage({ scene, shot, playing, seconds, width }: Props) {
  const unit = width / 100;
  const height = STAGE_HEIGHT * unit;
  const { motion } = useTheme();
  // Actors arrive a little before the voice goes on.
  const walk = seconds ? seconds * 850 : motion.celebrate * 2.6;
  const place = shot.place ?? scene.place;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="story-stage"
      style={[styles.stage, { width, height }]}
    >
      <Backdrop place={place} width={width} height={height} />
      {shot.daysPass ? <PassingNight /> : null}
      {scene.cast.map(([name, size, drawing]) => {
        const pose = shot.actors[name];
        // The key holds the place: in a new one actors stand ready, not walk in.
        return pose ? (
          <Actor
            key={`${place}-${name}`}
            drawing={DRAWINGS[drawing ?? name]}
            pose={pose}
            size={size * unit}
            unit={unit}
            playing={playing}
            walk={walk}
            cut={!!shot.cut}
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
  child: {
    alignItems: 'center',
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
