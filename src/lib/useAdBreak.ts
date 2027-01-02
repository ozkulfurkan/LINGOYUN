import { useCallback, useEffect, useRef } from 'react';

import { useActiveProfile } from '@/features/profiles';

import { afterAd, countGame, prepareAd } from './ads';

/**
 * For the page after a finished game (LNG-68): counts the game and returns a
 * way to leave the page that shows an ad first when one is due.
 */
export function useAdBreak(): (then: () => void) => void {
  const type = useActiveProfile()?.type ?? 'mini';
  const counted = useRef(false);
  const leaving = useRef(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    countGame(type);
    void prepareAd(type);
  }, [type]);
  return useCallback(
    (then) => {
      // A second tap while the ad opens must not leave twice.
      if (leaving.current) return;
      leaving.current = true;
      afterAd(type, () => {
        leaving.current = false;
        then();
      });
    },
    [type],
  );
}
