import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Path } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ClayCanvas, Gloss } from '@/components/art/clay';
import { WordPicture } from '@/components/art/words/WordPicture';
import { PressScale } from '@/components/PressScale';
import { dimmedOpacity, useTheme } from '@/theme';
import { artPalette, type ArtToneName } from '@/theme/artPalette';

/** Balloon colours, one per place in the grid. */
export const BALLOON_TONES: readonly ArtToneName[] = ['berry', 'sky', 'lemon', 'mint'];

/** How far a balloon floats up and down (dp). */
const FLOAT = 6;
/** How much a popped balloon grows before it vanishes. */
const POP_SCALE = 1.35;
/** The balloon drawing's box; the picture sits in the round part. */
const BOX = { width: 100, height: 130 };

export type BalloonState = 'idle' | 'popped' | 'wrong' | 'hint';

type Props = {
  image: string | undefined;
  /** Spoken by screen readers: the word in the UI language. */
  label: string;
  /** Width in dp; the height follows the drawing. */
  width: number;
  tone: ArtToneName;
  /** Place in the grid: balloons float out of step with each other. */
  index: number;
  state: BalloonState;
  disabled?: boolean;
  onPress: () => void;
};

/**
 * A clay balloon carrying a word picture (ages 2–7, "pop the balloon"). It
 * floats gently and never flies away (kids-ux: no timer). The right one pops:
 * it grows and fades; a wrong one fades a little, the hint one glows.
 */
export function Balloon({ image, label, width, tone, index, state, disabled, onPress }: Props) {
  const { motion, colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const height = (width * BOX.height) / BOX.width;

  useEffect(() => {
    if (reducedMotion) return;
    const ease = Easing.inOut(Easing.sin);
    y.set(
      withDelay(
        (index * motion.float) / 3,
        withRepeat(
          withSequence(
            withTiming(-FLOAT, { duration: motion.float, easing: ease }),
            withTiming(0, { duration: motion.float, easing: ease }),
          ),
          -1,
        ),
      ),
    );
  }, [reducedMotion, index, motion.float, y]);

  useEffect(() => {
    if (state === 'popped') {
      if (reducedMotion) {
        opacity.set(withTiming(0, { duration: motion.feedback }));
        return;
      }
      scale.set(withTiming(POP_SCALE, { duration: motion.feedback }));
      opacity.set(withTiming(0, { duration: motion.feedback }));
    } else {
      opacity.set(withTiming(state === 'wrong' ? dimmedOpacity : 1, { duration: motion.tap }));
    }
  }, [state, reducedMotion, motion.feedback, motion.tap, opacity, scale]);

  const animated = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: y.get() }, { scale: scale.get() }],
  }));

  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected: state === 'popped' }}
      disabled={disabled}
      onPress={onPress}
    >
      <Animated.View style={[{ width, height }, animated]}>
        <ClayCanvas box={BOX} height={height} tones={[tone]}>
          {(fill) => (
            <>
              <Path
                d="M50 100 C46 110 56 116 50 128"
                fill="none"
                stroke={artPalette.ink}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
              <Path d="M44 102 L56 102 L50 94 Z" fill={fill(tone)} />
              <Path
                d="M50 4 C76 4 94 24 94 50 C94 76 72 96 50 96 C28 96 6 76 6 50 C6 24 24 4 50 4 Z"
                fill={fill(tone)}
                stroke={state === 'hint' ? colors.accentText : 'none'}
                strokeWidth={state === 'hint' ? 4 : 0}
              />
              <Gloss cx={28} cy={24} rx={10} ry={6} />
            </>
          )}
        </ClayCanvas>
        <View
          pointerEvents="none"
          style={[styles.picture, { top: height * 0.07, height: height * 0.62 }]}
        >
          <View
            style={[
              styles.window,
              {
                width: width * 0.66,
                height: width * 0.66,
                borderRadius: width * 0.33,
                backgroundColor: colors.surface,
              },
            ]}
          >
            <WordPicture image={image} size={width * 0.56} />
          </View>
        </View>
      </Animated.View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  picture: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  window: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
