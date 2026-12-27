import type { Theme } from '@/content';
import { wordsUpTo, type PathProgress } from '@/features/path';

/** On the very first step a game borrows the next words of the theme, or it would repeat itself. */
export const MIN_POOL = 25;

/**
 * Words the free games (LNG-53) may ask: the current theme up to the current
 * step first, then the finished themes, latest first. So the games practise
 * what the child is learning now and grow with the child.
 */
export function arcadeWords(themes: readonly Theme[], path: PathProgress): string[] {
  const done = themes
    .slice(0, path.themeIndex)
    .reverse()
    .flatMap((theme) => theme.words);
  const current = themes[path.themeIndex];
  const reached = [...new Set([...(current ? wordsUpTo(current, path.stepIndex) : []), ...done])];
  if (reached.length >= MIN_POOL || !current) return reached;
  return [...new Set([...reached, ...current.words.slice(0, MIN_POOL)])];
}
