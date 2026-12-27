import { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { artPalette, type ArtToneName } from '@/theme/artPalette';

import { ClayCanvas, Gloss, type ClayFill } from './art/clay';

export const ARCADE_GAMES = [
  'fishing',
  'treasure',
  'pairs',
  'echo',
  'odd-one-out',
  'word-search',
  'stepping-stones',
  'true-false',
  'letter-order',
  'sentence-builder',
] as const;
export type ArcadeGame = (typeof ARCADE_GAMES)[number];

const BOX = { width: 100, height: 100 };
const TONES: Record<ArcadeGame, ArtToneName[]> = {
  fishing: ['sky', 'orange', 'berry', 'brown', 'mint'],
  treasure: ['ginger', 'brown', 'lemon', 'berry', 'sky', 'mint'],
  pairs: ['berry', 'cream', 'lemon', 'sky'],
  echo: ['lemon', 'mint', 'sky', 'berry'],
  'odd-one-out': ['mint', 'berry'],
  'word-search': ['glass', 'berry', 'lemon', 'mint', 'sky'],
  'stepping-stones': ['sky', 'lemon', 'mint', 'berry'],
  'true-false': ['mint', 'berry'],
  'letter-order': ['lemon', 'sky', 'berry'],
  'sentence-builder': ['mint', 'lemon', 'sky', 'berry'],
};

const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Clay picture of a free game, for its card on the games page. */
export function ArcadeArt({ game, size }: { game: ArcadeGame; size: number }) {
  return (
    <ClayCanvas
      box={BOX}
      height={size}
      tones={TONES[game]}
      shadow={{ cx: 50, cy: 93, rx: 38, ry: 4 }}
    >
      {(fill) => DRAWINGS[game](fill)}
    </ClayCanvas>
  );
}

const DRAWINGS: Record<ArcadeGame, (fill: ClayFill) => React.ReactNode> = {
  // A fish under the line.
  fishing: (fill) => (
    <>
      <Path
        d="M4 46 C16 38 28 54 42 46 C56 38 68 54 82 46 C88 43 92 44 96 46 V80 C96 88 90 92 82 92 H18 C10 92 4 88 4 80 Z"
        fill={fill('sky')}
      />
      <Path d="M8 34 L78 6" stroke={artPalette.tones.brown.face} strokeWidth={6} {...line} />
      <Path d="M78 6 V54" stroke={artPalette.ink} strokeWidth={2} {...line} />
      <Path
        d="M24 70 C14 58 9 60 10 66 C12 70 12 72 10 76 C9 82 14 84 24 70 Z"
        fill={fill('berry')}
      />
      <Path
        d="M18 70 C28 54 42 51 54 52 C70 53 80 62 80 70 C80 79 70 87 54 88 C42 89 28 86 18 70 Z"
        fill={fill('orange')}
      />
      <Circle cx={68} cy={66} r={3.6} fill={artPalette.ink} />
      <Gloss cx={44} cy={58} rx={9} ry={3} rotate={-8} />
    </>
  ),
  // An open chest full of river stones.
  treasure: (fill) => (
    <>
      <Path d="M12 48 C10 18 24 8 50 8 C76 8 90 18 88 48 Z" fill={fill('brown')} />
      <Circle cx={32} cy={46} r={11} fill={fill('lemon')} />
      <Circle cx={68} cy={45} r={12} fill={fill('sky')} />
      <Circle cx={50} cy={38} r={13} fill={fill('berry')} />
      <Circle cx={43} cy={52} r={8} fill={fill('mint')} />
      <Gloss cx={45} cy={32} rx={4.5} ry={2.6} />
      <Rect x={8} y={52} width={84} height={39} rx={9} fill={fill('ginger')} />
      <Rect x={18} y={52} width={9} height={39} rx={2} fill={fill('lemon')} />
      <Rect x={73} y={52} width={9} height={39} rx={2} fill={fill('lemon')} />
      <Rect x={41} y={56} width={18} height={18} rx={5} fill={fill('lemon')} />
      <Circle cx={50} cy={65} r={3} fill={artPalette.ink} />
    </>
  ),
  // Two cards, the halves of a heart.
  pairs: (fill) => (
    <>
      <Rect
        x={8}
        y={18}
        width={42}
        height={62}
        rx={9}
        fill={fill('berry')}
        transform="rotate(-9 29 49)"
      />
      <Rect
        x={50}
        y={18}
        width={42}
        height={62}
        rx={9}
        fill={fill('cream')}
        transform="rotate(9 71 49)"
      />
      <Path
        d="M31 37 C27 28 14 31 16 43 C18 53 28 57 35 63 L32 53 L37 48 L31 43 Z"
        fill={fill('lemon')}
      />
      <Path
        d="M69 37 C73 28 86 31 84 43 C82 53 72 57 65 63 L68 53 L63 48 L69 43 Z"
        fill={fill('berry')}
      />
      <Gloss cx={18} cy={28} rx={6} ry={3} />
    </>
  ),
  // Four pads, one of them singing.
  echo: (fill) => (
    <>
      <Rect x={8} y={12} width={36} height={36} rx={11} fill={fill('mint')} />
      <Rect x={8} y={53} width={36} height={36} rx={11} fill={fill('sky')} />
      <Rect x={50} y={53} width={36} height={36} rx={11} fill={fill('berry')} />
      <Rect x={47} y={9} width={42} height={42} rx={13} fill={fill('lemon')} />
      <Path d="M61 38 V22 L76 19 V35" stroke={artPalette.ink} strokeWidth={4} {...line} />
      <Circle cx={57.5} cy={38} r={4.6} fill={artPalette.ink} />
      <Circle cx={72.5} cy={35} r={4.6} fill={artPalette.ink} />
      <Path
        d="M94 18 Q98 30 94 42"
        stroke={artPalette.tones.lemon.shade}
        strokeWidth={4}
        {...line}
      />
      <Gloss cx={17} cy={20} rx={5} ry={2.6} />
      <Gloss cx={17} cy={61} rx={5} ry={2.6} />
    </>
  ),
  // Three round ones and a star.
  'odd-one-out': (fill) => (
    <>
      <Circle cx={28} cy={30} r={19} fill={fill('mint')} />
      <Circle cx={28} cy={72} r={19} fill={fill('mint')} />
      <Circle cx={72} cy={72} r={19} fill={fill('mint')} />
      <Path
        d="M72 5 L79 21 L96 23 L83 34 L87 51 L72 42 L57 51 L61 34 L48 23 L65 21 Z"
        fill={fill('berry')}
        stroke={artPalette.tones.berry.face}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Gloss cx={21} cy={21} rx={6} ry={3.4} />
      <Gloss cx={21} cy={63} rx={6} ry={3.4} />
      <Gloss cx={65} cy={63} rx={6} ry={3.4} />
      <Gloss cx={67} cy={22} rx={4} ry={2.4} />
    </>
  ),
  // A magnifying glass over letter tiles.
  'word-search': (fill) => (
    <>
      <Rect x={10} y={12} width={34} height={34} rx={9} fill={fill('lemon')} />
      <Rect x={50} y={12} width={34} height={34} rx={9} fill={fill('mint')} />
      <Rect x={10} y={52} width={34} height={34} rx={9} fill={fill('sky')} />
      <Path d="M68 68 L88 88" stroke={artPalette.tones.berry.shade} strokeWidth={13} {...line} />
      <Circle cx={52} cy={50} r={27} fill={fill('berry')} />
      <Circle cx={52} cy={50} r={19} fill={fill('glass')} />
      <Gloss cx={45} cy={41} rx={8} ry={4} />
    </>
  ),
  // Three stones leading over the water.
  'stepping-stones': (fill) => (
    <>
      <Path
        d="M4 34 C24 20 40 42 58 30 C74 20 86 28 96 24 L96 84 C80 94 60 84 44 90 C28 96 14 88 4 90 Z"
        fill={fill('sky')}
      />
      <Ellipse cx={26} cy={76} rx={19} ry={12} fill={fill('lemon')} />
      <Ellipse cx={60} cy={58} rx={17} ry={11} fill={fill('mint')} />
      <Ellipse cx={34} cy={40} rx={14} ry={9} fill={fill('berry')} />
      <Gloss cx={19} cy={71} rx={6} ry={3} rotate={0} />
      <Gloss cx={54} cy={54} rx={5} ry={2.5} rotate={0} />
      <Gloss cx={29} cy={37} rx={4} ry={2} rotate={0} />
    </>
  ),
  // A tick on one side, a cross on the other.
  'true-false': (fill) => (
    <>
      <Circle cx={32} cy={38} r={27} fill={fill('mint')} />
      <Circle cx={69} cy={62} r={27} fill={fill('berry')} />
      <Path d="M20 39 L29 48 L45 29" stroke={artPalette.ink} strokeWidth={7} {...line} />
      <Path d="M60 53 L78 71 M78 53 L60 71" stroke={artPalette.gloss} strokeWidth={7} {...line} />
      <Gloss cx={22} cy={22} rx={7} ry={4} />
      <Gloss cx={58} cy={45} rx={6} ry={3} />
    </>
  ),
  // Loose tiles being put in a row.
  'letter-order': (fill) => (
    <>
      <Rect x={4} y={52} width={30} height={34} rx={8} fill={fill('lemon')} />
      <Rect x={36} y={52} width={30} height={34} rx={8} fill={fill('sky')} />
      <Rect
        x={64}
        y={16}
        width={30}
        height={34}
        rx={8}
        fill={fill('berry')}
        transform="rotate(14 79 33)"
      />
      <Path
        d="M12 78 L19 60 L26 78 M15 72 L23 72"
        stroke={artPalette.ink}
        strokeWidth={4}
        {...line}
      />
      <Path
        d="M46 60 L46 78 M46 60 C58 58 58 69 47 69 C60 68 60 79 46 78"
        stroke={artPalette.ink}
        strokeWidth={4}
        {...line}
      />
      <Gloss cx={73} cy={22} rx={6} ry={3} />
    </>
  ),
  // Blocks of a sentence, stacked like a wall.
  'sentence-builder': (fill) => (
    <>
      <Rect x={6} y={62} width={48} height={24} rx={9} fill={fill('mint')} />
      <Rect x={57} y={62} width={37} height={24} rx={9} fill={fill('lemon')} />
      <Rect x={16} y={36} width={34} height={24} rx={9} fill={fill('sky')} />
      <Rect
        x={52}
        y={16}
        width={40}
        height={24}
        rx={9}
        fill={fill('berry')}
        transform="rotate(-10 72 28)"
      />
      <Gloss cx={17} cy={67} rx={6} ry={2.5} rotate={0} />
      <Gloss cx={25} cy={41} rx={5} ry={2.5} rotate={0} />
      <Gloss cx={62} cy={23} rx={5} ry={2.5} />
    </>
  ),
};
