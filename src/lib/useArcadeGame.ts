import { useState } from 'react';

import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { arcadeWords } from '@/features/games/arcade';
import { finishRound } from '@/features/games/finishRound';
import type { CourseId } from '@/features/languages';
import { canPlay } from '@/features/subscription';
import { useActiveProfile, type Profile } from '@/features/profiles';
import type { SessionReward } from '@/features/progress';
import { localDay, recordAnswer, type Grade } from '@/features/srs';
import { currentAccess } from '@/lib/purchases';
import { loadPath } from '@/storage/path';
import { loadProgress } from '@/storage/progress';
import { loadDeck, saveDeck } from '@/storage/srs';

export type ArcadePlayer = {
  profileId: string;
  nickname: string;
  courseId: CourseId;
  level: string;
  /** Words the child has reached on the path. */
  words: string[];
};

function playerOf(profile: Profile): ArcadePlayer | null {
  const level = profile.courses[profile.courseId]?.level;
  if (profile.type !== 'kid' || !level) return null;
  const themes = pathOf(content, profile.courseId, 'kid');
  return {
    profileId: profile.id,
    nickname: profile.nickname,
    courseId: profile.courseId,
    level,
    words: arcadeWords(themes, loadPath(profile)),
  };
}

/** The child playing a free game (ages 7–12), or null when this profile may not. */
export function useArcadePlayer(): ArcadePlayer | null {
  const profile = useActiveProfile();
  // Checked once on the way in, so a summary is never taken away mid-round.
  const [player] = useState(() => (profile && canPlay(currentAccess()) ? playerOf(profile) : null));
  return player;
}

/** What every free game shares: the day, gems, saving answers and the reward. */
export function useArcadeRound(player: ArcadePlayer) {
  const { profileId, courseId, level } = player;
  const [today] = useState(() => localDay(new Date()));
  const [gems, setGems] = useState(() => loadProgress(profileId).gems);
  const [result, setResult] = useState<{ reward: SessionReward; newLevel: string | null } | null>(
    null,
  );
  return {
    today,
    gems,
    result,
    /** Saves one answer; `keepDeck` leaves the review plan alone (a lucky guess proves little). */
    answer: (conceptId: string, grade: Grade, { keepDeck = false } = {}) => {
      if (!keepDeck) {
        const deck = recordAnswer(loadDeck(profileId, courseId), conceptId, grade, today);
        saveDeck(profileId, courseId, deck);
      }
      if (grade === 'good') setGems((g) => g + 1);
    },
    /** Rewards for a finished round only (docs/game-design.md). */
    finish: (grades: readonly Grade[]) =>
      setResult(finishRound({ profileId, courseId, profileType: 'kid', level, grades, today })),
  };
}
