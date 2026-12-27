import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { seededRng } from '@/features/quiz/rng';
import { useTheme } from '@/theme';

/** Well under the game-feel limit of ~40 particles at once. */
export const BURST_COUNT = 12;

type Crumb = { angle: number; reach: number; size: number; color: number };

/** Deterministic crumbs, spread evenly around the circle. */
export function burstCrumbs(count: number, seed: number): Crumb[] {
  const rng = seededRng(seed);
  return Array.from({ length: count }, (_, i) => ({
    angle: ((i + rng() * 0.6) / count) * 2 * Math.PI,
    reach: 0.7 + rng() * 0.3,
    size: 9 + Math.round(rng() * 8),
    color: i % 4,
  }));
}

/**
 * Crumbs of clay flying out from the middle of the parent: a small cheer for
 * every solved game. Nothing under reduced motion; never takes touches.
 */
export function Burst({ radius, seed = 1 }: { radius: number; seed?: number }) {
  const reducedMotion = useReducedMotion();
  const [crumbs] = useState(() => burstCrumbs(BURST_COUNT, seed));
  if (reducedMotion) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
      {crumbs.map((c, i) => (
        <CrumbView key={i} crumb={c} radius={radius} />
      ))}
    </View>
  );
}

function CrumbView({ crumb, radius }: { crumb: Crumb; radius: number }) {
  const { colors, motion } = useTheme();
  const t = useSharedValue(0);
  const palette = [colors.accent, colors.correct, colors.reward, colors.info];

  useEffect(() => {
    t.set(withTiming(1, { duration: motion.celebrate, easing: Easing.out(Easing.quad) }));
  }, [t, motion.celebrate]);

  const x = Math.cos(crumb.angle) * crumb.reach * radius;
  const y = Math.sin(crumb.angle) * crumb.reach * radius;
  const animated = useAnimatedStyle(() => {
    const v = t.get();
    return {
      opacity: v < 0.6 ? 1 : (1 - v) / 0.4,
      transform: [{ translateX: x * v }, { translateY: y * v }, { scale: 1 - v * 0.4 }],
    };
  });
  return (
    <Animated.View
      style={[
        styles.crumb,
        {
          width: crumb.size,
          height: crumb.size,
          borderRadius: crumb.size / 2,
          backgroundColor: palette[crumb.color],
        },
        animated,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  crumb: {
    position: 'absolute',
  },
});
