import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { touchTarget, useTheme } from '@/theme';

type Props = {
  /** Short form on the badge, e.g. "-ing". */
  label: string;
  earned: boolean;
  /** Exam levels passed, drawn as four arc segments around the badge. */
  passed: number;
  size?: number;
};

const SEGMENTS = 4;

/**
 * A grammar topic's badge: a medal with the topic's form on it. Earned ones
 * are filled in the "correct" colour (AA-tested pairs only); the reward-coloured ring shows how many of the four exam
 * levels are passed. Decorative: the row around it carries the label.
 */
export function GrammarBadge({ label, earned, passed, size = touchTarget.mini }: Props) {
  const { colors, text } = useTheme();
  const c = size / 2;
  const ring = c - 3;
  const inner = c * 0.72;
  const arc = (i: number) => {
    // Quarter arcs with a small gap, starting at the top.
    const gap = 0.12;
    const a0 = (i / SEGMENTS) * Math.PI * 2 - Math.PI / 2 + gap;
    const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2 - Math.PI / 2 - gap;
    const p = (a: number) => `${c + ring * Math.cos(a)} ${c + ring * Math.sin(a)}`;
    return `M ${p(a0)} A ${ring} ${ring} 0 0 1 ${p(a1)}`;
  };
  return (
    <Svg width={size} height={size} accessible={false}>
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <Path
          key={i}
          d={arc(i)}
          stroke={i < passed ? colors.reward : colors.surfaceShade}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      ))}
      <Circle
        cx={c}
        cy={c}
        r={inner}
        fill={earned ? colors.correct : colors.surface}
        stroke={earned ? colors.correctShade : colors.border}
        strokeWidth={2}
      />
      <SvgText
        x={c}
        y={c + inner * 0.32}
        fontFamily={text.option.fontFamily}
        fontSize={label.length > 3 ? inner * 0.62 : inner * 0.85}
        textAnchor="middle"
        fill={earned ? colors.onCorrect : colors.textMuted}
      >
        {label}
      </SvgText>
    </Svg>
  );
}
