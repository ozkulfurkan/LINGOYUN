import { Stack } from 'expo-router';

import { ThemeProvider, useTheme } from '@/theme';

function Inner() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    />
  );
}

/**
 * The free level test (LNG-52) is for grown-ups and can be opened before any
 * profile exists, so it always uses the adult theme.
 */
export default function LevelTestLayout() {
  return (
    <ThemeProvider profileType="adult">
      <Inner />
    </ThemeProvider>
  );
}
