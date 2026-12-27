import { Stack } from 'expo-router';

import { isChildType, useActiveProfile } from '@/features/profiles';
import { useTheme } from '@/theme';

/**
 * The stack every group of screens uses. While a child plays, swiping from the
 * edge does not go back (iOS): small hands do it by accident and lose their
 * game. Every screen has its own way out. Android's back gesture is handled
 * by `useChildBackLock`.
 */
export function AppStack({ children }: { children?: React.ReactNode }) {
  const { colors } = useTheme();
  const profile = useActiveProfile();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        gestureEnabled: !(profile && isChildType(profile.type)),
      }}
    >
      {children}
    </Stack>
  );
}
