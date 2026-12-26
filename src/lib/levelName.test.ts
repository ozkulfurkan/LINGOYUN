import i18n from '@/i18n';

import { levelName } from './levelName';

describe('levelName', () => {
  it('names kid and adult bands', async () => {
    await i18n.changeLanguage('tr');
    const t = i18n.t.bind(i18n);
    expect(levelName(t, 'L3')).toBe('Seviye 3');
    expect(levelName(t, 'B1')).toBe('B1 · Orta');
    await i18n.changeLanguage('en');
    expect(levelName(t, 'A1')).toBe('A1 · Beginner');
  });
});
