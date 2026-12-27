import type { ReactNode } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';

import { STAGE_HEIGHT, type Place } from '@/features/stories';
import { artPalette, type ClayTone } from '@/theme/artPalette';

import { ClayGradient } from '../art/clay';

// Where the stories happen. Flat and pale, so the clay actors stand out.

const T = artPalette.tones;

const Sky = ({ color }: { color: string }) => (
  <Rect width={100} height={STAGE_HEIGHT} fill={color} />
);

const Clouds = ({ color = T.cream.light }: { color?: string }) => (
  <G fill={color}>
    <Ellipse cx={22} cy={12} rx={9} ry={3.6} />
    <Ellipse cx={29} cy={10} rx={7} ry={4} />
    <Ellipse cx={62} cy={7} rx={7} ry={2.6} />
  </G>
);

const Stars = () => (
  <G fill={T.lemon.light}>
    {[
      [6, 8],
      [18, 22],
      [31, 6],
      [44, 16],
      [57, 5],
      [70, 20],
      [83, 9],
      [95, 24],
      [11, 36],
      [90, 40],
    ].map(([x, y], i) => (
      <Circle key={x} cx={x} cy={y} r={i % 3 === 0 ? 0.9 : 0.6} />
    ))}
  </G>
);

function Hills({ far, near }: { far: string; near: string }) {
  return (
    <>
      <Ellipse cx={20} cy={60} rx={46} ry={22} fill={far} />
      <Ellipse cx={84} cy={62} rx={50} ry={24} fill={far} />
      <Rect y={50} width={100} height={12} fill={near} />
      <Ellipse cx={50} cy={50.5} rx={60} ry={4.5} fill={near} />
    </>
  );
}

const Grass = ({ color }: { color: string }) => (
  <Path
    d="M4 60 l1.4 -4 l1.4 4 M34 61 l1.2 -3.6 l1.4 3.6 M92 60 l1.4 -4 l1.4 4"
    stroke={color}
    strokeWidth={0.9}
    strokeLinecap="round"
    fill="none"
  />
);

function Tree({ crown }: { crown: ClayTone | null }) {
  return (
    <>
      <Defs>
        {crown ? <ClayGradient id="place-tree" tone={crown} /> : null}
        <ClayGradient id="place-trunk" tone={T.brown} />
      </Defs>
      <Path d="M8.2 50 V28 h3.6 V50 Z" fill="url(#place-trunk)" />
      {crown ? (
        <G fill="url(#place-tree)">
          <Circle cx={5} cy={30} r={6} />
          <Circle cx={15} cy={30} r={6} />
          <Circle cx={10} cy={24} r={7.6} />
        </G>
      ) : (
        <Path
          d="M10 34 L3 24 M10 30 L17 20 M10 28 L9 16"
          stroke={T.brown.face}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      )}
    </>
  );
}

/** Water in front, with a strip of the other bank behind. */
const Water = ({ color, line }: { color: string; line: string }) => (
  <>
    <Path d="M0 44 Q25 41 50 44 T100 44 V62 H0 Z" fill={color} />
    <Path
      d="M8 51 q4 -2 8 0 M40 57 q4 -2 8 0 M70 50 q4 -2 8 0 M84 58 q4 -2 8 0"
      stroke={line}
      strokeWidth={0.9}
      strokeLinecap="round"
      fill="none"
    />
  </>
);

function Room({
  wall,
  stripe,
  floor,
  dark,
}: {
  wall: string;
  stripe: string;
  floor: ClayTone;
  dark?: boolean;
}) {
  return (
    <>
      <Sky color={wall} />
      <Path
        d="M8 0 V48 M24 0 V48 M40 0 V48 M56 0 V48 M72 0 V48 M88 0 V48"
        stroke={stripe}
        strokeWidth={4}
        opacity={0.45}
      />
      <Rect x={5} y={6} width={19} height={21} rx={2} fill={T.brown.face} />
      <Rect x={7} y={8} width={15} height={17} rx={1} fill={dark ? T.plum.shade : T.sky.light} />
      {dark ? <Circle cx={17} cy={13} r={2.6} fill={T.lemon.light} /> : null}
      <Path d="M14.5 8 V25 M7 16.5 H22" stroke={T.brown.face} strokeWidth={1.2} />
      <Rect y={47} width={100} height={15} fill={floor.face} />
      <Rect y={46} width={100} height={2} fill={floor.shade} />
    </>
  );
}

const Village = () => (
  <G>
    {(
      [
        [28, 'berry'],
        [46, 'lemon'],
        [82, 'sky'],
      ] as const
    ).map(([x, tone]) => (
      <G key={x}>
        <Rect x={x} y={32} width={12} height={12} fill={T.cream.face} />
        <Path d={`M${x - 2} 33 L${x + 6} 24 L${x + 14} 33 Z`} fill={T[tone].face} />
        <Rect x={x + 4.4} y={37} width={3.4} height={7} fill={T.brown.face} />
      </G>
    ))}
  </G>
);

const PLACES: Readonly<Record<Place, () => ReactNode>> = {
  meadow: () => (
    <>
      <Sky color={T.sky.light} />
      <Clouds />
      <Hills far={T.mint.light} near={T.mint.face} />
      <Tree crown={T.mint} />
      <Grass color={T.mint.shade} />
    </>
  ),
  village: () => (
    <>
      <Sky color={T.sky.light} />
      <Clouds />
      <Hills far={T.mint.light} near={T.mint.face} />
      <Village />
      <Rect y={43.5} width={100} height={19} fill={T.mint.face} />
      <Grass color={T.mint.shade} />
    </>
  ),
  evening: () => (
    <>
      <Sky color={T.orange.light} />
      <Circle cx={78} cy={34} r={9} fill={T.lemon.face} />
      <Clouds color={T.pink.light} />
      <Hills far={T.ginger.face} near={T.mint.shade} />
      <Tree crown={T.mint} />
    </>
  ),
  night: () => (
    <>
      <Sky color={T.plum.shade} />
      <Stars />
      <Hills far={T.plum.face} near={T.mint.shade} />
      <Tree crown={T.mint} />
    </>
  ),
  autumn: () => (
    <>
      <Sky color={T.cream.shade} />
      <Clouds />
      <Hills far={T.ginger.light} near={T.ginger.face} />
      <Tree crown={T.orange} />
      <Grass color={T.ginger.shade} />
    </>
  ),
  winter: () => (
    <>
      <Sky color={T.glass.shade} />
      <Clouds />
      <Hills far={T.glass.face} near={T.glass.light} />
      <Tree crown={null} />
    </>
  ),
  lake: () => (
    <>
      <Sky color={T.sky.light} />
      <Clouds />
      <Hills far={T.mint.light} near={T.mint.face} />
      <Tree crown={T.mint} />
      <Water color={T.sky.face} line={T.sky.light} />
    </>
  ),
  ice: () => (
    <>
      <Sky color={T.glass.shade} />
      <Clouds />
      <Hills far={T.glass.face} near={T.glass.light} />
      <Tree crown={null} />
      <Water color={T.glass.shade} line={T.glass.light} />
    </>
  ),
  bamboo: () => (
    <>
      <Sky color={T.mint.light} />
      {[6, 17, 30, 70, 84, 95].map((x, i) => (
        <G key={x} opacity={i % 2 ? 0.55 : 0.85}>
          <Rect x={x} y={-2} width={3} height={56} fill={T.mint.face} />
          <Path d={`M${x} 12 h3 M${x} 26 h3 M${x} 40 h3`} stroke={T.mint.shade} strokeWidth={0.8} />
          <Path d={`M${x + 3} ${10 + i * 3} q6 -5 9 -1 q-4 3.4 -9 1 Z`} fill={T.mint.shade} />
        </G>
      ))}
      <Rect y={50} width={100} height={12} fill={T.mint.shade} />
      <Ellipse cx={50} cy={50.5} rx={60} ry={4} fill={T.mint.shade} />
    </>
  ),
  mountains: () => (
    <>
      <Sky color={T.sky.light} />
      <Path d="M-6 52 L18 12 L42 52 Z M56 52 L82 8 L108 52 Z" fill={T.grey.shade} />
      <Path d="M24 52 L50 18 L76 52 Z" fill={T.grey.face} />
      <Path
        d="M18 12 L12 22 L17 20 L21 23 L24.4 22.6 Z M82 8 L75.5 19 L81 17 L86 20 L89 20 Z M50 18 L44 26 L49 24.4 L53 27 L56.4 26.4 Z"
        fill={T.cream.light}
      />
      <Clouds />
      <Rect y={49} width={100} height={13} fill={T.mint.face} />
      <Ellipse cx={50} cy={50} rx={60} ry={4.5} fill={T.mint.face} />
      <Grass color={T.mint.shade} />
    </>
  ),
  room: () => <Room wall={T.lemon.light} stripe={T.cream.light} floor={T.tan} />,
  roomNight: () => <Room wall={T.plum.light} stripe={T.plum.face} floor={T.brown} dark />,
  hall: () => (
    <>
      <Room wall={T.pink.light} stripe={T.cream.light} floor={T.terracotta} />
      <Path
        d="M0 0 H100 V4 Q93.8 9 87.5 4 Q81.2 9 75 4 Q68.8 9 62.5 4 Q56.2 9 50 4 Q43.8 9 37.5 4 Q31.2 9 25 4 Q18.8 9 12.5 4 Q6.2 9 0 4 Z"
        fill={T.berry.face}
      />
    </>
  ),
  burrow: () => (
    <>
      <Sky color={T.brown.shade} />
      <Path d="M4 62 V34 C4 -4 96 -4 96 34 V62 Z" fill={T.tan.face} />
      <Path
        d="M20 2 q2 6 -1 10 M50 -1 q-2 5 1 8 M78 2 q-3 5 0 9"
        stroke={T.brown.face}
        strokeWidth={1.4}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M4 52 Q50 47 96 52 V62 H4 Z" fill={T.tan.shade} />
    </>
  ),
  space: () => (
    <>
      <Sky color={T.charcoal.shade} />
      <Stars />
    </>
  ),
  moonGround: () => (
    <>
      <Sky color={T.charcoal.shade} />
      <Stars />
      <Path d="M0 44 Q30 36 56 43 T100 41 V62 H0 Z" fill={T.grey.face} />
      <G fill={T.grey.shade}>
        <Ellipse cx={14} cy={56} rx={8} ry={2.4} />
        <Ellipse cx={86} cy={51} rx={7} ry={2} />
        <Ellipse cx={58} cy={48} rx={4} ry={1.2} />
      </G>
    </>
  ),
  plain: () => (
    <>
      <Sky color={T.glass.face} />
      <Circle cx={50} cy={30} r={27} fill={T.glass.light} />
      <Rect y={52} width={100} height={10} fill={T.glass.shade} opacity={0.6} />
    </>
  ),
};

export function Backdrop({
  place,
  width,
  height,
}: {
  place: Place;
  width: number;
  height: number;
}) {
  return (
    <Svg width={width} height={height} viewBox={`0 0 100 ${STAGE_HEIGHT}`} accessible={false}>
      {PLACES[place]()}
    </Svg>
  );
}
