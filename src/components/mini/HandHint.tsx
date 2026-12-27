import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Path } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ClayCanvas, Gloss } from '@/components/art/clay';
import { artPalette } from '@/theme/artPalette';
import { useTheme } from '@/theme';

const BOX = { width: 60, height: 72 };

type Props = {
  height: number;
  /** Where the hand starts, inside the nearest positioned parent. */
  left: number;
  top: number;
  /** How far it travels to show the gesture; 0/0 only taps. */
  dx?: number;
  dy?: number;
};

/**
 * A clay hand that acts out the gesture of a new game (rub, drag, tap), so a
 * child who cannot read knows what to do before touching anything. It never
 * takes touches; the game removes it at the first one. Still under reduced motion.
 */
export function HandHint({ height, left, top, dx = 0, dy = 0 }: Props) {
  const { motion } = useTheme();
  const reducedMotion = useReducedMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    const step = { duration: motion.float * 0.75, easing: Easing.inOut(Easing.sin) };
    t.set(withRepeat(withSequence(withTiming(1, step), withTiming(0, step)), -1));
  }, [t, reducedMotion, motion.float]);

  const still = dx === 0 && dy === 0;
  const animated = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx * t.get() },
      { translateY: dy * t.get() },
      { scale: still ? 1 - 0.14 * t.get() : 1 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      testID="hand-hint"
      style={[styles.hand, { left, top }, animated]}
    >
      <ClayCanvas box={BOX} height={height} tones={['cream', 'berry']}>
        {(fill) => (
          <>
            <Path
              d="M20 8 C20 1 30 1 30 8 L30 30 C31 25 39 26 39 32 C41 28 48 29 48 36 C51 33 57 36 56 42 L54 54 C52 62 47 64 40 64 L28 64 C21 64 18 60 14 53 L4 38 C1 32 8 27 13 32 L20 40 Z"
              fill={fill('cream')}
              stroke={artPalette.ink}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            <Path
              d="M23 62 L48 62 C51 62 51 71 48 71 L23 71 C20 71 20 62 23 62 Z"
              fill={fill('berry')}
            />
            <Gloss cx={24} cy={9} rx={2} ry={4} rotate={0} />
          </>
        )}
      </ClayCanvas>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hand: {
    position: 'absolute',
    zIndex: 2,
  },
});
