import i18n from '@/i18n';

import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import StepScreen from '@/app/play/step';
import ThemeScreen from '@/app/play/theme';
import StoryScreen from '@/app/stories/read';
import WordsScreen from '@/app/words';
import {
  addProfile,
  deleteProfile,
  profilesStore,
  setCourseLevel,
  type Profile,
  type ProfileType,
} from '@/features/profiles';
import { storyWord } from '@/lib/savedWords';
import { refreshWordWidget } from '@/lib/wordWidget';
import { loadSavedWords, loadWidgetOwner, saveSavedWords } from '@/storage/savedWords';

import { startTestTrial } from '../test-support/access';

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));

const mockTimeline = jest.fn();
const mockSnapshot = jest.fn();
jest.mock('@/widgets/WordWidget', () => ({
  __esModule: true,
  default: {
    updateTimeline: (entries: unknown) => mockTimeline(entries),
    updateSnapshot: (props: unknown) => mockSnapshot(props),
  },
}));

const ROUTES = {
  index: () => null,
  words: WordsScreen,
  'play/theme': ThemeScreen,
  'play/step': StepScreen,
  'stories/read': StoryScreen,
};

function seed(type: ProfileType, level: string): Profile {
  const added = profilesStore.update((s, d) =>
    addProfile(s, { nickname: type, type, courseId: 'tr-en' }, d),
  );
  if (!added.ok) throw new Error(added.error);
  const id = added.value.activeId!;
  profilesStore.update((s) => setCourseLevel(s, id, level));
  return profilesStore.getState().profiles.find((p) => p.id === id)!;
}

const saved = (p: Profile) => loadSavedWords(p.id, 'tr-en');

beforeEach(async () => {
  await i18n.changeLanguage('tr');
  startTestTrial();
  jest.clearAllMocks();
});
afterEach(() => profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id)));

it('marks a word on the theme page; it shows up in "My words" and can be put back', async () => {
  const profile = seed('adult', 'A1');
  await renderRouter(ROUTES, { initialUrl: '/play/theme?index=0' });
  const [mark] = screen.getAllByLabelText(/: işaretle$/);
  await fireEvent.press(mark);
  expect(saved(profile)).toHaveLength(1);
  await screen.unmount();

  await renderRouter(ROUTES, { initialUrl: '/words' });
  expect(screen.getByText(/1 kelime işaretli/i)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText(/işareti kaldır$/));
  expect(saved(profile)).toHaveLength(0);
  await fireEvent.press(screen.getByLabelText(/: işaretle$/));
  expect(saved(profile)).toHaveLength(1);
});

it('explains how to add the widget on the iPhone', async () => {
  seed('adult', 'A1');
  await renderRouter(ROUTES, { initialUrl: '/words' });
  expect(screen.getByText('Henüz kelime işaretlemedin.')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Kilit ekranına ekle'));
  expect(screen.getByText(/Özelleştir/)).toBeTruthy();
});

it('keeps the marks away from children', async () => {
  seed('kid', 'L1');
  await renderRouter(ROUTES, { initialUrl: '/play/theme?index=0' });
  expect(screen.queryByLabelText(/: işaretle$/)).toBeNull();
  await screen.unmount();
  await renderRouter(ROUTES, { initialUrl: '/words' });
  expect(screen).toHavePathname('/');
});

it('takes the course word for a story word, or keeps the word with its sentence', () => {
  const sentence = { target: 'A crow is very thirsty.', native: 'Bir karga çok susamış.' };
  expect(storyWord('tr-en', 'apple', 'elma', sentence)).toEqual({ conceptId: 'fruit.apple' });
  expect(storyWord('tr-en', 'crow', 'karga', sentence)).toEqual({
    word: 'crow',
    meaning: 'karga',
    sentence,
  });
});

describe('refreshWordWidget', () => {
  it('sends the cards of the grown-up, also while a child plays, without null', () => {
    const adult = seed('adult', 'A1');
    saveSavedWords(adult.id, 'tr-en', [{ conceptId: 'emotion.reluctant' }]);
    refreshWordWidget(profilesStore.getState());
    seed('kid', 'L1');
    act(() => refreshWordWidget(profilesStore.getState()));
    expect(mockTimeline).toHaveBeenCalledTimes(2);
    const entries = mockTimeline.mock.calls[1][0];
    const texts = entries.slice(0, 2).map((e: { props: { word: string } }) => e.props.word);
    expect(texts).toEqual(['reluctant', 'reluctant']);
    expect(entries[0].props.sentence).toBe('She was reluctant to leave the party early.');
    expect(JSON.stringify(entries)).not.toContain('null');
  });

  it('asks for a first word, and forgets the words of a deleted profile', () => {
    const adult = seed('adult', 'A1');
    refreshWordWidget(profilesStore.getState());
    expect(mockSnapshot.mock.calls[0][0].meaning).toMatch(/işaretle/);
    saveSavedWords(adult.id, 'tr-en', [{ conceptId: 'emotion.reluctant' }]);
    deleteProfile(adult.id);
    expect(saved(adult)).toEqual([]);
    refreshWordWidget(profilesStore.getState());
    expect(mockTimeline).not.toHaveBeenCalled();
    expect(loadWidgetOwner()).toBeNull();
  });
});
