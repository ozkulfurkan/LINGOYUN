import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme';
import { artPalette, tilePalette } from '@/theme/artPalette';

import { storyTiles } from './storyTiles';
import { WordPicture } from './words/WordPicture';

// A picture for every story (LNG-56), square like a tile. Adults: scenes in
// flat İznik glazes (storyTiles.tsx). Children: the clay word pictures they
// already know, set in a small landscape.

type Backdrop = 'day' | 'evening' | 'night' | 'room';
/** [image, left, top, size] in hundredths of the picture. */
type Actor = readonly [image: string, x: number, y: number, size: number];
type Scene = { backdrop: Backdrop; actors: readonly Actor[] };

const T = artPalette.tones;

const KID_SCENES: Record<string, Scene> = {
  'kid.tortoise_hare': {
    backdrop: 'day',
    actors: [
      ['nature.tree', 62, 6, 40],
      ['animal.rabbit', 52, 42, 44],
      ['animal.turtle', 4, 46, 50],
    ],
  },
  'kid.lion_mouse': {
    backdrop: 'day',
    actors: [
      ['animal.lion', 26, 14, 72],
      ['animal.mouse', 2, 58, 36],
    ],
  },
  'kid.fox_grapes': {
    backdrop: 'day',
    actors: [
      ['nature.leaf', 72, -6, 30],
      ['fruit.grapes', 56, 0, 42],
      ['animal.fox', 4, 38, 58],
    ],
  },
  'kid.pandas': {
    backdrop: 'day',
    actors: [
      ['nature.tree', -8, 4, 48],
      ['animal.panda', 26, 24, 70],
    ],
  },
  'kid.ant_grasshopper': {
    backdrop: 'evening',
    actors: [
      ['vegetable.corn', 56, 34, 46],
      ['animal.ant', 6, 40, 56],
    ],
  },
  'kid.boy_wolf': {
    backdrop: 'evening',
    actors: [
      ['animal.wolf', 44, 14, 56],
      ['animal.sheep', 2, 48, 48],
    ],
  },
  'kid.town_country_mouse': {
    backdrop: 'day',
    actors: [
      ['home.house', 40, 2, 60],
      ['animal.mouse', 2, 44, 46],
      ['food.cheese', 56, 60, 34],
    ],
  },
  'kid.the_moon': {
    backdrop: 'night',
    actors: [
      ['shape.star', 6, 12, 20],
      ['shape.star', 74, 52, 16],
      ['nature.moon', 20, 14, 62],
    ],
  },
  'kid.ugly_duckling': {
    backdrop: 'day',
    actors: [
      ['animal.duck', 40, 18, 58],
      ['kid_nature.nest', 0, 54, 44],
    ],
  },
  'kid.elves_shoemaker': {
    backdrop: 'room',
    actors: [
      ['nature.moon', 66, 4, 28],
      ['clothes.shoes', 14, 26, 70],
    ],
  },
  'kid.hoca_coat': {
    backdrop: 'room',
    actors: [
      ['clothes.coat', 4, 6, 64],
      ['food.soup', 50, 48, 48],
    ],
  },
  'kid.our_teeth': {
    backdrop: 'room',
    actors: [
      ['body.tooth', 4, 14, 60],
      ['home.toothbrush', 44, 30, 56],
    ],
  },
};

const BACKDROPS: Record<Backdrop, () => ReactNode> = {
  day: () => (
    <>
      <Rect width={100} height={100} fill={T.sky.light} />
      <Circle cx={18} cy={18} r={9} fill={T.lemon.face} />
      <Ellipse cx={44} cy={20} rx={13} ry={5} fill={T.cream.light} />
      <Ellipse cx={24} cy={98} rx={60} ry={34} fill={T.mint.light} />
      <Ellipse cx={82} cy={106} rx={56} ry={32} fill={T.mint.face} />
    </>
  ),
  evening: () => (
    <>
      <Rect width={100} height={100} fill={T.orange.light} />
      <Circle cx={30} cy={40} r={15} fill={T.lemon.face} />
      <Ellipse cx={26} cy={102} rx={62} ry={38} fill={T.ginger.face} />
      <Ellipse cx={84} cy={106} rx={54} ry={34} fill={T.tan.face} />
    </>
  ),
  night: () => (
    <>
      <Rect width={100} height={100} fill={T.plum.shade} />
      <G fill={T.lemon.light}>
        <Circle cx={86} cy={16} r={1.6} />
        <Circle cx={14} cy={56} r={1.4} />
        <Circle cx={62} cy={8} r={1.4} />
      </G>
      <Ellipse cx={30} cy={108} rx={60} ry={28} fill={T.plum.face} />
      <Ellipse cx={86} cy={110} rx={50} ry={28} fill={T.plum.light} />
    </>
  ),
  room: () => (
    <>
      <Rect width={100} height={100} fill={T.berry.light} />
      <Path
        d="M0 0 H100 M0 26 H100 M0 52 H100"
        stroke={T.pink.light}
        strokeWidth={7}
        opacity={0.35}
      />
      <Rect y={78} width={100} height={22} fill={T.tan.face} />
      <Rect y={78} width={100} height={4} fill={T.tan.shade} opacity={0.6} />
    </>
  ),
};

/** Whether a story has its own picture; a test asks this for every story. */
export const hasStoryArt = (id: string): boolean => id in KID_SCENES || id in storyTiles;

/** Decorative: the title next to it says the same. */
export function StoryArt({ id, size }: { id: string; size: number }) {
  const { radii } = useTheme();
  const scene = KID_SCENES[id];
  const tile = storyTiles[id];
  if (!scene && !tile) return null;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: Math.min(radii.md, size * 0.2),
          backgroundColor: tilePalette.cream,
        },
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {scene ? BACKDROPS[scene.backdrop]() : tile()}
      </Svg>
      {scene?.actors.map(([image, x, y, s], i) => (
        <View key={i} style={[styles.actor, { left: (x * size) / 100, top: (y * size) / 100 }]}>
          <WordPicture image={image} size={(s * size) / 100} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
  },
  actor: {
    position: 'absolute',
  },
});
