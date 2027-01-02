import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { artPalette, type ArtToneName } from '@/theme/artPalette';

import { Gloss, type ClayFill } from '../clay';
import { WordCanvas, type WordArtComponent, type WordArtProps } from './WordCanvas';

// A small drawing language for word pictures (LNG-67): one shape per line, in
// the 100×100 box. It keeps hundreds of pictures short and lets helpers build a
// picture from parts (src/components/art/words/figures.ts).
//
//   c x y r COLOR                circle
//   e x y rx ry COLOR [turn]     ellipse
//   r x y w h corner COLOR [turn] rounded rectangle
//   p COLOR PATH                 filled path
//   l COLOR width PATH           line with round ends
//   g x y rx ry                  gloss on the lit side
//   eye y x1 x2 [r]              a pair of eyes
//   smile x y w                  a smile (negative w: a frown)
//   ( TRANSFORM   …   )          a moved, turned or scaled group
//
// COLOR is a clay tone ("red": lit from the top left), one stop of it
// ("red.light", "red.shade": flat) or a fixed colour (ink, gloss, cheek, mouth,
// tongue). "%40" after it means 40 % opacity.

const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const FLAT = ['ink', 'gloss', 'cheek', 'mouth', 'tongue'] as const;
type Flat = (typeof FLAT)[number];

export type ArtColor = {
  tone?: ArtToneName;
  stop?: 'light' | 'face' | 'shade';
  flat?: Flat;
  opacity: number;
};

export type Shape =
  | { kind: 'c' | 'e' | 'r'; n: readonly number[]; color: ArtColor; turn: number }
  | { kind: 'p'; color: ArtColor; d: string }
  | { kind: 'l'; color: ArtColor; width: number; d: string }
  | { kind: 'g'; n: readonly number[] }
  | { kind: 'eye'; n: readonly number[] }
  | { kind: 'smile'; n: readonly number[] }
  | { kind: 'group'; transform: string; shapes: readonly Shape[] };

const COUNT = { c: 3, e: 4, r: 5 } as const;

export function parseColor(text: string): ArtColor {
  const [name, percent] = text.split('%');
  const opacity = percent === undefined ? 1 : Number(percent) / 100;
  if ((FLAT as readonly string[]).includes(name)) return { flat: name as Flat, opacity };
  const [tone, stop] = name.split('.');
  if (!Object.hasOwn(artPalette.tones, tone)) throw new Error(`unknown colour "${text}"`);
  if (stop !== undefined && !['light', 'face', 'shade'].includes(stop)) {
    throw new Error(`unknown colour "${text}"`);
  }
  return { tone: tone as ArtToneName, stop: stop as ArtColor['stop'], opacity };
}

function numbers(words: readonly string[], line: string): number[] {
  const out = words.map(Number);
  if (out.some((n) => !Number.isFinite(n))) throw new Error(`bad number in "${line}"`);
  return out;
}

/** Reads a drawing; throws on a typo, so the tests catch it. */
export function parseShapes(source: string): readonly Shape[] {
  const stack: { transform: string; shapes: Shape[] }[] = [{ transform: '', shapes: [] }];
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const [kind, ...words] = line.split(/\s+/);
    const shapes = stack[stack.length - 1].shapes;
    switch (kind) {
      case '(':
        stack.push({ transform: words.join(' '), shapes: [] });
        break;
      case ')': {
        const group = stack.pop()!;
        if (!stack.length) throw new Error('")" without "("');
        stack[stack.length - 1].shapes.push({ kind: 'group', ...group });
        break;
      }
      case 'c':
      case 'e':
      case 'r': {
        const count = COUNT[kind];
        const [turn = 0] = numbers(words.slice(count + 1), line);
        shapes.push({
          kind,
          n: numbers(words.slice(0, count), line),
          color: parseColor(words[count] ?? ''),
          turn,
        });
        break;
      }
      case 'p':
        shapes.push({ kind, color: parseColor(words[0]), d: words.slice(1).join(' ') });
        break;
      case 'l':
        shapes.push({
          kind,
          color: parseColor(words[0]),
          width: numbers([words[1]], line)[0],
          d: words.slice(2).join(' '),
        });
        break;
      case 'g':
      case 'eye':
      case 'smile':
        shapes.push({ kind, n: numbers(words, line) });
        break;
      default:
        throw new Error(`unknown shape "${line}"`);
    }
  }
  if (stack.length > 1) throw new Error('"(" without ")"');
  return stack[0].shapes;
}

/** The clay tones a drawing needs a gradient for. */
export function tonesOf(shapes: readonly Shape[]): readonly ArtToneName[] {
  const found = new Set<ArtToneName>();
  const visit = (list: readonly Shape[]) => {
    for (const s of list) {
      if (s.kind === 'group') visit(s.shapes);
      else if ('color' in s && s.color.tone && !s.color.stop) found.add(s.color.tone);
    }
  };
  visit(shapes);
  return [...found];
}

function solid({ tone, stop, flat }: ArtColor): string {
  return flat ? artPalette[flat] : artPalette.tones[tone!][stop ?? 'face'];
}

function draw(shape: Shape, key: number, fill: ClayFill): ReactNode {
  if (shape.kind === 'group') {
    return (
      <G key={key} transform={shape.transform}>
        {shape.shapes.map((s, i) => draw(s, i, fill))}
      </G>
    );
  }
  if (shape.kind === 'g') {
    const [cx, cy, rx, ry] = shape.n;
    return <Gloss key={key} cx={cx} cy={cy} rx={rx} ry={ry} />;
  }
  if (shape.kind === 'eye') {
    const [y, x1, x2, r = 2.8] = shape.n;
    return (
      <G key={key}>
        {[x1, x2].map((x) => (
          <G key={x}>
            <Circle cx={x} cy={y} r={r} fill={artPalette.ink} />
            <Circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill={artPalette.gloss} />
          </G>
        ))}
      </G>
    );
  }
  if (shape.kind === 'smile') {
    const [x, y, w] = shape.n;
    const half = Math.abs(w);
    return (
      <Path
        key={key}
        d={`M${x - half} ${y} q${half} ${w} ${half * 2} 0`}
        stroke={artPalette.ink}
        strokeWidth={2.2}
        {...round}
      />
    );
  }
  const { color } = shape;
  if (shape.kind === 'l') {
    return (
      <Path
        key={key}
        d={shape.d}
        stroke={solid(color)}
        strokeWidth={shape.width}
        opacity={color.opacity}
        {...round}
      />
    );
  }
  const paint = {
    fill: color.tone && !color.stop ? fill(color.tone) : solid(color),
    opacity: color.opacity,
  };
  if (shape.kind === 'p') return <Path key={key} d={shape.d} {...paint} />;
  const { n, turn } = shape;
  if (shape.kind === 'c') return <Circle key={key} cx={n[0]} cy={n[1]} r={n[2]} {...paint} />;
  if (shape.kind === 'e') {
    const transform = turn ? `rotate(${turn} ${n[0]} ${n[1]})` : undefined;
    return (
      <Ellipse key={key} cx={n[0]} cy={n[1]} rx={n[2]} ry={n[3]} {...paint} transform={transform} />
    );
  }
  const transform = turn ? `rotate(${turn} ${n[0] + n[2] / 2} ${n[1] + n[3] / 2})` : undefined;
  return (
    <Rect
      key={key}
      x={n[0]}
      y={n[1]}
      width={n[2]}
      height={n[3]}
      rx={n[4]}
      {...paint}
      transform={transform}
    />
  );
}

/** A word picture from its drawing. */
export function pic(source: string, shadowWidth = 28): WordArtComponent {
  const shapes = parseShapes(source);
  const tones = tonesOf(shapes);
  return function DrawnWord({ size }: WordArtProps) {
    return (
      <WordCanvas size={size} tones={tones} shadowWidth={shadowWidth}>
        {(fill) => shapes.map((s, i) => draw(s, i, fill))}
      </WordCanvas>
    );
  };
}
