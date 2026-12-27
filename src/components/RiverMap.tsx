import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { trailLayout, type LevelNode } from '@/features/map';
import { dimmedOpacity, space, stroke, touchTarget, useTheme } from '@/theme';

import { MapOrnament } from './art/MapOrnament';
import { WordPicture } from './art/words/WordPicture';
import { PressScale } from './PressScale';
import { ThemedText } from './ThemedText';

const STOP = touchTarget.mini;
const CURRENT = STOP * 1.2;
const BADGE = 24;
/** Three to a row: a phone shows about a dozen themes at once. */
const ROW = STOP * 2.05;
const SIGN = STOP * 1.3;
const SIGN_HEIGHT = 48;
const RIVER = 20;
/** Themes to come: quieter, but the pictures should still tempt. */
const LOCKED_OPACITY = 0.75;
/** Width used until the first layout pass reports the real one. */
const DEFAULT_WIDTH = 390;

type Props = {
  nodes: readonly LevelNode[];
  /** Called with the stop's index when it is tapped. */
  onSelect?: (index: number) => void;
  /** Name of a band, on the sign that opens it (e.g. "A2 · Temel"). */
  bandLabel?: (band: string) => string;
};

/**
 * The learning path as a river that winds down the screen, three themes to a
 * bend. Every theme is a glazed medallion with its own picture; finished water
 * is turquoise, the rest still dry. A tiled sign opens each level.
 */
export function RiverMap({ nodes, onSelect, bandLabel }: Props) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const trail = trailLayout(
    nodes.map((n) => n.bandStart !== undefined),
    { width, row: ROW, sign: SIGN, padding: STOP * 0.75, margin: RIVER * 0.7 },
  );
  // The river is filled up to the current stop.
  const current = nodes.findIndex((n) => n.state !== 'done');
  const reached = current < 0 ? trail.segments.length : current;
  const water = trail.segments.slice(0, reached).join(' ');
  const dry = trail.segments.slice(reached).join(' ');
  const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

  return (
    <View
      onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
      // Captions keep their room below the last row.
      style={[styles.map, { height: trail.height + STOP * 0.5 }]}
    >
      <Svg width={width} height={trail.height} accessible={false} style={styles.layer}>
        {dry ? (
          <>
            <Path d={dry} stroke={colors.border} strokeWidth={RIVER} {...line} />
            <Path d={dry} stroke={colors.surface} strokeWidth={RIVER - 6} {...line} />
            <Path d={dry} stroke={colors.border} strokeWidth={3} strokeDasharray="1 12" {...line} />
          </>
        ) : null}
        {water ? (
          <>
            <Path d={water} stroke={colors.correctShade} strokeWidth={RIVER} {...line} />
            <Path d={water} stroke={colors.correct} strokeWidth={RIVER - 6} {...line} />
            <Path
              d={water}
              stroke={colors.onSurfaceInverse}
              strokeWidth={2}
              strokeDasharray="10 16"
              opacity={dimmedOpacity}
              {...line}
            />
          </>
        ) : null}
      </Svg>
      {trail.free.map((p, i) => (
        <View
          key={`${p.x}:${p.y}`}
          pointerEvents="none"
          style={[styles.abs, { left: p.x - STOP / 2, top: p.y + RIVER }]}
        >
          <MapOrnament size={STOP} variant={i} />
        </View>
      ))}
      {bandLabel
        ? trail.signs.map(({ index, y }) => (
            <Sign key={index} y={y} label={bandLabel(nodes[index].bandStart!)} />
          ))
        : null}
      {nodes.map((node, i) => (
        <Stop
          key={node.level}
          node={node}
          index={i}
          x={trail.points[i].x}
          y={trail.points[i].y}
          captionWidth={Math.round(width * 0.27)}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}

/** The tiled sign at the start of a level. */
function Sign({ y, label }: { y: number; label: string }) {
  const { colors, radii, elevation, name } = useTheme();
  const kids = name === 'kids';
  return (
    <View
      pointerEvents="none"
      style={[
        styles.sign,
        {
          top: y - SIGN_HEIGHT / 2,
          backgroundColor: kids ? colors.highlight : colors.surfaceInverse,
          borderColor: kids ? colors.reward : colors.info,
          borderRadius: radii.md,
          boxShadow: kids ? (elevation.surface ?? undefined) : undefined,
        },
      ]}
    >
      <MapOrnament size={SIGN_HEIGHT - space.sm} variant={0} />
      <ThemedText variant="option" color={kids ? 'text' : 'onSurfaceInverse'} numberOfLines={1}>
        {label}
      </ThemedText>
      <MapOrnament size={SIGN_HEIGHT - space.sm} variant={1} />
    </View>
  );
}

type StopProps = {
  node: LevelNode;
  index: number;
  x: number;
  y: number;
  captionWidth: number;
  onSelect?: (index: number) => void;
};

/** One theme: a medallion with a picture, a badge and the name below. */
const Stop = memo(function Stop({ node, index, x, y, captionWidth, onSelect }: StopProps) {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  const { state } = node;
  const size = state === 'current' ? CURRENT : STOP;
  const locked = state === 'locked';
  const tone = {
    done: { rim: colors.correct, lip: colors.correctShade, ink: colors.onCorrect },
    current: { rim: colors.accent, lip: colors.accentShade, ink: colors.onAccent },
    locked: { rim: colors.border, lip: colors.surfaceShade, ink: colors.textMuted },
  }[state];
  return (
    <>
      {state === 'current' ? <Halo x={x} y={y} /> : null}
      <PressScale
        accessibilityRole={onSelect ? 'button' : undefined}
        accessibilityLabel={stopLabel(t, node)}
        onPress={onSelect ? () => onSelect(index) : undefined}
        style={[
          styles.stop,
          {
            left: x - size / 2,
            top: y - size / 2,
            width: size,
            height: size,
            borderRadius: radii.pill,
            backgroundColor: colors.surface,
            borderColor: tone.rim,
            // The glaze lip: a darker edge under the medallion.
            boxShadow: `0 4px 0 ${tone.lip}`,
          },
        ]}
      >
        <View style={locked ? styles.locked : null}>
          <WordPicture image={node.picture} size={size * 0.64} />
        </View>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: locked ? colors.surface : tone.rim,
              borderColor: locked ? colors.border : colors.surface,
              borderRadius: radii.pill,
            },
          ]}
        >
          <ThemedText variant="caption" style={{ color: tone.ink }}>
            {state === 'done' ? '✓' : node.level}
          </ThemedText>
        </View>
      </PressScale>
      {node.caption ? (
        // Decorative: the button reads the full name.
        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.abs,
            { left: x - captionWidth / 2, top: y + size / 2 + space.sm, width: captionWidth },
          ]}
        >
          <ThemedText
            variant="caption"
            color={locked ? 'textMuted' : 'text'}
            numberOfLines={2}
            style={styles.caption}
          >
            {node.caption}
          </ThemedText>
        </View>
      ) : null}
    </>
  );
});

/** A slow glow around the current theme; still with reduced motion. */
function Halo({ x, y }: { x: number; y: number }) {
  const { colors, radii, motion } = useTheme();
  const reduced = useReducedMotion();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (!reduced) pulse.set(withRepeat(withTiming(1, { duration: motion.float }), -1, true));
  }, [reduced, motion.float, pulse]);
  const glow = useAnimatedStyle(() => ({
    opacity: 0.45 - pulse.get() * 0.25,
    transform: [{ scale: 1.2 + pulse.get() * 0.15 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.abs,
        {
          left: x - CURRENT / 2,
          top: y - CURRENT / 2,
          width: CURRENT,
          height: CURRENT,
          borderRadius: radii.pill,
          backgroundColor: colors.reward,
        },
        glow,
      ]}
    />
  );
}

/** What a screen reader says for a stop. */
function stopLabel(t: ReturnType<typeof useTranslation>['t'], node: LevelNode): string {
  const level = node.name ?? node.level;
  if (!node.playable) return t('map.soon', { level });
  if (node.state === 'done') return t('map.done', { level });
  if (node.state === 'locked') return t('map.locked', { level });
  return t('map.current', { level, percent: Math.round(node.mastery * 100) });
}

const styles = StyleSheet.create({
  map: {
    // Edge to edge: the bends use the page margins too.
    marginHorizontal: -space.xl,
  },
  layer: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  abs: {
    position: 'absolute',
  },
  stop: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thick,
  },
  locked: {
    opacity: LOCKED_OPACITY,
  },
  badge: {
    position: 'absolute',
    right: -space.sm,
    top: -space.xs,
    minWidth: BADGE,
    height: BADGE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thin,
    paddingHorizontal: space.xs,
  },
  caption: {
    textAlign: 'center',
  },
  sign: {
    position: 'absolute',
    left: space.xxxl,
    right: space.xxxl,
    height: SIGN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: stroke.thin,
    paddingHorizontal: space.md,
  },
});
