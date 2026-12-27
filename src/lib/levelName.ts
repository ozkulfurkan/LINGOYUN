import type { useTranslation } from 'react-i18next';

type T = ReturnType<typeof useTranslation>['t'];

/** For a small button: adults "B1", kids "3". */
export function shortLevelName(band: string): string {
  return band.replace(/^L(?=\d)/, '');
}

/**
 * A level as learners read it: adults "B1 · Orta", kids "Seviye 3". Kid bands
 * are "L<n>"; adult bands use the CEFR name from src/i18n (levels.cefr.*).
 */
export function levelName(t: T, band: string): string {
  const kid = /^L(\d+)$/.exec(band);
  if (kid) return t('levels.numbered', { number: Number(kid[1]) });
  return t('levels.named', { band, name: t(`levels.cefr.${band}` as 'levels.cefr.A1') });
}
