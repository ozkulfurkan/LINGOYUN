import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { bubblePosition } from '@/features/stories';
import { space, stroke, useTheme } from '@/theme';

const MAX_WIDTH = 300;
const ARROW = 10;

type Props = {
  /** Tap point, relative to the overlay. */
  tap: { x: number; y: number };
  onClose: () => void;
  children: ReactNode;
};

/**
 * A speech bubble over the tapped word, its tail pointing at it. A tap
 * anywhere outside closes it. It is measured once, invisibly, then placed
 * above the word (or below it near the top of the screen).
 */
export function WordBubble({ tap, onClose, children }: Props) {
  const { colors, radii, elevation } = useTheme();
  const screen = useWindowDimensions();
  const width = Math.min(MAX_WIDTH, screen.width - space.lg * 2);
  const [height, setHeight] = useState<number | null>(null);
  const pos = bubblePosition(
    tap,
    { width: screen.width, height: screen.height },
    { width, height: height ?? 0 },
    space.lg,
    ARROW + space.sm,
  );
  const tail = {
    position: 'absolute' as const,
    left: pos.arrowX - ARROW,
    width: ARROW * 2,
    height: ARROW * 2,
    backgroundColor: colors.surface,
    borderColor: colors.accentText,
    transform: [{ rotate: '45deg' }],
    ...(pos.below
      ? { top: -ARROW, borderLeftWidth: stroke.thick, borderTopWidth: stroke.thick }
      : { bottom: -ARROW, borderRightWidth: stroke.thick, borderBottomWidth: stroke.thick }),
  };
  return (
    <>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessible={false}
        importantForAccessibility="no"
      />
      <View
        accessibilityViewIsModal
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={[
          styles.bubble,
          {
            width,
            left: pos.left,
            top: pos.top,
            opacity: height === null ? 0 : 1,
            backgroundColor: colors.surface,
            borderColor: colors.accentText,
            borderRadius: radii.md,
            boxShadow: elevation.surface ?? undefined,
          },
        ]}
      >
        <View style={tail} />
        {children}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    borderWidth: stroke.thick,
    padding: space.md,
    gap: space.sm,
  },
});
