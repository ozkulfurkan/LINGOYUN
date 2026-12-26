import { Stack } from 'expo-router';

import { AppStack } from '@/components/AppStack';

export default function OnboardingLayout() {
  return (
    <AppStack>
      {/* The profile exists by now: going back would offer to create it again. */}
      <Stack.Screen name="level" options={{ gestureEnabled: false }} />
    </AppStack>
  );
}
