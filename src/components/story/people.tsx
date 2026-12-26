import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { artPalette, type ArtToneName } from '@/theme/artPalette';

import { Gloss } from '../art/clay';
import { Face } from '../art/face';
import { flat, Limb, WildCanvas } from '../art/words/animals-wild';
import type { StoryDrawing } from './drawing';

// Everyone in the stories: one clay figure in different clothes. A look is
// "mood" or "mood/pose", e.g. "talk/up".

const T = artPalette.tones;
const { ink } = artPalette;

export const POSES = ['down', 'up', 'hold', 'wave', 'dip'] as const;

type Costume = {
  skin?: 'zeynepSkin' | 'nehirSkin' | 'keremSkin';
  hair?: ArtToneName;
  /** Long hair falls behind the shoulders, a bun sits on top. */
  style?: 'short' | 'long' | 'bun' | 'none';
  top: ArtToneName;
  /** Trousers; without them the top is a robe or a dress. */
  legs?: ArtToneName;
  hat?: 'straw' | 'top' | 'elf' | 'turban' | 'cap' | 'helmet' | 'scarf';
  hatTone?: ArtToneName;
  beard?: ArtToneName;
  moustache?: boolean;
  apron?: ArtToneName;
  glasses?: boolean;
  /** Worn-out clothes. */
  patches?: boolean;
  fur?: boolean;
  bald?: boolean;
};

const ARMS: Readonly<Record<string, readonly [left: string, right: string]>> = {
  down: ['M37 58 L29 74', 'M63 58 L71 74'],
  up: ['M37 58 L22 44', 'M63 58 L78 44'],
  hold: ['M37 59 L42 72', 'M63 59 L58 72'],
  wave: ['M37 58 L29 74', 'M63 58 L78 42'],
  dip: ['M37 57 L20 50', 'M63 58 L71 74'],
};
const HANDS: Readonly<
  Record<string, readonly [readonly [number, number], readonly [number, number]]>
> = {
  down: [
    [28, 77],
    [72, 77],
  ],
  up: [
    [20, 42],
    [80, 42],
  ],
  hold: [
    [45, 74],
    [55, 74],
  ],
  wave: [
    [28, 77],
    [80, 40],
  ],
  dip: [
    [14, 50],
    [72, 77],
  ],
};

function Hat({ kind, tone }: { kind: Costume['hat']; tone: ArtToneName }) {
  const c = T[tone];
  switch (kind) {
    case 'straw':
      return (
        <>
          <Path d="M34 24 C34 6 66 6 66 24 Z" fill={T.tan.face} />
          <Ellipse cx={50} cy={24} rx={29} ry={6} fill={T.tan.face} />
          <Path d="M34 20 Q50 25 66 20 L66 24 Q50 29 34 24 Z" fill={c.face} />
        </>
      );
    case 'top':
      return (
        <>
          <Path d="M36 22 L34 2 Q50 -1 66 2 L64 22 Z" fill={T.charcoal.face} />
          <Path d="M35.6 17 Q50 21 64.4 17 L64 22 Q50 26 36 22 Z" fill={c.face} />
          <Ellipse cx={50} cy={22.5} rx={25} ry={4.4} fill={T.charcoal.face} />
        </>
      );
    case 'elf':
      return (
        <>
          <Path d="M29 26 C34 12 50 4 74 4 C66 8 68 18 71 26 Q50 16 29 26 Z" fill={c.face} />
          <Path
            d="M27 28 Q50 15 73 28"
            stroke={c.shade}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx={75} cy={5} r={4.4} fill={T.lemon.face} />
        </>
      );
    case 'turban':
      return (
        <>
          <Path d="M42 8 Q50 -2 58 8 Z" fill={c.face} />
          <Ellipse cx={50} cy={16} rx={27} ry={13} fill={T.cream.face} />
          <Path
            d="M25 18 Q46 2 70 10 M27 23 Q52 6 76 17 M36 27 Q58 14 76 21"
            stroke={T.cream.shade}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
        </>
      );
    case 'cap':
      return (
        <>
          <Path d="M31 25 C31 8 69 8 69 25 Z" fill={c.face} />
          <Path d="M30 25 Q50 18 74 26 Q52 27 30 25 Z" fill={c.shade} />
        </>
      );
    case 'scarf':
      return (
        <>
          <Path
            d="M50 9 C28 9 24 30 30 50 L38 53 C31 38 32 22 50 21 C68 22 69 38 62 53 L70 50 C76 30 72 9 50 9 Z"
            fill={c.face}
          />
          <Path d="M43 53 L57 53 L53 62 L47 62 Z" fill={c.shade} />
          <G fill={T.cream.light}>
            {[
              [36, 20],
              [50, 14.5],
              [64, 20],
              [31, 33],
              [69, 33],
              [33, 45],
              [67, 45],
            ].map(([x, y]) => (
              <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} />
            ))}
          </G>
        </>
      );
    case 'helmet':
      return (
        <>
          <Circle cx={50} cy={34} r={27} fill={T.glass.light} opacity={0.35} />
          <Circle cx={50} cy={34} r={27} stroke={T.grey.light} strokeWidth={4.5} fill="none" />
          <Gloss cx={35} cy={20} rx={7} ry={3.4} />
        </>
      );
    default:
      return null;
  }
}

function person(c: Costume): StoryDrawing {
  const skin = c.skin ?? 'zeynepSkin';
  const hair = c.hair ?? 'zeynepHair';
  const style = c.style ?? 'short';
  const tones: ArtToneName[] = [skin, hair, c.top, c.legs ?? c.top, c.beard ?? hair];
  function Person({ size, look }: { size: number; look: string }) {
    const [mood, pose = 'down'] = look.split('/');
    const [left, right] = ARMS[pose] ?? ARMS.down;
    const [handL, handR] = HANDS[pose] ?? HANDS.down;
    return (
      <WildCanvas size={size} tones={[...new Set(tones)]} shadowWidth={24}>
        {(fill) => (
          <>
            {style === 'long' ? (
              <Path d="M28 34 C26 60 30 66 38 66 L62 66 C70 66 74 60 72 34 Z" fill={fill(hair)} />
            ) : null}
            <Limb d="M43 78 V88" color={c.legs ? fill(c.legs) : T[skin].shade} width={9} />
            <Limb d="M57 78 V88" color={c.legs ? fill(c.legs) : T[skin].shade} width={9} />
            <Ellipse cx={41} cy={90} rx={7} ry={4} fill={T.brown.shade} />
            <Ellipse cx={59} cy={90} rx={7} ry={4} fill={T.brown.shade} />
            <Path
              d={
                c.legs
                  ? 'M36 58 Q50 46 64 58 L66 80 Q50 85 34 80 Z'
                  : 'M36 58 Q50 46 64 58 L73 85 Q50 91 27 85 Z'
              }
              fill={fill(c.top)}
            />
            {c.apron ? <Path d="M41 60 H59 L63 83 Q50 87 37 83 Z" fill={T[c.apron].face} /> : null}
            {c.fur ? (
              <>
                <Path d="M50 54 V88" stroke={T.tan.light} strokeWidth={8} strokeLinecap="round" />
                <Path
                  d="M29 84 Q50 91 71 84"
                  stroke={T.tan.light}
                  strokeWidth={8}
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            ) : null}
            {c.patches ? (
              <G stroke={T.cream.face} strokeWidth={1}>
                <Rect
                  x={39}
                  y={64}
                  width={8}
                  height={7}
                  fill={T.tan.face}
                  transform="rotate(-8 43 67)"
                />
                <Rect
                  x={54}
                  y={71}
                  width={7}
                  height={8}
                  fill={T.grey.face}
                  transform="rotate(10 57 75)"
                />
              </G>
            ) : null}
            <Limb d={left} color={flat(c.top, 'shade')} width={8.5} />
            <Limb d={right} color={flat(c.top, 'shade')} width={8.5} />
            {(pose === 'dip' ? [handR] : [handL, handR]).map(([x, y]) => (
              <Circle key={x} cx={x} cy={y} r={4.8} fill={fill(skin)} />
            ))}
            {pose === 'dip' ? (
              // A wide sleeve hanging down over the hand.
              <>
                <Path d="M26 40 L13 40 L10 50 L23 50 L31 54 Z" fill={flat(c.top, 'shade')} />
                <Path
                  d="M10.5 50 H22"
                  stroke={T.tan.light}
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              </>
            ) : null}
            {c.hat === 'elf' ? (
              <Path d="M32 32 L17 25 L30 43 Z M68 32 L83 25 L70 43 Z" fill={T[skin].face} />
            ) : (
              <>
                <Circle cx={30.5} cy={37} r={4.4} fill={fill(skin)} />
                <Circle cx={69.5} cy={37} r={4.4} fill={fill(skin)} />
              </>
            )}
            {style === 'bun' ? <Circle cx={50} cy={9} r={8} fill={fill(hair)} /> : null}
            <Ellipse cx={50} cy={35} rx={20} ry={20} fill={fill(skin)} />
            {style === 'none' ? null : (
              <Path
                d="M29.5 36 C26 6 74 6 70.5 36 C67 28 62 23 55 22 C46 27 36 26 29.5 36 Z"
                fill={fill(hair)}
              />
            )}
            {c.beard ? (
              <>
                <Path
                  d="M30.5 38 C30 66 44 70 50 70 C56 70 70 66 69.5 38 C66 46 58 45 50 45 C42 45 34 46 30.5 38 Z"
                  fill={fill(c.beard)}
                />
                <Ellipse cx={50} cy={48.5} rx={8} ry={5} fill={T[skin].face} />
              </>
            ) : null}
            <Face
              mood={mood}
              eyes={[
                [42, 36],
                [58, 36],
              ]}
              r={2.9}
              mouth={[50, 47.5]}
              w={4.4}
            />
            {c.moustache ? (
              <Path
                d="M50 43 Q44 40 38 46 Q45 48 50 45.5 Q55 48 62 46 Q56 40 50 43 Z"
                fill={T[hair].face}
              />
            ) : (
              <Ellipse cx={50} cy={41.5} rx={2.4} ry={1.7} fill={T[skin].shade} />
            )}
            {c.glasses ? (
              <G stroke={T.lemon.shade} strokeWidth={1.5} fill="none">
                <Circle cx={42} cy={36} r={6} />
                <Circle cx={58} cy={36} r={6} />
                <Path d="M48 36 H52" />
              </G>
            ) : null}
            <G opacity={mood === 'blush' ? 0.95 : 0.5}>
              {[36, 64].map((x) => (
                <Ellipse
                  key={x}
                  cx={x}
                  cy={44}
                  rx={mood === 'blush' ? 5.4 : 3.6}
                  ry={mood === 'blush' ? 3.8 : 2.4}
                  fill={mood === 'blush' ? T.red.face : artPalette.cheek}
                />
              ))}
            </G>
            <Hat kind={c.hat} tone={c.hatTone ?? c.top} />
          </>
        )}
      </WildCanvas>
    );
  }
  return { Body: Person, mood: true };
}

/** A baby sitting on the floor; "happy" shows the empty gums. */
function Baby({ size, look }: { size: number; look: string }) {
  return (
    <WildCanvas size={size} tones={['nehirSkin', 'cream', 'mint']} shadowWidth={30}>
      {(fill) => (
        <>
          <Ellipse cx={50} cy={76} rx={22} ry={17} fill={fill('mint')} />
          <Ellipse cx={34} cy={89} rx={10} ry={5.6} fill={fill('nehirSkin')} />
          <Ellipse cx={66} cy={89} rx={10} ry={5.6} fill={fill('nehirSkin')} />
          <Limb d="M32 70 L22 78" color={fill('nehirSkin')} width={8} />
          <Limb d="M68 70 L78 78" color={fill('nehirSkin')} width={8} />
          <Circle cx={50} cy={38} r={27} fill={fill('nehirSkin')} />
          <Path
            d="M46 12 Q58 6 54 16 Q50 20 47 15"
            stroke={ink}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
          <Face
            mood={look}
            eyes={[
              [39, 40],
              [61, 40],
            ]}
            r={3.6}
            mouth={[50, 51]}
            w={5}
          />
          <Ellipse cx={31} cy={48} rx={5} ry={3.4} fill={artPalette.cheek} opacity={0.6} />
          <Ellipse cx={69} cy={48} rx={5} ry={3.4} fill={artPalette.cheek} opacity={0.6} />
          <Gloss cx={36} cy={22} rx={7} ry={4} />
        </>
      )}
    </WildCanvas>
  );
}

export const people = {
  boy: person({ hair: 'ginger', top: 'mint', legs: 'brown', hat: 'straw', hatTone: 'red' }),
  villager: person({
    skin: 'nehirSkin',
    hair: 'nehirHair',
    top: 'sky',
    legs: 'charcoal',
    beard: 'nehirHair',
    hat: 'cap',
    hatTone: 'terracotta',
  }),
  villagerWoman: person({ top: 'berry', hat: 'scarf', hatTone: 'sky', style: 'none' }),
  villagerOld: person({
    skin: 'keremSkin',
    hair: 'grey',
    top: 'plum',
    legs: 'brown',
    moustache: true,
  }),
  farmer: person({
    skin: 'nehirSkin',
    hair: 'nehirHair',
    top: 'red',
    legs: 'sky',
    hat: 'straw',
    hatTone: 'mint',
    moustache: true,
  }),
  shoemaker: person({
    hair: 'grey',
    top: 'sky',
    legs: 'charcoal',
    apron: 'brown',
    glasses: true,
    moustache: true,
  }),
  wife: person({ hair: 'brown', style: 'bun', top: 'berry', apron: 'cream' }),
  richMan: person({
    skin: 'keremSkin',
    hair: 'keremHair',
    top: 'plum',
    legs: 'charcoal',
    hat: 'top',
    hatTone: 'lemon',
    moustache: true,
  }),
  elfOld: person({
    hair: 'ginger',
    top: 'tan',
    legs: 'brown',
    hat: 'elf',
    hatTone: 'brown',
    patches: true,
  }),
  elfNew: person({ hair: 'ginger', top: 'mint', legs: 'red', hat: 'elf', hatTone: 'red' }),
  hodjaOld: person({
    skin: 'nehirSkin',
    style: 'none',
    top: 'tan',
    hat: 'turban',
    hatTone: 'mint',
    beard: 'cream',
    patches: true,
  }),
  hodja: person({
    skin: 'nehirSkin',
    style: 'none',
    top: 'brown',
    hat: 'turban',
    hatTone: 'plum',
    beard: 'cream',
    fur: true,
  }),
  guest: person({
    skin: 'zeynepSkin',
    style: 'none',
    top: 'sky',
    hat: 'turban',
    hatTone: 'sky',
    beard: 'brown',
  }),
  guestTall: person({
    skin: 'keremSkin',
    style: 'none',
    top: 'plum',
    hat: 'turban',
    hatTone: 'plum',
    moustache: true,
    hair: 'keremHair',
  }),
  guestWoman: person({
    skin: 'nehirSkin',
    style: 'none',
    top: 'mint',
    hat: 'scarf',
    hatTone: 'berry',
  }),
  astronaut: person({
    skin: 'keremSkin',
    hair: 'keremHair',
    top: 'cream',
    legs: 'cream',
    hat: 'helmet',
  }),
  dentist: person({ hair: 'nehirHair', style: 'long', top: 'cream', legs: 'mint', glasses: true }),
  grownUp: person({
    skin: 'nehirSkin',
    hair: 'nehirHair',
    style: 'long',
    top: 'terracotta',
    legs: 'charcoal',
  }),
  baby: { Body: Baby, mood: true },
} satisfies Record<string, StoryDrawing>;
