import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { artPalette } from '@/theme/artPalette';

import { Gloss } from '../art/clay';
import { Face } from '../art/face';
import { Cat } from '../art/words/animals';
import { Ant, Duck, Rabbit, Turtle } from '../art/words/animals-small';
import { flat, Fox, Limb, Panda, WildCanvas } from '../art/words/animals-wild';
import type { DrawingProps, StoryDrawing } from './drawing';

const T = artPalette.tones;
const { ink, tongue, cheek } = artPalette;

/** The rabbit at full speed, seen from the side; runs to the left. */
function RabbitRun({ size, look }: DrawingProps) {
  return (
    <WildCanvas size={size} tones={['tan', 'pink', 'cream']} shadowWidth={34}>
      {(fill) => (
        <>
          <Limb d="M72 68 L88 80 L97 74" color={T.tan.shade} width={7} />
          <Limb d="M36 70 L22 84 L10 82" color={T.tan.shade} width={6} />
          <Circle cx={88} cy={56} r={6} fill={fill('cream')} />
          <Path
            d="M24 60 C30 46 70 44 86 58 C90 70 78 78 62 76 C46 80 26 78 24 60 Z"
            fill={fill('tan')}
          />
          <Limb d="M70 70 L78 86 L90 88" color={fill('tan')} width={8} />
          <Limb d="M38 72 L30 88 L18 90" color={fill('tan')} width={6.5} />
          <Ellipse cx={50} cy={26} rx={20} ry={6} fill={T.tan.shade} transform="rotate(14 50 26)" />
          <Ellipse cx={48} cy={33} rx={20} ry={6} fill={fill('tan')} transform="rotate(8 48 33)" />
          <Ellipse
            cx={48}
            cy={33}
            rx={14}
            ry={2.8}
            fill={fill('pink')}
            transform="rotate(8 48 33)"
          />
          <Ellipse cx={24} cy={46} rx={17} ry={14.5} fill={fill('tan')} />
          <Circle cx={8} cy={47} r={3} fill={tongue} />
          <Face mood={look} eyes={[[19, 42]]} mouth={[14, 53]} w={3} />
          <Ellipse cx={27} cy={51} rx={4} ry={2.6} fill={cheek} opacity={0.55} />
          <Gloss cx={52} cy={54} rx={10} ry={3} rotate={0} />
        </>
      )}
    </WildCanvas>
  );
}

function Violin() {
  return (
    <G transform="rotate(62 56 66)">
      <Path d="M54 26 h4 V52 h-4 Z" fill={T.charcoal.face} />
      <Path
        d="M56 48 C66 46 68 56 64 60 C68 64 70 78 56 78 C42 78 44 64 48 60 C44 56 46 46 56 48 Z"
        fill={T.terracotta.face}
      />
      <Path d="M56 30 V72 M50 63 v5 M62 63 v5" stroke={T.cream.face} strokeWidth={1.2} />
      <Path d="M32 74 L82 54" stroke={T.brown.shade} strokeWidth={2.4} strokeLinecap="round" />
    </G>
  );
}

function Grasshopper({ size, look }: DrawingProps) {
  const [mood, thing] = look.split('/');
  return (
    <WildCanvas size={size} tones={['leaf', 'lemon', 'mint']} shadowWidth={28}>
      {(fill) => (
        <>
          <Limb d="M40 72 L18 48 L14 90" color={T.mint.shade} width={5} />
          <Limb d="M60 72 L82 48 L86 90" color={T.mint.shade} width={5} />
          <Path
            d="M43 18 Q36 4 24 6 M57 18 Q64 4 76 6"
            stroke={T.mint.shade}
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />
          <Ellipse cx={50} cy={70} rx={15} ry={21} fill={fill('leaf')} />
          <Ellipse cx={50} cy={72} rx={9} ry={15} fill={fill('lemon')} />
          <Path
            d="M43 66 Q50 69 57 66 M42 73 Q50 76 58 73 M43 80 Q50 83 57 80"
            stroke={flat('leaf', 'shade')}
            strokeWidth={1.3}
            fill="none"
          />
          <Limb d="M38 62 L28 72" color={fill('leaf')} width={4.6} />
          <Ellipse cx={50} cy={34} rx={21} ry={19} fill={fill('leaf')} />
          <Face
            mood={mood}
            eyes={[
              [41, 32],
              [59, 32],
            ]}
            r={4}
            mouth={[50, 42]}
            w={4.6}
          />
          <Ellipse cx={34} cy={41} rx={3.6} ry={2.4} fill={cheek} opacity={0.55} />
          <Ellipse cx={66} cy={41} rx={3.6} ry={2.4} fill={cheek} opacity={0.55} />
          <Gloss cx={39} cy={22} rx={6} ry={3} />
          {thing === 'violin' ? <Violin /> : null}
          <Limb d="M62 62 L72 60" color={fill('leaf')} width={4.6} />
        </>
      )}
    </WildCanvas>
  );
}

function SwanShape({ look }: { look: string }) {
  return (
    <>
      <Path d="M78 66 L96 50 L92 76 Z" fill={T.cream.shade} />
      <Path
        d="M24 72 C22 60 44 58 58 56 C76 52 94 62 90 76 C84 90 34 92 24 72 Z"
        fill={T.cream.light}
      />
      <Path
        d="M34 74 C18 62 38 44 28 28"
        stroke={T.cream.light}
        strokeWidth={11}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={27} cy={22} r={10.5} fill={T.cream.light} />
      <Path d="M18 19 L4 25 L18 28 Z" fill={T.orange.face} />
      <Path d="M20 16 L14 21 L20 27 Z" fill={T.charcoal.face} />
      <Path d="M46 70 C56 58 78 58 84 66 C78 78 56 82 46 70 Z" fill={T.cream.shade} opacity={0.7} />
      <Face mood={look} eyes={[[26, 21]]} r={2.8} />
      <Ellipse cx={30} cy={27} rx={2.8} ry={1.8} fill={cheek} opacity={0.6} />
    </>
  );
}

const Swan = ({ size, look }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() => <SwanShape look={look} />}
  </WildCanvas>
);

/** What the young swan sees in the water. */
const Reflection = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() => (
      <G opacity={0.55} transform="matrix(1 0 0 -1 0 108)">
        <SwanShape look="shock" />
      </G>
    )}
  </WildCanvas>
);

/** A newborn panda, pink and with hardly any fur. */
const PinkCub = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={['pink']} shadowWidth={34}>
    {(fill) => (
      <>
        <Ellipse cx={62} cy={74} rx={28} ry={18} fill={fill('pink')} />
        <Ellipse cx={46} cy={90} rx={8} ry={4.4} fill={fill('pink')} />
        <Ellipse cx={76} cy={90} rx={8} ry={4.4} fill={fill('pink')} />
        <Circle cx={18} cy={46} r={6} fill={fill('pink')} />
        <Circle cx={46} cy={44} r={6} fill={fill('pink')} />
        <Circle cx={32} cy={62} r={21} fill={fill('pink')} />
        <Face
          mood="asleep"
          eyes={[
            [24, 60],
            [40, 60],
          ]}
          r={3.4}
          mouth={[32, 70]}
          w={3}
        />
        <Ellipse cx={32} cy={66} rx={2.6} ry={1.8} fill={T.pink.shade} />
        <Gloss cx={24} cy={50} rx={6} ry={3} />
      </>
    )}
  </WildCanvas>
);

/** Water in front of a swimming animal. */
const SwimWater = ({ size }: DrawingProps) => (
  <WildCanvas size={size} tones={[]} shadowWidth={0}>
    {() => (
      <>
        <Path d="M0 79 Q12 74 25 79 T50 79 T75 79 T100 79 V100 H0 Z" fill={T.sky.face} />
        <Path
          d="M14 85 q4 -3 8 0 M44 88 q4 -3 8 0 M76 85 q4 -3 8 0"
          stroke={T.sky.light}
          strokeWidth={1.4}
          strokeLinecap="round"
          fill="none"
        />
      </>
    )}
  </WildCanvas>
);

/** The germ that makes holes in teeth. */
const Germ = ({ size, look }: DrawingProps) => (
  <WildCanvas size={size} tones={['mint', 'leaf']} shadowWidth={26}>
    {(fill) => (
      <>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <Path
            key={a}
            d="M50 30 V16"
            stroke={T.mint.shade}
            strokeWidth={6}
            strokeLinecap="round"
            transform={`rotate(${a} 50 56)`}
          />
        ))}
        <Circle cx={50} cy={56} r={29} fill={fill('leaf')} />
        <Face
          mood={look}
          eyes={[
            [40, 52],
            [60, 52],
          ]}
          r={4.4}
          mouth={[50, 65]}
          w={6}
        />
        <Circle cx={68} cy={70} r={4} fill={T.mint.shade} opacity={0.5} />
        <Circle cx={32} cy={68} r={3} fill={T.mint.shade} opacity={0.5} />
        <Gloss cx={38} cy={38} rx={7} ry={4} />
      </>
    )}
  </WildCanvas>
);

function Egg({ size, look }: DrawingProps) {
  return (
    <WildCanvas size={size} tones={['cream', 'tan']} shadowWidth={26}>
      {(fill) =>
        look === 'open' ? (
          <Path
            d="M20 64 L30 56 L38 66 L48 56 L58 66 L68 56 L80 64 C80 84 66 92 50 92 C34 92 20 84 20 64 Z"
            fill={fill('tan')}
          />
        ) : (
          <>
            <Path
              d="M50 14 C70 14 80 48 80 64 C80 82 66 92 50 92 C34 92 20 82 20 64 C20 48 30 14 50 14 Z"
              fill={fill('tan')}
            />
            {look === 'cracked' ? (
              <Path
                d="M22 56 L34 48 L42 58 L52 46 L62 58 L78 50"
                stroke={ink}
                fill="none"
                strokeWidth={2.4}
                strokeLinejoin="round"
              />
            ) : null}
            <Gloss cx={38} cy={36} rx={7} ry={11} rotate={15} />
          </>
        )
      }
    </WildCanvas>
  );
}

export const animals = {
  rabbit: { Body: (p: DrawingProps) => <Rabbit {...p} coat="tan" />, mood: true },
  rabbitRun: { Body: RabbitRun, mood: true },
  turtle: { Body: Turtle, mood: true },
  fox: { Body: Fox, mood: true },
  wolf: { Body: (p: DrawingProps) => <Fox {...p} coat="grey" />, mood: true },
  cat: { Body: Cat, mood: true },
  panda: { Body: Panda, mood: true, looks: ['eat'] },
  pinkCub: { Body: PinkCub, looks: ['asleep'] },
  swimWater: { Body: SwimWater, looks: ['water'] },
  ant: { Body: Ant, mood: true },
  grasshopper: { Body: Grasshopper, mood: true },
  duckling: { Body: Duck, mood: true },
  motherDuck: { Body: (p: DrawingProps) => <Duck {...p} coat="tan" />, mood: true },
  grayDuckling: { Body: (p: DrawingProps) => <Duck {...p} coat="grey" />, mood: true },
  swan: { Body: Swan, mood: true },
  reflection: { Body: Reflection, looks: ['swan'] },
  egg: { Body: Egg, looks: ['whole', 'cracked', 'open'] },
  germ: { Body: Germ, mood: true },
} satisfies Record<string, StoryDrawing>;
