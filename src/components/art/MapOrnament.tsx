import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

import { WordPicture } from './words/WordPicture';

/** Clay pictures between the stops of the children's map. */
const KIDS = ['nature.sun', 'nature.flower', 'nature.cloud', 'animal.butterfly', 'nature.tree'];

/**
 * A small ornament of the map. Children see clay pictures; grown-ups see the
 * flowers of İznik tiles, a tulip or a carnation, in the theme's glazes.
 */
export function MapOrnament({ size, variant }: { size: number; variant: number }) {
  const { colors, name } = useTheme();
  if (name === 'kids') return <WordPicture image={KIDS[variant % KIDS.length]} size={size} />;

  const leaf = colors.correct;
  const stem = {
    stroke: leaf,
    strokeWidth: 3,
    fill: 'none',
    strokeLinecap: 'round',
  } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessible={false}>
      <Path d="M32 34 C31 44 32 52 32 61" {...stem} />
      {variant % 2 === 0 ? (
        <>
          {/* Tulip: long, pointed petals and two sickle leaves. */}
          <Path d="M31 60 C14 57 9 44 10 33 C18 40 27 47 31 60 Z" fill={leaf} />
          <Path d="M33 60 C50 57 55 44 54 33 C46 40 37 47 33 60 Z" fill={leaf} />
          <Path d="M32 36 C20 34 18 20 24 6 C27 14 31 18 32 24 Z" fill={colors.accent} />
          <Path d="M32 36 C44 34 46 20 40 6 C37 14 33 18 32 24 Z" fill={colors.accentShade} />
          <Path d="M32 37 C24 28 26 13 32 3 C38 13 40 28 32 37 Z" fill={colors.accent} />
          <Path
            d="M32 12 C30 18 30 24 32 30"
            stroke={colors.reward}
            strokeWidth={2.4}
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Carnation: a jagged fan on a cup. */}
          <Path d="M32 54 C22 54 14 48 11 40 M32 50 C42 50 50 44 53 36" {...stem} />
          <Path
            d="M32 34 L12 22 L15 17 L12 12 L19 12 L20 6 L27 9 L32 3 L37 9 L44 6 L45 12 L52 12 L49 17 L52 22 Z"
            fill={colors.info}
            stroke={colors.infoShade}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <Path
            d="M32 30 L22 15 M32 30 L32 12 M32 30 L42 15"
            stroke={colors.reward}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Ellipse cx={32} cy={33} rx={6} ry={7} fill={leaf} />
          <Circle cx={11} cy={38} r={3.4} fill={colors.accent} />
          <Circle cx={53} cy={34} r={3.4} fill={colors.accent} />
        </>
      )}
    </Svg>
  );
}
