import i18n from '@/i18n';

import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import ChildTopicsScreen from '@/app/child-topics';
import SettingsScreen from '@/app/settings';
import { closeGate, markGatePassed } from '@/features/parental-gate';
import { addProfile, deleteProfile, profilesStore } from '@/features/profiles';
import { loadTopics } from '@/storage/topics';

const ROUTES = {
  index: () => null,
  settings: SettingsScreen,
  'child-topics': ChildTopicsScreen,
  'parent-gate': () => null,
};

describe('a grown-up chooses topics (LNG-58)', () => {
  let child: string;
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    const added = profilesStore.update((s, d) =>
      addProfile(s, { nickname: 'Deniz', type: 'mini', courseId: 'tr-en' }, d),
    );
    if (!added.ok) throw new Error(added.error);
    child = added.value.activeId!;
  });
  afterEach(() => {
    closeGate();
    profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id));
  });

  const toggle = (name: string, value: boolean) =>
    fireEvent(screen.getByLabelText(name), 'valueChange', value);

  it('opens from settings, switches topics on and off, and can go back to automatic', async () => {
    markGatePassed();
    await renderRouter(ROUTES, { initialUrl: '/settings' });
    await fireEvent.press(screen.getByLabelText('Konuları seç: Deniz'));
    expect(screen.getByLabelText('Renkler ve şekiller').props.value).toBe(true);
    expect(screen.getByLabelText('Taşıtlar').props.value).toBe(false);

    await toggle('Taşıtlar', true);
    await toggle('Sayılar', false);
    expect(loadTopics(child, 'tr-en').chosen).toEqual(['colors', 'animals', 'produce', 'vehicles']);
    expect(screen.getByText(i18n.t('topics.own'))).toBeTruthy();

    await fireEvent.press(screen.getByLabelText(i18n.t('topics.reset')));
    expect(loadTopics(child, 'tr-en').chosen).toBeNull();
    expect(screen.getByLabelText('Sayılar').props.value).toBe(true);
    await fireEvent.press(screen.getByLabelText(i18n.t('topics.back')));
    expect(screen).toHavePathname('/settings');
  });

  it('is behind the parental gate', async () => {
    await renderRouter(ROUTES, { initialUrl: `/child-topics?profile=${child}` });
    expect(screen).toHavePathname('/parent-gate');
  });
});
