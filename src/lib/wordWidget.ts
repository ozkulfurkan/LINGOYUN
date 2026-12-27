import { Platform } from 'react-native';

import i18n from '@/i18n';
import type { ProfilesState } from '@/features/profiles';
import { widgetCards, widgetOwner, widgetTimeline, type WidgetCard } from '@/features/saved-words';
import { loadSavedWords, loadWidgetOwner, saveWidgetOwner } from '@/storage/savedWords';
import { adultDarkTheme, adultLightTheme, type Theme } from '@/theme';
import type { WordWidgetProps } from '@/widgets/WordWidget';

import { wordCards } from './savedWords';

type NativeWidget = {
  updateSnapshot(props: WordWidgetProps): void;
  updateTimeline(entries: { date: Date; props: WordWidgetProps }[]): void;
};

/**
 * iPhone only for now: Android widgets have no timeline, so the cards would
 * not turn there; marking words and the word list work on both. Loaded lazily
 * and guarded: an app build made before the widget has no native part for it.
 */
function loadWidget(): NativeWidget | null {
  if (Platform.OS !== 'ios') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('@/widgets/WordWidget') as { default: NativeWidget }).default;
  } catch {
    return null;
  }
}

const paper = ({ colors }: Theme) => ({
  background: colors.background,
  text: colors.text,
  muted: colors.textMuted,
  accent: colors.accentText,
});

const LOOK = {
  url: 'lingoyun:///words',
  light: paper(adultLightTheme),
  dark: paper(adultDarkTheme),
};

/** Hands the widget its cards for the coming week. Never throws. */
export function refreshWordWidget({ profiles, activeId }: ProfilesState, now = Date.now()): void {
  const widget = loadWidget();
  if (!widget) return;
  try {
    const owner = widgetOwner(profiles, activeId, loadWidgetOwner());
    saveWidgetOwner(owner?.id ?? null);
    const words = owner ? wordCards(owner.courseId, loadSavedWords(owner.id, owner.courseId)) : [];
    const timeline = widgetTimeline(widgetCards(words), now);
    if (timeline.length > 0) {
      widget.updateTimeline(
        timeline.map(({ date, card }) => ({ date, props: { ...card, ...LOOK } })),
      );
      return;
    }
    const empty: WidgetCard = {
      side: 'meaning',
      word: i18n.t('words.title'),
      meaning: i18n.t('words.widget.empty'),
      sentence: '',
      native: '',
    };
    widget.updateSnapshot({ ...empty, ...LOOK });
  } catch {
    // The widget is an extra; a problem there must not reach the game.
  }
}
