import { wordArt } from '@/components/art/words';
import { pathOf } from '@/content';
import { content } from '@/content/bundle';

import { THEME_PICTURES } from './themePictures';

describe('theme pictures', () => {
  it.each(['adult', 'kid'] as const)('every %s theme has its own drawn picture', (type) => {
    const titles = pathOf(content, 'tr-en', type).map((t) => t.title);
    const pictures = titles.map((title) => THEME_PICTURES[title]);
    expect(titles.filter((_, i) => !wordArt(pictures[i]))).toEqual([]);
    expect(new Set(pictures).size).toBe(titles.length);
  });
});
