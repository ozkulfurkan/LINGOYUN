import i18n from '@/i18n';

import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import { renderRouter } from 'expo-router/testing-library';

import EchoScreen from '@/app/play/echo';
import FishingScreen from '@/app/play/fishing';
import OddOneOutScreen from '@/app/play/odd-one-out';
import PairsScreen from '@/app/play/pairs';
import TreasureScreen from '@/app/play/treasure';
import { content } from '@/content/bundle';
import { ECHO_END, ECHO_START } from '@/features/games/echo';
import { groupOf, ODD_LENGTH } from '@/features/games/odd-one-out';
import { PAIR_COUNT } from '@/features/games/pairs';
import { CROSSING_LENGTH } from '@/features/games/stepping-stones';
import { CHESTS_PER_ROUND } from '@/features/games/treasure';
import { addProfile, deleteProfile, profilesStore, setCourseLevel } from '@/features/profiles';
import { loadProgress } from '@/storage/progress';
import { loadDeck } from '@/storage/srs';
import { startTestTrial } from '../test-support/access';

jest.mock('expo-speech', () => ({
  speak: jest.fn((_t: string, o?: { onDone?: () => void }) => o?.onDone?.()),
  stop: jest.fn(() => Promise.resolve()),
}));

const ROUTES = {
  index: () => null,
  games: () => null,
  'play/pairs': PairsScreen,
  'play/fishing': FishingScreen,
  'play/treasure': TreasureScreen,
  'play/odd-one-out': OddOneOutScreen,
  'play/echo': EchoScreen,
};
const en = content.languages.en.words;
const tr = content.languages.tr.words;
const press = (label: string) => fireEvent.press(screen.getByLabelText(label));
const buttons = () =>
  screen.getAllByRole('button').map((b) => String(b.props.accessibilityLabel ?? ''));
const said = () => jest.mocked(Speech.speak).mock.calls.map((c) => c[0]);
/** Whether an English and a Turkish text are the same word. */
const same = (word: string, meaning: string) =>
  Object.keys(en).some((id) => en[id].text === word && tr[id]?.text === meaning);
const wait = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));

let id: string;
const open = async (game: string) => {
  await renderRouter(ROUTES, { initialUrl: `/play/${game}` });
};
const expectSummary = async (correct: number, total: number) => {
  await waitFor(() =>
    expect(screen.getByText(i18n.t('game.summary.score', { correct, total }))).toBeTruthy(),
  );
  expect(loadProgress(id).stats.sessions).toBe(1);
};

describe('five more games for ages 7–12 (LNG-55)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    jest.useFakeTimers();
    jest.mocked(Speech.speak).mockClear();
    startTestTrial();
    const added = profilesStore.update((s, d) =>
      addProfile(s, { nickname: 'Deniz', type: 'kid', courseId: 'tr-en' }, d),
    );
    if (!added.ok) throw new Error(added.error);
    id = added.value.activeId!;
    profilesStore.update((s) => setCourseLevel(s, id, 'L1'));
  });
  afterEach(() => {
    jest.useRealTimers();
    profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id));
  });

  it('pairs: cards hide what is on them; every pair found ends the round', async () => {
    await open('pairs');
    const closed = (n: number) => i18n.t('pairs.closed', { n });
    const faces: string[] = [];
    // One look at every card, two at a time.
    for (let n = 1; n <= PAIR_COUNT * 2; n++) {
      if (!screen.queryByLabelText(closed(n))) continue;
      const before = buttons();
      await press(closed(n));
      faces[n] = buttons()[before.indexOf(closed(n))];
      await wait(2000);
    }
    for (let a = 1; a <= PAIR_COUNT * 2; a++) {
      if (!screen.queryByLabelText(closed(a))) continue;
      const b = faces.findIndex((f, i) => i > 0 && f && (same(faces[a], f) || same(f, faces[a])));
      await press(closed(a));
      if (screen.queryByLabelText(closed(b))) await press(closed(b));
    }
    await wait(3000);
    await expectSummary(PAIR_COUNT, PAIR_COUNT);
    // Finding cards is memory: the review plan stays as it was.
    expect(loadDeck(id, 'tr-en')).toEqual({});
  });

  it('fishing: a wrong fish swims off, the right one is caught', async () => {
    await open('fishing');
    for (let i = 0; i < CROSSING_LENGTH; i++) {
      const word = said().at(-1)!;
      const fish = buttons().slice(2);
      const right = fish.find((f) => same(word, f))!;
      if (i === 0) {
        const wrong = fish.find((f) => f !== right)!;
        await press(wrong);
        expect(screen.getByLabelText(i18n.t('fishing.gone', { meaning: wrong }))).toBeTruthy();
        expect(screen.getByText(i18n.t('fishing.fled', { word }))).toBeTruthy();
      }
      await press(right);
      await wait(2500);
    }
    await expectSummary(CROSSING_LENGTH, CROSSING_LENGTH);
    expect(Object.keys(loadDeck(id, 'tr-en'))).toHaveLength(CROSSING_LENGTH);
  });

  it('treasure: right letters open the chest, a wrong one only says so', async () => {
    await open('treasure');
    for (let i = 0; i < CHESTS_PER_ROUND; i++) {
      const clue = screen.getByTestId('treasure-clue').props.children as string;
      const keys = buttons().filter((b) => b.length === 1);
      const word = Object.keys(tr)
        .filter((k) => tr[k].text === clue && en[k])
        .map((k) => en[k].text.toUpperCase())
        .find((w) => [...w].every((l) => keys.includes(l)))!;
      const wrong = keys.find((k) => !word.includes(k))!;
      if (i === 0) {
        await press(wrong);
        expect(screen.getByText(i18n.t('treasure.wrong', { letter: wrong }))).toBeTruthy();
      }
      for (const l of new Set(word)) await press(l);
      await wait(2500);
    }
    await expectSummary(CHESTS_PER_ROUND, CHESTS_PER_ROUND);
  });

  it('odd one out: pictures and meanings come only after the answer', async () => {
    await open('odd-one-out');
    const next = i18n.t('common.continue');
    for (let i = 0; i < ODD_LENGTH; i++) {
      const words = buttons().slice(1);
      expect(words.every((w) => !w.includes(':'))).toBe(true);
      const groups = words.map((w) =>
        Object.keys(en)
          .map((k) => (en[k].text === w ? groupOf(k) : null))
          .find(Boolean)!,
      );
      const odd = words[groups.findIndex((g) => groups.filter((x) => x === g).length === 1)];
      await press(odd);
      expect(screen.getByLabelText(new RegExp(`^${odd}: `))).toBeTruthy();
      await press(next);
    }
    await expectSummary(ODD_LENGTH, ODD_LENGTH);
  });

  it('echo: the row grows to six; a miss plays it again', async () => {
    await open('echo');
    let row = ECHO_START;
    const hear = async () => {
      jest.mocked(Speech.speak).mockClear();
      await wait(3000);
      const words = said().slice(-row);
      expect(words).toHaveLength(row);
      expect(screen.getByText(i18n.t('echo.ask'))).toBeTruthy();
      return words.map((w) => buttons().find((b) => same(w, b))!);
    };
    let cards = await hear();
    await press(cards[1]);
    expect(screen.getByText(i18n.t('echo.again'))).toBeTruthy();
    cards = await hear();
    for (; row <= ECHO_END;) {
      for (const c of cards) await press(c);
      row++;
      if (row <= ECHO_END) cards = await hear();
    }
    await wait(2000);
    await expectSummary(ECHO_END, ECHO_END);
    expect(Object.keys(loadDeck(id, 'tr-en'))).toHaveLength(ECHO_END);
  });

  it('echo: a phone without a voice still gives the child a turn', async () => {
    jest.mocked(Speech.speak).mockImplementation(() => undefined);
    await open('echo');
    await wait(7000);
    expect(screen.getByText(i18n.t('echo.ask'))).toBeTruthy();
    jest
      .mocked(Speech.speak)
      .mockImplementation((_t: string, o?: { onDone?: () => void }) => void o?.onDone?.());
  });
});
