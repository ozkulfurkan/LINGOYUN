import type { ArtToneName } from '@/theme/artPalette';

// Parts for pictures of people (LNG-67), as drawings of shapes.tsx: a bust for
// jobs, family and feelings, and a small full figure for actions. The three
// skin and hair pairs are those of Zeynep, Nehir and Kerem.

export type Person = 'zeynep' | 'nehir' | 'kerem';
type HairStyle = 'short' | 'long' | 'bun' | 'curly' | 'pigtails' | 'bald' | 'bob';

export type BustParts = {
  who?: Person;
  /** Hair colour when it is not the person's own (grey, ginger …). */
  hair?: ArtToneName;
  style?: HairStyle;
  top?: ArtToneName;
  /** Drawn under everything. */
  behind?: string;
  /** Drawn on the body, under the head. */
  clothes?: string;
  /** Replaces eyes, cheeks and mouth. */
  face?: string;
  /** Drawn last: hat, beard, things held. */
  over?: string;
};

export const FACE = `
  eye 40 42 58 3
  c 36 46 3 cheek%60
  c 64 46 3 cheek%60
  smile 50 47 5`;

const FRINGE = (c: string) =>
  `p ${c} M29 41 C25 14 75 14 71 41 C67 31 60 28 50 28 C40 28 33 31 29 41 Z`;

function hairBack(style: HairStyle, c: string): string {
  switch (style) {
    case 'long':
      return `p ${c} M26 40 C24 12 76 12 74 40 C76 56 78 66 74 72 H26 C22 66 24 56 26 40 Z`;
    case 'bob':
      return `p ${c} M26 40 C24 12 76 12 74 40 C75 50 75 54 72 58 H28 C25 54 25 50 26 40 Z`;
    case 'bun':
      return `c 50 13 9 ${c}\ne 50 36 23 21 ${c}`;
    case 'pigtails':
      return `e 23 44 8 13 ${c} 15\ne 77 44 8 13 ${c} -15\ne 50 36 22 20 ${c}`;
    case 'curly':
      return [
        [30, 30],
        [38, 21],
        [50, 17],
        [62, 21],
        [70, 30],
        [72, 40],
        [28, 40],
      ]
        .map(([x, y]) => `c ${x} ${y} 9 ${c}`)
        .join('\n');
    default:
      return '';
  }
}

/** Head and shoulders, 100 wide: head centred on (50, 40), body down to the ground. */
export function bust({
  who = 'zeynep',
  hair,
  style = 'short',
  top = 'sky',
  behind = '',
  clothes = '',
  face = FACE,
  over = '',
}: BustParts): string {
  const skin = `${who}Skin`;
  const c = hair ?? `${who}Hair`;
  return `
    ${behind}
    ${hairBack(style, c)}
    p ${top} M18 92 C18 72 32 64 50 64 C68 64 82 72 82 92 Z
    r 43 54 14 15 6 ${skin}.shade
    ${clothes}
    c 29 42 4 ${skin}
    c 71 42 4 ${skin}
    c 50 40 21 ${skin}
    ${style === 'bald' ? '' : FRINGE(c)}
    ${face}
    g 42 24 7 3
    ${over}`;
}

type Point = readonly [number, number];
export type FigureParts = {
  who?: Person;
  style?: 'short' | 'pigtails' | 'long';
  top?: ArtToneName;
  legs?: ArtToneName;
  head?: Point;
  /** Turn of the head in degrees. */
  tilt?: number;
  neck?: Point;
  hip?: Point;
  /** Each limb as [joint, end]; it starts at the neck or the hip. */
  arms?: readonly [readonly Point[], readonly Point[]];
  feet?: readonly [readonly Point[], readonly Point[]];
  face?: string;
  behind?: string;
  over?: string;
};

/** Face of a figure, drawn around (0, 0) with a head radius of 14. */
export const SMALL_FACE = `
  eye 1 -5 5 2.1
  smile 0 5 3.4`;

/** A small person in motion, for action words. */
export function figure({
  who = 'nehir',
  style = 'short',
  top = 'berry',
  legs = 'sky',
  head = [50, 27],
  tilt = 0,
  neck = [50, 45],
  hip = [50, 64],
  arms = [
    [
      [38, 54],
      [34, 64],
    ],
    [
      [62, 54],
      [66, 64],
    ],
  ],
  feet = [
    [
      [44, 78],
      [43, 89],
    ],
    [
      [56, 78],
      [57, 89],
    ],
  ],
  face = SMALL_FACE,
  behind = '',
  over = '',
}: FigureParts): string {
  const skin = `${who}Skin`;
  const hair = `${who}Hair`;
  const line = (from: Point, points: readonly Point[]) =>
    `M${from.join(' ')} ${points.map((p) => `L${p.join(' ')}`).join(' ')}`;
  const foot = ([x, y]: Point) => `e ${x + 1} ${y} 6 4 charcoal`;
  const last = (points: readonly Point[]) => points[points.length - 1];
  const tail =
    style === 'pigtails'
      ? `e -16 2 5 8 ${hair} 20\ne 16 2 5 8 ${hair} -20`
      : style === 'long'
        ? `p ${hair} M-15 0 C-16 -20 16 -20 15 0 C16 10 17 16 14 19 H-14 C-17 16 -16 10 -15 0 Z`
        : '';
  return `
    ${behind}
    l ${skin}.shade 7 ${line(neck, arms[0])}
    l ${legs}.shade 9 ${line(hip, feet[0])}
    ${foot(last(feet[0]))}
    l ${legs} 9 ${line(hip, feet[1])}
    ${foot(last(feet[1]))}
    l ${top} 20 M${neck.join(' ')} L${hip.join(' ')}
    ( translate(${head.join(' ')}) rotate(${tilt})
      ${tail}
      c 0 0 14 ${skin}
      p ${hair} M-14 1 C-17 -19 17 -19 14 1 C11 -6 6 -8 0 -8 C-6 -8 -11 -6 -14 1 Z
      ${face}
      g -5 -10 4 1.8
    )
    l ${skin} 7 ${line(neck, arms[1])}
    ${over}`;
}
