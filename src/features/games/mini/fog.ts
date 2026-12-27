/** "Wipe the window": a picture behind a grid of fog patches; rubbing clears them. */

/** Patches along each side of the window. */
export const FOG_SIDE = 4;
/** Clearing this many is enough: small hands never have to hunt for the last corner. */
export const FOG_ENOUGH = 12;

/** The patch under a point of the window (its own coordinates), or null outside it. */
export function patchAt(x: number, y: number, size: number): number | null {
  if (x < 0 || y < 0 || x >= size || y >= size) return null;
  const cell = size / FOG_SIDE;
  return Math.floor(y / cell) * FOG_SIDE + Math.floor(x / cell);
}

export function wipePatch(cleared: readonly number[], patch: number | null): readonly number[] {
  return patch === null || cleared.includes(patch) ? cleared : [...cleared, patch];
}

/** Clears the next row: one press of a screen-reader user, who cannot rub. */
export function wipeRow(cleared: readonly number[]): readonly number[] {
  const all = Array.from({ length: FOG_SIDE * FOG_SIDE }, (_, i) => i);
  return [...cleared, ...all.filter((i) => !cleared.includes(i)).slice(0, FOG_SIDE)];
}

export function isWiped(cleared: readonly number[]): boolean {
  return cleared.length >= FOG_ENOUGH;
}
