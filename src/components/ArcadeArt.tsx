import { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { artPalette, type ArtToneName } from '@/theme/artPalette';

import { ClayCanvas, Gloss, type ClayFill } from './art/clay';

export const ARCADE_GAMES = [
  'word-search',
  'stepping-stones',
  'true-false',
  'letter-order',
  'sentence-builder',
] as const;
export type ArcadeGame = (typeof ARCADE_GAMES)[number];

const BOX = { width: 100, height: 100 };
const TONES: Record<ArcadeGame, ArtToneName[]> = {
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
