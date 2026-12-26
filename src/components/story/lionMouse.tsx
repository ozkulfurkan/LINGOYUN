import type { ReactNode } from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';

import { artPalette } from '@/theme/artPalette';

import { Gloss } from '../art/clay';
import { Cheeks, Eye, flat, Limb, SIT_BODY, WildCanvas } from '../art/words/animals-wild';
import type { StoryDrawing } from './StoryStage';

// Actors of "The Lion and the Mouse": the lion and the mouse children know from
// the word pictures, with faces that change. The lion's head is a drawing of
// its own, so it can move alone. All boxes are 100 × 100.

const { ink, mouth, tongue, cheek } = artPalette;
const T = artPalette.tones;

function Line({ d, width = 1.6, color = ink }: { d: string; width?: number; color?: string }) {
  return (
    <Path
      d={d}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

function LionBody({ size, look }: { size: number; look: string }) {
  return (
    <WildCanvas size={size} tones={['gold', 'terracotta']}>
      {(fill) =>
        look === 'asleep' ? (
          <>
            <Limb d="M88 80 C98 82 99 92 88 92" color={fill('gold')} width={6} />
            <Circle cx={85} cy={92} r={5} fill={fill('terracotta')} />
            <Ellipse cx={62} cy={76} rx={33} ry={17} fill={fill('gold')} />
            <Ellipse cx={80} cy={77} rx={16} ry={16} fill={fill('gold')} />
            <Ellipse cx={74} cy={91} rx={11} ry={4.4} fill={flat('gold', 'light')} />
            <Ellipse cx={24} cy={91} rx={9} ry={4.4} fill={flat('gold', 'light')} />
            <Ellipse cx={45} cy={91} rx={9} ry={4.4} fill={flat('gold', 'light')} />
            <Gloss cx={62} cy={66} rx={10} ry={3} rotate={-6} />
          </>
        ) : (
          <>
            <Limb d="M70 86 C84 86 90 76 86 64" color={fill('gold')} width={6} />
            <Circle cx={85} cy={61} r={5.5} fill={fill('terracotta')} />
            <Path d={SIT_BODY} fill={fill('gold')} />
            <Ellipse cx={41} cy={89} rx={7} ry={4} fill={flat('gold', 'light')} />
            <Ellipse cx={59} cy={89} rx={7} ry={4} fill={flat('gold', 'light')} />
          </>
        )
      }
    </WildCanvas>
  );
}

const TUFTS = 12;

function lionEyes(look: string): ReactNode {
  switch (look) {
    case 'asleep':
      return <Line d="M37.5 37 Q42 41 46.5 37 M53.5 37 Q58 41 62.5 37" />;
    case 'laugh':
      return <Line d="M37.5 38.5 Q42 33 46.5 38.5 M53.5 38.5 Q58 33 62.5 38.5" width={1.9} />;
    case 'roar':
      return <Line d="M38 35 L46 38.5 L38.5 40 M62 35 L54 38.5 L61.5 40" width={1.9} />;
    default:
      return (
        <>
          <Eye cx={42} cy={37} />
          <Eye cx={58} cy={37} />
          {look === 'sad' ? <Line d="M37 32 L44 29 M63 32 L56 29" width={2} /> : null}
          {look === 'awake' ? <Line d="M37 30 Q41 27.5 45 30 M55 30 Q59 27.5 63 30" /> : null}
        </>
      );
  }
}

function lionMouth(look: string): ReactNode {
  if (look === 'roar' || look === 'laugh') {
    const deep = look === 'roar' ? 66 : 60;
    return (
      <>
        <Path d={`M41 50 Q50 47 59 50 Q59 ${deep} 50 ${deep} Q41 ${deep} 41 50 Z`} fill={mouth} />
        <Ellipse cx={50} cy={deep - 3.6} rx={5} ry={2.6} fill={tongue} />
      </>
    );
  }
  if (look === 'sad') return <Line d="M50 47 L50 49.5 M44 54 Q50 49 56 54" width={1.5} />;
  return (
    <Line d="M50 47 L50 49 M50 49 C50 52 46.5 53 45 51 M50 49 C50 52 53.5 53 55 51" width={1.5} />
  );
}

function LionHead({ size, look }: { size: number; look: string }) {
  // An open mouth hangs below the muzzle, a closed one is drawn on it.
  const open = look === 'roar' || look === 'laugh';
  return (
    <WildCanvas size={size} tones={['gold', 'terracotta', 'cream']} shadowWidth={0}>
      {(fill) => (
        // Asleep, the head rests on the front paws.
        <G transform={look === 'asleep' ? 'translate(-13 23)' : undefined}>
          {Array.from({ length: TUFTS }, (_, i) => {
            const a = (2 * Math.PI * i) / TUFTS;
            return (
              <Circle
                key={i}
                cx={50 + Math.cos(a) * 25}
                cy={38 + Math.sin(a) * 24}
                r={10}
                fill={fill('terracotta')}
              />
            );
          })}
          <Circle cx={50} cy={38} r={27} fill={fill('terracotta')} />
          <Circle cx={34} cy={23} r={6} fill={fill('gold')} />
          <Circle cx={66} cy={23} r={6} fill={fill('gold')} />
          <Circle cx={34} cy={23} r={3} fill={tongue} />
          <Circle cx={66} cy={23} r={3} fill={tongue} />
          <Ellipse cx={50} cy={40} rx={19} ry={17.5} fill={fill('gold')} />
          {open ? lionMouth(look) : null}
          <Ellipse cx={45.5} cy={47.5} rx={6} ry={4.2} fill={fill('cream')} />
          <Ellipse cx={54.5} cy={47.5} rx={6} ry={4.2} fill={fill('cream')} />
          {open ? null : lionMouth(look)}
          {lionEyes(look)}
          <Path
            d="M46.5 43.5 C46.5 41.5 53.5 41.5 53.5 43.5 C53.5 45.5 51 47 50 47 C49 47 46.5 45.5 46.5 43.5 Z"
            fill={T.brown.face}
          />
          <Cheeks y={46} dx={13} r={3.4} />
          <Gloss cx={30} cy={20} rx={7} ry={4} />
        </G>
      )}
    </WildCanvas>
  );
}

function MouseFace({ look }: { look: string }) {
  if (look === 'happy') return <Line d="M26 62 Q30 57 34 62 M17 71 Q22 76 27 72" width={2.2} />;
  return (
    <>
      <Eye cx={30} cy={61} r={look === 'scared' || look === 'talk' ? 4.6 : 3.4} />
      {look === 'scared' ? <Circle cx={22} cy={73} r={2.4} fill={mouth} /> : null}
      {look === 'talk' ? <Ellipse cx={22} cy={73} rx={3.6} ry={4} fill={mouth} /> : null}
      {look === 'bite' ? (
        <>
          <Path d="M12 70 L24 72 L20 80 L13 78 Z" fill={mouth} />
          <Path d="M13 70.4 h4 v4 h-4 Z M17.6 71 h4 v4 h-4 Z" fill={T.cream.light} />
        </>
      ) : null}
      {look === 'calm' ? <Line d="M17 72 Q21 75 25 72" /> : null}
    </>
  );
}

function Mouse({ size, look }: { size: number; look: string }) {
  return (
    <WildCanvas size={size} tones={['grey', 'pink']} shadowWidth={30}>
      {(fill) => (
        <>
          <Limb d="M76 84 C92 86 96 70 88 64 C84 61 80 64 82 68" color={fill('pink')} width={3.4} />
          <Circle cx={56} cy={46} r={9} fill={T.grey.shade} />
          <Ellipse cx={60} cy={72} rx={23} ry={19} fill={fill('grey')} />
          <Path
            d="M12 66 C18 58 30 50 42 50 C54 50 58 62 54 72 C50 80 40 80 30 78 C20 76 14 72 12 66 Z"
            fill={fill('grey')}
          />
          <Circle cx={43} cy={43} r={12} fill={fill('grey')} />
          <Circle cx={43} cy={43} r={7.5} fill={fill('pink')} />
          <Circle cx={12.5} cy={66} r={3.4} fill={tongue} />
          <MouseFace look={look} />
          <Ellipse cx={37} cy={69} rx={3.6} ry={2.4} fill={cheek} opacity={0.55} />
          <Ellipse cx={42} cy={90} rx={6} ry={2.6} fill={fill('pink')} />
          <Ellipse cx={66} cy={90} rx={6} ry={2.6} fill={fill('pink')} />
          <Gloss cx={56} cy={60} rx={9} ry={3.5} />
        </>
      )}
    </WildCanvas>
  );
}

const ROPE = T.tan.shade;
/** The whole net draped over the lion, and the same with a hole on the mouse's side. */
const DRAPE =
  'M4 92 C6 60 16 12 50 8 C84 12 94 60 96 92 Q84 88 73 93 Q61 88 50 93 Q38 88 27 93 Q15 88 4 92 Z';
const TORN =
  'M10 56 C16 32 28 11 50 8 C84 12 94 60 96 92 Q84 88 73 93 Q61 88 50 93 L45 84 L40 86 L36 74 L30 72 L29 62 L20 62 L17 54 Z';
/** Diagonal ropes, both ways: soft diamonds instead of straight bars. */
const MESH = Array.from({ length: 13 }, (_, i) => {
  const x = i * 17 - 104;
  return `M${x} 100 Q${x + 44} 60 ${x + 100} 0 M${x + 100} 100 Q${x + 56} 60 ${x} 0`;
}).join(' ');

function Net({ size, look }: { size: number; look: string }) {
  const outline = look === 'bitten' ? TORN : DRAPE;
  return (
    <WildCanvas size={size} tones={[]} shadowWidth={0}>
      {(_, ref) => (
        <>
          <Defs>
            <ClipPath id={ref('net')}>
              <Path d={outline} />
            </ClipPath>
          </Defs>
          <G clipPath={`url(#${ref('net')})`}>
            <Line d={MESH} width={1.3} color={ROPE} />
          </G>
          <Line d={outline} width={2.4} color={ROPE} />
        </>
      )}
    </WildCanvas>
  );
}

/** The net on the ground behind the free lion. */
function Heap({ size }: { size: number }) {
  return (
    <WildCanvas size={size} tones={[]} shadowWidth={44}>
      {(_, ref) => (
        <>
          <Defs>
            <ClipPath id={ref('heap')}>
              <Path d={PILE} />
            </ClipPath>
          </Defs>
          <Path d={PILE} fill={T.tan.light} opacity={0.5} />
          <G clipPath={`url(#${ref('heap')})`}>
            <Line d={MESH} width={1.3} color={ROPE} />
          </G>
          <Line d={PILE} width={2.4} color={ROPE} />
        </>
      )}
    </WildCanvas>
  );
}

const PILE =
  'M4 93 C8 82 18 80 26 83 C34 74 46 78 52 81 C62 73 74 77 78 83 C88 80 95 84 97 93 Q50 97 4 93 Z';

/** The lion's arm coming down on the mouse; its top melts into his body. */
function Paw({ size }: { size: number }) {
  return (
    <WildCanvas size={size} tones={['gold']} shadowWidth={0}>
      {(fill) => (
        <>
          <Path
            d="M52 4 C72 0 84 14 80 34 C76 54 66 70 50 82 L22 66 C30 50 34 34 36 20 C38 10 44 5 52 4 Z"
            fill={fill('gold')}
          />
          <Ellipse
            cx={34}
            cy={74}
            rx={27}
            ry={17}
            fill={flat('gold', 'light')}
            transform="rotate(-14 34 74)"
          />
          <Line d="M22 74 L23 84 M34 72 L36 82" width={3.4} color={flat('gold', 'shade')} />
        </>
      )}
    </WildCanvas>
  );
}

function Sun({ size, look }: { size: number; look: string }) {
  return (
    <WildCanvas size={size} tones={['lemon', 'cream']} shadowWidth={0}>
      {(fill) =>
        look === 'moon' ? (
          <Path d="M62 8 A44 44 0 1 0 92 70 A36 36 0 0 1 62 8 Z" fill={fill('cream')} />
        ) : (
          <Circle cx={50} cy={50} r={40} fill={fill('lemon')} />
        )
      }
    </WildCanvas>
  );
}

function Zzz({ size }: { size: number }) {
  return (
    <WildCanvas size={size} tones={[]} shadowWidth={0}>
      {() => (
        <Line
          d="M10 66 H34 L10 90 H34 M44 38 H62 L44 58 H62 M72 14 H86 L72 30 H86"
          width={6}
          color={T.plum.face}
        />
      )}
    </WildCanvas>
  );
}

/** Sound coming from the right. */
function Waves({ size }: { size: number }) {
  return (
    <WildCanvas size={size} tones={[]} shadowWidth={0}>
      {() => (
        <Line
          d="M84 32 Q72 50 84 68 M62 20 Q42 50 62 80 M40 8 Q12 50 40 92"
          width={7}
          color={T.berry.face}
        />
      )}
    </WildCanvas>
  );
}

const STAR = 'l3 7 l7 1 l-5 5 l1.4 7.4 l-6.4 -3.6 l-6.4 3.6 l1.4 -7.4 l-5 -5 l7 -1 Z';

function Sparkles({ size }: { size: number }) {
  return (
    <WildCanvas size={size} tones={['lemon', 'berry', 'sky']} shadowWidth={0}>
      {(fill) => (
        <>
          <Path d={`M12 34 ${STAR}`} fill={fill('lemon')} />
          <Path d={`M34 6 ${STAR}`} fill={fill('berry')} />
          <Path d={`M30 48 ${STAR}`} fill={fill('sky')} />
        </>
      )}
    </WildCanvas>
  );
}

function Heart({ size }: { size: number }) {
  return (
    <WildCanvas size={size} tones={['berry']} shadowWidth={0}>
      {(fill) => (
        <>
          <Path
            d="M50 88 C10 58 6 38 14 26 C24 12 44 14 50 32 C56 14 76 12 86 26 C94 38 90 58 50 88 Z"
            fill={fill('berry')}
          />
          <Gloss cx={28} cy={32} rx={8} ry={5} />
        </>
      )}
    </WildCanvas>
  );
}

export const lionMouseCast: Readonly<Record<string, StoryDrawing>> = {
  sun: { Body: Sun },
  moon: { Body: Sun },
  heap: { Body: Heap },
  lion: { Body: LionBody, Head: LionHead },
  net: { Body: Net },
  mouse: { Body: Mouse },
  paw: { Body: Paw },
  waves: { Body: Waves },
  zzz: { Body: Zzz },
  sparkles: { Body: Sparkles },
  heart: { Body: Heart },
};
