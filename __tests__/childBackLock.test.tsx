import i18n from '@/i18n';

import { act, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';

import { AppStack } from '@/components/AppStack';
import { addProfile, deleteProfile, profilesStore, type ProfileType } from '@/features/profiles';
import { useChildBackLock } from '@/lib/useChildBackLock';

function Layout() {
  useChildBackLock();
  return <AppStack />;
}

const ROUTES = {
  _layout: Layout,
  index: () => null,
  games: () => null,
  'play/_layout': () => <AppStack />,
  'play/mini': () => null,
};

/** Whether iOS lets a swipe close each open screen, outermost first. */
function swipes(): unknown[] {
  return screen
    .root!.queryAll((node) => node.props.gestureEnabled !== undefined, { includeSelf: true })
    .map((node) => node.props.gestureEnabled);
}

describe('swiping back', () => {
  /** Android: the listeners in the order they were added. */
  let listeners: (() => boolean | null | undefined)[];
  const pressBack = () => [...listeners].reverse().some((listener) => listener());

  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    listeners = [];
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, listener) => {
      listeners.push(listener as () => boolean);
      return { remove: () => void listeners.splice(listeners.indexOf(listener as never), 1) };
    });
  });
  afterEach(() => {
    jest.restoreAllMocks();
    profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id));
  });

  async function open(type: ProfileType) {
    profilesStore.update((s, d) =>
      addProfile(s, { nickname: 'Deniz', type, courseId: 'tr-en' }, d),
    );
    await renderRouter(ROUTES, { initialUrl: '/' });
    await act(async () => router.push('/play/mini'));
  }

  it.each(['mini', 'kid'] as const)('does nothing while a %s child plays', async (type) => {
    await open(type);
    expect(swipes().length).toBeGreaterThanOrEqual(2);
    expect(swipes().every((enabled) => enabled === false)).toBe(true);
    await act(async () => void expect(pressBack()).toBe(true));
    expect(screen).toHavePathname('/play/mini');
    await act(async () => router.push('/games'));
    await act(async () => void pressBack());
    expect(screen).toHavePathname('/games');
  });

  it('leaves the home screen to the phone', async () => {
    await open('mini');
    const locked = listeners.length;
    await act(async () => router.dismissTo('/'));
    expect(listeners.length).toBe(locked - 1);
  });

  it('still works for a grown-up', async () => {
    await open('adult');
    expect(swipes()).toContain(true);
    expect(swipes()).not.toContain(false);
  });
});
