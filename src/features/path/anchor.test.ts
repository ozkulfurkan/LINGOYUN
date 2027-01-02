import { pathOf, type Theme } from '@/content';
import { content } from '@/content/bundle';

import { fromStoredPath, PATH_OF_1_0, toStoredPath } from './anchor';
import type { PathProgress } from './progress';

const adult = pathOf(content, 'tr-en', 'adult');
const kid = pathOf(content, 'tr-en', 'kid');
const at = (themeIndex: number, more: Partial<PathProgress> = {}): PathProgress => ({
  themeIndex,
  stepIndex: 2,
  lastMistakes: [],
  difficulty: 2,
  perfectRun: 0,
  ...more,
});
const reload = (p: unknown) => JSON.parse(JSON.stringify(p));

describe('places on the path (LNG-67)', () => {
  it('knows every theme of version 1.0, and all of them still exist in order', () => {
    expect(PATH_OF_1_0.adult).toHaveLength(51);
    expect(PATH_OF_1_0.kid).toHaveLength(24);
    for (const [old, now] of [
      [PATH_OF_1_0.adult, adult],
      [PATH_OF_1_0.kid, kid],
    ] as const) {
      const ids = now.map((t) => t.id).filter((id) => old.includes(id));
      expect(ids).toEqual(old);
    }
  });

  it('keeps a learner of version 1.0 in the same theme and step', () => {
    PATH_OF_1_0.adult.forEach((id, index) => {
      const p = fromStoredPath(reload(at(index)), adult, PATH_OF_1_0.adult)!;
      expect(adult[p.themeIndex].id).toBe(id);
      expect(p.stepIndex).toBe(2);
    });
  });

  it('moves the bookmarks of other levels along', () => {
    const old = at(13, { bookmarks: { A1: { themeIndex: 4, stepIndex: 1 } } });
    const p = fromStoredPath(reload(old), adult, PATH_OF_1_0.adult)!;
    expect(adult[p.bookmarks!.A1.themeIndex].id).toBe(PATH_OF_1_0.adult[4]);
  });

  it('opens the new themes to a learner who had finished the old path', () => {
    const p = fromStoredPath(reload(at(51)), adult, PATH_OF_1_0.adult)!;
    expect(p.themeIndex).toBeLessThan(adult.length);
    expect(adult[p.themeIndex - 1].id).toBe(PATH_OF_1_0.adult.at(-1));
  });

  it('survives themes added later, in the middle and at the end', () => {
    const extra = (id: string) => ({ ...kid[0], id }) as Theme;
    const later = [extra('kid.new_a'), ...kid, extra('kid.new_b')];
    const here = fromStoredPath(reload(toStoredPath(at(5), kid)), later, [])!;
    expect(later[here.themeIndex].id).toBe(kid[5].id);
    const done = fromStoredPath(reload(toStoredPath(at(kid.length), kid)), later, [])!;
    expect(later[done.themeIndex].id).toBe('kid.new_b');
    const same = fromStoredPath(reload(toStoredPath(at(kid.length), kid)), kid, [])!;
    expect(same.themeIndex).toBe(kid.length);
  });

  it('rejects broken records', () => {
    expect(fromStoredPath({ themeIndex: -1 }, adult, PATH_OF_1_0.adult)).toBeNull();
  });
});
