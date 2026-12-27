import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PanResponder, StyleSheet, View } from 'react-native';

import { GRID_SIDE, lineBetween } from '@/features/games/word-search';
import { tapFeedback } from '@/lib/feedback';
import { space, stroke, useTheme } from '@/theme';

import { measureView, type Measurable } from './DraggableBlock';
import { PressScale } from './PressScale';
import { ThemedText } from './ThemedText';

type Props = {
  letters: readonly string[];
  /** Cells of words already found (or shown). */
  found: ReadonlySet<number>;
  /** Width of the whole grid in dp. */
  size: number;
  disabled: boolean;
  /** A line was marked, by dragging or by tapping its two ends. */
  onLine: (cells: number[]) => void;
};

/**
 * The letter grid of the word search. Slide a finger along a word, or tap its
 * first and last letter (the way that also works with a screen reader).
 */
export function WordGrid({ letters, found, size, disabled, onLine }: Props) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const cell = (size - space.sm * 2) / GRID_SIDE;
  const [start, setStart] = useState<number | null>(null);
  const [drag, setDrag] = useState<number[]>([]);
  const gridRef = useRef<Measurable | null>(null);
  const gesture = useRef<{ x: number; y: number; from: number | null; line: number[] }>({
    x: 0,
    y: 0,
    from: null,
    line: [],
  });
  // Latest props, read only inside gesture callbacks (never during render).
  const latest = useRef({ cell, disabled, onLine });
  useEffect(() => {
    latest.current = { cell, disabled, onLine };
  });

  // The refs are read only inside touch callbacks, never during render; the
  // compiler cannot see that.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() => {
    const cellAt = (pageX: number, pageY: number): number | null => {
      const x = Math.floor((pageX - gesture.current.x) / latest.current.cell);
      const y = Math.floor((pageY - gesture.current.y) / latest.current.cell);
      return x < 0 || y < 0 || x >= GRID_SIDE || y >= GRID_SIDE ? null : y * GRID_SIDE + x;
    };
    const end = () => {
      gesture.current.from = null;
      gesture.current.line = [];
      setDrag([]);
    };
    return PanResponder.create({
      // Taps stay with the letters; only a moving finger draws a line.
      onMoveShouldSetPanResponder: (_, g) => !latest.current.disabled && Math.hypot(g.dx, g.dy) > 6,
      onMoveShouldSetPanResponderCapture: (_, g) =>
        !latest.current.disabled && Math.hypot(g.dx, g.dy) > 6,
      // The page must not scroll away under the finger.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (_, g) => {
        setStart(null);
        measureView(gridRef.current, (zone) => {
          if (!zone) return;
          gesture.current = { x: zone.x, y: zone.y, from: null, line: [] };
          gesture.current.from = cellAt(g.x0, g.y0);
        });
      },
      onPanResponderMove: (_, g) => {
        const { from, line } = gesture.current;
        const to = cellAt(g.moveX, g.moveY);
        if (from === null || to === null) return;
        const next = lineBetween(from, to);
        // Between two straight lines the last good one stays.
        if (!next || (next.length === line.length && next.at(-1) === line.at(-1))) return;
        gesture.current.line = next;
        tapFeedback();
        setDrag(next);
      },
      onPanResponderRelease: () => {
        const { line } = gesture.current;
        end();
        if (line.length > 1) latest.current.onLine(line);
      },
      onPanResponderTerminate: end,
    });
  });

  const tap = (i: number) => {
    if (start === null) return setStart(i);
    setStart(null);
    const line = start === i ? null : lineBetween(start, i);
    if (line) onLine(line);
  };

  return (
    <View
      style={[
        styles.frame,
        {
          width: size,
          backgroundColor: colors.surface,
          borderRadius: radii.md,
          boxShadow: elevation.surface ?? undefined,
        },
      ]}
    >
      <View
        ref={(view) => {
          gridRef.current = view as unknown as Measurable | null;
        }}
        {...responder.panHandlers}
        style={styles.grid}
        testID="word-grid"
      >
        {letters.map((letter, i) => {
          const marked = drag.includes(i) || start === i;
          const done = found.has(i);
          return (
            <PressScale
              key={i}
              accessibilityRole="button"
              accessibilityLabel={t('wordSearch.cell', {
                letter,
                row: Math.floor(i / GRID_SIDE) + 1,
                column: (i % GRID_SIDE) + 1,
              })}
              accessibilityState={{ selected: marked || done, disabled }}
              disabled={disabled}
              onPress={() => tap(i)}
              style={[styles.cell, { width: cell, height: cell }]}
            >
              <View
                style={[
                  styles.letter,
                  {
                    borderRadius: radii.sm,
                    backgroundColor: marked
                      ? colors.highlight
                      : done
                        ? colors.correct
                        : colors.surface,
                    borderColor: marked
                      ? colors.accentText
                      : done
                        ? colors.accentText
                        : colors.border,
                    borderWidth: marked ? stroke.thick : done ? stroke.thin : 0,
                  },
                ]}
              >
                <ThemedText variant="option" color={done && !marked ? 'onCorrect' : 'text'}>
                  {letter}
                </ThemedText>
              </View>
            </PressScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    padding: space.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    padding: space.xxs,
  },
  letter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
