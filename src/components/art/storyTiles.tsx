import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { tilePalette as P } from '@/theme/artPalette';

// Story pictures for adults: one moment of the story, in flat tile glazes on a
// 100×100 square. Few shapes, strong silhouettes: they are read at 86 dp too.

const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const Ground = ({ fill }: { fill: string }) => <Rect width={100} height={100} fill={fill} />;

const Star = ({ x, y, r, fill = P.gold }: { x: number; y: number; r: number; fill?: string }) => (
  <Path
    d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`}
    fill={fill}
  />
);

const Gull = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <Path
    d={`M${x - 7 * s} ${y - 2 * s} Q${x - 3 * s} ${y - 6 * s} ${x} ${y} Q${x + 3 * s} ${y - 6 * s} ${x + 7 * s} ${y - 2 * s}`}
    stroke={P.cream}
    strokeWidth={2.2 * s}
    {...line}
  />
);

/** Rows of waves from `y` down. */
const Waves = ({ y, fill, crest }: { y: number; fill: string; crest: string }) => (
  <>
    <Path d={`M0 ${y} q12.5 -8 25 0 t25 0 t25 0 t25 0 V100 H0 Z`} fill={fill} />
    <Path
      d={`M0 ${y + 11} q12.5 -8 25 0 t25 0 t25 0 t25 0`}
      stroke={crest}
      strokeWidth={2.4}
      {...line}
    />
  </>
);

const Bee = ({ x, y, s, turn = 0 }: { x: number; y: number; s: number; turn?: number }) => (
  <G transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
    <Ellipse cx={-3} cy={-10} rx={6} ry={9} fill={P.sky} transform="rotate(-24 -3 -10)" />
    <Ellipse cx={6} cy={-10} rx={5} ry={8} fill={P.cream} transform="rotate(20 6 -10)" />
    <Ellipse cx={0} cy={0} rx={14} ry={9} fill={P.gold} />
    <Path d="M-4 -8.5 V8.5 M3 -8.7 V8.7" stroke={P.ink} strokeWidth={3.6} />
    <Circle cx={12} cy={-1} r={6} fill={P.ink} />
    <Path d="M14 -6 q2 -6 6 -6" stroke={P.ink} strokeWidth={1.6} {...line} />
  </G>
);

export const storyTiles: Record<string, () => ReactNode> = {
  'adult.crow_pitcher': () => (
    <>
      <Ground fill={P.gold} />
      <Circle cx={22} cy={24} r={13} fill={P.cream} />
      <Rect y={80} width={100} height={20} fill={P.bole} />
      <Path d="M56 38 H88 L84 48 C94 56 94 76 84 86 H60 C50 76 50 56 60 48 Z" fill={P.turquoise} />
      <Path d="M53.5 64 H90.5 C90 73 88 80 84 86 H60 C56 80 54 73 53.5 64 Z" fill={P.cobalt} />
      <Path d="M88 44 C102 46 100 66 91 67" stroke={P.turquoise} strokeWidth={4.5} {...line} />
      {[
        [64, 81],
        [73, 80],
        [81, 81],
        [68, 73],
        [77, 73],
      ].map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r={4.6} fill={P.smoke} />
      ))}
      <Path
        d="M4 76 L20 62 C20 48 30 38 40 36 C46 26 58 28 58 38 L68 43 L56 45 C56 60 46 70 30 72 Z"
        fill={P.ink}
      />
      <Path d="M16 68 C26 66 38 60 40 48 C30 50 20 56 16 68 Z" fill={P.night} />
      <Circle cx={51} cy={36} r={2.2} fill={P.cream} />
      <Circle cx={70} cy={45} r={4} fill={P.smoke} />
      <Path d="M34 72 V80 M41 69 V80" stroke={P.ink} strokeWidth={2.6} {...line} />
    </>
  ),
  'adult.hoca_pot': () => (
    <>
      <Ground fill={P.turquoise} />
      <Circle cx={50} cy={46} r={36} fill={P.sea} />
      <Rect y={82} width={100} height={18} fill={P.night} />
      <Path
        d="M14 46 C6 46 6 60 16 60 M66 46 C74 46 74 60 64 60"
        stroke={P.clay}
        strokeWidth={4.5}
        {...line}
      />
      <Path d="M12 42 H68 C70 72 60 86 40 86 C20 86 10 72 12 42 Z" fill={P.bole} />
      <Rect x={8} y={37} width={64} height={8} rx={4} fill={P.coral} />
      <Path d="M20 54 C21 68 26 75 34 79" stroke={P.coral} strokeWidth={4} {...line} />
      <Path d="M70 70 H94 C95 82 90 88 82 88 C74 88 69 82 70 70 Z" fill={P.gold} />
      <Rect x={67} y={66} width={30} height={6} rx={3} fill={P.cream} />
      <Path
        d="M28 28 q-5 -7 0 -13 M40 26 q-5 -7 0 -13 M52 28 q-5 -7 0 -13"
        stroke={P.cream}
        strokeWidth={3.4}
        {...line}
      />
      <Path
        d="M82 58 C76 53 76 48 79.5 48 C81 48 82 49.5 82 50.5 C82 49.5 83 48 84.5 48 C88 48 88 53 82 58 Z"
        fill={P.bole}
      />
    </>
  ),
  'adult.why_we_sleep': () => (
    <>
      <Ground fill={P.night} />
      <Path d="M78 10 C64 14 62 34 76 40 C64 44 52 34 54 22 C56 12 68 6 78 10 Z" fill={P.gold} />
      <Star x={20} y={18} r={6} />
      <Star x={40} y={32} r={4} fill={P.cream} />
      <Star x={88} y={46} r={5} fill={P.cream} />
      <Rect x={4} y={46} width={7} height={46} rx={3} fill={P.clay} />
      <Rect x={90} y={64} width={6} height={28} rx={3} fill={P.clay} />
      <Rect x={8} y={74} width={84} height={13} fill={P.cream} />
      <Path d="M10 72 C8 60 14 56 24 57 C36 58 40 64 38 74 H12 Z" fill={P.sky} />
      <Circle cx={30} cy={59} r={10.5} fill={P.coral} />
      <Path d="M20 60 C16 46 34 42 41 54 C36 52 32 54 30 52 C28 54 24 54 20 60 Z" fill={P.ink} />
      <Path d="M32 60 q2.5 2 5 0" stroke={P.ink} strokeWidth={1.8} {...line} />
      <Path d="M36 78 C40 60 56 56 68 62 C80 66 90 64 92 78 V86 H36 Z" fill={P.cobalt} />
      <Path
        d="M46 66 C50 72 50 80 48 86 M64 62 C68 70 68 78 66 86 M80 66 C82 72 82 80 81 86"
        stroke={P.turquoise}
        strokeWidth={3.4}
        {...line}
      />
    </>
  ),
  'adult.bosphorus': () => (
    <>
      <Ground fill={P.coral} />
      <Circle cx={66} cy={34} r={14} fill={P.gold} />
      <Path d="M0 62 V44 C6 42 8 36 14 36 C20 36 22 42 28 44 V62 Z" fill={P.night} />
      <Path d="M3 44 V22 L5 16 L7 22 V44 Z M25 46 V26 L27 20 L29 26 V46 Z" fill={P.night} />
      <Path d="M70 62 C76 50 90 48 100 50 V62 Z" fill={P.night} />
      <Path d="M24 54 H100" stroke={P.cream} strokeWidth={2.8} />
      <Path d="M38 66 V28 M82 66 V28" stroke={P.cream} strokeWidth={3.6} {...line} />
      <Path
        d="M22 50 Q32 44 38 29 Q60 72 82 29 Q88 44 100 50"
        stroke={P.cream}
        strokeWidth={2}
        {...line}
      />
      <Path d="M46 41 V54 M53 47 V54 M67 47 V54 M74 41 V54" stroke={P.cream} strokeWidth={1.3} />
      <Waves y={64} fill={P.cobalt} crest={P.sky} />
      <Path d="M22 74 H74 L67 87 H29 Z" fill={P.cream} />
      <Rect x={32} y={66} width={32} height={9} rx={2} fill={P.cream} />
      <Rect x={44} y={56} width={8} height={11} fill={P.bole} />
      <Path d="M24 78 H72" stroke={P.bole} strokeWidth={2.6} />
      <Path d="M37 70 H60" stroke={P.cobalt} strokeWidth={3} strokeDasharray="3 3" />
      <Path d="M0 92 q12.5 -7 25 0 t25 0 t25 0 t25 0 V100 H0 Z" fill={P.night} />
      <Gull x={50} y={16} />
      <Gull x={86} y={18} s={0.7} />
    </>
  ),
  'adult.north_wind_sun': () => (
    <>
      <Ground fill={P.sky} />
      <Path d="M50 0 H100 V100 H50 Z" fill={P.gold} />
      <Path d="M100 0 L64 8 L74 18 L60 30 L74 36 L70 50 L84 46 L90 58 L100 48 Z" fill={P.bole} />
      <Circle cx={92} cy={16} r={19} fill={P.coral} />
      <Path d="M80 14 q3 -3 6 0" stroke={P.ink} strokeWidth={2} {...line} />
      <Path d="M82 23 q5 4 9 0" stroke={P.ink} strokeWidth={2} {...line} />
      <Path d="M0 8 C10 0 24 4 25 14 C34 15 34 30 24 30 H0 Z" fill={P.cream} />
      <Circle cx={15} cy={15} r={2} fill={P.ink} />
      <Path
        d="M28 22 H44 C50 22 50 14 44 15 M27 28 H48 C56 28 56 38 48 37 M8 38 H36 C44 38 43 47 37 46"
        stroke={P.cobalt}
        strokeWidth={3.2}
        {...line}
      />
      <Path d="M0 84 Q50 72 100 84 V100 H0 Z" fill={P.leaf} />
      <Path d="M44 78 L40 92 M54 78 L60 92" stroke={P.ink} strokeWidth={5} {...line} />
      <Path
        d="M50 48 C62 52 62 70 62 80 H38 C30 78 22 82 16 74 C28 72 34 52 50 48 Z"
        fill={P.bole}
      />
      <Path d="M50 48 C58 58 58 70 57 80 H62 C63 66 62 52 50 48 Z" fill={P.night} />
      <Circle cx={52} cy={42} r={8} fill={P.sand} />
      <Path d="M43 40 C42 28 60 28 61 39 L66 41 H42 Z" fill={P.night} />
    </>
  ),
  'adult.hoca_lost_ring': () => (
    <>
      <Ground fill={P.night} />
      <Star x={16} y={16} r={5} />
      <Star x={44} y={10} r={3.5} fill={P.cream} />
      <Path d="M74 26 L30 88 H100 V52 Z" fill={P.gold} opacity={0.85} />
      <Path d="M74 26 L48 88 H98 Z" fill={P.cream} opacity={0.6} />
      <Rect y={84} width={100} height={16} fill={P.leaf} />
      <Path d="M90 84 V20 C90 12 74 12 74 20" stroke={P.smoke} strokeWidth={4} {...line} />
      <Path d="M66 22 H82 L79 34 H69 Z" fill={P.bole} />
      <Rect x={2} y={44} width={26} height={42} fill={P.cobalt} />
      <Path d="M-2 46 L15 28 L32 46 Z" fill={P.bole} />
      <Path d="M9 86 V66 C9 58 21 58 21 66 V86 Z" fill={P.ink} />
      <Circle cx={15} cy={80} r={4} fill="none" stroke={P.gold} strokeWidth={2.2} />
      <Star x={18} y={74} r={3.4} fill={P.cream} />
      <Path d="M44 86 C42 70 48 62 60 62 C68 62 72 70 72 86 Z" fill={P.turquoise} />
      <Path d="M46 78 L38 86" stroke={P.turquoise} strokeWidth={6} {...line} />
      <Circle cx={48} cy={60} r={8} fill={P.sand} />
      <Path d="M43 63 C42 74 50 76 54 68 Z" fill={P.cream} />
      <Path d="M39 55 C38 42 60 40 59 55 C54 60 44 60 39 55 Z" fill={P.cream} />
      <Path d="M43 47 C44 40 54 40 55 47 Z" fill={P.bole} />
    </>
  ),
  'adult.coffee': () => (
    <>
      <Ground fill={P.bole} />
      <Circle cx={46} cy={50} r={38} fill={P.coral} />
      <Ellipse cx={46} cy={84} rx={36} ry={8} fill={P.cream} />
      <Ellipse cx={46} cy={82} rx={24} ry={4} fill={P.sand} />
      <Path d="M68 52 C88 48 86 74 64 72" stroke={P.cream} strokeWidth={6} {...line} />
      <Path d="M20 46 H72 C72 68 64 82 46 82 C28 82 20 68 20 46 Z" fill={P.cream} />
      <Path d="M22 58 H70" stroke={P.cobalt} strokeWidth={3} />
      <Path
        d="M30 68 l5 -5 5 5 -5 5 Z M41 68 l5 -5 5 5 -5 5 Z M52 68 l5 -5 5 5 -5 5 Z"
        fill={P.turquoise}
      />
      <Ellipse cx={46} cy={46} rx={26} ry={6.5} fill={P.clay} />
      <Path
        d="M36 34 q-6 -8 0 -15 t0 -13 M52 34 q-6 -8 0 -15 t0 -13"
        stroke={P.cream}
        strokeWidth={3.6}
        {...line}
      />
      {[
        [86, 88, 30],
        [90, 24, -30],
        [10, 18, 20],
      ].map(([x, y, a]) => (
        <G key={x} transform={`rotate(${a} ${x} ${y})`}>
          <Ellipse cx={x} cy={y} rx={9} ry={6} fill={P.ink} />
          <Path d={`M${x - 8} ${y} q4 -4 8 0 t8 0`} stroke={P.coral} strokeWidth={1.6} {...line} />
        </G>
      ))}
    </>
  ),
  'adult.how_bees_talk': () => (
    <>
      <Ground fill={P.gold} />
      {[
        [10, 12],
        [36, 12],
        [62, 12],
        [88, 12],
        [23, 34],
        [75, 34],
        [101, 34],
        [-3, 34],
        [10, 56],
        [88, 56],
        [23, 78],
        [75, 78],
        [101, 78],
        [-3, 78],
        [10, 100],
        [36, 100],
        [62, 100],
        [88, 100],
      ].map(([x, y], i) => (
        <Path
          key={`${x}:${y}`}
          d={`M${x} ${y - 13} l11.3 6.5 v13 l-11.3 6.5 l-11.3 -6.5 v-13 Z`}
          fill={i % 5 === 0 ? P.bole : i % 3 === 0 ? P.coral : P.sand}
        />
      ))}
      <Circle cx={50} cy={54} r={30} fill={P.cream} />
      <Path
        d="M50 74 C24 76 24 34 50 36 M50 74 C76 76 76 34 50 36 M50 74 V36"
        stroke={P.cobalt}
        strokeWidth={2.8}
        strokeDasharray="1 6"
        {...line}
      />
      <Bee x={50} y={56} s={0.95} turn={-90} />
      <Bee x={18} y={22} s={0.62} turn={12} />
      <Bee x={82} y={84} s={0.62} turn={-160} />
    </>
  ),
  'adult.emperors_new_clothes': () => (
    <>
      <Ground fill={P.cobalt} />
      <Path
        d="M0 0 H24 C24 40 14 70 2 100 H0 Z M100 0 H76 C76 40 86 70 98 100 H100 Z"
        fill={P.bole}
      />
      <Path
        d="M14 0 C15 34 8 60 0 80 M86 0 C85 34 92 60 100 80"
        stroke={P.coral}
        strokeWidth={3}
        {...line}
      />
      <Path d="M32 34 L28 10 L41 21 L50 6 L59 21 L72 10 L68 34 Z" fill={P.gold} />
      <Rect x={31} y={32} width={38} height={7} rx={2} fill={P.gold} />
      <Circle cx={50} cy={27} r={3.6} fill={P.bole} />
      <Circle cx={38} cy={28} r={2.6} fill={P.turquoise} />
      <Circle cx={62} cy={28} r={2.6} fill={P.turquoise} />
      <Path d="M50 56 V52 C50 48 56 49 55 45" stroke={P.cream} strokeWidth={3} {...line} />
      <Path d="M50 56 L26 68 H74 Z" stroke={P.cream} strokeWidth={3.6} {...line} />
      <Path
        d="M30 68 L22 92 H78 L70 68"
        stroke={P.sky}
        strokeWidth={2.4}
        strokeDasharray="1 6"
        {...line}
      />
      <Star x={36} y={80} r={5} fill={P.cream} />
      <Star x={62} y={84} r={4} />
      <Star x={52} y={75} r={3} fill={P.cream} />
    </>
  ),
  'adult.golden_goose': () => (
    <>
      <Ground fill={P.leaf} />
      <Circle cx={54} cy={44} r={36} fill={P.sea} />
      <Path d="M0 86 Q50 76 100 86 V100 H0 Z" fill={P.night} />
      <Path d="M46 78 V88 M58 78 V88" stroke={P.bole} strokeWidth={4} {...line} />
      <Path
        d="M28 34 C32 44 30 48 28 58 C26 74 42 82 58 80 C76 78 88 66 92 50 C82 56 74 52 64 52 C52 50 46 54 42 48 C40 40 46 28 38 20 C30 14 20 20 20 28 Z"
        fill={P.gold}
      />
      <Path d="M46 62 C56 54 72 58 80 60 C74 72 56 76 46 62 Z" fill={P.sand} />
      <Path d="M52 64 q10 -3 18 0 M54 69 q8 -2 13 0" stroke={P.gold} strokeWidth={2} {...line} />
      <Path d="M21 23 L8 29 L21 32 Z" fill={P.bole} />
      <Circle cx={29} cy={25} r={2.4} fill={P.ink} />
      <Star x={76} y={24} r={7} fill={P.cream} />
      <Star x={58} y={34} r={4} fill={P.cream} />
      <Star x={14} y={56} r={5} fill={P.cream} />
    </>
  ),
  'adult.history_of_paper': () => (
    <>
      <Ground fill={P.turquoise} />
      <Path
        d="M6 100 C10 60 4 30 14 0 M94 100 C90 66 98 40 88 0"
        stroke={P.leaf}
        strokeWidth={6}
        {...line}
      />
      <Path
        d="M12 34 q12 -8 16 -16 M8 62 q-10 -4 -12 -12 M91 48 q-10 -8 -12 -18 M92 74 q8 -4 12 -12"
        stroke={P.leaf}
        strokeWidth={5}
        {...line}
      />
      <Path d="M22 20 H72 V78 H22 Z" fill={P.cream} />
      <Rect x={16} y={13} width={62} height={11} rx={5.5} fill={P.sand} />
      <Rect x={16} y={74} width={62} height={11} rx={5.5} fill={P.sand} />
      <Path
        d="M14 13 h4 v11 h-4 Z M76 13 h4 v11 h-4 Z M14 74 h4 v11 h-4 Z M76 74 h4 v11 h-4 Z"
        fill={P.bole}
      />
      <Path d="M31 34 H60 M31 42 H54 M31 50 H48" stroke={P.cobalt} strokeWidth={3} {...line} />
      <Path d="M44 68 L54 58 C60 34 74 24 92 20 C92 42 82 60 58 62 Z" fill={P.gold} />
      <Path d="M44 68 C58 54 72 38 88 24" stroke={P.bole} strokeWidth={2.2} {...line} />
      <Path d="M32 68 q6 -5 12 0" stroke={P.cobalt} strokeWidth={2.6} {...line} />
    </>
  ),
  'adult.volcanoes': () => (
    <>
      <Ground fill={P.night} />
      <Circle cx={34} cy={18} r={13} fill={P.smoke} />
      <Circle cx={52} cy={12} r={15} fill={P.smoke} />
      <Circle cx={70} cy={20} r={12} fill={P.smoke} />
      <Path d="M44 44 C38 30 44 26 42 16 C50 20 50 26 52 18 C60 24 54 32 58 44 Z" fill={P.gold} />
      <Path
        d="M30 34 l-6 -6 M70 36 l7 -6 M26 46 l-7 -2 M74 48 l8 -2"
        stroke={P.gold}
        strokeWidth={3.6}
        {...line}
      />
      <Path d="M2 88 L38 42 H62 L98 88 Z" fill={P.clay} />
      <Path d="M62 42 L98 88 H66 C70 70 62 58 54 42 Z" fill={P.ink} opacity={0.45} />
      <Path
        d="M38 42 H62 L66 52 C62 56 60 50 57 54 C54 62 60 70 54 78 C50 80 50 68 47 60 C45 54 42 66 38 62 C35 58 37 50 34 48 Z"
        fill={P.bole}
      />
      <Path d="M42 44 H58 C58 50 52 48 51 56 C49 48 43 52 42 44 Z" fill={P.gold} />
      <Rect y={86} width={100} height={14} fill={P.leaf} />
      <Path d="M8 88 v-7 l5 -4 5 4 v7 Z M80 90 v-7 l5 -4 5 4 v7 Z" fill={P.cream} />
    </>
  ),
  'adult.fisherman_wife': () => (
    <>
      <Ground fill={P.smoke} />
      <Path d="M0 0 H100 V20 C84 30 72 18 58 26 C42 34 30 20 0 28 Z" fill={P.night} />
      <Path d="M78 22 L70 38 H78 L72 52" stroke={P.gold} strokeWidth={3.4} {...line} />
      <Path d="M8 60 V44 L18 34 L28 44 V60 Z" fill={P.cream} />
      <Path d="M3 46 L18 30 L33 46 Z" fill={P.bole} />
      <Rect x={14} y={48} width={8} height={12} fill={P.clay} />
      <Path d="M0 60 C16 54 32 56 44 66 V100 H0 Z" fill={P.leaf} />
      <Waves y={70} fill={P.turquoise} crest={P.sea} />
      <Path d="M88 82 L98 72 V94 Z" fill={P.gold} />
      <Path d="M36 78 C44 58 74 58 90 82 C76 98 46 98 36 78 Z" fill={P.gold} />
      <Path d="M54 64 C56 54 70 56 76 66 Z" fill={P.bole} />
      <Path
        d="M54 70 C60 76 60 84 54 90 M66 72 q5 7 0 15 M76 75 q4 6 0 11"
        stroke={P.bole}
        strokeWidth={2.2}
        {...line}
      />
      <Circle cx={46} cy={75} r={3} fill={P.ink} />
      <Path d="M37 82 q4 1 7 -1" stroke={P.ink} strokeWidth={1.8} {...line} />
      <Path d="M0 94 q12.5 -7 25 0 t25 0 t25 0 t25 0 V100 H0 Z" fill={P.night} />
    </>
  ),
  'adult.plastic_ocean': () => (
    <>
      <Ground fill={P.sky} />
      <Circle cx={80} cy={16} r={9} fill={P.gold} />
      <Path d="M0 28 q12.5 -8 25 0 t25 0 t25 0 t25 0 V100 H0 Z" fill={P.turquoise} />
      <Path d="M0 60 q12.5 -8 25 0 t25 0 t25 0 t25 0 V100 H0 Z" fill={P.cobalt} />
      <G transform="rotate(-24 50 54)">
        <Path
          d="M18 40 H62 C70 40 72 48 80 49 V61 C72 62 70 70 62 70 H18 C12 70 12 40 18 40 Z"
          fill={P.cream}
          opacity={0.92}
        />
        <Rect x={80} y={48} width={9} height={14} rx={2.5} fill={P.bole} />
        <Path d="M28 40 V70 M60 40 V70" stroke={P.sky} strokeWidth={2.4} />
        <Path
          d="M54 55 C48 46 36 48 32 55 C36 62 48 64 54 55 Z M54 55 l6 -6 v12 Z"
          fill={P.coral}
        />
        <Circle cx={37} cy={53.5} r={1.8} fill={P.ink} />
      </G>
      <Path d="M8 88 q6 -9 14 -2 q4 -8 11 0 l-3 9 H12 Z" fill={P.cream} opacity={0.85} />
      <Path d="M74 82 l12 4 -4 12 -12 -4 Z" fill={P.gold} />
      <Path
        d="M90 74 a5 5 0 1 0 .1 0 M80 72 a4 4 0 1 0 .1 0"
        stroke={P.cream}
        strokeWidth={2}
        {...line}
      />
      <Circle cx={18} cy={46} r={2.6} fill="none" stroke={P.cream} strokeWidth={1.6} />
      <Circle cx={24} cy={38} r={1.8} fill="none" stroke={P.cream} strokeWidth={1.6} />
    </>
  ),
  'adult.brain_habits': () => (
    <>
      <Ground fill={P.sand} />
      <Circle cx={50} cy={48} r={42} fill={P.gold} />
      <Path
        d="M30 100 V84 C16 74 10 58 14 42 C18 20 36 8 56 10 C78 12 88 28 86 46 L94 60 C95 63 92 64 88 64 L88 76 C88 82 82 84 70 82 V100 Z"
        fill={P.night}
      />
      <Path
        d="M28 46 C22 36 30 26 38 28 C42 18 56 18 60 25 C70 22 78 32 74 40 C80 48 72 58 64 55 C58 63 46 62 43 56 C33 60 24 54 28 46 Z"
        fill={P.coral}
      />
      <Path
        d="M50 22 C46 30 54 34 50 42 C46 50 52 54 50 59 M38 29 C40 36 34 38 36 44 M60 26 C58 33 66 36 63 43 M29 46 q7 -1 10 5 M73 41 q-6 2 -8 8"
        stroke={P.bole}
        strokeWidth={2.6}
        {...line}
      />
      <Path
        d="M36 76 C44 84 58 82 62 73 M62 73 l-7 1 M62 73 l2 7"
        stroke={P.gold}
        strokeWidth={3.4}
        {...line}
      />
      <Path d="M62 68 C56 62 44 64 40 71" stroke={P.turquoise} strokeWidth={3.4} {...line} />
    </>
  ),
  'adult.silk_road': () => (
    <>
      <Ground fill={P.coral} />
      <Circle cx={72} cy={26} r={16} fill={P.gold} />
      <Path d="M0 58 C24 40 40 54 58 48 C76 42 88 46 100 54 V100 H0 Z" fill={P.bole} />
      <Path d="M0 78 C28 66 60 84 100 70 V100 H0 Z" fill={P.sand} />
      <Path d="M0 92 C30 82 66 96 100 86 V100 H0 Z" fill={P.gold} />
      <Path
        d="M26 56 V78 M34 58 V78 M54 58 V79 M61 56 V79"
        stroke={P.night}
        strokeWidth={4.4}
        {...line}
      />
      <Path
        d="M22 54 C24 42 32 46 34 42 C36 34 42 34 44 42 C46 46 48 42 50 38 C52 32 58 34 60 42 C66 46 68 52 72 46 C76 40 74 34 76 28 L88 29 C90 33 86 35 81 35 C80 46 78 58 68 60 C56 64 24 64 22 54 Z"
        fill={P.night}
      />
      <Path d="M34 40 H52 L56 58 H32 Z" fill={P.turquoise} />
      <Path d="M33 46 H54 M32 52 H55" stroke={P.gold} strokeWidth={2.4} />
      <Path d="M22 52 q-6 4 -4 12" stroke={P.night} strokeWidth={2.4} {...line} />
      <Path d="M86 33 C94 46 96 58 100 60" stroke={P.cream} strokeWidth={1.8} {...line} />
      <Star x={14} y={16} r={5} fill={P.cream} />
      <Star x={36} y={12} r={3.5} fill={P.cream} />
    </>
  ),
};
