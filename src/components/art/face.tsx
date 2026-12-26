import { Circle, Ellipse, G, Path } from 'react-native-svg';

import { artPalette } from '@/theme/artPalette';

// Changing faces for the moving stories (LNG-59): the same eyes and mouths on
// every animal and person, so children read a mood at once.

export const MOODS = [
  'calm',
  'happy',
  'laugh',
  'talk',
  'sad',
  'angry',
  'shock',
  'asleep',
  'blush',
] as const;
export type Mood = (typeof MOODS)[number];

type XY = readonly [x: number, y: number];

type Props = {
  mood: string;
  /** One eye (seen from the side) or two, left first. */
  eyes: readonly XY[];
  r?: number;
  /** Middle of the mouth; without it only the eyes are drawn (beaks). */
  mouth?: XY;
  /** Half width of a closed mouth. */
  w?: number;
  color?: string;
  /** White of the eye, for dark faces. */
  white?: boolean;
};

export function Face({
  mood,
  eyes,
  r = 3.6,
  mouth,
  w = 4,
  color = artPalette.ink,
  white = false,
}: Props) {
  const line = {
    stroke: color,
    strokeWidth: Math.max(1.3, r * 0.48),
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  } as const;
  const open = mood === 'shock' ? r * 1.25 : r;
  const curve = mood === 'happy' || mood === 'laugh' ? -1 : mood === 'asleep' ? 1 : 0;
  return (
    <G>
      {eyes.map(([x, y], i) => {
        // Which way the nose is: brows slope towards it.
        const inner = eyes.length > 1 && i === 1 ? -1 : 1;
        const brow = mood === 'sad' ? 1 : mood === 'angry' ? -1 : 0;
        return (
          <G key={x}>
            {curve !== 0 ? (
              <Path
                d={`M${x - r * 1.1} ${y} Q${x} ${y + curve * r * 1.7} ${x + r * 1.1} ${y}`}
                {...line}
              />
            ) : (
              <>
                {white ? (
                  <Circle cx={x} cy={y} r={open * 1.4} fill={artPalette.tones.cream.light} />
                ) : null}
                <Circle cx={x} cy={y} r={open} fill={artPalette.ink} />
                <Circle
                  cx={x - open * 0.3}
                  cy={y - open * 0.35}
                  r={open * 0.32}
                  fill={artPalette.gloss}
                />
              </>
            )}
            {brow !== 0 ? (
              <Path
                d={`M${x - r * 1.3 * inner} ${y - r * (1.75 - brow * 0.45)} L${x + r * 1.2 * inner} ${y - r * (1.75 + brow * 0.45)}`}
                {...line}
              />
            ) : null}
          </G>
        );
      })}
      {mouth ? <Mouth mood={mood} at={mouth} w={w} line={line} /> : null}
    </G>
  );
}

function Mouth({ mood, at: [x, y], w, line }: { mood: string; at: XY; w: number; line: object }) {
  switch (mood) {
    case 'laugh':
      return (
        <>
          <Path
            d={`M${x - w * 1.3} ${y - w * 0.3} Q${x} ${y - w * 0.1} ${x + w * 1.3} ${y - w * 0.3} Q${x + w} ${y + w * 1.7} ${x} ${y + w * 1.7} Q${x - w} ${y + w * 1.7} ${x - w * 1.3} ${y - w * 0.3} Z`}
            fill={artPalette.mouth}
          />
          <Ellipse cx={x} cy={y + w * 1.15} rx={w * 0.65} ry={w * 0.4} fill={artPalette.tongue} />
        </>
      );
    case 'talk':
      return <Ellipse cx={x} cy={y + w * 0.3} rx={w * 0.75} ry={w * 0.8} fill={artPalette.mouth} />;
    case 'shock':
      return <Ellipse cx={x} cy={y + w * 0.4} rx={w * 0.5} ry={w * 0.7} fill={artPalette.mouth} />;
    case 'sad':
    case 'angry':
    case 'blush':
      return (
        <Path
          d={`M${x - w * 0.9} ${y + w * 0.6} Q${x} ${y - w * 0.4} ${x + w * 0.9} ${y + w * 0.6}`}
          {...line}
        />
      );
    default:
      return <Path d={`M${x - w} ${y} Q${x} ${y + w * 0.95} ${x + w} ${y}`} {...line} />;
  }
}
