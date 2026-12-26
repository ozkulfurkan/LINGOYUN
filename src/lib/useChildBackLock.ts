import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler } from 'react-native';

import { isChildType, useActiveProfile } from '@/features/profiles';

/**
 * Android's back button and edge swipe do nothing while a child plays, except
 * on the home screen, where they leave the app as always. On iOS there is no
 * back button; the swipe is switched off in `AppStack`.
 */
export function useChildBackLock(): void {
  const profile = useActiveProfile();
  const pathname = usePathname();
  const locked = !!profile && isChildType(profile.type) && pathname !== '/';

  // Listeners added last are asked first, so this is added again on every
  // screen: it must come before the navigator's own.
  useEffect(() => {
    if (!locked) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => listener.remove();
  }, [locked, pathname]);
}
