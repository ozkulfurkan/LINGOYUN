import type { Story } from './types';

export type SentenceRef = { paragraph: number; sentence: number };

/** Sentences of a story in reading order, with where each sits. */
export function storySentences(story: Story): (SentenceRef & { target: string; native: string })[] {
  return story.paragraphs.flatMap((p, paragraph) =>
    p.map((s, sentence) => ({ paragraph, sentence, ...s })),
  );
}

type Box = { width: number; height: number };

/**
 * Where the meaning bubble goes for a tap at (x, y) on a screen of `area`:
 * above the word when there is room, else below; kept inside the edges.
 * `arrowX` is the tail's position inside the bubble.
 */
export function bubblePosition(
  tap: { x: number; y: number },
  area: Box,
  bubble: Box,
  margin: number,
  gap: number,
): { left: number; top: number; below: boolean; arrowX: number } {
  const maxLeft = Math.max(margin, area.width - bubble.width - margin);
  const left = Math.min(maxLeft, Math.max(margin, tap.x - bubble.width / 2));
  const below = tap.y - gap - bubble.height < margin;
  const top = below ? tap.y + gap : tap.y - gap - bubble.height;
  const arrowX = Math.min(bubble.width - margin, Math.max(margin, tap.x - left));
  return { left, top, below, arrowX };
}

/** Story ids read to the end, from storage; [] for anything broken. */
export function parseReadStories(raw: unknown): string[] {
  return Array.isArray(raw)
    ? [...new Set(raw.filter((x): x is string => typeof x === 'string'))]
    : [];
}

export function markRead(read: readonly string[], id: string): string[] {
  return read.includes(id) ? [...read] : [...read, id];
}

/** The sentence being read `time` seconds into a recording; `starts` ascend from 0. */
export function partAt(starts: readonly number[], time: number): number {
  let part = 0;
  // A tick early rather than late: the eye should already be there.
  while (part + 1 < starts.length && starts[part + 1] <= time + 0.1) part++;
  return part;
}
