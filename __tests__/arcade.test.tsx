import i18n from '@/i18n';

import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import { renderRouter } from 'expo-router/testing-library';

import GamesScreen from '@/app/games';
import HomeScreen from '@/app/index';
import SteppingStonesScreen from '@/app/play/stepping-stones';
import TrueFalseScreen from '@/app/play/true-false';
import WordSearchScreen from '@/app/play/word-search';
import { content } from '@/content/bundle';
import { CROSSING_LENGTH } from '@/features/games/stepping-stones';
import { TRUE_FALSE_LENGTH } from '@/features/games/true-false';
import { GRID_SIDE, occurrences } from '@/features/games/word-search';
import {
  addProfile,
  deleteProfile,
  profilesStore,
  setCourseLevel,
  type ProfileType,
} from '@/features/profiles';
import { loadProgress } from '@/storage/progress';
import { loadDeck } from '@/storage/srs';
import { clearTestAccess, startTestTrial } from '../test-support/access';

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(() => Promise.resolve()),
}));

const ROUTES = {
  index: HomeScreen,
  games: GamesScreen,
  'play/word-search': WordSearchScreen,
  'play/stepping-stones': SteppingStonesScreen,
  'play/true-false': TrueFalseScreen,
  onboarding: () => null,
  paywall: () => null,
};

const en = content.languages.en.words;
const tr = content.languages.tr.words;

function seed(type: ProfileType, level?: string): string {
  const added = profilesStore.update((s, d) =>
    addProfile(s, { nickname: 'Deniz', type, courseId: 'tr-en' }, d),
  );
  if (!added.ok) throw new Error(added.error);
  const id = added.value.activeId!;
  if (level) profilesStore.update((s) => setCourseLevel(s, id, level));
  return id;
}

const press = (label: string) => fireEvent.press(screen.getByLabelText(label));
const labels = () =>
  screen.getAllByRole('button').map((b) => String(b.props.accessibilityLabel ?? ''));
/** Every English text of the words written like this in Turkish. */
const englishOf = (turkish: string) =>
  Object.keys(tr)
    .filter((id) => tr[id].text === turkish)
    .map((id) => en[id]?.text);

describe('free games for ages 7–12 (LNG-53)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    jest.mocked(Speech.speak).mockClear();
    startTestTrial();
  });

  afterEach(() => {
    profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id));
  });

  it('opens from the home screen of a child and lists the games', async () => {
    seed('kid', 'L1');
    await renderRouter(ROUTES, { initialUrl: '/' });
    await press(`${i18n.t('arcade.open')}, ${i18n.t('arcade.home')}`);
    expect(await screen.findByText(i18n.t('arcade.intro'))).toBeTruthy();
    for (const name of [
      'Kelime avı',
      'Taştan taşa',
      'Doğru mu?',
      'Harf dizme',
      'Cümle kurma',
      'Balık tut',
      'Hazine sandığı',
      'Eşini bul',
      'Sırayı tekrarla',
      'Hangisi farklı?',
    ]) {
      expect(screen.getByText(name)).toBeTruthy();
    }
  });

  it.each([
    ['a grown-up', () => seed('adult', 'A1')],
    ['ages 2–7', () => seed('mini')],
  ])('is closed to %s', async (_who, setUp) => {
    setUp();
    await renderRouter(ROUTES, { initialUrl: '/games' });
    await waitFor(() => expect(screen.queryByText(i18n.t('arcade.intro'))).toBeNull());
  });

  it('is open without a trial or subscription: that family sees ads instead (LNG-68)', async () => {
    clearTestAccess();
    seed('kid', 'L1');
    await renderRouter(ROUTES, { initialUrl: '/games' });
    expect(await screen.findByText(i18n.t('arcade.intro'))).toBeTruthy();
  });

  it('word hunt: a wrong line asks again, the two ends of a word find it, a round pays', async () => {
    const id = seed('kid', 'L1');
    await renderRouter(ROUTES, { initialUrl: '/play/word-search' });
    const cellLabels = () => labels().filter((l) => /, satır \d, sütun \d$/.test(l));

    await press(cellLabels()[0]);
    await press(cellLabels()[1]);
    expect(screen.getByText(i18n.t('wordSearch.tryAgain'))).toBeTruthy();

    for (let board = 0; board < 2; board++) {
      const cells = cellLabels();
      expect(cells).toHaveLength(GRID_SIDE * GRID_SIDE);
      const letters = cells.map((l) => l.split(',')[0]);
      // The hidden words are the short English words whose Turkish clue is on screen.
      const hidden = Object.keys(en).filter(
        (k) =>
          tr[k] &&
          /^[a-z]{3,6}$/i.test(en[k].text) &&
          screen.queryAllByLabelText(tr[k].text).length > 0 &&
          occurrences(letters, en[k].text.toUpperCase()).length > 0,
      );
      for (const k of hidden) {
        if (screen.queryAllByLabelText(tr[k].text).length === 0) continue;
        const [line] = occurrences(letters, en[k].text.toUpperCase());
        await press(cells[line[0]]);
        await press(cells[line.at(-1)!]);
      }
      expect(screen.getByText(i18n.t('wordSearch.done'))).toBeTruthy();
      await press(i18n.t('common.continue'));
    }
    expect(screen.getByText(i18n.t('game.summary.score', { correct: 8, total: 8 }))).toBeTruthy();
    expect(Object.keys(loadDeck(id, 'tr-en'))).toHaveLength(8);
    expect(loadProgress(id).stats.sessions).toBe(1);
  });

  it('word hunt: "show me one" gives a word away and brings it back for review', async () => {
    const id = seed('kid', 'L1');
    await renderRouter(ROUTES, { initialUrl: '/play/word-search' });
    await press(i18n.t('wordSearch.show'));
    expect(Object.values(loadDeck(id, 'tr-en'))).toEqual([expect.objectContaining({ box: 0 })]);
    expect(screen.getByLabelText(/, bulundu: /)).toBeTruthy();
  });

  it('stepping stones: a wrong stone sinks, right ones lead across by themselves', async () => {
    const id = seed('kid', 'L1');
    await renderRouter(ROUTES, { initialUrl: '/play/stepping-stones' });
    const prompt = () => screen.getByTestId('stones-prompt').props.children as string;
    const stones = () => labels().filter((l) => l !== i18n.t('game.close'));
    const right = () => stones().find((l) => englishOf(prompt()).includes(l))!;

    await press(stones().find((l) => l !== right())!);
    expect(screen.getByText(i18n.t('stones.splash'))).toBeTruthy();
    for (let i = 0; i < CROSSING_LENGTH; i++) {
      const asked = prompt();
      await press(right());
      await waitFor(
        () => {
          if (screen.queryByTestId('stones-prompt')) expect(prompt()).not.toBe(asked);
        },
        { timeout: 3000 },
      );
    }
    const n = CROSSING_LENGTH;
    expect(
      await screen.findByText(i18n.t('game.summary.score', { correct: n, total: n })),
    ).toBeTruthy();
    const deck = Object.values(loadDeck(id, 'tr-en'));
    expect(deck).toHaveLength(n);
    expect(deck.filter((c) => c.box === 1)).toHaveLength(n - 1);
  }, 30_000);

  it('is it true: a miss shows the real meaning and waits; a guess leaves the deck alone', async () => {
    const id = seed('kid', 'L1');
    await renderRouter(ROUTES, { initialUrl: '/play/true-false' });
    const claim = () => {
      const [word, meaning] = String(screen.getByTestId('claim').props.accessibilityLabel).split(
        ': ',
      );
      return { word, isTrue: englishOf(meaning).includes(word) };
    };
    const say = (yes: boolean) => press(i18n.t(yes ? 'trueFalse.yes' : 'trueFalse.no'));

    const missed = claim();
    await say(!missed.isTrue);
    expect(screen.getByText(new RegExp(`^${missed.word}: .* demek$`))).toBeTruthy();
    expect(Object.values(loadDeck(id, 'tr-en'))).toHaveLength(1);
    await press(i18n.t('common.continue'));

    for (let i = 1; i < TRUE_FALSE_LENGTH; i++) {
      const { word, isTrue } = claim();
      await say(isTrue);
      await waitFor(
        () => {
          if (screen.queryByTestId('claim')) expect(claim().word).not.toBe(word);
        },
        { timeout: 3000 },
      );
    }
    const total = TRUE_FALSE_LENGTH;
    expect(
      await screen.findByText(i18n.t('game.summary.score', { correct: total - 1, total })),
    ).toBeTruthy();
    expect(Object.values(loadDeck(id, 'tr-en'))).toHaveLength(1);
  }, 30_000);
});
