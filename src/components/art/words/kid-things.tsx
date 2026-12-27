import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { artPalette, type ArtToneName } from '@/theme/artPalette';

import { type ClayFill, Gloss } from '../clay';
import {
  WordCanvas,
  type WordArtComponent,
  type WordArtMap,
  type WordArtProps,
} from './WordCanvas';

// Pictures for the 7–12 themes (LNG-56): school, food, space, sports, music and
// more. Same clay rules as the 2–7 set: lit from the top left, gloss there, one
// ground shadow, no outlines, and only what is needed to recognise the thing.

const { ink, gloss, cheek } = artPalette;
const T = artPalette.tones;
const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** A picture from its tones and shapes. */
function art(
  tones: readonly ArtToneName[],
  shapes: (fill: ClayFill) => ReactNode,
  shadowWidth = 28,
): WordArtComponent {
  return function KidThing({ size }: WordArtProps) {
    return (
      <WordCanvas size={size} tones={tones} shadowWidth={shadowWidth}>
        {shapes}
      </WordCanvas>
    );
  };
}

function Eyes({ y, x1, x2, r = 3.2 }: { y: number; x1: number; x2: number; r?: number }) {
  return (
    <G>
      {[x1, x2].map((x) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={r} fill={ink} />
          <Circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill={gloss} />
        </G>
      ))}
    </G>
  );
}

const Smile = ({ cx, cy, w = 5 }: { cx: number; cy: number; w?: number }) => (
  <Path d={`M${cx - w} ${cy} q${w} ${w} ${w * 2} 0`} stroke={ink} strokeWidth={2.2} {...round} />
);

// ─── Animals ────────────────────────────────────────────────────────────────

const animals: WordArtMap = {
  'kid_zoo.koala': art(['grey', 'cream', 'charcoal', 'pink'], (f) => (
    <>
      <Ellipse cx={50} cy={74} rx={22} ry={18} fill={f('grey')} />
      <Ellipse cx={50} cy={78} rx={12} ry={12} fill={f('cream')} />
      <Circle cx={22} cy={34} r={16} fill={f('grey')} />
      <Circle cx={78} cy={34} r={16} fill={f('grey')} />
      <Circle cx={22} cy={35} r={9} fill={f('pink')} />
      <Circle cx={78} cy={35} r={9} fill={f('pink')} />
      <Ellipse cx={50} cy={42} rx={28} ry={25} fill={f('grey')} />
      <Ellipse cx={50} cy={47} rx={7} ry={10} fill={f('charcoal')} />
      <Eyes y={40} x1={36} x2={64} />
      <Smile cx={50} cy={60} w={4} />
      <Ellipse cx={34} cy={88} rx={9} ry={5} fill={f('grey')} />
      <Ellipse cx={66} cy={88} rx={9} ry={5} fill={f('grey')} />
      <Gloss cx={38} cy={25} rx={9} ry={4} />
    </>
  )),
  'kid_zoo.polar_bear': art(['cream', 'glass', 'charcoal'], (f) => (
    <>
      <Path d="M8 82 L22 74 H84 L95 84 L82 93 H18 Z" fill={f('glass')} />
      <Ellipse cx={56} cy={58} rx={31} ry={20} fill={f('cream')} />
      <Rect x={30} y={60} width={13} height={25} rx={6} fill={f('cream')} />
      <Rect x={46} y={62} width={12} height={24} rx={6} fill={f('cream')} />
      <Rect x={70} y={60} width={13} height={25} rx={6} fill={f('cream')} />
      <Circle cx={20} cy={26} r={6} fill={f('cream')} />
      <Circle cx={41} cy={24} r={6} fill={f('cream')} />
      <Ellipse cx={30} cy={39} rx={19} ry={17} fill={f('cream')} />
      <Ellipse cx={25} cy={46} rx={9} ry={6.5} fill={T.cream.light} />
      <Ellipse cx={24} cy={43} rx={4} ry={3} fill={f('charcoal')} />
      <Eyes y={35} x1={21} x2={36} r={2.8} />
      <Smile cx={25} cy={48} w={3.4} />
      <Gloss cx={52} cy={44} rx={11} ry={4} />
    </>
  )),
  'kid_zoo.flamingo': art(
    ['pink', 'berry', 'charcoal', 'orange'],
    (f) => (
      <>
        <Path
          d="M50 60 V90 M50 90 L42 92 M58 62 L66 72 L55 76"
          stroke={T.orange.face}
          strokeWidth={3.4}
          {...round}
        />
        <Path
          d="M34 52 C24 44 18 32 26 20 C31 12 42 12 44 20"
          stroke={T.pink.face}
          strokeWidth={8}
          {...round}
        />
        <Path
          d="M30 52 C34 38 58 36 76 46 C88 50 90 58 84 58 C72 70 34 72 30 52 Z"
          fill={f('pink')}
        />
        <Path d="M46 48 C58 44 72 48 84 56 C70 62 52 62 46 48 Z" fill={f('berry')} />
        <Circle cx={40} cy={19} r={9} fill={f('pink')} />
        <Path d="M46 15 C54 16 56 24 51 29 C49 26 47 24 44 24 Z" fill={f('charcoal')} />
        <Circle cx={40} cy={17} r={2} fill={ink} />
        <Gloss cx={43} cy={46} rx={6} ry={2.6} />
      </>
    ),
    16,
  ),
  'kid_zoo.seal': art(['grey', 'cream', 'charcoal', 'berry', 'lemon'], (f) => (
    <>
      <Path
        d="M30 40 C22 62 24 84 40 88 H78 C90 90 94 78 88 74 C82 78 72 74 66 62 C60 48 58 40 54 34 Z"
        fill={f('grey')}
      />
      <Path d="M80 76 C88 66 96 66 96 72 C94 78 90 84 82 86 Z" fill={f('grey')} />
      <Path d="M36 70 C24 76 18 86 22 90 C32 92 42 86 44 76 Z" fill={f('grey')} />
      <Path d="M34 54 C32 70 36 82 46 86 C54 78 50 62 48 52 Z" fill={T.grey.light} opacity={0.8} />
      <Circle cx={41} cy={37} r={17} fill={f('grey')} />
      <Ellipse cx={34} cy={42} rx={9} ry={6} fill={f('cream')} />
      <Ellipse cx={30} cy={38} rx={3.6} ry={2.8} fill={f('charcoal')} />
      <Eyes y={33} x1={34} x2={48} r={2.8} />
      <Circle cx={30} cy={14} r={11} fill={f('berry')} />
      <Path d="M20 10 Q30 18 40 10" stroke={T.lemon.face} strokeWidth={4} {...round} />
      <Gloss cx={47} cy={26} rx={5} ry={2.4} />
    </>
  )),
  'kid_zoo.jellyfish': art(
    ['plum', 'pink'],
    (f) => (
      <>
        {[28, 40, 60, 72].map((x, i) => (
          <Path
            key={x}
            d={`M${x} 50 q-7 10 0 19 t0 ${i % 3 ? 20 : 14}`}
            stroke={T.plum.light}
            strokeWidth={5}
            {...round}
          />
        ))}
        <Path d="M50 48 q-8 12 0 22 t0 18" stroke={T.pink.face} strokeWidth={6} {...round} />
        <Path
          d="M16 50 C14 22 32 8 50 8 C68 8 86 22 84 50 C78 57 72 50 67 54 C61 58 55 51 50 55 C45 51 39 58 33 54 C28 50 22 57 16 50 Z"
          fill={f('plum')}
        />
        <Eyes y={36} x1={39} x2={61} />
        <Smile cx={50} cy={42} />
        <Ellipse cx={31} cy={42} rx={4} ry={2.4} fill={cheek} opacity={0.6} />
        <Ellipse cx={69} cy={42} rx={4} ry={2.4} fill={cheek} opacity={0.6} />
        <Gloss cx={35} cy={20} rx={9} ry={4} />
      </>
    ),
    18,
  ),
  'kid_zoo.rhino': art(
    ['grey', 'cream', 'charcoal'],
    (f) => (
      <>
        <Ellipse cx={60} cy={56} rx={32} ry={22} fill={f('grey')} />
        {[34, 48, 68, 80].map((x) => (
          <Rect key={x} x={x} y={64} width={12} height={26} rx={5} fill={f('grey')} />
        ))}
        <Path d="M92 50 Q99 58 94 68" stroke={T.grey.shade} strokeWidth={3} {...round} />
        <Path d="M42 24 L48 36 L36 34 Z" fill={f('grey')} />
        <Path
          d="M46 34 C32 28 16 40 8 56 C4 66 14 72 24 68 C36 68 48 62 50 50 Z"
          fill={f('grey')}
        />
        <Path d="M8 56 C2 46 4 34 9 28 C11 40 16 44 20 47 Z" fill={f('cream')} />
        <Path d="M21 44 C19 38 20 34 23 31 C25 37 27 39 29 40 Z" fill={f('cream')} />
        <Circle cx={33} cy={46} r={2.8} fill={ink} />
        <Ellipse cx={11} cy={61} rx={2} ry={1.5} fill={f('charcoal')} />
        <Path d="M14 67 Q20 70 26 65" stroke={ink} strokeWidth={2} {...round} />
        <Gloss cx={56} cy={41} rx={11} ry={4} />
      </>
    ),
    36,
  ),
};

// ─── Food ───────────────────────────────────────────────────────────────────

const food: WordArtMap = {
  'kid_fruits_vegetables.kiwi': art(['brown', 'mint', 'cream'], (f) => (
    <>
      <Ellipse cx={34} cy={54} rx={27} ry={32} fill={f('brown')} transform="rotate(-14 34 54)" />
      <Circle cx={60} cy={60} r={31} fill={f('brown')} />
      <Circle cx={60} cy={60} r={27} fill={f('mint')} />
      <Ellipse cx={60} cy={60} rx={8} ry={10} fill={f('cream')} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <Ellipse
            key={i}
            cx={60 + Math.cos(a) * 15}
            cy={60 + Math.sin(a) * 16}
            rx={2.6}
            ry={1.5}
            fill={ink}
            transform={`rotate(${i * 30} ${60 + Math.cos(a) * 15} ${60 + Math.sin(a) * 16})`}
          />
        );
      })}
      <Gloss cx={26} cy={36} rx={7} ry={4} />
    </>
  )),
  'kid_fruits_vegetables.pomegranate': art(['red', 'berry', 'cream'], (f) => (
    <>
      <Path d="M40 20 L36 6 L46 12 L51 4 L56 12 L66 6 L62 20 Z" fill={f('red')} />
      <Circle cx={51} cy={55} r={38} fill={f('red')} />
      <Path
        d="M48 36 C68 32 82 48 76 66 C70 82 48 84 42 70 C36 56 38 40 48 36 Z"
        fill={f('cream')}
      />
      {[
        [52, 44],
        [63, 45],
        [48, 55],
        [59, 56],
        [70, 55],
        [50, 66],
        [61, 67],
        [71, 65],
        [57, 76],
      ].map(([x, y]) => (
        <Circle key={`${x}${y}`} cx={x} cy={y} r={5.2} fill={f('berry')} />
      ))}
      <Gloss cx={30} cy={35} rx={8} ry={4.5} />
    </>
  )),
  'kid_fruits_vegetables.blueberry': art(['sky', 'plum', 'mint'], (f) => (
    <>
      <Path d="M54 34 C58 16 76 10 90 16 C86 32 70 40 54 34 Z" fill={f('mint')} />
      {[
        [32, 66, 22],
        [68, 68, 21],
        [50, 44, 21],
      ].map(([x, y, r]) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={r} fill={f('plum')} />
          <Circle cx={x} cy={y} r={r} fill={T.sky.shade} opacity={0.45} />
          <Path
            d={`M${x} ${y - 8} l2.4 5 5.4 .4 -4 3.8 1.4 5.4 -5.2 -3 -5.2 3 1.4 -5.4 -4 -3.8 5.4 -.4 Z`}
            fill={T.plum.shade}
          />
          <Gloss cx={x - 9} cy={y - 11} rx={5} ry={2.8} />
        </G>
      ))}
    </>
  )),
  'kid_fruits_vegetables.coconut': art(['brown', 'cream'], (f) => (
    <>
      <Circle cx={38} cy={46} r={31} fill={f('brown')} />
      {[
        [30, 32],
        [42, 28],
        [38, 41],
      ].map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r={3.4} fill={T.brown.shade} />
      ))}
      <Path
        d="M36 66 C38 48 92 48 94 66 C94 82 82 92 65 92 C48 92 36 82 36 66 Z"
        fill={f('brown')}
      />
      <Ellipse cx={65} cy={65} rx={29} ry={13} fill={f('cream')} />
      <Ellipse cx={65} cy={67} rx={20} ry={7.5} fill={T.glass.face} />
      <Gloss cx={21} cy={32} rx={6} ry={3.6} />
    </>
  )),
  'kid_fruits_vegetables.melon': art(['lemon', 'orange', 'mint', 'cream'], (f) => (
    <>
      <Circle cx={44} cy={52} r={36} fill={f('lemon')} />
      <Path
        d="M44 16 V88 M26 21 C16 40 16 64 26 83 M62 21 C72 40 72 64 62 83"
        stroke={T.mint.shade}
        strokeWidth={2.4}
        opacity={0.5}
        {...round}
      />
      <Path d="M44 17 Q42 8 50 5" stroke={T.mint.shade} strokeWidth={5} {...round} />
      <Path d="M40 86 C64 94 92 78 96 50 C84 64 62 74 40 86 Z" fill={f('mint')} />
      <Path d="M42 83 C64 89 88 74 93 52 C80 62 62 72 42 83 Z" fill={f('orange')} />
      <Path
        d="M56 78 l4 -3 M68 73 l4 -3 M79 66 l3 -4"
        stroke={T.cream.light}
        strokeWidth={3}
        {...round}
      />
      <Gloss cx={27} cy={33} rx={8} ry={4.6} />
    </>
  )),
  'kid_fruits_vegetables.eggplant': art(['plum', 'mint'], (f) => (
    <>
      <Path
        d="M62 26 C80 34 84 54 72 74 C60 92 32 96 20 80 C8 62 24 52 36 46 C46 40 48 30 62 26 Z"
        fill={f('plum')}
      />
      <Path
        d="M52 32 C54 20 66 16 78 22 C86 28 86 40 80 48 C76 40 72 38 68 44 C66 36 60 34 52 32 Z"
        fill={f('mint')}
      />
      <Path d="M72 24 C74 14 80 10 86 8" stroke={T.mint.shade} strokeWidth={7} {...round} />
      <Gloss cx={34} cy={58} rx={11} ry={4.5} rotate={-32} />
    </>
  )),
  'kid_fruits_vegetables.broccoli': art(['mint'], (f) => (
    <>
      <Path d="M38 54 L42 84 C44 92 58 92 60 84 L64 54 Z" fill={T.mint.light} />
      <Path d="M44 66 L30 54 M57 66 L70 54" stroke={T.mint.light} strokeWidth={9} {...round} />
      {[
        [24, 44, 16],
        [76, 44, 16],
        [38, 28, 18],
        [62, 28, 18],
        [50, 46, 19],
      ].map(([x, y, r]) => (
        <Circle key={x} cx={x} cy={y} r={r} fill={f('mint')} />
      ))}
      {[
        [30, 40],
        [44, 24],
        [66, 34],
        [52, 50],
        [78, 48],
        [40, 42],
      ].map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r={2.6} fill={T.mint.shade} opacity={0.5} />
      ))}
      <Gloss cx={31} cy={18} rx={7} ry={3.6} />
    </>
  )),
  'kid_fruits_vegetables.garlic': art(['cream', 'pink'], (f) => (
    <>
      <Path d="M46 32 C48 20 44 12 50 6 C56 10 54 22 56 32 Z" fill={f('cream')} />
      <Path
        d="M50 26 C38 40 14 46 14 66 C14 84 32 90 50 90 C68 90 86 84 86 66 C86 46 62 40 50 26 Z"
        fill={f('cream')}
      />
      <Path
        d="M50 30 C40 48 34 66 40 89 M50 30 C60 48 66 66 60 89 M44 40 C30 50 22 64 26 82 M56 40 C70 50 78 64 74 82"
        stroke={T.pink.shade}
        strokeWidth={2.4}
        opacity={0.6}
        {...round}
      />
      <Gloss cx={30} cy={58} rx={7} ry={4} />
    </>
  )),
  'kid_food.hamburger': art(
    ['ginger', 'mint', 'red', 'brown', 'lemon', 'cream'],
    (f) => (
      <>
        <Path d="M12 74 H88 C88 86 80 91 70 91 H30 C20 91 12 86 12 74 Z" fill={f('ginger')} />
        <Rect x={9} y={62} width={82} height={14} rx={7} fill={f('brown')} />
        <Path d="M12 57 H88 L74 70 L62 60 L48 70 L36 60 Z" fill={f('lemon')} />
        <Rect x={13} y={50} width={74} height={9} rx={4.5} fill={f('red')} />
        <Path
          d="M7 48 C12 42 18 54 26 48 C34 42 40 54 50 48 C58 42 66 54 74 48 C82 42 88 54 93 47 C92 40 84 38 74 38 H26 C14 38 8 42 7 48 Z"
          fill={f('mint')}
        />
        <Path d="M12 42 C12 20 30 11 50 11 C70 11 88 20 88 42 Z" fill={f('ginger')} />
        {[
          [36, 24],
          [50, 19],
          [64, 25],
          [44, 32],
          [72, 34],
          [58, 33],
        ].map(([x, y]) => (
          <Ellipse key={x} cx={x} cy={y} rx={3} ry={1.8} fill={T.cream.light} />
        ))}
        <Gloss cx={27} cy={24} rx={6} ry={3.4} />
      </>
    ),
    36,
  ),
  'kid_food.french_fries': art(['lemon', 'red'], (f) => (
    <>
      {[
        [24, 24, -8],
        [34, 14, -3],
        [44, 20, 2],
        [54, 10, -2],
        [64, 18, 5],
        [72, 26, 9],
      ].map(([x, y, a]) => (
        <Rect
          key={x}
          x={x}
          y={y}
          width={9}
          height={50}
          rx={2.5}
          fill={f('lemon')}
          transform={`rotate(${a} ${x} 60)`}
        />
      ))}
      <Path d="M18 46 C34 58 66 58 82 46 L74 88 C73 92 27 92 26 88 Z" fill={f('red')} />
      <Circle cx={50} cy={74} r={9} fill={T.lemon.face} />
      <Gloss cx={29} cy={60} rx={4} ry={7} rotate={-8} />
    </>
  )),
  'kid_food.sausage': art(
    ['terracotta', 'glass', 'lemon'],
    (f) => (
      <>
        <Ellipse cx={50} cy={78} rx={44} ry={13} fill={f('glass')} />
        <Path
          d="M20 60 C22 78 62 84 82 58"
          stroke={T.terracotta.shade}
          strokeWidth={21}
          {...round}
        />
        <Path
          d="M20 58 C22 75 62 81 82 56"
          stroke={T.terracotta.face}
          strokeWidth={18}
          {...round}
        />
        <Path
          d="M30 40 C44 54 66 50 74 34"
          stroke={T.terracotta.shade}
          strokeWidth={20}
          {...round}
        />
        <Path
          d="M30 38 C44 52 66 48 74 32"
          stroke={T.terracotta.face}
          strokeWidth={17}
          {...round}
        />
        <Path
          d="M36 44 l5 -8 M49 48 l3 -9 M62 44 l-1 -9 M34 74 l4 -9 M49 76 l3 -9 M64 71 l-1 -8"
          stroke={T.terracotta.shade}
          strokeWidth={3}
          {...round}
        />
        <Gloss cx={34} cy={35} rx={6} ry={2.4} rotate={30} />
      </>
    ),
    40,
  ),
  'kid_food.pancake': art(
    ['ginger', 'tan', 'lemon', 'glass', 'brown'],
    (f) => (
      <>
        <Ellipse cx={50} cy={82} rx={45} ry={11} fill={f('glass')} />
        {[72, 60, 48].map((y) => (
          <G key={y}>
            <Ellipse cx={50} cy={y + 5} rx={35} ry={12} fill={f('tan')} />
            <Ellipse cx={50} cy={y} rx={35} ry={12} fill={f('ginger')} />
          </G>
        ))}
        <Path
          d="M22 46 C28 34 72 34 78 46 C80 54 76 66 72 66 C68 66 70 56 64 56 C58 56 60 74 54 74 C48 74 50 58 42 57 C36 56 36 62 31 62 C26 62 22 54 22 46 Z"
          fill={f('brown')}
        />
        <Rect x={41} y={30} width={18} height={13} rx={4} fill={f('lemon')} />
        <Gloss cx={34} cy={42} rx={6} ry={2.4} />
      </>
    ),
    42,
  ),
  'kid_food.lemonade': art(['glass', 'lemon', 'berry', 'mint'], (f) => (
    <>
      <Path d="M60 40 L74 6" stroke={T.berry.face} strokeWidth={6} {...round} />
      <Path d="M24 22 H76 L69 86 C68 92 32 92 31 86 Z" fill={f('glass')} opacity={0.9} />
      <Path d="M27 38 H73 L68 83 C67 88 33 88 32 83 Z" fill={f('lemon')} />
      <Rect
        x={36}
        y={46}
        width={14}
        height={14}
        rx={3}
        fill={T.glass.light}
        opacity={0.7}
        transform="rotate(-12 43 53)"
      />
      <Rect
        x={51}
        y={58}
        width={13}
        height={13}
        rx={3}
        fill={T.glass.light}
        opacity={0.7}
        transform="rotate(14 57 64)"
      />
      <Circle cx={25} cy={24} r={16} fill={f('lemon')} />
      <Circle cx={25} cy={24} r={12} fill={T.lemon.light} />
      <Path
        d="M25 13 V35 M15.5 18.5 L34.5 29.5 M34.5 18.5 L15.5 29.5"
        stroke={T.lemon.face}
        strokeWidth={2.4}
        {...round}
      />
      <Gloss cx={37} cy={74} rx={2.6} ry={8} rotate={-6} />
    </>
  )),
  'kid_food.hot_chocolate': art(['berry', 'brown', 'cream', 'pink'], (f) => (
    <>
      <Path
        d="M40 20 q-6 -7 0 -13 M56 20 q-6 -7 0 -13"
        stroke={T.grey.face}
        strokeWidth={4}
        opacity={0.6}
        {...round}
      />
      <Path d="M74 46 C96 42 96 76 71 74" stroke={T.berry.face} strokeWidth={9} {...round} />
      <Path d="M16 36 H78 L73 82 C71 92 23 92 21 82 Z" fill={f('berry')} />
      <Ellipse cx={47} cy={37} rx={31} ry={10} fill={f('brown')} />
      <Rect x={28} y={26} width={15} height={13} rx={5} fill={f('cream')} />
      <Rect x={46} y={24} width={15} height={13} rx={5} fill={f('pink')} />
      <Path
        d="M47 72 C38 65 36 58 41 55 C44 54 46 56 47 58 C48 56 50 54 53 55 C58 58 56 65 47 72 Z"
        fill={T.cream.light}
      />
      <Gloss cx={27} cy={56} rx={3.4} ry={9} rotate={-6} />
    </>
  )),
};

// ─── School, toys, clothes ──────────────────────────────────────────────────

const things: WordArtMap = {
  'kid_school.backpack': art(['sky', 'lemon', 'berry'], (f) => (
    <>
      <Path d="M38 20 C38 4 62 4 62 20" stroke={T.sky.shade} strokeWidth={6} {...round} />
      <Rect x={8} y={48} width={16} height={34} rx={8} fill={f('berry')} />
      <Rect x={76} y={48} width={16} height={34} rx={8} fill={f('berry')} />
      <Path
        d="M18 42 C18 22 32 14 50 14 C68 14 82 22 82 42 V82 C82 89 78 92 72 92 H28 C22 92 18 89 18 82 Z"
        fill={f('sky')}
      />
      <Path
        d="M24 38 C26 28 36 24 50 24 C64 24 74 28 76 38"
        stroke={T.sky.shade}
        strokeWidth={3}
        {...round}
      />
      <Rect x={28} y={54} width={44} height={30} rx={9} fill={f('lemon')} />
      <Path d="M34 63 H66" stroke={T.lemon.shade} strokeWidth={3} {...round} />
      <Rect x={47} y={61} width={6} height={10} rx={3} fill={T.berry.face} />
      <Gloss cx={32} cy={26} rx={8} ry={3.6} />
    </>
  )),
  'kid_school.globe': art(['sky', 'mint', 'ginger'], (f) => (
    <>
      <Ellipse cx={50} cy={89} rx={24} ry={5} fill={f('ginger')} />
      <Rect x={46} y={76} width={8} height={12} fill={f('ginger')} />
      <Path
        d="M74 14 C94 34 88 72 50 80 C36 82 26 78 20 72"
        stroke={T.ginger.shade}
        strokeWidth={6}
        {...round}
      />
      <Circle cx={47} cy={42} r={31} fill={f('sky')} />
      <Path
        d="M28 26 C38 18 48 22 46 30 C44 38 36 36 34 44 C30 48 20 40 20 36 Z"
        fill={f('mint')}
      />
      <Path
        d="M54 34 C64 28 76 34 77 46 C74 58 66 62 60 58 C56 52 62 48 54 44 Z"
        fill={f('mint')}
      />
      <Path d="M34 56 C42 52 48 58 44 70 C36 68 32 62 34 56 Z" fill={f('mint')} />
      <Gloss cx={33} cy={21} rx={8} ry={4} />
    </>
  )),
  'kid_school.bell': art(['lemon', 'ginger'], (f) => (
    <>
      <Circle cx={50} cy={84} r={8} fill={f('ginger')} />
      <Circle cx={50} cy={13} r={7} fill={f('ginger')} />
      <Path
        d="M50 16 C28 16 26 38 25 54 C24 66 18 70 14 78 H86 C82 70 76 66 75 54 C74 38 72 16 50 16 Z"
        fill={f('lemon')}
      />
      <Rect x={11} y={73} width={78} height={9} rx={4.5} fill={f('lemon')} />
      <Path
        d="M8 34 Q3 44 8 54 M92 34 Q97 44 92 54"
        stroke={T.ginger.face}
        strokeWidth={4}
        {...round}
      />
      <Gloss cx={38} cy={34} rx={5} ry={11} rotate={12} />
    </>
  )),
  'kid_school.calculator': art(['charcoal', 'glass', 'cream', 'berry', 'mint'], (f) => (
    <>
      <Rect x={20} y={8} width={60} height={84} rx={11} fill={f('charcoal')} />
      <Rect x={28} y={16} width={44} height={18} rx={5} fill={f('mint')} />
      <Path d="M60 21 V29 M67 21 V29" stroke={ink} strokeWidth={3} {...round} />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2, 3].map((c) => (
          <Rect
            key={`${r}${c}`}
            x={28 + c * 11.6}
            y={42 + r * 15}
            width={9}
            height={11}
            rx={3}
            fill={f(c === 3 ? 'berry' : 'cream')}
          />
        )),
      )}
      <Gloss cx={29} cy={12} rx={6} ry={2} rotate={0} />
    </>
  )),
  'kid_school.lunchbox': art(
    ['mint', 'lemon', 'red', 'berry'],
    (f) => (
      <>
        <Path d="M36 30 C36 14 64 14 64 30" stroke={T.mint.shade} strokeWidth={7} {...round} />
        <Rect x={10} y={28} width={80} height={62} rx={14} fill={f('mint')} />
        <Path d="M10 54 H90" stroke={T.mint.shade} strokeWidth={3.4} />
        <Rect x={42} y={47} width={16} height={14} rx={5} fill={f('lemon')} />
        <Path
          d="M27 78 C20 78 18 68 23 65 C26 63 28 66 30 66 C32 66 35 63 38 66 C42 70 38 79 33 78 Z"
          fill={f('red')}
        />
        <Path d="M30 65 q0 -4 4 -5" stroke={T.brown.face} strokeWidth={2.4} {...round} />
        <Gloss cx={24} cy={36} rx={9} ry={3.4} rotate={-6} />
      </>
    ),
    36,
  ),
  'kid_toys.guitar': art(
    ['ginger', 'brown', 'charcoal', 'lemon'],
    (f) => (
      <G transform="rotate(32 50 50)">
        <Rect x={45} y={0} width={10} height={52} rx={3} fill={f('brown')} />
        <Rect x={42} y={-8} width={16} height={15} rx={4} fill={f('ginger')} />
        <Path
          d="M50 40 C38 34 28 42 32 54 C34 60 24 62 22 74 C20 90 34 98 50 98 C66 98 80 90 78 74 C76 62 66 60 68 54 C72 42 62 34 50 40 Z"
          fill={f('ginger')}
        />
        <Circle cx={50} cy={64} r={10} fill={f('charcoal')} />
        <Rect x={39} y={82} width={22} height={5} rx={2.5} fill={f('brown')} />
        <Path d="M47.5 2 V84 M50 2 V84 M52.5 2 V84" stroke={T.lemon.light} strokeWidth={0.9} />
        <Gloss cx={34} cy={76} rx={4} ry={8} rotate={14} />
      </G>
    ),
    22,
  ),
  'kid_toys.piano': art(
    ['berry', 'cream', 'charcoal'],
    (f) => (
      <>
        <Path d="M12 24 C12 14 18 12 26 12 H74 C82 12 88 14 88 24 V88 H12 Z" fill={f('berry')} />
        <Rect x={26} y={20} width={48} height={20} rx={4} fill={f('cream')} />
        <Path
          d="M34 34 V26 L44 24 V32 M56 34 V26 L66 24 V32"
          stroke={ink}
          strokeWidth={2.4}
          {...round}
        />
        <Rect x={6} y={50} width={88} height={24} rx={6} fill={f('charcoal')} />
        {Array.from({ length: 7 }, (_, i) => (
          <Rect
            key={i}
            x={11 + i * 11.3}
            y={53}
            width={10}
            height={18}
            rx={2}
            fill={T.cream.light}
          />
        ))}
        {[0, 1, 3, 4, 5].map((i) => (
          <Rect key={i} x={18.5 + i * 11.3} y={53} width={6} height={10} rx={1.5} fill={ink} />
        ))}
        <Gloss cx={22} cy={17} rx={7} ry={2.4} rotate={-4} />
      </>
    ),
    40,
  ),
  'kid_toys.dice': art(['cream', 'berry'], (f) => (
    <>
      <Rect
        x={8}
        y={34}
        width={52}
        height={52}
        rx={12}
        fill={f('cream')}
        transform="rotate(-10 34 60)"
      />
      <Rect
        x={50}
        y={14}
        width={40}
        height={40}
        rx={10}
        fill={f('berry')}
        transform="rotate(14 70 34)"
      />
      {[
        [21, 51],
        [45, 45],
        [33, 60],
        [23, 76],
        [47, 71],
      ].map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r={4.6} fill={ink} />
      ))}
      <Circle cx={61} cy={25} r={3.8} fill={T.cream.light} />
      <Circle cx={70} cy={34} r={3.8} fill={T.cream.light} />
      <Circle cx={79} cy={43} r={3.8} fill={T.cream.light} />
      <Gloss cx={64} cy={16} rx={6} ry={2.4} rotate={14} />
    </>
  )),
  'kid_toys.whistle': art(['red', 'charcoal', 'lemon'], (f) => (
    <>
      <Path d="M20 34 C6 24 14 8 28 14" stroke={T.lemon.shade} strokeWidth={4} {...round} />
      <Path
        d="M44 34 H92 V52 H70 C72 76 58 88 40 88 C22 88 10 76 10 60 C10 44 24 34 44 34 Z"
        fill={f('red')}
      />
      <Circle cx={40} cy={61} r={15} fill={f('charcoal')} />
      <Circle cx={43} cy={64} r={8} fill={f('lemon')} />
      <Rect x={56} y={32} width={13} height={11} rx={2} fill={f('charcoal')} />
      <Path d="M78 24 l4 -10 M90 26 l8 -7" stroke={T.sky.face} strokeWidth={4} {...round} />
      <Gloss cx={26} cy={43} rx={8} ry={3.4} />
    </>
  )),
  'kid_toys.paper_plane': art(
    ['cream', 'sky'],
    (f) => (
      <>
        <Path
          d="M8 88 q12 -2 14 -12 q2 -8 10 -6"
          stroke={T.sky.face}
          strokeWidth={3}
          strokeDasharray="2 6"
          {...round}
        />
        <Path d="M96 10 L8 44 L34 56 Z" fill={f('cream')} />
        <Path d="M96 10 L34 56 L40 82 L52 64 Z" fill={f('sky')} />
        <Path d="M96 10 L52 64 L78 76 Z" fill={f('cream')} />
        <Gloss cx={42} cy={36} rx={12} ry={2.4} rotate={-24} />
      </>
    ),
    16,
  ),
  'kid_toys.bucket': art(['berry', 'lemon', 'tan'], (f) => (
    <>
      <Path d="M20 38 C20 2 80 2 80 38" stroke={T.lemon.face} strokeWidth={5} {...round} />
      <Path d="M22 34 C30 18 44 24 52 20 C64 14 74 24 78 34 Z" fill={f('tan')} />
      <Path d="M18 36 H82 L74 86 C73 92 27 92 26 86 Z" fill={f('berry')} />
      <Rect x={13} y={31} width={74} height={11} rx={5.5} fill={f('berry')} />
      <Path d="M50 52 l4 8 9 1 -6 6 2 9 -9 -4.5 -9 4.5 2 -9 -6 -6 9 -1 Z" fill={T.lemon.face} />
      <Gloss cx={30} cy={60} rx={3.4} ry={10} rotate={-8} />
    </>
  )),
  'kid_toys.dinosaur': art(
    ['mint', 'lemon', 'cream'],
    (f) => (
      <>
        {[
          [50, 34],
          [62, 42],
          [73, 54],
        ].map(([x, y]) => (
          <Path
            key={x}
            d={`M${x - 7} ${y + 8} L${x + 3} ${y - 8} L${x + 9} ${y + 10} Z`}
            fill={f('lemon')}
          />
        ))}
        <Path
          d="M44 34 C60 36 74 50 80 66 C84 74 92 74 97 68 C98 84 84 90 72 86 H34 C22 84 22 66 28 54 Z"
          fill={f('mint')}
        />
        <Path d="M34 54 C26 68 30 82 40 84 C50 80 48 60 44 50 Z" fill={f('cream')} />
        <Rect x={32} y={76} width={13} height={15} rx={5} fill={f('mint')} />
        <Rect x={58} y={76} width={13} height={15} rx={5} fill={f('mint')} />
        <Path
          d="M10 30 C10 14 26 8 40 12 C54 16 56 32 50 44 C42 50 18 48 12 42 C8 38 10 34 10 30 Z"
          fill={f('mint')}
        />
        <Path d="M24 58 l-8 5" stroke={T.mint.shade} strokeWidth={6} {...round} />
        <Eyes y={25} x1={24} x2={39} />
        <Path d="M17 35 Q27 43 38 36" stroke={ink} strokeWidth={2.4} {...round} />
        <Gloss cx={29} cy={15} rx={7} ry={3} />
      </>
    ),
    36,
  ),
  'kid_clothes.sunglasses': art(['charcoal', 'berry'], (f) => (
    <>
      <Path
        d="M12 42 C8 30 14 24 22 26 M88 42 C92 30 86 24 78 26"
        stroke={T.berry.shade}
        strokeWidth={6}
        {...round}
      />
      <Rect x={6} y={36} width={40} height={34} rx={14} fill={f('berry')} />
      <Rect x={54} y={36} width={40} height={34} rx={14} fill={f('berry')} />
      <Path d="M44 47 Q50 41 56 47" stroke={T.berry.face} strokeWidth={6} {...round} />
      <Rect x={11} y={41} width={30} height={24} rx={10} fill={f('charcoal')} />
      <Rect x={59} y={41} width={30} height={24} rx={10} fill={f('charcoal')} />
      <Gloss cx={20} cy={48} rx={6} ry={2.8} />
      <Gloss cx={68} cy={48} rx={6} ry={2.8} />
    </>
  )),
  'kid_clothes.watch': art(
    ['sky', 'lemon', 'cream'],
    (f) => (
      <>
        <Path d="M36 32 L40 4 H60 L64 32 Z M36 66 L40 94 H60 L64 66 Z" fill={f('sky')} />
        <Rect x={76} y={45} width={8} height={9} rx={3} fill={f('lemon')} />
        <Circle cx={50} cy={49} r={28} fill={f('lemon')} />
        <Circle cx={50} cy={49} r={22} fill={f('cream')} />
        <Path
          d="M50 31 V34 M50 64 V67 M32 49 H35 M65 49 H68"
          stroke={ink}
          strokeWidth={2.6}
          {...round}
        />
        <Path d="M50 37 V49 L59 54" stroke={ink} strokeWidth={3.4} {...round} />
        <Gloss cx={34} cy={31} rx={6} ry={3} />
      </>
    ),
    16,
  ),
  'kid_clothes.ring': art(
    ['lemon', 'sky'],
    (f) => (
      <>
        <Circle cx={50} cy={64} r={24} fill="none" stroke={T.lemon.shade} strokeWidth={10} />
        <Circle cx={49} cy={63} r={24} fill="none" stroke={T.lemon.face} strokeWidth={7} />
        <Path d="M34 14 H66 L78 27 L50 48 L22 27 Z" fill={f('sky')} />
        <Path
          d="M22 27 H78 M40 27 L50 48 L60 27 L50 14 Z"
          stroke={T.sky.light}
          strokeWidth={2}
          {...round}
        />
        <Gloss cx={36} cy={20} rx={5} ry={2} rotate={0} />
      </>
    ),
    18,
  ),
  'kid_clothes.necklace': art(
    ['lemon', 'berry'],
    (f) => (
      <>
        <Path
          d="M14 14 C14 50 32 68 50 68 C68 68 86 50 86 14"
          stroke={T.lemon.shade}
          strokeWidth={3}
          {...round}
        />
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (0.04 + (i * 0.92) / 8);
          return (
            <Circle
              key={i}
              cx={50 - Math.cos(a) * 35}
              cy={20 + Math.sin(a) * 47}
              r={6}
              fill={f('lemon')}
            />
          );
        })}
        <Path
          d="M50 94 C36 85 32 74 40 70 C45 68 49 71 50 75 C51 71 55 68 60 70 C68 74 64 85 50 94 Z"
          fill={f('berry')}
        />
        <Gloss cx={42} cy={76} rx={3} ry={2} />
      </>
    ),
    14,
  ),
  'kid_clothes.cap': art(
    ['berry', 'lemon'],
    (f) => (
      <>
        <Path d="M56 62 C72 58 92 62 97 72 C90 82 66 78 48 74 Z" fill={T.berry.shade} />
        <Path
          d="M10 72 C8 40 26 22 48 22 C70 22 82 42 80 68 C58 62 30 62 10 72 Z"
          fill={f('berry')}
        />
        <Path
          d="M48 23 C40 36 38 50 40 64 M48 23 C60 34 64 48 64 64"
          stroke={T.berry.shade}
          strokeWidth={2.2}
          {...round}
        />
        <Circle cx={48} cy={21} r={4.6} fill={f('lemon')} />
        <Gloss cx={27} cy={40} rx={7} ry={4} />
      </>
    ),
    38,
  ),
  'kid_clothes.tie': art(
    ['sky', 'lemon'],
    (f) => (
      <>
        <Path d="M38 6 H62 L58 24 H42 Z" fill={f('sky')} />
        <Path d="M42 24 H58 L70 74 L50 96 L30 74 Z" fill={f('sky')} />
        <Path
          d="M39 38 L60 30 M35 55 L65 43 M31 71 L69 57 M40 84 L66 74"
          stroke={T.lemon.face}
          strokeWidth={4}
        />
        <Gloss cx={43} cy={12} rx={4} ry={2} rotate={0} />
      </>
    ),
    12,
  ),
  'kid_clothes.sandals': art(
    ['ginger', 'mint'],
    (f) => (
      <>
        {[4, 50].map((x) => (
          <G key={x} transform={`translate(${x} 0)`}>
            <Path
              d="M8 34 C6 14 38 10 40 32 C41 46 36 56 37 72 C38 90 12 92 10 74 C10 58 10 48 8 34 Z"
              fill={f('ginger')}
            />
            <Path d="M7 40 C14 26 32 26 41 38 L40 46 C30 38 18 38 8 48 Z" fill={f('mint')} />
            <Path d="M9 66 C16 60 30 60 37 66" stroke={T.mint.shade} strokeWidth={6} {...round} />
            <Gloss cx={18} cy={21} rx={4} ry={2.4} />
          </G>
        ))}
      </>
    ),
    38,
  ),
};

// ─── Space ──────────────────────────────────────────────────────────────────

const Stars = ({ at }: { at: readonly (readonly [number, number, number])[] }) => (
  <>
    {at.map(([x, y, r]) => (
      <Path
        key={`${x}:${y}`}
        d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`}
        fill={T.lemon.shade}
      />
    ))}
  </>
);

const space: WordArtMap = {
  'kid_space.earth': art(
    ['sky', 'mint'],
    (f) => (
      <>
        <Circle cx={50} cy={50} r={40} fill={f('sky')} />
        <Path
          d="M22 28 C34 12 50 12 54 22 C54 32 44 32 42 42 C38 52 24 50 16 44 C14 38 18 32 22 28 Z"
          fill={f('mint')}
        />
        <Path
          d="M58 40 C70 34 86 38 90 50 C90 68 76 80 68 80 C60 74 68 64 60 58 C54 54 52 44 58 40 Z"
          fill={f('mint')}
        />
        <Path
          d="M30 62 C40 58 48 66 44 76 C42 84 36 84 32 80 C28 74 26 66 30 62 Z"
          fill={f('mint')}
        />
        <Path
          d="M60 22 q8 -4 14 2 M20 56 q6 -4 12 -1"
          stroke={T.cream.light}
          strokeWidth={5}
          {...round}
          opacity={0.9}
        />
        <Gloss cx={31} cy={23} rx={9} ry={5} />
      </>
    ),
    20,
  ),
  'kid_space.mars': art(
    ['terracotta'],
    (f) => (
      <>
        <Circle cx={50} cy={50} r={38} fill={f('terracotta')} />
        {[
          [36, 40, 8],
          [64, 34, 5],
          [62, 62, 10],
          [38, 68, 5],
          [78, 50, 4],
        ].map(([x, y, r]) => (
          <G key={x}>
            <Ellipse cx={x} cy={y} rx={r} ry={r * 0.8} fill={T.terracotta.shade} opacity={0.55} />
            <Ellipse
              cx={x + 1}
              cy={y + 1.4}
              rx={r * 0.75}
              ry={r * 0.55}
              fill={T.terracotta.light}
              opacity={0.6}
            />
          </G>
        ))}
        <Gloss cx={33} cy={24} rx={9} ry={5} />
      </>
    ),
    20,
  ),
  'kid_space.saturn': art(
    ['lemon', 'ginger', 'tan'],
    (f) => (
      <G transform="rotate(-16 50 50)">
        <Path d="M4 52 C4 40 96 40 96 52" stroke={T.tan.shade} strokeWidth={7} {...round} />
        <Circle cx={50} cy={50} r={29} fill={f('lemon')} />
        <Path
          d="M23 40 Q50 48 77 40 M22 56 Q50 64 78 56"
          stroke={T.ginger.face}
          strokeWidth={5}
          opacity={0.6}
          {...round}
        />
        <Path d="M4 52 C4 68 96 68 96 52" stroke={T.ginger.shade} strokeWidth={8} {...round} />
        <Path d="M4 51 C4 66 96 66 96 51" stroke={T.tan.face} strokeWidth={5} {...round} />
        <Gloss cx={38} cy={30} rx={8} ry={4} />
      </G>
    ),
    20,
  ),
  'kid_space.astronaut': art(['cream', 'sky', 'charcoal', 'berry', 'zeynepSkin'], (f) => (
    <>
      <Rect x={26} y={50} width={48} height={32} rx={9} fill={f('sky')} />
      <Path d="M34 60 L16 72 M66 60 L86 46" stroke={T.cream.face} strokeWidth={13} {...round} />
      <Circle cx={16} cy={73} r={7} fill={f('berry')} />
      <Circle cx={86} cy={45} r={7} fill={f('berry')} />
      <Rect x={33} y={54} width={34} height={28} rx={11} fill={f('cream')} />
      <Rect x={34} y={74} width={13} height={18} rx={6} fill={f('cream')} />
      <Rect x={53} y={74} width={13} height={18} rx={6} fill={f('cream')} />
      <Rect x={42} y={62} width={16} height={11} rx={3} fill={f('sky')} />
      <Circle cx={47} cy={67} r={2} fill={T.berry.face} />
      <Circle cx={53} cy={67} r={2} fill={T.lemon.face} />
      <Circle cx={50} cy={32} r={25} fill={f('cream')} />
      <Ellipse cx={50} cy={34} rx={19} ry={16} fill={f('charcoal')} />
      <Ellipse cx={50} cy={36} rx={14} ry={13} fill={f('zeynepSkin')} />
      <Eyes y={35} x1={44} x2={56} r={2.4} />
      <Smile cx={50} cy={41} w={3.6} />
      <Gloss cx={38} cy={16} rx={8} ry={4} />
    </>
  )),
  'kid_space.alien': art(['mint', 'charcoal', 'plum'], (f) => (
    <>
      <Path d="M36 20 L28 6 M64 20 L72 6" stroke={T.mint.shade} strokeWidth={4} {...round} />
      <Circle cx={28} cy={7} r={5} fill={f('plum')} />
      <Circle cx={72} cy={7} r={5} fill={f('plum')} />
      <Path
        d="M34 72 C26 74 20 70 16 64 M66 72 C74 74 80 70 84 64"
        stroke={T.mint.face}
        strokeWidth={8}
        {...round}
      />
      <Path d="M34 66 H66 L70 90 H30 Z" fill={f('plum')} />
      <Path
        d="M50 14 C76 14 88 32 82 48 C76 64 62 74 50 74 C38 74 24 64 18 48 C12 32 24 14 50 14 Z"
        fill={f('mint')}
      />
      <Ellipse cx={35} cy={44} rx={9} ry={12} fill={f('charcoal')} transform="rotate(-18 35 44)" />
      <Ellipse cx={65} cy={44} rx={9} ry={12} fill={f('charcoal')} transform="rotate(18 65 44)" />
      <Circle cx={32} cy={39} r={3} fill={gloss} />
      <Circle cx={62} cy={39} r={3} fill={gloss} />
      <Smile cx={50} cy={62} />
      <Gloss cx={37} cy={22} rx={8} ry={3.6} />
    </>
  )),
  'kid_space.ufo': art(['glass', 'grey', 'lemon', 'mint', 'berry'], (f) => (
    <>
      <Path d="M36 62 H64 L82 92 H18 Z" fill={T.lemon.light} opacity={0.75} />
      <Path d="M28 40 C28 16 72 16 72 40 Z" fill={f('glass')} />
      <Circle cx={50} cy={34} r={9} fill={f('mint')} />
      <Eyes y={33} x1={46.5} x2={53.5} r={1.9} />
      <Ellipse cx={50} cy={49} rx={44} ry={15} fill={f('grey')} />
      <Ellipse cx={50} cy={43} rx={28} ry={6.5} fill={T.grey.light} />
      {[18, 34, 50, 66, 82].map((x, i) => (
        <Circle key={x} cx={x} cy={i % 4 ? 55 : 50} r={3.8} fill={f(i % 2 ? 'berry' : 'lemon')} />
      ))}
      <Gloss cx={39} cy={24} rx={5} ry={3} />
    </>
  )),
  'kid_space.comet': art(
    ['lemon', 'orange', 'sky'],
    (f) => (
      <>
        <Path d="M52 82 C40 60 60 34 96 6 C82 38 84 60 62 78 Z" fill={f('orange')} />
        <Path d="M26 74 C24 46 50 28 78 14 C58 40 60 62 44 78 Z" fill={f('sky')} />
        <Circle cx={36} cy={68} r={23} fill={f('lemon')} />
        <Circle cx={42} cy={74} r={4} fill={T.lemon.shade} opacity={0.6} />
        <Circle cx={29} cy={77} r={3} fill={T.lemon.shade} opacity={0.6} />
        <Stars
          at={[
            [14, 26, 7],
            [86, 70, 7],
            [38, 14, 5],
          ]}
        />
        <Gloss cx={27} cy={57} rx={7} ry={3.8} />
      </>
    ),
    14,
  ),
  'kid_space.telescope': art(['sky', 'lemon', 'brown', 'glass'], (f) => (
    <>
      <Path
        d="M48 56 L28 92 M48 56 L70 92 M48 56 V92"
        stroke={T.brown.face}
        strokeWidth={5.5}
        {...round}
      />
      <G transform="rotate(-28 48 46)">
        <Rect x={4} y={39} width={18} height={14} rx={4} fill={f('lemon')} />
        <Rect x={18} y={35} width={40} height={22} rx={5} fill={f('sky')} />
        <Rect x={54} y={31} width={32} height={30} rx={6} fill={f('sky')} />
        <Rect x={80} y={28} width={10} height={36} rx={5} fill={f('lemon')} />
        <Gloss cx={64} cy={37} rx={8} ry={2.6} rotate={0} />
      </G>
      <Circle cx={48} cy={56} r={5} fill={f('lemon')} />
      <Stars
        at={[
          [16, 18, 8],
          [90, 66, 6],
          [40, 10, 5],
        ]}
      />
    </>
  )),
};

// ─── Sports and music ───────────────────────────────────────────────────────

const play: WordArtMap = {
  'kid_sports.basketball': art(['orange'], (f) => (
    <>
      <Circle cx={50} cy={52} r={39} fill={f('orange')} />
      <Path
        d="M50 13 V91 M11 52 H89 M22 25 C38 38 38 66 22 79 M78 25 C62 38 62 66 78 79"
        stroke={ink}
        strokeWidth={3.2}
        opacity={0.8}
        {...round}
      />
      <Gloss cx={33} cy={27} rx={9} ry={5} />
    </>
  )),
  'kid_sports.volleyball': art(['cream', 'sky', 'lemon'], (f) => (
    <>
      <Circle cx={50} cy={52} r={39} fill={f('cream')} />
      <Path d="M50 52 C36 40 32 24 37 15 C52 10 68 14 76 23 C62 26 52 36 50 52 Z" fill={f('sky')} />
      <Path
        d="M50 52 C68 46 82 52 88 62 C82 78 70 88 57 90 C64 78 62 64 50 52 Z"
        fill={f('lemon')}
      />
      <Path
        d="M50 52 C46 70 34 82 24 80 C12 70 9 54 12 42 C22 54 36 58 50 52 Z"
        fill={T.sky.shade}
        opacity={0.55}
      />
      <Path
        d="M50 52 C36 40 32 24 37 15 M50 52 C68 46 82 52 88 62 M50 52 C46 70 34 82 24 80"
        stroke={T.grey.shade}
        strokeWidth={2.2}
        {...round}
      />
      <Gloss cx={27} cy={31} rx={7} ry={4} />
    </>
  )),
  'kid_sports.medal': art(
    ['lemon', 'berry', 'sky'],
    (f) => (
      <>
        <Path d="M24 4 H42 L56 42 L44 48 Z" fill={f('berry')} />
        <Path d="M76 4 H58 L44 42 L56 48 Z" fill={f('sky')} />
        <Circle cx={50} cy={66} r={27} fill={T.lemon.shade} />
        <Circle cx={49} cy={65} r={24} fill={f('lemon')} />
        <Path
          d="M44 57 L51 52 V79 M44 79 H58"
          stroke={T.lemon.shade}
          strokeWidth={5.5}
          {...round}
        />
        <Gloss cx={35} cy={52} rx={6} ry={3.2} />
      </>
    ),
    20,
  ),
  'kid_sports.trophy': art(['lemon', 'brown'], (f) => (
    <>
      <Path
        d="M26 22 C8 18 8 46 32 48 M74 22 C92 18 92 46 68 48"
        stroke={T.lemon.shade}
        strokeWidth={6.5}
        {...round}
      />
      <Path d="M44 56 H56 L60 78 H40 Z" fill={f('lemon')} />
      <Rect x={28} y={76} width={44} height={15} rx={5} fill={f('brown')} />
      <Path d="M22 10 H78 C80 40 70 62 50 62 C30 62 20 40 22 10 Z" fill={f('lemon')} />
      <Rect x={18} y={7} width={64} height={8} rx={4} fill={f('lemon')} />
      <Path
        d="M50 22 l4 8 9 1 -6.5 6 1.8 9 -8.3 -4.5 -8.3 4.5 1.8 -9 -6.5 -6 9 -1 Z"
        fill={T.lemon.light}
      />
      <Gloss cx={31} cy={30} rx={3.4} ry={9} rotate={-6} />
    </>
  )),
  'kid_sports.helmet': art(['mint', 'charcoal', 'lemon'], (f) => (
    <>
      <Path
        d="M26 62 C26 82 44 90 52 88 M74 62 C74 80 62 90 52 88"
        stroke={T.charcoal.face}
        strokeWidth={4}
        {...round}
      />
      <Path d="M8 60 C6 28 26 12 52 12 C80 12 96 34 92 60 C70 52 32 52 8 60 Z" fill={f('mint')} />
      <Path
        d="M30 26 C36 22 40 30 34 42 C28 44 22 40 30 26 Z M48 20 C56 18 58 28 54 42 C48 44 44 40 48 20 Z M68 24 C76 26 80 38 74 44 C68 42 64 34 68 24 Z"
        fill={f('charcoal')}
      />
      <Path d="M7 60 C30 50 72 50 93 60" stroke={T.lemon.face} strokeWidth={6} {...round} />
      <Gloss cx={22} cy={32} rx={5} ry={8} rotate={30} />
    </>
  )),
  'kid_sports.goal': art(
    ['cream', 'mint', 'charcoal'],
    (f) => (
      <>
        <Rect x={2} y={78} width={96} height={14} rx={7} fill={f('mint')} />
        <Path
          d="M20 30 V80 M32 30 V80 M44 30 V80 M56 30 V80 M68 30 V80 M80 30 V80 M12 40 H88 M12 52 H88 M12 64 H88"
          stroke={T.grey.face}
          strokeWidth={1.8}
        />
        <Path d="M11 82 V26 H89 V82" stroke={T.grey.shade} strokeWidth={8} {...round} />
        <Path d="M10 81 V25 H88 V81" stroke={T.cream.light} strokeWidth={5} {...round} />
        <Circle cx={58} cy={74} r={14} fill={f('cream')} />
        <Path d="M58 67 l6 4.5 -2.3 7 h-7.4 l-2.3 -7 Z" fill={ink} />
        <Path
          d="M58 67 V60 M64 71.5 l7 -2 M61.7 78.5 l4 6 M54.3 78.5 l-4 6 M52 71.5 l-7 -2"
          stroke={ink}
          strokeWidth={1.8}
        />
      </>
    ),
    44,
  ),
  'kid_sports.racket': art(['berry', 'cream', 'brown', 'lemon'], (f) => (
    <>
      <G transform="rotate(-32 50 50)">
        <Rect x={45} y={62} width={10} height={38} rx={5} fill={f('brown')} />
        <Ellipse cx={50} cy={34} rx={26} ry={32} fill={T.cream.light} opacity={0.8} />
        <Path
          d="M34 12 V58 M42 5 V64 M50 3 V66 M58 5 V64 M66 12 V58 M26 22 H74 M24 32 H76 M25 42 H75 M30 52 H70"
          stroke={T.grey.face}
          strokeWidth={1.4}
        />
        <Ellipse
          cx={50}
          cy={34}
          rx={26}
          ry={32}
          fill="none"
          stroke={T.berry.shade}
          strokeWidth={7.5}
        />
        <Ellipse
          cx={49.5}
          cy={33.5}
          rx={26}
          ry={32}
          fill="none"
          stroke={T.berry.face}
          strokeWidth={5}
        />
      </G>
      <Circle cx={80} cy={34} r={12} fill={f('lemon')} />
      <Path
        d="M71 27 Q80 32 77 45 M85 23 Q83 33 91 38"
        stroke={T.cream.light}
        strokeWidth={2.2}
        {...round}
      />
    </>
  )),
  'kid_music_art.violin': art(
    ['terracotta', 'charcoal', 'brown', 'tan'],
    (f) => (
      <>
        <G transform="rotate(24 50 50)">
          <Rect x={46.5} y={-2} width={7} height={54} rx={3} fill={f('charcoal')} />
          <Circle cx={50} cy={-1} r={6} fill={f('terracotta')} />
          <Path
            d="M50 36 C36 32 28 42 34 52 C38 58 34 62 30 68 C22 84 34 96 50 96 C66 96 78 84 70 68 C66 62 62 58 66 52 C72 42 64 32 50 36 Z"
            fill={f('terracotta')}
          />
          <Path d="M41 62 q-4 6 0 13 M59 62 q4 6 0 13" stroke={ink} strokeWidth={2.6} {...round} />
          <Path d="M46.5 78 H53.5 L55 92 H45 Z" fill={f('charcoal')} />
          <Path d="M48 4 V80 M50 4 V80 M52 4 V80" stroke={T.cream.light} strokeWidth={0.8} />
          <Gloss cx={38} cy={44} rx={4} ry={5} rotate={20} />
        </G>
        <Path d="M8 14 L30 92" stroke={T.brown.face} strokeWidth={4} {...round} />
        <Path d="M12 14 L34 90" stroke={T.cream.shade} strokeWidth={1.6} {...round} />
      </>
    ),
    22,
  ),
  'kid_music_art.trumpet': art(
    ['lemon', 'ginger'],
    (f) => (
      <>
        <Path d="M8 48 H70" stroke={T.lemon.shade} strokeWidth={8} {...round} />
        <Path
          d="M26 50 C14 50 14 76 28 76 H56 C70 76 70 50 56 50"
          stroke={T.lemon.shade}
          strokeWidth={7.5}
          {...round}
        />
        <Path
          d="M26 49 C15 49 15 74 28 74 H56 C69 74 69 49 56 49"
          stroke={T.lemon.face}
          strokeWidth={4.6}
          {...round}
        />
        <Path
          d="M58 43 C76 42 84 34 92 20 C98 36 98 60 92 76 C84 62 76 54 58 53 Z"
          fill={f('lemon')}
        />
        <Ellipse cx={92} cy={48} rx={5} ry={28} fill={f('ginger')} />
        {[32, 42, 52].map((x) => (
          <G key={x}>
            <Rect x={x - 3.5} y={38} width={7} height={36} rx={3} fill={f('lemon')} />
            <Rect x={x - 4.5} y={30} width={9} height={6} rx={3} fill={f('ginger')} />
          </G>
        ))}
        <Rect x={2} y={43} width={8} height={10} rx={3} fill={f('ginger')} />
        <Gloss cx={78} cy={42} rx={6} ry={2.4} rotate={-34} />
      </>
    ),
    36,
  ),
  'kid_music_art.microphone': art(
    ['grey', 'charcoal', 'berry'],
    (f) => (
      <G transform="rotate(28 50 50)">
        <Path d="M37 44 H63 L57 98 C56 102 44 102 43 98 Z" fill={f('charcoal')} />
        <Rect x={33} y={36} width={34} height={11} rx={5} fill={f('berry')} />
        <Circle cx={50} cy={21} r={22} fill={f('grey')} />
        <Path
          d="M32 11 Q50 19 68 11 M28 23 Q50 32 72 23 M40 2 Q35 21 41 40 M60 2 Q65 21 59 40"
          stroke={T.grey.shade}
          strokeWidth={2}
          {...round}
        />
        <Rect x={46} y={58} width={8} height={12} rx={4} fill={T.mint.face} />
        <Gloss cx={39} cy={9} rx={7} ry={4} />
      </G>
    ),
    18,
  ),
  'kid_music_art.headphones': art(['berry', 'charcoal'], (f) => (
    <>
      <Path d="M18 60 C14 4 86 4 82 60" stroke={T.berry.shade} strokeWidth={11} {...round} />
      <Path d="M18 59 C15 6 85 6 82 59" stroke={T.berry.face} strokeWidth={7} {...round} />
      <Rect x={20} y={48} width={15} height={36} rx={7} fill={f('charcoal')} />
      <Rect x={65} y={48} width={15} height={36} rx={7} fill={f('charcoal')} />
      <Rect x={6} y={46} width={20} height={40} rx={10} fill={f('berry')} />
      <Rect x={74} y={46} width={20} height={40} rx={10} fill={f('berry')} />
      <Gloss cx={13} cy={55} rx={3} ry={6} rotate={8} />
      <Gloss cx={81} cy={55} rx={3} ry={6} rotate={8} />
    </>
  )),
  'kid_music_art.palette': art(
    ['tan', 'red', 'lemon', 'sky', 'mint', 'plum', 'brown'],
    (f) => (
      <>
        <Path
          d="M52 16 C80 14 96 34 92 54 C88 72 72 66 64 70 C54 76 64 88 48 88 C22 88 6 70 8 48 C10 28 28 18 52 16 Z"
          fill={f('tan')}
        />
        {(
          [
            ['red', 27, 42],
            ['lemon', 46, 30],
            ['mint', 68, 34],
            ['sky', 26, 64],
            ['plum', 78, 51],
          ] as const
        ).map(([tone, x, y]) => (
          <G key={tone}>
            <Circle cx={x} cy={y} r={8} fill={f(tone)} />
            <Gloss cx={x - 3} cy={y - 3.5} rx={2.6} ry={1.5} />
          </G>
        ))}
        <Path d="M46 60 L88 92" stroke={T.brown.face} strokeWidth={5} {...round} />
        <Path d="M48 62 C40 62 36 56 38 50 C46 50 52 54 53 60 Z" fill={f('red')} />
      </>
    ),
    34,
  ),
  'kid_music_art.xylophone': art(
    ['red', 'orange', 'lemon', 'mint', 'sky', 'brown'],
    (f) => (
      <>
        <Path d="M8 32 L92 42 M8 78 L92 66" stroke={T.brown.face} strokeWidth={6} {...round} />
        {(['red', 'orange', 'lemon', 'mint', 'sky'] as const).map((tone, i) => (
          <G key={tone}>
            <Rect
              x={10 + i * 16.5}
              y={22 + i * 4}
              width={13.5}
              height={64 - i * 8}
              rx={5}
              fill={f(tone)}
            />
            <Circle cx={16.7 + i * 16.5} cy={33 + i * 2.4} r={1.9} fill={T.cream.light} />
            <Circle cx={16.7 + i * 16.5} cy={76.5 - i * 2.4} r={1.9} fill={T.cream.light} />
          </G>
        ))}
        <Path d="M50 26 L86 8" stroke={T.brown.face} strokeWidth={4} {...round} />
        <Circle cx={48} cy={27} r={7} fill={f('red')} />
      </>
    ),
    42,
  ),
};

// ─── Out of doors ───────────────────────────────────────────────────────────

const outdoors: WordArtMap = {
  'kid_months_weather.snowman': art(['cream', 'berry', 'charcoal', 'orange'], (f) => (
    <>
      <Path
        d="M26 56 L8 42 M12 45 l-5 2 M74 56 L92 42 M88 45 l5 2"
        stroke={T.brown.face}
        strokeWidth={4}
        {...round}
      />
      <Circle cx={50} cy={70} r={25} fill={f('cream')} />
      <Circle cx={50} cy={38} r={19} fill={f('cream')} />
      <Path d="M32 48 C42 56 58 56 68 48 L69 55 C58 62 42 62 31 55 Z" fill={f('berry')} />
      <Rect x={60} y={54} width={9} height={20} rx={4} fill={f('berry')} />
      <Rect x={28} y={18} width={44} height={6.5} rx={3} fill={f('charcoal')} />
      <Rect x={35} y={2} width={30} height={19} rx={5} fill={f('charcoal')} />
      <Eyes y={35} x1={43} x2={57} r={2.6} />
      <Path d="M50 39 L36 43 L50 44 Z" fill={f('orange')} />
      <Circle cx={50} cy={70} r={2.6} fill={ink} />
      <Circle cx={50} cy={81} r={2.6} fill={ink} />
      <Gloss cx={36} cy={60} rx={5} ry={4} />
    </>
  )),
  'kid_nature.shell': art(['pink', 'berry'], (f) => (
    <>
      <Path d="M40 80 L30 90 H70 L60 80 Z" fill={f('berry')} />
      <Path
        d="M50 86 C30 82 6 62 8 40 C10 32 18 32 20 34 C20 22 30 18 35 24 C37 12 47 10 50 18 C53 10 63 12 65 24 C70 18 80 22 80 34 C82 32 90 32 92 40 C94 62 70 82 50 86 Z"
        fill={f('pink')}
      />
      <Path
        d="M50 82 V24 M46 82 L35 30 M54 82 L65 30 M42 80 L21 40 M58 80 L79 40"
        stroke={T.pink.shade}
        strokeWidth={2.8}
        opacity={0.7}
        {...round}
      />
      <Gloss cx={26} cy={44} rx={5} ry={3} />
    </>
  )),
  'kid_nature.nest': art(
    ['tan', 'brown', 'sky', 'glass'],
    (f) => (
      <>
        <Ellipse cx={50} cy={54} rx={38} ry={13} fill={f('brown')} />
        <Ellipse cx={34} cy={45} rx={12} ry={15} fill={f('glass')} transform="rotate(-10 34 45)" />
        <Ellipse cx={66} cy={45} rx={12} ry={15} fill={f('glass')} transform="rotate(10 66 45)" />
        <Ellipse cx={50} cy={42} rx={13} ry={16} fill={f('sky')} />
        <Path d="M8 52 C22 66 78 66 92 52 C94 78 74 92 50 92 C26 92 6 78 8 52 Z" fill={f('tan')} />
        <Path
          d="M12 62 C30 76 66 78 90 60 M16 74 C36 86 64 86 84 72 M20 66 L38 84 M44 70 L62 88 M80 66 L64 82 M56 70 L38 88"
          stroke={T.brown.light}
          strokeWidth={2.6}
          {...round}
        />
        <Gloss cx={44} cy={33} rx={4} ry={3} />
      </>
    ),
    36,
  ),
  'kid_nature.cave': art(
    ['grey', 'charcoal', 'mint'],
    (f) => (
      <>
        <Path d="M4 90 C6 58 20 50 26 34 C34 14 58 8 70 24 C80 38 94 56 96 90 Z" fill={f('grey')} />
        <Path d="M30 90 C28 62 36 46 52 46 C68 46 74 64 72 90 Z" fill={f('charcoal')} />
        <Path d="M40 52 l4 10 4 -12 5 13 4 -13 4 9 3 -8 C58 44 46 44 40 52 Z" fill={T.grey.shade} />
        <Circle cx={45} cy={72} r={2.8} fill={T.lemon.face} />
        <Circle cx={55} cy={72} r={2.8} fill={T.lemon.face} />
        <Path d="M4 91 q5 -14 10 0 q4 -12 9 0 Z M76 91 q5 -14 10 0 q4 -10 9 0 Z" fill={f('mint')} />
        <Gloss cx={34} cy={34} rx={7} ry={4} rotate={-46} />
      </>
    ),
    44,
  ),
};

export const kidThingArt: WordArtMap = {
  ...animals,
  ...food,
  ...things,
  ...space,
  ...play,
  ...outdoors,
};
