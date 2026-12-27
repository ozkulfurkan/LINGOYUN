import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PanResponder, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { WordPicture } from '@/components/art/words/WordPicture';
import { measureView, type Measurable } from '@/components/DraggableBlock';
import { FOG_SIDE, isWiped, patchAt, wipePatch, wipeRow } from '@/features/games/mini';
import { tapFeedback } from '@/lib/feedback';
import { space, stroke, useTheme } from '@/theme';
import { artPalette } from '@/theme/artPalette';

import { HandHint } from './HandHint';

/** Each cloud is larger than its patch, so the fog has no gaps and no grid. */
const CLOUD = 1.75;

type Props = {
  image: string | undefined;
  /** Name of the picture, for screen readers once it can be seen. */
  label: string;
  solved: boolean;
  onSolved: () => void;
};

/** A steamed-up window: rub it with a finger until the picture behind shows. */
export function FogGame({ image, label, solved, onSolved }: Props) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const { width } = useWindowDimensions();
  const size = Math.min(width - space.xl * 2, 320);
  const [cleared, setCleared] = useState<readonly number[]>([]);
  const windowRef = useRef<Measurable | null>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);

  const apply = (next: readonly number[]) => {
    if (solved || next === cleared) return;
    tapFeedback();
    setCleared(next);
    if (isWiped(next)) onSolved();
  };
  // Latest handler, read only inside gesture callbacks (never during render).
  const latest = useRef({ apply, cleared, size });
  useEffect(() => {
    latest.current = { apply, cleared, size };
  });

  // The refs are read only inside touch callbacks, never during render; the
  // compiler cannot see that.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() => {
    const rub = (pageX: number, pageY: number) => {
      if (!origin.current) return;
      const { apply: act, cleared: now, size: side } = latest.current;
      act(wipePatch(now, patchAt(pageX - origin.current.x, pageY - origin.current.y, side)));
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // The page must not scroll away under a rubbing finger.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (_, g) =>
        measureView(windowRef.current, (zone) => {
          origin.current = zone;
          rub(g.x0, g.y0);
        }),
      onPanResponderMove: (_, g) => rub(g.moveX, g.moveY),
    });
  });

  const cell = size / FOG_SIDE;
  return (
    <View style={styles.center}>
      <View
        ref={(view) => {
          windowRef.current = view as unknown as Measurable | null;
        }}
        {...responder.panHandlers}
        accessible
        accessibilityRole={solved ? 'image' : 'button'}
        accessibilityLabel={solved ? label : t('mini.fogWindow')}
        // Rubbing is impossible with a screen reader: a double tap clears a row.
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => apply(wipeRow(cleared))}
        testID="fog-window"
        style={[
          styles.window,
          {
            width: size,
            height: size,
            borderRadius: radii.lg,
            backgroundColor: solved ? colors.correct : colors.surface,
            borderColor: solved ? colors.accentText : colors.border,
            borderWidth: stroke.thick,
            boxShadow: elevation.surface ?? undefined,
          },
        ]}
      >
        <WordPicture image={image} size={size * 0.8} />
        {Array.from({ length: FOG_SIDE * FOG_SIDE }, (_, i) => (
          <Cloud
            key={i}
            x={(i % FOG_SIDE) * cell - (cell * (CLOUD - 1)) / 2}
            y={Math.floor(i / FOG_SIDE) * cell - (cell * (CLOUD - 1)) / 2}
            size={cell * CLOUD}
            color={i % 3 === 0 ? artPalette.tones.glass.light : artPalette.tones.glass.face}
            gone={solved || cleared.includes(i)}
          />
        ))}
      </View>
      {cleared.length === 0 && !solved ? (
        <HandHint height={72} left={size * 0.25} top={size * 0.4} dx={size * 0.4} />
      ) : null}
    </View>
  );
}

function Cloud({
  x,
  y,
  size,
  color,
  gone,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
  gone: boolean;
}) {
  const { motion } = useTheme();
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.set(withTiming(gone ? 0 : 1, { duration: motion.feedback }));
  }, [gone, opacity, motion.feedback]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.cloud,
        {
          left: x,
          top: y,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        animated,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    alignSelf: 'center',
  },
  window: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cloud: {
    position: 'absolute',
  },
});
