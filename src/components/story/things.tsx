import { StyleSheet, View } from 'react-native';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { artPalette } from '@/theme/artPalette';

import { Gloss, NoGroundContext } from '../art/clay';
import { Face } from '../art/face';
import { Limb, WildCanvas } from '../art/words/animals-wild';
import { WordPicture } from '../art/words/WordPicture';
import type { DrawingProps, StoryDrawing } from './drawing';
import { Line } from './lionMouse';

// Things of the stories. Anything a word picture already shows is a "picture".

const T = artPalette.tones;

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

const Picture = ({ size, look }: DrawingProps) => <WordPicture image={look} size={size} />;

/** A picture held or hanging in the air. */
const Hanging = (props: DrawingProps) => (
  <NoGroundContext.Provider value>
    <Picture {...props} />
  </NoGroundContext.Provider>
);

/** A thought: the picture in a cloud, crossed out after "no:". */
function Bubble({ size, look }: DrawingProps) {
  const no = look.startsWith('no:');
  return (
    <View>
      <WildCanvas size={size} tones={[]} shadowWidth={0}>
        {() => (
          <G fill={T.cream.light} stroke={T.cream.shade} strokeWidth={2}>
            <Circle cx={30} cy={95} r={3.6} />
            <Circle cx={37} cy={85} r={5.6} />
            <Path d="M22 74 C4 72 0 50 14 42 C8 20 32 8 46 16 C58 2 84 8 86 28 C102 38 100 66 82 70 C74 84 34 86 22 74 Z" />
          </G>
        )}
      </WildCanvas>
      <View style={[StyleSheet.absoluteFill, { left: size * 0.24, top: size * 0.17 }]}>
        <Hanging look={no ? look.slice(3) : look} size={size * 0.52} />
      </View>
      {no ? (
        <View style={StyleSheet.absoluteFill}>
          <WildCanvas size={size} tones={[]} shadowWidth={0}>
            {() => <Line d="M28 24 L74 66 M74 24 L28 66" width={7} color={T.red.face} />}
          </WildCanvas>
        </View>
      ) : null}
    </View>
  );
}

const Finish = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['brown']} shadowWidth={12}>
    {(fill) => (
      <>
        <Rect x={46} y={8} width={6} height={84} rx={3} fill={fill('brown')} />
        <Path d="M52 12 H94 V44 H52 Z" fill={T.cream.light} />
        <G fill={T.charcoal.face}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Rect
              key={i}
              x={52 + (i % 3) * 14 + (i > 2 ? 7 : 0)}
              y={i > 2 ? 28 : 12}
              width={7}
              height={16}
            />
          ))}
        </G>
      </>
    )}
  </WildCanvas>
);

/** A branch from the side of the picture, high above the ground. */
const Vine = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['mint']} shadowWidth={0}>
    {(fill) => (
      <>
        <Limb d="M100 14 C70 4 40 22 8 14" color={T.brown.face} width={5} />
        <G fill={fill('mint')}>
          <Ellipse cx={18} cy={10} rx={11} ry={7} />
          <Ellipse cx={42} cy={22} rx={11} ry={7} transform="rotate(20 42 22)" />
          <Ellipse cx={58} cy={6} rx={12} ry={7} transform="rotate(-10 58 6)" />
          <Ellipse cx={84} cy={18} rx={13} ry={8} transform="rotate(16 84 18)" />
        </G>
      </>
    )}
  </WildCanvas>
);

const Bamboo = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['leaf']} shadowWidth={26}>
    {(fill) => (
      <>
        {[
          [30, 14],
          [50, 4],
          [68, 20],
        ].map(([x, y]) => (
          <G key={x}>
            <Rect x={x} y={y} width={9} height={92 - y} rx={4} fill={fill('leaf')} />
            <Path
              d={`M${x} 34 h9 M${x} 54 h9 M${x} 74 h9`}
              stroke={T.mint.shade}
              strokeWidth={2.4}
            />
            <Path
              d={`M${x + 9} ${y + 16} q14 -12 22 -4 q-10 8 -22 4 Z M${x} ${y + 26} q-14 -10 -21 0 q10 7 21 0 Z`}
              fill={T.mint.face}
            />
          </G>
        ))}
      </>
    )}
  </WildCanvas>
);

/** A big leaf to sit on. */
const LeafSeat = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['mint']} shadowWidth={20}>
    {(fill) => (
      <>
        <Limb d="M52 92 Q46 74 56 58" color={T.mint.shade} width={5} />
        <Path d="M2 60 C18 40 72 38 98 54 C80 76 24 80 2 60 Z" fill={fill('mint')} />
        <Line
          d="M8 60 Q50 54 92 55 M34 57 L28 49 M54 55 L50 46 M34 58 L30 67 M56 56 L56 66"
          width={1.8}
          color={T.mint.shade}
        />
      </>
    )}
  </WildCanvas>
);

const Seed = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['ginger']} shadowWidth={0}>
    {(fill) => (
      <>
        <Path d="M50 14 C76 34 82 76 50 92 C18 76 24 34 50 14 Z" fill={fill('ginger')} />
        <Line d="M50 30 V78" width={3} color={T.ginger.shade} />
        <Gloss cx={38} cy={44} rx={5} ry={10} rotate={15} />
      </>
    )}
  </WildCanvas>
);

const Notes = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() => (
      <>
        <Line d="M24 72 V34 L52 26 V64" width={6} color={T.plum.face} />
        <Ellipse cx={17} cy={73} rx={10} ry={7.5} fill={T.plum.face} />
        <Ellipse cx={45} cy={65} rx={10} ry={7.5} fill={T.plum.face} />
        <Line d="M80 44 V12 Q92 16 92 26" width={5} color={T.berry.face} />
        <Ellipse cx={73} cy={45} rx={9} ry={7} fill={T.berry.face} />
      </>
    )}
  </WildCanvas>
);

const FLAKES = Array.from({ length: 22 }, (_, i) => [(i * 37) % 100, (i * 23 + (i % 3) * 9) % 96]);

/** Snow or leaves in the air over the whole stage. */
const Falling = ({ size, look }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() =>
      FLAKES.map(([x, y], i) =>
        look === 'snow' ? (
          <Circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.9 : 1.3} fill={T.cream.light} />
        ) : i % 2 === 0 ? (
          <Path
            key={i}
            d={`M${x} ${y} q3 -3.4 6 0 q-3 3.4 -6 0 Z`}
            fill={i % 4 === 0 ? T.red.face : T.orange.face}
            transform={`rotate(${i * 40} ${x} ${y})`}
          />
        ) : null,
      )
    }
  </WildCanvas>
);

const Bulb = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['lemon']} shadowWidth={0}>
    {(fill) => (
      <>
        <Line
          d="M50 2 V10 M14 16 L20 22 M86 16 L80 22 M4 48 H12 M88 48 H96"
          width={5}
          color={T.lemon.shade}
        />
        <Path
          d="M38 72 C38 62 24 58 24 42 C24 26 36 18 50 18 C64 18 76 26 76 42 C76 58 62 62 62 72 Z"
          fill={fill('lemon')}
        />
        <Path d="M39 74 H61 V84 Q50 94 39 84 Z" fill={T.grey.shade} />
        <Gloss cx={38} cy={32} rx={6} ry={4} />
      </>
    )}
  </WildCanvas>
);

/** A hole at the foot of a wall. */
const Hole = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() => (
      <>
        <Path d="M4 92 V54 C4 -4 96 -4 96 54 V92 Z" fill={T.tan.shade} />
        <Path d="M11 92 V56 C11 6 89 6 89 56 V92 Z" fill={T.charcoal.shade} />
      </>
    )}
  </WildCanvas>
);

const CRATERS = [
  [34, 30, 8],
  [64, 24, 5],
  [58, 52, 11],
  [28, 58, 6],
  [44, 76, 7],
  [76, 66, 6],
] as const;

/** The dark part of the Moon for each phase. */
const PHASES: Readonly<Record<string, string>> = {
  half: 'M50 6 A44 44 0 0 0 50 94 Z',
  thin: 'M50 6 A44 44 0 0 0 50 94 A66 66 0 0 0 84 22 A44 44 0 0 0 50 6 Z',
  new: 'M50 6 A44 44 0 0 0 50 94 A44 44 0 0 0 50 6 Z',
};

/** The real Moon, a ball of rock; "rock" is without sunlight. */
const Moon = ({ size, look }: DrawingProps) => (
  <WildCanvas size={size} tones={['cream', 'grey']} shadowWidth={0}>
    {(fill) => (
      <>
        <Circle cx={50} cy={50} r={44} fill={fill(look === 'rock' ? 'grey' : 'cream')} />
        {CRATERS.map(([x, y, r]) => (
          <Circle
            key={x}
            cx={x}
            cy={y}
            r={r}
            fill={look === 'rock' ? T.grey.shade : T.cream.shade}
            opacity={0.6}
          />
        ))}
        {look in PHASES ? <Path d={PHASES[look]} fill={T.charcoal.shade} opacity={0.88} /> : null}
      </>
    )}
  </WildCanvas>
);

const Earth = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['sky']} shadowWidth={0}>
    {(fill) => (
      <>
        <Circle cx={50} cy={50} r={44} fill={fill('sky')} />
        <Path
          d="M22 24 C34 12 50 16 48 26 C54 34 38 38 36 48 C26 50 14 40 22 24 Z M56 48 C68 40 84 46 84 58 C80 74 68 86 60 82 C56 70 48 60 56 48 Z M62 14 C74 18 82 26 82 32 C72 34 60 26 62 14 Z M26 66 C36 62 42 70 38 78 C30 80 24 74 26 66 Z"
          fill={T.mint.face}
        />
        <Path
          d="M12 56 Q30 50 44 57 M50 38 Q66 32 80 39"
          stroke={T.cream.light}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
          opacity={0.8}
        />
        <Gloss cx={34} cy={18} rx={9} ry={4} />
      </>
    )}
  </WildCanvas>
);

/** Light travelling from the Sun on the left. */
const Rays = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() => <Line d="M6 36 H84 M2 54 H90 M6 72 H84" width={5} color={T.lemon.face} />}
  </WildCanvas>
);

const Footprints = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() => (
      <G fill={T.grey.shade}>
        {[
          [14, 84],
          [30, 72],
          [48, 84],
          [64, 72],
          [82, 84],
        ].map(([x, y]) => (
          <G key={x}>
            <Ellipse cx={x} cy={y} rx={8} ry={4} />
            <Path
              d={`M${x - 4} ${y - 2.6} v5.2 M${x} ${y - 3.4} v6.8 M${x + 4} ${y - 2.6} v5.2`}
              stroke={T.grey.face}
              strokeWidth={1.2}
            />
          </G>
        ))}
      </G>
    )}
  </WildCanvas>
);

/** Eggs in straw. */
const Nest = ({ size, look }: DrawingProps) => (
  <WildCanvas size={size} tones={['tan', 'ginger']} shadowWidth={40}>
    {(fill) => (
      <>
        {look === 'eggs'
          ? [30, 50, 70].map((x) => (
              <Ellipse key={x} cx={x} cy={60} rx={11} ry={15} fill={fill('tan')} />
            ))
          : null}
        <Path d="M6 66 Q50 82 94 66 C92 86 72 93 50 93 C28 93 8 86 6 66 Z" fill={fill('ginger')} />
        <Line
          d="M12 74 L32 84 M26 74 L48 88 M46 77 L66 87 M88 74 L68 86 M72 74 L52 86 M4 66 L-2 62 M96 66 L102 60"
          width={2}
          color={T.ginger.shade}
        />
      </>
    )}
  </WildCanvas>
);

const PAIR = 'M22 52 C30 48 38 48 42 54 C44 66 52 70 52 80 C52 88 44 90 34 90 C22 90 16 84 18 74 Z';

/** What lies on the shoemaker's table. */
function Leather({ size, look }: DrawingProps) {
  return (
    <WildCanvas
      size={size}
      tones={['terracotta', 'berry', 'mint', 'sky', 'brown']}
      shadowWidth={look === 'cut' ? 0 : 30}
    >
      {(fill) => {
        if (look === 'leather')
          return (
            <Path
              d="M10 80 C18 60 28 72 40 62 C54 54 66 68 78 60 C92 64 90 82 94 88 C70 94 30 92 8 90 Z"
              fill={fill('terracotta')}
            />
          );
        if (look === 'cut')
          return (
            <G fill={fill('terracotta')}>
              <Path d="M10 88 C8 70 22 66 28 74 C32 80 32 90 26 91 Z" />
              <Path d="M38 88 C36 70 50 66 56 74 C60 80 60 90 54 91 Z" />
              <Path d="M66 88 L70 70 L90 74 L92 90 Z" />
            </G>
          );
        const tone = look === 'tiny' ? 'mint' : look === 'berry' ? 'berry' : 'brown';
        return (
          <>
            {[0, 34].map((dx) => (
              <G key={dx} transform={`translate(${dx} 0)`}>
                <Path d={PAIR} fill={fill(tone)} />
                <Ellipse cx={31} cy={54} rx={8.6} ry={3.6} fill={T.charcoal.face} />
                <Path
                  d="M18 84 Q34 95 52 84"
                  stroke={T.charcoal.face}
                  strokeWidth={3}
                  strokeLinecap="round"
                  fill="none"
                />
                <Circle cx={42} cy={71} r={3.4} fill={T.lemon.face} />
              </G>
            ))}
          </>
        );
      }}
    </WildCanvas>
  );
}

const Coins = ({ size, look }: DrawingProps) => (
  <WildCanvas size={size} tones={['lemon']} shadowWidth={30}>
    {(fill) => (
      <>
        {(look === 'many'
          ? [
              [30, 86],
              [54, 86],
              [78, 86],
              [42, 74],
              [66, 74],
              [54, 62],
            ]
          : [[50, 86]]
        ).map(([x, y]) => (
          <G key={`${x}-${y}`}>
            <Ellipse cx={x} cy={y} rx={14} ry={8} fill={T.lemon.shade} />
            <Ellipse cx={x} cy={y - 4} rx={14} ry={8} fill={fill('lemon')} />
          </G>
        ))}
      </>
    )}
  </WildCanvas>
);

/** A curtain the shoemaker and his wife look out from. */
const Curtain = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['berry']} shadowWidth={0}>
    {(fill) => (
      <>
        <Path d="M14 0 H86 V90 Q74 97 62 90 Q50 97 38 90 Q26 97 14 90 Z" fill={fill('berry')} />
        <Line d="M32 6 V86 M50 6 V88 M68 6 V86" width={3} color={T.berry.shade} />
      </>
    )}
  </WildCanvas>
);

/** Two coats and a shirt, small enough for an elf. */
const TinyClothes = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['mint', 'red']} shadowWidth={34}>
    {(fill) => (
      <>
        {(
          [
            ['mint', 0],
            ['red', 46],
          ] as const
        ).map(([tone, dx]) => (
          <G key={tone} transform={`translate(${dx} 0)`}>
            <Path
              d="M18 44 L34 44 L48 58 L42 66 L38 62 V90 H14 V62 L10 66 L4 58 Z"
              fill={fill(tone)}
            />
            <Path d="M26 48 V88" stroke={T.cream.light} strokeWidth={2.4} />
            <Circle cx={21} cy={58} r={2} fill={T.lemon.face} />
            <Circle cx={21} cy={70} r={2} fill={T.lemon.face} />
          </G>
        ))}
      </>
    )}
  </WildCanvas>
);

/** A long dinner table seen from the front, and an empty cushion. */
const Table = ({ size, look }: DrawingProps) => (
  <WildCanvas size={size} tones={['brown', 'berry']} shadowWidth={look === 'cushion' ? 34 : 46}>
    {(fill) =>
      look === 'cushion' ? (
        <>
          <Ellipse cx={50} cy={80} rx={36} ry={12} fill={fill('berry')} />
          <Circle cx={50} cy={74} r={3} fill={T.lemon.face} />
        </>
      ) : (
        <>
          <Rect x={10} y={66} width={8} height={26} rx={3} fill={T.brown.shade} />
          <Rect x={82} y={66} width={8} height={26} rx={3} fill={T.brown.shade} />
          <Rect x={2} y={58} width={96} height={11} rx={5} fill={fill('brown')} />
          {look === 'cloth' ? (
            <Path
              d="M4 57 H96 V72 Q88 78 80 72 Q72 78 64 72 Q57 78 50 72 Q42 78 34 72 Q27 78 20 72 Q12 78 4 72 Z"
              fill={T.cream.light}
            />
          ) : null}
        </>
      )
    }
  </WildCanvas>
);

const ToothShape =
  'M50 22 C62 10 84 14 86 36 C88 54 78 62 76 78 C75 92 64 94 61 82 C59 72 56 68 50 68 C44 68 41 72 39 82 C36 94 25 92 24 78 C22 62 12 54 14 36 C16 14 38 10 50 22 Z';

/** A tooth with a face. After the mood: "holes", "shine" or "strong". */
function Tooth({ size, look }: DrawingProps) {
  const [mood, state] = look.split('/');
  return (
    <WildCanvas size={size} tones={['cream', 'sky']} shadowWidth={28}>
      {(fill) => (
        <>
          <Path
            d={ToothShape}
            fill={state === 'holes' ? T.lemon.light : fill('cream')}
            stroke={state === 'strong' ? T.sky.face : T.cream.shade}
            strokeWidth={state === 'strong' ? 5 : 1.6}
          />
          {state === 'holes' ? (
            <G fill={T.charcoal.face}>
              <Ellipse cx={30} cy={26} rx={7} ry={5} />
              <Ellipse cx={72} cy={24} rx={5} ry={6} />
              <Circle cx={74} cy={56} r={3.6} />
            </G>
          ) : null}
          <Face
            mood={mood}
            eyes={[
              [39, 38],
              [61, 38],
            ]}
            r={4}
            mouth={[50, 50]}
            w={5.4}
          />
          <Ellipse cx={29} cy={48} rx={4.6} ry={3} fill={artPalette.cheek} opacity={0.6} />
          <Ellipse cx={71} cy={48} rx={4.6} ry={3} fill={artPalette.cheek} opacity={0.6} />
          {state === 'holes' ? null : <Gloss cx={29} cy={26} rx={7} ry={4} />}
          {state === 'shine' ? (
            <Line d="M92 8 V22 M85 15 H99 M8 4 V14 M3 9 H13" width={3} color={T.lemon.shade} />
          ) : null}
        </>
      )}
    </WildCanvas>
  );
}

/** Teeth per jaw in an open mouth, and what is special about them. */
const MOUTHS: Readonly<
  Record<string, readonly [count: number, special?: 'gap' | 'new' | 'first']>
> = {
  gums: [0],
  first: [8, 'first'],
  milk: [10],
  gap: [10, 'gap'],
  new: [10, 'new'],
  grown: [16],
};

/** A big open mouth from the front: both rows of teeth can be counted. */
function BigMouth({ size, look }: DrawingProps) {
  const [count, special] = MOUTHS[look] ?? MOUTHS.milk;
  const width = 64 / Math.max(count, 1);
  const teeth = (upper: boolean) =>
    Array.from({ length: count }, (_, i) => {
      const middle = i === count / 2 || i === count / 2 - 1;
      if (special === 'gap' && upper && i === count / 2) return null;
      if (special === 'first' && !(middle && !upper)) return null;
      const x = 18 + i * width;
      const bend = Math.abs(x + width / 2 - 50) ** 2 * 0.011;
      const h = special === 'new' && upper && middle ? 17 : count > 12 ? 14 : 11;
      const y = upper ? 31 + bend : 73 - bend - h;
      return (
        <Rect
          key={`${upper}-${i}`}
          x={x + 0.4}
          y={y}
          width={width - 0.8}
          height={h}
          rx={width * 0.32}
          fill={T.cream.light}
          stroke={T.cream.shade}
          strokeWidth={0.6}
        />
      );
    });
  return (
    <WildCanvas size={size} tones={['berry', 'pink']} shadowWidth={0}>
      {(fill) => (
        <>
          <Path
            d="M2 44 C14 22 38 18 50 24 C62 18 86 22 98 44 C92 74 70 88 50 88 C30 88 8 74 2 44 Z"
            fill={fill('berry')}
          />
          <Path
            d="M11 44 C24 30 40 28 50 30 C60 28 76 30 89 44 C84 66 68 78 50 78 C32 78 16 66 11 44 Z"
            fill={artPalette.mouth}
          />
          <Path
            d="M11 44 C24 30 40 28 50 30 C60 28 76 30 89 44 C72 34 28 34 11 44 Z"
            fill={fill('pink')}
          />
          <Path
            d="M20 62 C30 72 70 72 80 62 C72 73 60 78 50 78 C40 78 28 73 20 62 Z"
            fill={fill('pink')}
          />
          <Ellipse cx={50} cy={62} rx={18} ry={8} fill={artPalette.tongue} />
          {teeth(true)}
          {teeth(false)}
          <Gloss cx={28} cy={29} rx={9} ry={3} rotate={-16} />
        </>
      )}
    </WildCanvas>
  );
}

export const things = {
  sun: { Body: Sun, looks: ['sun', 'moon'] },
  zzz: { Body: Zzz, looks: ['zzz'] },
  waves: { Body: Waves, looks: ['waves'] },
  sparkles: { Body: Sparkles, looks: ['sparkles'] },
  heart: { Body: Heart, looks: ['heart'] },
  picture: { Body: Picture },
  hanging: { Body: Hanging },
  bubble: { Body: Bubble },
  finish: { Body: Finish, looks: ['flag'] },
  vine: { Body: Vine, looks: ['vine'] },
  bamboo: { Body: Bamboo, looks: ['bamboo'] },
  leafSeat: { Body: LeafSeat, looks: ['leaf'] },
  seed: { Body: Seed, looks: ['seed'] },
  notes: { Body: Notes, looks: ['notes'] },
  falling: { Body: Falling, looks: ['snow', 'leaves'] },
  bulb: { Body: Bulb, looks: ['bulb'] },
  hole: { Body: Hole, looks: ['hole'] },
  moon: { Body: Moon, looks: ['full', 'rock', ...Object.keys(PHASES)] },
  earth: { Body: Earth, looks: ['earth'] },
  rays: { Body: Rays, looks: ['rays'] },
  footprints: { Body: Footprints, looks: ['footprints'] },
  nest: { Body: Nest, looks: ['eggs', 'empty'] },
  shoes: { Body: Leather, looks: ['leather', 'cut', 'brown', 'berry', 'tiny'] },
  coins: { Body: Coins, looks: ['one', 'many'] },
  curtain: { Body: Curtain, looks: ['curtain'] },
  tinyClothes: { Body: TinyClothes, looks: ['clothes'] },
  table: { Body: Table, looks: ['bare', 'cloth', 'cushion'] },
  tooth: { Body: Tooth, mood: true },
  bigMouth: { Body: BigMouth, looks: Object.keys(MOUTHS) },
} satisfies Record<string, StoryDrawing>;
