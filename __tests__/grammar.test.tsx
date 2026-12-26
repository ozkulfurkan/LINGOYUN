import '@/i18n';

import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import GrammarExamScreen from '@/app/grammar/exam';
import GrammarScreen from '@/app/grammar/index';
import GrammarTopicScreen from '@/app/grammar/topic';
import HomeScreen from '@/app/index';
import { findGrammarTopic } from '@/content/grammar';
import { GAP, QUESTIONS_PER_LEVEL } from '@/features/grammar';
import {
  addProfile,
  deleteProfile,
  profilesStore,
  setCourseLevel,
  type Profile,
} from '@/features/profiles';
import i18n from '@/i18n';
import { loadGrammar, saveGrammar } from '@/storage/grammar';

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));

const ROUTES = {
  index: HomeScreen,
  'grammar/index': GrammarScreen,
  'grammar/topic': GrammarTopicScreen,
  'grammar/exam': GrammarExamScreen,
};
const TOPIC = findGrammarTopic('tr-en', 'adult.to_be')!;

function seedAdult(): Profile {
  const added = profilesStore.update((s, d) =>
    addProfile(s, { nickname: 'Deniz', type: 'adult', courseId: 'tr-en' }, d),
  );
  if (!added.ok) throw new Error(added.error);
  const id = added.value.activeId!;
  profilesStore.update((s) => setCourseLevel(s, id, 'A1'));
  return profilesStore.getState().profiles.find((p) => p.id === id)!;
}

/** The right option of the question on screen, found from the topic's pools. */
function rightOption(level: number): string {
  const options = screen
    .getAllByRole('button')
    .map((b) => b.props.accessibilityLabel as string | undefined)
    .filter((l): l is string => !!l);
  const pool = TOPIC.levels[level - 1];
  for (const q of pool) {
    const answer = q.options[q.answer];
    if (!options.includes(answer)) continue;
    const shown =
      q.kind === 'gap'
        ? screen.queryByTestId('gap-sentence')?.props.accessibilityLabel ===
          q.prompt.replace(GAP, i18n.t('blank.gap'))
        : q.kind === 'translate'
          ? screen.queryByText(q.prompt) !== null
          : q.options.every((o) => options.includes(o));
    if (shown) return answer;
  }
  throw new Error('question not found');
}

describe('grammar', () => {
  beforeEach(() => i18n.changeLanguage('tr'));
  afterEach(() => profilesStore.getState().profiles.forEach((p) => deleteProfile(p.id)));

  it('lists topics by level with their badges', async () => {
    seedAdult();
    await renderRouter(ROUTES, { initialUrl: '/grammar' });
    expect(screen.getByText('A1 · Başlangıç')).toBeTruthy();
    expect(screen.getByLabelText(`${TOPIC.title}, Yeni`)).toBeTruthy();
  });

  it('shows the lesson and keeps later levels locked', async () => {
    seedAdult();
    await renderRouter(ROUTES, { initialUrl: `/grammar/topic?id=${TOPIC.id}` });
    expect(screen.getByText(TOPIC.sections[0].heading)).toBeTruthy();
    expect(screen.getByLabelText('1. kademe: başla')).toBeTruthy();
    expect(screen.getByLabelText('2. kademe: kilitli')).toBeTruthy();
  });

  it('passes a level with five right answers and opens the next', async () => {
    const profile = seedAdult();
    await renderRouter(ROUTES, { initialUrl: `/grammar/exam?id=${TOPIC.id}&level=1` });
    for (let i = 0; i < QUESTIONS_PER_LEVEL; i++) {
      await fireEvent.press(screen.getByLabelText(rightOption(1)));
      await fireEvent.press(screen.getByLabelText('Devam'));
    }
    expect(screen.getByText('Kademeyi geçtin!')).toBeTruthy();
    expect(loadGrammar(profile.id, 'tr-en')).toEqual({ [TOPIC.id]: 1 });
  });

  it('earns the badge after the fourth level', async () => {
    const profile = seedAdult();
    saveGrammar(profile.id, 'tr-en', { [TOPIC.id]: 3 });
    await renderRouter(ROUTES, { initialUrl: `/grammar/exam?id=${TOPIC.id}&level=4` });
    for (let i = 0; i < QUESTIONS_PER_LEVEL; i++) {
      await fireEvent.press(screen.getByLabelText(rightOption(4)));
      await fireEvent.press(screen.getByLabelText('Devam'));
    }
    expect(screen.getByText(`Yeni rozet: ${TOPIC.title}`)).toBeTruthy();
  });

  it('sends a locked level back home', async () => {
    seedAdult();
    await renderRouter(ROUTES, { initialUrl: `/grammar/exam?id=${TOPIC.id}&level=3` });
    expect(screen.queryByText(i18n.t('grammar.ask.gap'))).toBeNull();
  });
});
