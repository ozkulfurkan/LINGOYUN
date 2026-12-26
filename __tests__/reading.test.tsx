import '@/i18n';

import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import CartoonScreen from '@/app/cartoon';
import CartoonsScreen from '@/app/cartoons';
import ChildReadingScreen from '@/app/child-reading';
import SettingsScreen from '@/app/settings';
import { findStory, storiesFor } from '@/content/stories';
import { closeGate, markGatePassed } from '@/features/parental-gate';
import { addProfile, deleteProfile, profilesStore, readingStage } from '@/features/profiles';
import { storySentences } from '@/features/stories';
import i18n from '@/i18n';
import { narrate, stopSpeaking } from '@/lib/speech';
import { saveProgress, loadProgress } from '@/storage/progress';
import { loadReadStories } from '@/storage/stories';
import { clearTestAccess, startTestTrial } from '../test-support/access';

jest.mock('@/lib/speech', () => ({
  ...jest.requireActual('@/lib/speech'),
  narrate: jest.fn(),
  speakSequence: jest.fn(),
  stopSpeaking: jest.fn(),
}));

const ROUTES = {
  index: () => null,
  settings: SettingsScreen,
  'child-reading': ChildReadingScreen,
  cartoons: CartoonsScreen,
  cartoon: CartoonScreen,
  'parent-gate': () => null,
};
const LION = findStory('tr-en', 'kid.lion_mouse')!;

function seed(reads: boolean): string {
  const added = profilesStore.update((s, d) =>
    addProfile(s, { nickname: 'Deniz', type: 'mini', reads, courseId: 'tr-en' }, d),
  );
  if (!added.ok) throw new Error(added.error);
  return added.value.activeId!;
}

const press = (label: string | RegExp) => fireEvent.press(screen.getByLabelText(label));
const lastNarration = () => jest.mocked(narrate).mock.calls.at(-1)![1]!;

beforeEach(async () => {
  await i18n.changeLanguage('tr');
  jest.clearAllMocks();
  startTestTrial();
});
afterEach(() => {
  closeGate();
  profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id));
});

describe('a grown-up says how far a child reads (LNG-60)', () => {
  it('opens from settings and changes the stage at once', async () => {
    seed(false);
    markGatePassed();
    await renderRouter(ROUTES, { initialUrl: '/settings' });
    expect(screen.getByText(/^Henüz okumuyor/)).toBeTruthy();
    await press('Okuma durumu: Deniz');
    await press(/^Okumaya yeni başladı/);
    expect(readingStage(profilesStore.getState().profiles[0])).toBe('starting');
    await press(/^Rahat okuyor/);
    expect(profilesStore.getState().profiles[0].type).toBe('kid');
    await press('Ayarlara dön');
    expect(screen.getByText(/^Rahat okuyor/)).toBeTruthy();
  });

  it('is behind the parental gate', async () => {
    const id = seed(false);
    await renderRouter(ROUTES, { initialUrl: `/child-reading?profile=${id}` });
    expect(screen).toHavePathname('/parent-gate');
  });
});

describe('cartoons (LNG-60)', () => {
  it('shows every moving story as a picture, without a word', async () => {
    seed(false);
    await renderRouter(ROUTES, { initialUrl: '/cartoons' });
    for (const story of storiesFor('tr-en', 'kid')) {
      expect(screen.getByLabelText(story.nativeTitle)).toBeTruthy();
      expect(screen.queryByText(story.title)).toBeNull();
    }
  });

  it('starts by itself, pauses where it is, and gets a star at the end', async () => {
    const id = seed(false);
    await renderRouter(ROUTES, { initialUrl: '/cartoons' });
    await press(LION.nativeTitle);
    expect(lastNarration().from).toBe(0);
    await act(async () => lastNarration().onPart!(2));
    expect(screen.queryByText(storySentences(LION)[2].target)).toBeNull();
    // Going on to the next sentence never starts the story again.
    expect(narrate).toHaveBeenCalledTimes(1);
    await press('Durdur');
    expect(stopSpeaking).toHaveBeenCalled();
    await press('Devam et');
    expect(lastNarration().from).toBe(2);

    await act(async () => lastNarration().onDone!());
    expect(loadReadStories(id, 'tr-en')).toEqual([LION.id]);
    expect(screen.getByLabelText('Baştan izle')).toBeTruthy();
    await press('Başka çizgi film');
    expect(screen).toHavePathname('/cartoons');
    expect(screen.getByLabelText(`${LION.nativeTitle}, izlendi`)).toBeTruthy();
  });

  it('writes the sentence being read for a child who starts to read', async () => {
    seed(true);
    await renderRouter(ROUTES, { initialUrl: `/cartoon?id=${LION.id}` });
    await act(async () => lastNarration().onPart!(1));
    expect(screen.getByText(storySentences(LION)[1].target)).toBeTruthy();
  });

  it('needs the trial or a subscription after the free session, like the games', async () => {
    const id = seed(false);
    clearTestAccess();
    const progress = loadProgress(id);
    saveProgress(id, { ...progress, stats: { ...progress.stats, sessions: 1 } });
    await renderRouter(ROUTES, { initialUrl: `/cartoon?id=${LION.id}` });
    expect(screen).toHavePathname('/');
    expect(narrate).not.toHaveBeenCalled();
  });
});
