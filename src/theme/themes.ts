import type { Theme } from './types';

// Colour values come from the approved mockups in docs/art-direction.md,
// adjusted where needed to pass the WCAG contrast checks in themes.test.ts.

/** Kids (2–7 and 7–12): "Oyun Hamuru" — clay, image first, light only. */
export const kidsTheme: Theme = {
  name: 'kids',
  mode: 'light',
  colors: {
    background: '#FFE6CF',
    backgroundAlt: '#FFD3AE',
    surface: '#FFF6EC',
    surfaceShade: '#EAD5BF',
    surfaceInverse: '#4A2C2A',
    onSurfaceInverse: '#FFF6EC',
    border: '#F2C9A5',
    text: '#4A2C2A',
    textMuted: '#765850',
    accent: '#E64570',
    accentShade: '#B8325A',
    onAccent: '#FFFFFF',
    accentText: '#B8325A',
    correct: '#4CC9A0',
    correctShade: '#2E9F7A',
    onCorrect: '#174536',
    incorrect: '#FFD2B8',
    onIncorrect: '#4A2C2A',
    highlight: '#FFE68A',
    reward: '#FFD54A',
    rewardShade: '#E0AE16',
    streak: '#E64570',
    info: '#7FC8FF',
    infoShade: '#4A9BDB',
    onInfo: '#FFFFFF',
  },
  fonts: {
    display: 'DynaPuff-Bold',
    displayItalic: 'DynaPuff-Bold',
    body: 'Baloo2-SemiBold',
    bodyMedium: 'Baloo2-Bold',
    bodyBold: 'Baloo2-ExtraBold',
  },
  text: {
    word: { fontFamily: 'DynaPuff-Bold', fontSize: 50, lineHeight: 56 },
    title: { fontFamily: 'DynaPuff-Bold', fontSize: 32, lineHeight: 38 },
    example: { fontFamily: 'Baloo2-SemiBold', fontSize: 20, lineHeight: 28 },
    body: { fontFamily: 'Baloo2-SemiBold', fontSize: 18, lineHeight: 26 },
    option: { fontFamily: 'Baloo2-ExtraBold', fontSize: 24, lineHeight: 30 },
    button: { fontFamily: 'DynaPuff-Bold', fontSize: 26, lineHeight: 32 },
    label: { fontFamily: 'Baloo2-Bold', fontSize: 15, lineHeight: 20 },
    caption: { fontFamily: 'Baloo2-SemiBold', fontSize: 14, lineHeight: 18 },
  },
  radii: { sm: 16, md: 28, lg: 40, pill: 999 },
  elevation: {
    surface: 'inset 0 -8px 0 #EAD5BF, inset 0 4px 4px #FFFFFF, 0 6px 12px rgba(74, 44, 42, 0.13)',
    accent:
      'inset 0 -8px 0 #B8325A, inset 0 4px 4px rgba(255, 255, 255, 0.5), 0 8px 14px rgba(184, 50, 90, 0.35)',
    correct:
      'inset 0 -8px 0 #2E9F7A, inset 0 4px 4px rgba(255, 255, 255, 0.55), 0 10px 18px rgba(46, 159, 122, 0.4)',
  },
  motion: {
    tap: 90,
    feedback: 300,
    celebrate: 750,
    screen: 300,
    float: 1400,
    spring: { damping: 14, stiffness: 180 },
  },
};

// Adult theme v2 (LNG-48): "Sırlı Çini" — glazed ceramic. The kids play with
// soft clay; grown-ups hold the same clay fired and glazed: a terracotta
// accent, İznik turquoise for right answers, İznik cobalt and saffron. The
// signature is the glaze lip: a thin darker edge under every raised surface
// (a slimmer, harder sibling of the kids' clay edge). See docs/art-direction.md.
const adultBase = {
  fonts: {
    display: 'BricolageGrotesque-ExtraBold',
    displayItalic: 'Fraunces-SemiBoldItalic',
    body: 'InterTight-Regular',
    bodyMedium: 'InterTight-Medium',
    bodyBold: 'InterTight-SemiBold',
  },
  text: {
    word: {
      fontFamily: 'BricolageGrotesque-ExtraBold',
      fontSize: 58,
      lineHeight: 64,
      letterSpacing: -1.5,
    },
    title: {
      fontFamily: 'BricolageGrotesque-ExtraBold',
      fontSize: 28,
      lineHeight: 34,
      letterSpacing: -0.5,
    },
    example: { fontFamily: 'Fraunces-Italic', fontSize: 19, lineHeight: 27 },
    body: { fontFamily: 'InterTight-Regular', fontSize: 16, lineHeight: 23 },
    option: { fontFamily: 'InterTight-SemiBold', fontSize: 20, lineHeight: 26 },
    // 19 px bold counts as large text, so the button pair may use AA-large (3:1).
    button: {
      fontFamily: 'BricolageGrotesque-Bold',
      fontSize: 19,
      lineHeight: 24,
      letterSpacing: 0.2,
    },
    label: {
      fontFamily: 'InterTight-SemiBold',
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 1.6,
      textTransform: 'uppercase',
    },
    caption: { fontFamily: 'InterTight-Medium', fontSize: 12, lineHeight: 16 },
  },
  // Tile corners: softer than a printed page, firmer than the kids' clay (16/28/40).
  radii: { sm: 12, md: 18, lg: 24, pill: 999 },
  motion: {
    tap: 90,
    feedback: 220,
    celebrate: 500,
    screen: 260,
    float: 1400,
    spring: { damping: 18, stiffness: 220 },
  },
} satisfies Pick<Theme, 'fonts' | 'text' | 'radii' | 'motion'>;

/** Adult light: "Sırlı Çini" by day — bisque, terracotta, İznik turquoise. */
export const adultLightTheme: Theme = {
  ...adultBase,
  name: 'adultLight',
  mode: 'light',
  colors: {
    background: '#F7EBDD',
    backgroundAlt: '#F6D3B8',
    surface: '#FFF8EF',
    surfaceShade: '#E9D3BD',
    surfaceInverse: '#1E2A55',
    onSurfaceInverse: '#FFF3E4',
    border: '#EBD6C0',
    text: '#2B1C15',
    textMuted: '#6E5547',
    accent: '#BE4A24',
    accentShade: '#8E3214',
    onAccent: '#FFF8EF',
    accentText: '#B5441F',
    correct: '#16786E',
    correctShade: '#0E5A52',
    onCorrect: '#FFF8EF',
    incorrect: '#F8D9CB',
    onIncorrect: '#2B1C15',
    highlight: '#FBE2A6',
    reward: '#E3A21F',
    rewardShade: '#B57C0B',
    streak: '#BE4A24',
    info: '#2C55B0',
    infoShade: '#1F3F88',
    onInfo: '#FFF8EF',
  },
  elevation: {
    surface:
      'inset 0 -3px 0 #E9D3BD, inset 0 1px 0 #FFFFFF, 0 8px 16px -10px rgba(110, 60, 30, 0.35)',
    accent:
      'inset 0 -4px 0 #8E3214, inset 0 2px 0 rgba(255, 255, 255, 0.28), 0 10px 18px -8px rgba(190, 74, 36, 0.5)',
    correct:
      'inset 0 -4px 0 #0E5A52, inset 0 2px 0 rgba(255, 255, 255, 0.25), 0 10px 18px -8px rgba(22, 120, 110, 0.45)',
  },
};

/** Adult dark: "Sırlı Çini" by night — cobalt glaze, coral, glowing turquoise. */
export const adultDarkTheme: Theme = {
  ...adultBase,
  name: 'adultDark',
  mode: 'dark',
  colors: {
    background: '#111A38',
    backgroundAlt: '#233468',
    surface: '#1A2550',
    surfaceShade: '#0C1430',
    surfaceInverse: '#0A1029',
    onSurfaceInverse: '#FFF3E4',
    border: '#2C3B74',
    text: '#FBF0E4',
    textMuted: '#AEB3D3',
    accent: '#FF8A5B',
    accentShade: '#D0603A',
    onAccent: '#2A1006',
    accentText: '#FF9C72',
    correct: '#4FD3C2',
    correctShade: '#2FA595',
    onCorrect: '#07211F',
    incorrect: '#3B2C55',
    onIncorrect: '#FBF0E4',
    highlight: '#3A3B7A',
    reward: '#F6C14B',
    rewardShade: '#C99418',
    streak: '#F6C14B',
    info: '#86A8FF',
    infoShade: '#5C7FD9',
    onInfo: '#0C1430',
  },
  elevation: {
    surface:
      'inset 0 -3px 0 #0C1430, inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 10px 20px -10px rgba(0, 0, 0, 0.6)',
    accent:
      'inset 0 -4px 0 #D0603A, inset 0 2px 0 rgba(255, 255, 255, 0.3), 0 10px 22px -8px rgba(255, 138, 91, 0.45)',
    correct:
      'inset 0 -4px 0 #2FA595, inset 0 2px 0 rgba(255, 255, 255, 0.3), 0 10px 22px -8px rgba(79, 211, 194, 0.4)',
  },
};

export const THEMES = [kidsTheme, adultLightTheme, adultDarkTheme] as const;
