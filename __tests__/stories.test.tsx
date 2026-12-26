import '@/i18n';

import { act, fireEvent, screen } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import { renderRouter } from 'expo-router/testing-library';

import HomeScreen from '@/app/index';
import StoriesScreen from '@/app/stories/index';
import StoryScreen from '@/app/stories/read';
import { findStory } from '@/content/stories';
import {
  addProfile,
  deleteProfile,
  profilesStore,
  setCourseLevel,
  type Profile,
} from '@/features/profiles';
import i18n from '@/i18n';
import { loadReadStories } from '@/storage/stories';

jest.mock('expo-speech', () => ({
  speak: jest.fn((_t: string, o?: { onDone?: () => void }) => o?.onDone?.()),
  stop: jest.fn(() => Promise.resolve()),
}));

const ROUTES = { index: HomeScreen, 'stories/index': StoriesScreen, 'stories/read': StoryScreen };
const STORY = findStory('tr-en', 'kid.tortoise_hare')!;
const flush = () => act(() => Promise.resolve());

function seedKid(): Profile {
  const added = profilesStore.update((s, d) =>
    addProfile(s, { nickname: 'Deniz', type: 'kid', courseId: 'tr-en' }, d),
  );
  if (!added.ok) throw new Error(added.error);
  const id = added.value.activeId!;
  profilesStore.update((s) => setCourseLevel(s, id, 'L1'));
  return profilesStore.getState().profiles.find((p) => p.id === id)!;
}

describe('story mode', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    jest.mocked(Speech.speak).mockClear();
  });
  afterEach(() => profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id)));

  it('lists stories by level, filtered by kind', async () => {
    seedKid();
    await renderRouter(ROUTES, { initialUrl: '/stories' });
    expect(screen.getByText('Seviye 1')).toBeTruthy();
    expect(screen.getByText(STORY.title)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Makaleler'));
    expect(screen.queryByText(STORY.title)).toBeNull();
  });

  it('reads the whole story aloud and remembers it was read', async () => {
    const profile = seedKid();
    await renderRouter(ROUTES, { initialUrl: `/stories/read?id=${STORY.id}` });
    await fireEvent.press(screen.getByLabelText('Dinle'));
    for (let i = 0; i < 40; i++) await flush();
    const spoken = jest.mocked(Speech.speak).mock.calls.map((c) => c[0]);
    expect(spoken).toEqual(STORY.paragraphs.flat().map((s) => s.target));
    expect(screen.getByText('Hikâyeyi bitirdin!')).toBeTruthy();
    expect(loadReadStories(profile.id, 'tr-en')).toEqual([STORY.id]);
  });

  it('a moving story keeps its picture in view while it is read to the end', async () => {
    seedKid();
    await renderRouter(ROUTES, { initialUrl: '/stories/read?id=kid.lion_mouse' });
    const stage = () => screen.queryByTestId('story-stage', { includeHiddenElements: true });
    expect(stage()).toBeTruthy();
    expect(screen.getAllByLabelText(i18n.t('game.close'))).toHaveLength(1);
    await fireEvent.press(screen.getByLabelText('Dinle'));
    for (let i = 0; i < 40; i++) await flush();
    expect(screen.getByText('Hikâyeyi bitirdin!')).toBeTruthy();
    expect(stage()).toBeTruthy();
  });

  it('shows a word’s meaning in a bubble', async () => {
    seedKid();
    await renderRouter(ROUTES, { initialUrl: `/stories/read?id=${STORY.id}` });
    await fireEvent.press(screen.getAllByText('rabbit')[0], {
      nativeEvent: { pageX: 100, pageY: 300 },
    });
    expect(screen.getByText('tavşan')).toBeTruthy();
  });
});
