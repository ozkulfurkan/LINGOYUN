import i18n from '@/i18n';

import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import GamesScreen from '@/app/games';
import HomeScreen from '@/app/index';
import PlayLayout from '@/app/play/_layout';
import TrueFalseScreen from '@/app/play/true-false';
import StoriesLayout from '@/app/stories/_layout';
import StoriesScreen from '@/app/stories/index';
import { addProfile, deleteProfile, profilesStore, setCourseLevel } from '@/features/profiles';
import { startTestTrial } from '../test-support/access';

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(() => Promise.resolve()),
}));

const ROUTES = {
  index: HomeScreen,
  games: GamesScreen,
  'play/_layout': PlayLayout,
  'play/true-false': TrueFalseScreen,
  'stories/_layout': StoriesLayout,
  'stories/index': StoriesScreen,
  onboarding: () => null,
};

/** Names of the screens on top of each other, outermost stack. */
function stack(): string[] {
  type State = { routes: { name: string; state?: State }[] };
  let state = (screen as unknown as { getRouterState(): State }).getRouterState();
  if (state.routes.length === 1 && state.routes[0].name === '__root')
    state = state.routes[0].state!;
  return state.routes.map((r) => r.name);
}

describe('leaving a screen', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    startTestTrial();
    const added = profilesStore.update((s, d) =>
      addProfile(s, { nickname: 'Deniz', type: 'kid', courseId: 'tr-en' }, d),
    );
    if (added.ok) profilesStore.update((s) => setCourseLevel(s, added.value.activeId!, 'L1'));
  });
  afterEach(() => profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id)));

  it('goes back to the one home screen instead of stacking another on top', async () => {
    await renderRouter(ROUTES, { initialUrl: '/' });
    for (let i = 0; i < 3; i++) {
      await act(async () => router.push('/stories'));
      await fireEvent.press(screen.getAllByLabelText(i18n.t('game.close')).at(-1)!);
    }
    expect(stack()).toEqual(['index']);
  });

  it('a free game closes to the games page, and that to the home screen', async () => {
    await renderRouter(ROUTES, { initialUrl: '/' });
    await act(async () => router.push('/games'));
    await act(async () => router.push('/play/true-false'));
    await fireEvent.press(screen.getAllByLabelText(i18n.t('game.close')).at(-1)!);
    expect(stack()).toEqual(['index', 'games']);
    await fireEvent.press(screen.getAllByLabelText(i18n.t('game.close')).at(-1)!);
    expect(stack()).toEqual(['index']);
  });
});
