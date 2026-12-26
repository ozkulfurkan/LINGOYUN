import Svg, { Path } from 'react-native-svg';

import { useTheme, type ColorTokens } from '@/theme';

export type ButtonIconName = 'next' | 'again' | 'listen' | 'home' | 'play' | 'pause' | 'list';

const line = {
  fill: 'none',
  strokeWidth: 4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** What a button does, for children who cannot read its label yet (LNG-60). */
export function ButtonIcon({
  name,
  color,
  size = 40,
}: {
  name: ButtonIconName;
  color: keyof ColorTokens;
  size?: number;
}) {
  const { colors } = useTheme();
  const c = colors[color];
  const stroke = { ...line, stroke: c };
  const draw = {
    next: <Path d="M7 20 H32 M22 9 L33 20 L22 31" {...stroke} strokeWidth={5} />,
    again: <Path d="M32 21 A12.5 12.5 0 1 1 27 10.5 M28 3.5 V11.5 H20" {...stroke} />,
    listen: (
      <>
        <Path
          d="M5 15 H11 L20 7 V33 L11 25 H5 Z"
          fill={c}
          stroke={c}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <Path d="M26 14 Q30 20 26 26 M31 9 Q38 20 31 31" {...stroke} strokeWidth={3.4} />
      </>
    ),
    home: (
      <>
        <Path d="M4 20 L20 6 L36 20" {...stroke} />
        <Path d="M9 19 V34 H16.5 V25 H23.5 V34 H31 V19 L20 10 Z" fill={c} />
      </>
    ),
    play: (
      <Path d="M12 7 L33 20 L12 33 Z" fill={c} stroke={c} strokeWidth={4} strokeLinejoin="round" />
    ),
    pause: <Path d="M13 9 V31 M27 9 V31" {...stroke} strokeWidth={7} />,
    list: (
      <Path
        d="M6 6 H16 V16 H6 Z M24 6 H34 V16 H24 Z M6 24 H16 V34 H6 Z M24 24 H34 V34 H24 Z"
        fill={c}
        stroke={c}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    ),
  }[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
      {draw}
    </Svg>
  );
}
