import { Redirect } from 'expo-router';
import { useEffect, useRef, useState, type ComponentType } from 'react';

import type { Grade } from '@/features/srs';
import { useArcadePlayer, type ArcadePlayer, type useArcadeRound } from '@/lib/useArcadeGame';

import { RoundSummary } from './GameChrome';

export type ArcadeGameProps = { player: ArcadePlayer; onPlayAgain: () => void };

/** Opens a free game for a child who may play it, and a fresh one for "play again". */
export function ArcadeHost({ game: Game }: { game: ComponentType<ArcadeGameProps> }) {
  const player = useArcadePlayer();
  const [round, setRound] = useState(0);
  if (!player) return <Redirect href="/" />;
  return <Game key={round} player={player} onPlayAgain={() => setRound((n) => n + 1)} />;
}

type SummaryProps = ArcadeGameProps & {
  result: NonNullable<ReturnType<typeof useArcadeRound>['result']>;
  grades: readonly Grade[];
};

export function ArcadeSummary({ player, onPlayAgain, result, grades }: SummaryProps) {
  return (
    <RoundSummary
      nickname={player.nickname}
      reward={result.reward}
      newLevel={result.newLevel}
      correct={grades.filter((g) => g !== 'again').length}
      total={grades.length}
      onPlayAgain={onPlayAgain}
      doneTo="/games"
    />
  );
}

/** Runs the latest `then` once, `ms` after `when` turned true. */
export function useAfter(when: boolean, ms: number, then: () => void): void {
  const latest = useRef(then);
  useEffect(() => {
    latest.current = then;
  });
  useEffect(() => {
    if (!when) return;
    const timer = setTimeout(() => latest.current(), ms);
    return () => clearTimeout(timer);
  }, [when, ms]);
}
