import Svg, { Path } from 'react-native-svg';

import { useTheme, type ColorTokens } from '@/theme';

export type ButtonIconName =
  | 'next'
  | 'again'
  | 'listen'
  | 'home'
  | 'play'
  | 'pause'
  | 'list'
  | 'vibrate'
  | 'ticket'
  | 'book'
  | 'swap'
  | 'trash'
  | 'add'
  | 'mark'
  | 'marked'
  | 'phone'
  | 'right'
  | 'down'
  | 'up';

const line = {
  fill: 'none',
  strokeWidth: 4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** What a button or a settings row does; also for children who cannot read yet (LNG-60). */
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
    vibrate: <Path d="M14 6 H26 V34 H14 Z M6 14 V26 M34 14 V26" {...stroke} />,
    ticket: (
      <Path
        d="M5 10 H35 V16 A4 4 0 0 0 35 24 V30 H5 V24 A4 4 0 0 0 5 16 Z M23 16 V24"
        {...stroke}
      />
    ),
    book: (
      <Path d="M20 12 Q13 6 5 8 V30 Q13 28 20 33 Q27 28 35 30 V8 Q27 6 20 12 V33" {...stroke} />
    ),
    swap: <Path d="M7 14 H32 L25 7 M33 26 H8 L15 33" {...stroke} />,
    trash: (
      <Path
        d="M7 11 H33 M15 11 V6 H25 V11 M10 11 L12 34 H28 L30 11 M17 18 V27 M23 18 V27"
        {...stroke}
      />
    ),
    add: <Path d="M20 7 V33 M7 20 H33" {...stroke} strokeWidth={5} />,
    mark: <Path d="M11 6 H29 V34 L20 26 L11 34 Z" {...stroke} />,
    marked: <Path d="M11 6 H29 V34 L20 26 L11 34 Z" {...stroke} fill={c} />,
    // A phone with a card on its lock screen.
    phone: <Path d="M10 4 H30 V36 H10 Z M15 17 H25 M15 23 H22" {...stroke} />,
    right: <Path d="M15 9 L26 20 L15 31" {...stroke} strokeWidth={5} />,
    down: <Path d="M9 15 L20 26 L31 15" {...stroke} strokeWidth={5} />,
    up: <Path d="M9 25 L20 14 L31 25" {...stroke} strokeWidth={5} />,
  }[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
      {draw}
    </Svg>
  );
}
