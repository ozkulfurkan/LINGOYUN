import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useProfiles } from '@/features/profiles';
import { subscribeSavedWords } from '@/storage/savedWords';

import { refreshWordWidget } from './wordWidget';

/** Keeps the widget filled: at start, on return to the app, and when marks or profiles change. */
export function useWordWidget(): void {
  const profiles = useProfiles();
  useEffect(() => {
    const refresh = () => refreshWordWidget(profiles);
    refresh();
    const unsubscribe = subscribeSavedWords(refresh);
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      unsubscribe();
      app.remove();
    };
  }, [profiles]);
}
