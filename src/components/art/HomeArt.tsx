import { Circle, Path, Rect } from 'react-native-svg';

import { artPalette, type ArtToneName } from '@/theme/artPalette';

import { ClayCanvas, type ClayFill, Gloss } from './clay';

export type HomeArtKind = 'grammar' | 'stories' | 'exam' | 'words' | 'cartoons';

const T = artPalette.tones;
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const ART: Record<
  HomeArtKind,
  { tones: ArtToneName[]; draw: (fill: ClayFill) => React.ReactNode }
> = {
  // Building blocks of a sentence: a tower that fits together.
  grammar: {
    tones: ['mint', 'lemon', 'terracotta', 'sky'],
    draw: (f) => (
      <>
        <Path d="M8 52 H44 V58 C52 54 52 74 44 70 V90 H16 C11 90 8 87 8 82 Z" fill={f('mint')} />
        <Path
          d="M47 52 H92 V82 C92 87 89 90 84 90 H47 V73 C56 75 56 53 47 55 Z"
          fill={f('lemon')}
        />
        <Path
          d="M27 12 H73 C78 12 80 15 80 20 V49 H60 C64 40 42 40 46 49 H20 V20 C20 15 22 12 27 12 Z"
          fill={f('terracotta')}
        />
        <Gloss cx={34} cy={20} rx={8} ry={3} rotate={-6} />
        <Gloss cx={18} cy={60} rx={5} ry={2.6} />
        <Gloss cx={66} cy={60} rx={7} ry={2.6} rotate={-6} />
      </>
    ),
  },
  // An open book with a boat sailing out of it.
  stories: {
    tones: ['sky', 'cream', 'berry', 'lemon', 'brown'],
    draw: (f) => (
      <>
        <Path
          d="M4 58 C18 50 38 50 50 60 C62 50 82 50 96 58 V88 C80 82 62 82 50 91 C38 82 20 82 4 88 Z"
          fill={f('brown')}
        />
        <Path d="M8 54 C22 47 40 48 50 57 V86 C40 78 22 77 8 82 Z" fill={f('cream')} />
        <Path d="M92 54 C78 47 60 48 50 57 V86 C60 78 78 77 92 82 Z" fill={f('cream')} />
        <Path
          d="M15 62 q12 -4 26 2 M15 70 q12 -4 26 2 M85 62 q-12 -4 -26 2 M85 70 q-12 -4 -26 2"
          stroke={T.grey.face}
          strokeWidth={2.4}
          {...line}
        />
        <Path
          d="M24 48 C34 40 42 52 50 47 C58 42 68 52 76 46 L72 55 C62 49 56 52 50 58 C44 51 36 49 27 54 Z"
          fill={f('sky')}
        />
        <Path d="M30 36 H72 C70 46 62 49 51 49 C40 49 32 46 30 36 Z" fill={f('berry')} />
        <Path d="M50 6 V36" stroke={T.brown.shade} strokeWidth={3.4} {...line} />
        <Path d="M53 8 C66 14 70 24 69 32 H53 Z" fill={f('lemon')} />
        <Path d="M47 14 C38 20 34 26 33 32 H47 Z" fill={f('cream')} />
      </>
    ),
  },
  // A little clay television showing the sea.
  cartoons: {
    tones: ['berry', 'sky', 'lemon', 'mint', 'cream', 'brown'],
    draw: (f) => (
      <>
        <Path d="M36 6 L50 24 L66 4" stroke={T.brown.face} strokeWidth={4.5} {...line} />
        <Circle cx={36} cy={6} r={4.5} fill={f('lemon')} />
        <Circle cx={66} cy={5} r={4.5} fill={f('lemon')} />
        <Path d="M26 84 L20 94 M74 84 L80 94" stroke={T.brown.face} strokeWidth={7} {...line} />
        <Rect x={4} y={20} width={92} height={68} rx={18} fill={f('berry')} />
        <Rect x={13} y={29} width={74} height={50} rx={12} fill={f('sky')} />
        <Circle cx={72} cy={42} r={7} fill={f('lemon')} />
        <Path
          d="M13 66 C28 56 42 72 58 63 C70 57 80 60 87 65 V67 A12 12 0 0 1 75 79 H25 A12 12 0 0 1 13 67 Z"
          fill={f('mint')}
        />
        <Circle cx={48} cy={54} r={16} fill={f('cream')} />
        <Path
          d="M44 46.5 L56 54 L44 61.5 Z"
          fill={T.berry.face}
          stroke={T.berry.face}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <Gloss cx={22} cy={25} rx={9} ry={2.4} rotate={-4} />
      </>
    ),
  },
  // A stack of word cards with a ribbon to keep the place.
  words: {
    tones: ['sky', 'lemon', 'cream', 'berry'],
    draw: (f) => (
      <>
        <Path d="M30 8 L88 18 C92 19 94 22 93 26 L84 76 L24 66 Z" fill={f('sky')} />
        <Path d="M20 14 L80 12 C84 12 87 15 87 19 L88 78 L21 80 Z" fill={f('lemon')} />
        <Rect x={8} y={22} width={72} height={66} rx={10} fill={f('cream')} />
        <Path d="M18 44 H42 M18 58 H66 M18 70 H56" stroke={T.grey.face} strokeWidth={5} {...line} />
        <Path d="M52 16 H72 V52 L62 43 L52 52 Z" fill={f('berry')} />
        <Gloss cx={57} cy={23} rx={3} ry={5} rotate={0} />
        <Gloss cx={22} cy={28} rx={8} ry={2.4} rotate={0} />
      </>
    ),
  },
  // A certificate with a seal.
  exam: {
    tones: ['cream', 'terracotta', 'lemon', 'mint'],
    draw: (f) => (
      <>
        <Rect x={10} y={10} width={70} height={76} rx={9} fill={f('cream')} />
        <Path
          d="M22 26 H46 M22 38 H66 M22 48 H62 M22 58 H46"
          stroke={T.grey.face}
          strokeWidth={4}
          {...line}
        />
        <Path d="M54 25 l5 5 10 -11" stroke={T.mint.shade} strokeWidth={5} {...line} />
        <Path
          d="M58 74 L52 96 L64 90 L70 98 L74 78 Z M80 74 L88 96 L76 90 L70 98 L68 78 Z"
          fill={f('terracotta')}
        />
        <Circle cx={69} cy={67} r={18} fill={f('lemon')} />
        <Path
          d="M69 56 l3.3 7 7.7 .8 -5.7 5.2 1.6 7.6 -6.9 -3.9 -6.9 3.9 1.6 -7.6 -5.7 -5.2 7.7 -.8 Z"
          fill={T.lemon.shade}
        />
        <Gloss cx={61} cy={56} rx={5} ry={2.8} />
        <Gloss cx={24} cy={15} rx={7} ry={2} rotate={0} />
      </>
    ),
  },
};

/** The television that stands for the cartoons of ages 2–7. */
export function CartoonArt({ size }: { size: number }) {
  return <HomeArt kind="cartoons" size={size} />;
}

/** The picture on a card of the home screen; the card carries the words. */
export function HomeArt({ kind, size }: { kind: HomeArtKind; size: number }) {
  const { tones, draw } = ART[kind];
  return (
    <ClayCanvas
      box={{ width: 100, height: 100 }}
      height={size}
      tones={tones}
      shadow={{ cx: 50, cy: 94, rx: 36, ry: 4 }}
    >
      {draw}
    </ClayCanvas>
  );
}
