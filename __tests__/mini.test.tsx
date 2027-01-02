import i18n from '@/i18n';

import { act, fireEvent, screen } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import { renderRouter } from 'expo-router/testing-library';

import AlbumScreen from '@/app/album';
import HomeScreen from '@/app/index';
import MiniGameScreen from '@/app/play/mini';
import TopicScreen from '@/app/topic';
import { content } from '@/content/bundle';
import { miniWorlds, SESSION_LENGTH, topicState, type MiniKind } from '@/features/games/mini';
import { addProfile, deleteProfile, profilesStore } from '@/features/profiles';
import { loadProgress, saveProgress } from '@/storage/progress';
import { loadDeck } from '@/storage/srs';
import { loadAlbum, saveAlbum } from '@/storage/stickers';
import { loadTopics, saveTopics } from '@/storage/topics';
import { clearTestAccess, startTestTrial } from '../test-support/access';

jest.mock('expo-speech', () => ({
  // Each part is over at once, so the next one is spoken.
  speak: jest.fn((_text: string, options?: { onDone?: () => void }) => options?.onDone?.()),
  stop: jest.fn(() => Promise.resolve()),
}));

const ROUTES = {
  index: HomeScreen,
  'play/mini': MiniGameScreen,
  topic: TopicScreen,
  album: AlbumScreen,
  paywall: () => null,
  'parent-gate': () => null,
};

/** A 2–7 child who has finished `done` stages of every topic; after three, every game comes up. */
function seedMini(done = 3, reads = false): string {
  const added = profilesStore.update((s, d) =>
    addProfile(s, { nickname: 'Deniz', type: 'mini', reads, courseId: 'tr-en' }, d),
  );
  if (!added.ok) throw new Error(added.error);
  const id = added.value.activeId!;
  const progress = Object.fromEntries(
    miniWorlds(content, 'tr-en').map((w) => [w.id, { done, met: [] }]),
  );
  saveTopics(id, 'tr-en', { progress, chosen: null });
  return id;
}

const card = (id: string, done = 3) =>
  i18n.t('mini.worldLabel', {
    world: i18n.t(`mini.worlds.${id}` as 'mini.worlds.animals'),
    done,
    total: 4,
  });
const stageLabel = (n: 1 | 2 | 3 | 4) =>
  i18n.t('mini.stageLabel', { n, name: i18n.t(`mini.stages.${n}`) });

const spoken = () => jest.mocked(Speech.speak).mock.calls.map((c) => c[0]);
const lastSpoken = () => spoken().at(-1) ?? '';

/** The Turkish label of the picture whose English word was just said. */
function labelOf(word: string): string {
  const en = content.languages.en.words;
  const tr = content.languages.tr.words;
  const hits = Object.keys(en)
    .filter((id) => en[id].text === word && tr[id])
    .map((id) => tr[id].text)
    .filter((label) => screen.queryAllByLabelText(label).length > 0);
  if (hits.length === 0) throw new Error(`no picture for ${word}`);
  return hits[0];
}

async function press(label: string) {
  await fireEvent.press(screen.getAllByLabelText(label)[0]);
}

/** Finds the pairs by turning cards, remembering what each one said. */
async function solveMemory() {
  const known = new Map<number, string>();
  const matched = new Set<number>();
  let open: number[] = [];
  const flip = async (i: number) => {
    await press(i18n.t('mini.cardBack', { n: i + 1 }));
    known.set(i, lastSpoken());
  };
  const tryPair = async (a: number, b: number) => {
    await flip(a);
    await flip(b);
    if (known.get(a) === known.get(b)) {
      matched.add(a).add(b);
      open = [];
    } else open = [a, b];
  };
  for (let guard = 0; matched.size < 6 && guard < 20; guard++) {
    const left = [0, 1, 2, 3, 4, 5].filter((i) => !matched.has(i));
    const pair = left.flatMap((a) =>
      left
        .filter((b) => b !== a && known.has(a) && known.get(a) === known.get(b))
        .map((b) => [a, b]),
    )[0];
    if (pair) {
      // Turn the closed one first: that tap also closes a shown mismatch.
      const [a, b] = open.includes(pair[0]) ? [pair[1], pair[0]] : pair;
      await tryPair(a, b);
      continue;
    }
    const unknown = left.filter((i) => !known.has(i) && !open.includes(i));
    const a = unknown[0];
    await flip(a);
    open = [a];
    const partner = left.find((i) => i !== a && known.get(i) === known.get(a));
    const b = partner ?? left.find((i) => i !== a && !known.has(i))!;
    await flip(b);
    if (known.get(a) === known.get(b)) {
      matched.add(a).add(b);
      open = [];
    } else open = [a, b];
  }
}

/** The asked concept of a "find the word" activity, or null if none is showing. */
function readTarget(): string | null {
  const view = screen.queryByTestId(/^read-target:/);
  return view ? String(view.props.testID).slice('read-target:'.length) : null;
}

const englishWord = (id: string) => content.languages.en.words[id].text;

/** The game on screen right now. */
function kindNow(): MiniKind {
  const id = String(screen.getByTestId(/^activity:/).props.testID);
  return id.slice('activity:'.length) as MiniKind;
}

/** Rubs the steamed-up window clear the screen-reader way: a row per press. */
async function wipeWindow() {
  for (let i = 0; i < 3; i++) {
    await fireEvent(screen.getByTestId('fog-window'), 'accessibilityAction', {
      nativeEvent: { actionName: 'activate' },
    });
  }
}

async function solveJigsaw() {
  for (const n of [1, 2, 3, 4]) {
    await press(i18n.t('mini.jigsawPiece', { n }));
    await press(i18n.t('mini.jigsawPlace', { n }));
  }
}

/** Labels of the picture buttons on screen, without the page's own buttons. */
function pictureLabels(): string[] {
  const chrome = [
    i18n.t('mini.exit'),
    i18n.t('mini.replay'),
    i18n.t('mini.next'),
    i18n.t('mini.missingBush'),
  ];
  return screen
    .getAllByRole('button')
    .map((b) => b.props.accessibilityLabel as string)
    .filter((l) => l && !chrome.includes(l));
}

/** Looks at the three pictures, waits for the bush; gives the label of the one that hid. */
async function lookAndHide(): Promise<string> {
  const shown = pictureLabels();
  for (const label of shown) await press(label);
  await screen.findByTestId('missing-ask', {}, { timeout: 3000 });
  // The two left stay on top, so only the hidden one appears once.
  const now = pictureLabels();
  return shown.find((l) => now.filter((x) => x === l).length === 1 && !stillShown(l))!;
}

/** True when a picture still stands in the top row (disabled there). */
function stillShown(label: string): boolean {
  return screen
    .getAllByLabelText(label)
    .some((el) => el.props.accessibilityState?.disabled === true);
}

/** The words of the train that were just said, in order. */
function trainWords(): string[] {
  const words = Object.values(content.languages.en.words).map((w) => w.text);
  const all = spoken();
  let from = all.length;
  while (from > 0 && words.includes(all[from - 1])) from -= 1;
  return all.slice(from);
}

const tile = (letter: string) => i18n.t('letters.tile', { letter });

/** Taps a tile with this letter that is still on the table. */
async function pressFreeTile(letter: string) {
  const free = screen
    .getAllByLabelText(tile(letter))
    .find((el) => !el.props.accessibilityState?.disabled)!;
  await fireEvent.press(free);
}

/** Every text on screen but numbers (the gem count). */
function writtenTexts(): string[] {
  return screen
    .queryAllByText(/\p{L}/u)
    .map((el) => String(el.props.children))
    .filter(Boolean);
}

/** Plays whatever activity is showing, answering right the first time. */
async function solve() {
  switch (kindNow()) {
    case 'memory':
      return solveMemory();
    case 'read': {
      // First tap reads the word out, the second answers.
      const word = englishWord(readTarget()!);
      await press(word);
      return press(word);
    }
    case 'letter': {
      const id = String(screen.getByTestId(/^letter:/).props.testID);
      return press(tile(id.slice('letter:'.length)));
    }
    case 'spell': {
      const id = String(screen.getByTestId(/^spell:/).props.testID);
      for (const letter of id.slice('spell:'.length)) await pressFreeTile(letter);
      return;
    }
    case 'fog':
      return wipeWindow();
    case 'jigsaw':
      return solveJigsaw();
    case 'missing':
      return press(await lookAndHide());
    case 'train':
      for (const word of trainWords().slice(-2)) await press(labelOf(word));
      return;
    default: {
      // The last match: in "find the shadow" the picture asked is shown on top too.
      const matches = screen.getAllByLabelText(labelOf(lastSpoken()));
      await fireEvent.press(matches[matches.length - 1]);
    }
  }
}

async function playActivity() {
  await solve();
  await press(i18n.t('mini.next'));
}

/** Plays on until this game comes up (every game does, in an order that changes). */
async function playUntil(kind: MiniKind) {
  while (kindNow() !== kind) await playActivity();
}

describe('ages 2–7: picture topics (LNG-33, LNG-58)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    jest.mocked(Speech.speak).mockClear();
  });

  afterEach(() => {
    profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id));
  });

  it('shows the first four topics with their stars and greets the child out loud', async () => {
    startTestTrial();
    seedMini(0);
    await renderRouter(ROUTES, { initialUrl: '/' });
    for (const id of ['colors', 'numbers', 'animals', 'produce'])
      expect(await screen.findByLabelText(card(id, 0))).toBeTruthy();
    expect(screen.queryByLabelText(card('body', 0))).toBeNull();
    // Not written: the child cannot read. The recording says it without the name.
    expect(screen.getByLabelText('Merhaba Deniz! Hangi dünyaya gidelim?')).toBeTruthy();
    expect(spoken()).toContain('Merhaba! Hangi dünyaya gidelim?');
  });

  it('a topic shows four stages: the next one opens, later ones are locked', async () => {
    startTestTrial();
    seedMini(1);
    await renderRouter(ROUTES, { initialUrl: '/' });
    await press(card('animals', 1));
    expect(spoken()).toContain('Hayvanlar');
    expect(screen.getByLabelText(`${stageLabel(1)}, tamamlandı`)).toBeTruthy();
    await press(`${stageLabel(3)}, kilitli`);
    expect(screen).toHavePathname('/topic');
    await press(stageLabel(2));
    expect(screen).toHavePathname('/play/mini');
    expect(spoken()).toContain('Hangisi?');
    const word = lastSpoken();
    expect(screen.getByLabelText(labelOf(word))).toBeTruthy();
    expect(screen.queryByLabelText(i18n.t('mini.next'))).toBeNull();
  });

  it('finishing a stage gives a star and goes on to the next one', async () => {
    startTestTrial();
    const id = seedMini(0);
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=numbers&stage=1' });
    for (let i = 0; i < SESSION_LENGTH; i++) await playActivity();
    expect(await screen.findByLabelText(i18n.t('mini.stageFinished'))).toBeTruthy();
    expect(topicState(loadTopics(id, 'tr-en'), 'numbers').done).toBe(1);
    await press(i18n.t('mini.nextStage'));
    expect(kindNow()).toBe('listen');
    // The words of the first stage are 1–5; the second brings 6–10.
    const numbers = miniWorlds(content, 'tr-en').find((w) => w.id === 'numbers')!;
    expect(numbers.stages[1].map(englishWord)).toContain(lastSpoken());
  });

  it('a stage that is not open yet starts the one the child has reached', async () => {
    startTestTrial();
    const id = seedMini(0);
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=numbers&stage=4' });
    for (let i = 0; i < SESSION_LENGTH; i++) await playActivity();
    expect(topicState(loadTopics(id, 'tr-en'), 'numbers').done).toBe(1);
  });

  it('a wrong picture asks again without ending anything; the right one moves on', async () => {
    startTestTrial();
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=food' });
    const right = labelOf(lastSpoken());
    const wrong = screen
      .getAllByRole('button')
      .map((b) => b.props.accessibilityLabel as string | undefined)
      .find((l) => l && l !== right && l !== i18n.t('mini.exit') && l !== i18n.t('mini.replay'))!;
    await press(wrong);
    expect(lastSpoken()).not.toBe('Aferin!');
    expect(spoken()).toContain('Hadi bir daha!');
    expect(screen.queryByLabelText(i18n.t('mini.next'))).toBeNull();
    await press(right);
    expect(spoken()).toContain('Aferin!');
    expect(screen.getByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });

  it('plays a whole session: words go into the deck, the session counts', async () => {
    startTestTrial();
    const id = seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    for (let i = 0; i < SESSION_LENGTH; i++) await playActivity();
    expect(await screen.findByLabelText(i18n.t('mini.done'))).toBeTruthy();
    expect(spoken()).toContain(i18n.t('mini.done'));
    expect(loadProgress(id).stats.sessions).toBe(1);
    expect(Object.keys(loadDeck(id, 'tr-en')).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(i18n.t('mini.again'))).toBeTruthy();
    // Each instruction once per session; later activities only say the word.
    for (const key of ['mini.basket', 'mini.memory'] as const) {
      expect(spoken().filter((text) => text === i18n.t(key))).toHaveLength(1);
    }
    // Every game asks its own question, recorded or not (BUG-2).
    expect(spoken().filter((text) => text === i18n.t('mini.listen'))).toHaveLength(1);
    for (const key of ['mini.fog', 'mini.jigsaw', 'mini.missing', 'mini.train'] as const) {
      expect(spoken()).toContain(i18n.t(key));
    }
  });

  it('find the word: a tap reads a word, a second tap answers; a miss never says the answer', async () => {
    startTestTrial();
    seedMini(3, true);
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    await playUntil('read');
    const target = readTarget()!;
    expect(spoken()).toContain(i18n.t('mini.read'));
    const other = screen
      .getAllByRole('button')
      .map((b) => b.props.accessibilityLabel as string)
      .find((label) => label && label !== englishWord(target) && /^[a-z ]+$/i.test(label))!;

    jest.mocked(Speech.speak).mockClear();
    await press(other);
    expect(spoken()).toEqual([other]);
    expect(screen.queryByLabelText(i18n.t('mini.next'))).toBeNull();

    await press(other);
    expect(spoken()).toContain(i18n.t('mini.tryAgain'));
    expect(spoken()).not.toContain(englishWord(target));

    await press(englishWord(target));
    expect(screen.queryByLabelText(i18n.t('mini.next'))).toBeNull();
    await press(englishWord(target));
    expect(spoken()).toContain(i18n.t('mini.right'));
    expect(await screen.findByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });

  it('the first session is free; then a grown-up sees the plans', async () => {
    clearTestAccess();
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/' });
    await press(card('animals'));
    await press(stageLabel(4));
    for (let i = 0; i < SESSION_LENGTH; i++) await playActivity();
    expect(await screen.findByLabelText(i18n.t('lock.parent'))).toBeTruthy();
    expect(screen.queryByLabelText(i18n.t('mini.again'))).toBeNull();
    await press(i18n.t('mini.home'));
    expect(await screen.findByText(i18n.t('lock.notStartedTitle'))).toBeTruthy();
  });

  it('one tap on exit does nothing; holding it goes home', async () => {
    startTestTrial();
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=home' });
    const exit = screen.getByLabelText(i18n.t('mini.exit'));
    await fireEvent.press(exit);
    expect(screen.getByLabelText(i18n.t('mini.replay'))).toBeTruthy();
    await act(async () => {
      fireEvent(exit, 'longPress');
    });
    expect(await screen.findByLabelText(card('animals'))).toBeTruthy();
  });

  it('a finished session sticks new stickers in the album and shows them', async () => {
    startTestTrial();
    const id = seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=food' });
    for (let i = 0; i < SESSION_LENGTH; i++) await playActivity();
    const owned = Object.keys(loadAlbum(id).owned);
    // Every activity was answered right the first time: two stickers plus one.
    expect(owned).toHaveLength(3);
    const tr = content.languages.tr.words;
    for (const concept of owned) expect(screen.getByLabelText(tr[concept].text)).toBeTruthy();
    expect(spoken()).toContain('3 yeni çıkartma!');
  });

  it('the album opens from home on the first page with stickers; a sticker says its word', async () => {
    startTestTrial();
    const id = seedMini();
    saveAlbum(id, { owned: { 'animal.cat': 1, 'animal.dog': 1 } });
    await renderRouter(ROUTES, { initialUrl: '/' });
    await press(i18n.t('mini.album'));
    expect(spoken()).toContain(i18n.t('mini.albumHello'));
    const tr = content.languages.tr.words;
    expect(screen.getByLabelText(tr['animal.cat'].text)).toBeTruthy();
    expect(screen.getAllByLabelText(i18n.t('mini.emptySlot'))).toHaveLength(48);
    await press(tr['animal.dog'].text);
    expect(lastSpoken()).toBe(content.languages.en.words['animal.dog'].text);

    // Pages of topics that are not open yet stay out of the album.
    const page = (name: string) => i18n.t('mini.pageLabel', { world: name, count: 0 });
    expect(screen.queryByLabelText(page(i18n.t('mini.worlds.food')))).toBeNull();
    await press(page(i18n.t('mini.worlds.numbers')));
    expect(screen.getAllByLabelText(i18n.t('mini.emptySlot'))).toHaveLength(20);
  });

  it('a full page cheers', async () => {
    startTestTrial();
    const id = seedMini();
    const unit = content.courses[0].units.find((u) => u.id === 'mini.nature')!;
    saveAlbum(id, { owned: Object.fromEntries(unit.concepts.map((c) => [c, 1])) });
    await renderRouter(ROUTES, { initialUrl: '/album?world=nature' });
    expect(screen.getByLabelText(i18n.t('mini.pageFull'))).toBeTruthy();
    expect(screen.queryByLabelText(i18n.t('mini.emptySlot'))).toBeNull();
  });

  it('find the shadow: the picture on top, three shadows below; the right one shows its picture', async () => {
    startTestTrial();
    const id = seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    await playUntil('shadow');
    const word = lastSpoken();
    const label = labelOf(word);
    // The asked picture on top (disabled) and its shadow among the options.
    expect(screen.getAllByLabelText(label)).toHaveLength(2);
    const deckBefore = loadDeck(id, 'tr-en');
    const matches = screen.getAllByLabelText(label);
    await fireEvent.press(matches[1]);
    expect(spoken()).toContain(i18n.t('mini.right'));
    // Matching a shape does not count as knowing the word.
    expect(loadDeck(id, 'tr-en')).toEqual(deckBefore);
    expect(screen.getByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });

  it('pop the balloon: hear a word, a wrong balloon asks again, the right one pops', async () => {
    startTestTrial();
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=food' });
    await playUntil('balloon');
    const right = labelOf(lastSpoken());
    const wrong = screen
      .getAllByRole('button')
      .map((b) => b.props.accessibilityLabel as string | undefined)
      .find((l) => l && l !== right && l !== i18n.t('mini.exit') && l !== i18n.t('mini.replay'))!;
    await press(wrong);
    expect(spoken()).toContain(i18n.t('mini.tryAgain'));
    await press(right);
    expect(spoken()).toContain(i18n.t('mini.right'));
    expect(screen.getByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });

  it('wipe the window: a hand shows how, the picture says its word once it is clear', async () => {
    startTestTrial();
    const id = seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    await playUntil('fog');
    const deckBefore = loadDeck(id, 'tr-en');
    expect(screen.getByTestId('hand-hint', { includeHiddenElements: true })).toBeTruthy();
    await wipeWindow();
    expect(spoken()).toContain(i18n.t('mini.right'));
    expect(screen.getByLabelText(labelOf(lastSpoken()))).toBeTruthy();
    expect(screen.queryByTestId('hand-hint', { includeHiddenElements: true })).toBeNull();
    // Rubbing does not prove the word is known.
    expect(loadDeck(id, 'tr-en')).toEqual(deckBefore);
    expect(screen.getByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });

  it('jigsaw: a piece in the wrong place waits, four right ones finish the picture', async () => {
    startTestTrial();
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    await playUntil('jigsaw');
    await press(i18n.t('mini.jigsawPiece', { n: 1 }));
    await press(i18n.t('mini.jigsawPlace', { n: 4 }));
    expect(screen.getByLabelText(i18n.t('mini.jigsawPiece', { n: 1 }))).toBeTruthy();
    expect(screen.queryByLabelText(i18n.t('mini.next'))).toBeNull();
    await solveJigsaw();
    expect(spoken()).toContain(i18n.t('mini.right'));
    expect(screen.getByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });

  it('who is hiding: pictures say their words, one hides; a miss never names it', async () => {
    startTestTrial();
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    await playUntil('missing');
    expect(screen.getByTestId('missing-look')).toBeTruthy();
    const right = await lookAndHide();
    expect(screen.getByLabelText(i18n.t('mini.missingBush'))).toBeTruthy();
    expect(spoken()).toContain(i18n.t('mini.missing'));
    expect(screen.getAllByLabelText(right)).toHaveLength(1);

    // Forgotten who hid: the bush moves aside for a moment, then comes back.
    const bushBack = () =>
      screen.findByLabelText(i18n.t('mini.missingBush'), {}, { timeout: 3000 });
    await press(i18n.t('mini.missingBush'));
    expect(screen.getAllByLabelText(right)).toHaveLength(2);
    await bushBack();
    jest.mocked(Speech.speak).mockClear();
    await press(i18n.t('mini.replay'));
    expect(spoken()).toEqual([i18n.t('mini.missing')]);
    expect(screen.getAllByLabelText(right)).toHaveLength(2);
    await bushBack();

    const wrong = pictureLabels().find((l) => l !== right && !stillShown(l))!;
    jest.mocked(Speech.speak).mockClear();
    await press(wrong);
    expect(spoken()).toEqual([i18n.t('mini.tryAgain')]);
    // A miss shows who is there once more.
    expect(screen.getAllByLabelText(right)).toHaveLength(2);
    await bushBack();
    await press(right);
    expect(spoken()).toContain(i18n.t('mini.right'));
    expect(labelOf(lastSpoken())).toBe(right);
    expect(screen.queryByLabelText(i18n.t('mini.missingBush'))).toBeNull();
  });

  it('word train: a picture out of turn waits; the order that was said fills the wagons', async () => {
    startTestTrial();
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    await playUntil('train');
    const [first, second] = trainWords().slice(-2);
    await press(labelOf(second));
    expect(lastSpoken()).toBe(first);
    expect(screen.getByLabelText(i18n.t('mini.trainLabel', { count: 0, total: 2 }))).toBeTruthy();
    await press(labelOf(first));
    expect(lastSpoken()).toBe(second);
    await press(labelOf(second));
    expect(screen.getByLabelText(i18n.t('mini.trainLabel', { count: 2, total: 2 }))).toBeTruthy();
    expect(spoken()).toContain(i18n.t('mini.right'));
    expect(screen.getByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });

  it('after the free session a locked family cannot open a world directly', async () => {
    clearTestAccess();
    const id = seedMini();
    saveProgress(id, { ...loadProgress(id), stats: { ...loadProgress(id).stats, sessions: 1 } });
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    expect(await screen.findByText(i18n.t('lock.notStartedTitle'))).toBeTruthy();
  });
});

describe('by how far a child reads (LNG-60, LNG-61)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    jest.mocked(Speech.speak).mockClear();
    startTestTrial();
  });

  afterEach(() => {
    profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id));
  });

  it('not reading yet: nothing is written on any screen of a whole session', async () => {
    seedMini();
    await renderRouter(ROUTES, { initialUrl: '/' });
    expect(writtenTexts()).toEqual([]);
    await press(card('animals'));
    expect(writtenTexts()).toEqual([]);
    await press(stageLabel(4));
    for (let i = 0; i < SESSION_LENGTH; i++) {
      expect(['read', 'letter', 'spell']).not.toContain(kindNow());
      await solve();
      expect(writtenTexts()).toEqual([]);
      await press(i18n.t('mini.next'));
    }
    expect(await screen.findByLabelText(i18n.t('mini.again'))).toBeTruthy();
    expect(writtenTexts()).toEqual([]);
  });

  it.each([1, 2, 3, 4])(
    'starting to read: stage %d plays through with written words',
    async (n) => {
      const id = seedMini(n - 1, true);
      await renderRouter(ROUTES, { initialUrl: `/play/mini?world=animals&stage=${n}` });
      const kinds: MiniKind[] = [];
      for (let i = 0; i < SESSION_LENGTH; i++) {
        kinds.push(kindNow());
        await solve();
        if (['fog', 'jigsaw', 'balloon', 'basket', 'missing', 'train'].includes(kindNow())) {
          expect(screen.getByTestId('written-words')).toBeTruthy();
        }
        await press(i18n.t('mini.next'));
      }
      expect(kinds).toContain('letter');
      expect(kinds).toContain('read');
      expect(await screen.findByText(i18n.t('mini.done'))).toBeTruthy();
      expect(loadProgress(id).stats.sessions).toBe(1);
    },
  );

  it('a wrong letter asks again and says the word; the right one completes it', async () => {
    seedMini(3, true);
    await renderRouter(ROUTES, { initialUrl: '/play/mini?world=animals' });
    await playUntil('letter');
    const right = String(screen.getByTestId(/^letter:/).props.testID).slice('letter:'.length);
    const prefix = tile('');
    const wrong = screen
      .getAllByRole('button')
      .map((b) => String(b.props.accessibilityLabel))
      .find((l) => l.includes(prefix.trim()) && l !== tile(right))!;
    await press(wrong);
    expect(spoken()).toContain(i18n.t('mini.tryAgain'));
    expect(screen.queryByLabelText(i18n.t('mini.next'))).toBeNull();
    await press(tile(right));
    expect(screen.getByLabelText(i18n.t('mini.next'))).toBeTruthy();
  });
});
