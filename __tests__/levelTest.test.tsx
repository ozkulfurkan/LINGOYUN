import '@/i18n';

import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import LevelTestLayout from '@/app/level-test/_layout';
import LevelTestIntro from '@/app/level-test/index';
import LevelTestReview from '@/app/level-test/review';
import LevelTestRun from '@/app/level-test/run';
import { examBank } from '@/content/exam';
import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { addProfile, profilesStore, setCourseLevel } from '@/features/profiles';
import i18n from '@/i18n';
import { loadExamMistakes, loadExamRecord } from '@/storage/exam';
import { loadPath } from '@/storage/path';
import { storage } from '@/storage/storage';

jest.mock('expo-speech', () => ({
  speak: jest.fn((_t: string, o?: { onDone?: () => void }) => o?.onDone?.()),
  stop: jest.fn(() => Promise.resolve()),
}));

const ROUTES = {
  'level-test/_layout': LevelTestLayout,
  'level-test/index': LevelTestIntro,
  'level-test/run': LevelTestRun,
  'level-test/review': LevelTestReview,
  index: () => null,
};
const flush = () => act(() => Promise.resolve());

/** The right option's text for what is on screen, found in the bank. */
function rightAnswerOnScreen(): string | null {
  const options = screen.queryAllByRole('radio').map((n) => n.props.accessibilityLabel as string);
  if (options.length === 0) return null;
  const questions = [
    ...examBank.structure,
    ...examBank.reading.flatMap((p) => p.questions),
    ...examBank.listening.flatMap((p) => p.questions),
  ];
  const match = questions.find(
    (q) =>
      q.options.length === options.length &&
      q.options.every((o) => options.includes(o)) &&
      (q.prompt.includes('___') ? true : screen.queryByText(q.prompt) !== null),
  );
  return match ? match.options[match.answer] : null;
}

/** Plays the whole test; `smart` answers right, otherwise "I don't know". */
async function playThrough(smart: boolean) {
  for (let guard = 0; guard < 200; guard++) {
    await flush();
    if (screen.queryByLabelText('Sınavı tekrar çöz')) return;
    const begin = screen.queryByLabelText('Bölümü başlat');
    if (begin) {
      await fireEvent.press(begin);
      continue;
    }
    const listen = screen.queryByLabelText('Konuşmayı dinle');
    if (listen) {
      await fireEvent.press(listen);
      for (let i = 0; i < 20; i++) await flush();
      continue;
    }
    const right = smart ? rightAnswerOnScreen() : null;
    if (right) {
      await fireEvent.press(screen.getAllByLabelText(right)[0]);
      await fireEvent.press(screen.getByLabelText('Sonraki'));
    } else {
      await fireEvent.press(screen.getByLabelText('Bilmiyorum'));
    }
  }
  throw new Error('test did not finish');
}

describe('free level test', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    storage.remove('exam.v1.last');
  });

  it('shows the sections and rules, then starts', async () => {
    await renderRouter(ROUTES, { initialUrl: '/level-test' });
    expect(screen.getByText('İngilizce seviyeni ücretsiz öğren')).toBeTruthy();
    expect(screen.getByText('20 soru · 15 dk')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Sınava başla'));
    await flush();
    expect(screen.getByText(/1 \/ 3/)).toBeTruthy();
  });

  it('places a learner who knows nothing at A1 and saves the result', async () => {
    await renderRouter(ROUTES, { initialUrl: '/level-test/run' });
    await playThrough(false);
    expect(screen.getByText('A1')).toBeTruthy();
    expect(screen.getByText('Başlangıç')).toBeTruthy();
    expect(loadExamRecord()?.level).toBe('A1');

    // Every answer was wrong: the review lists them with the right ones.
    const count = loadExamMistakes().length;
    expect(count).toBeGreaterThan(20);
    await fireEvent.press(screen.getByLabelText(`Yanlış cevaplarını gör (${count})`));
    await flush();
    expect(screen.getByText('Yanlış cevapların')).toBeTruthy();
    expect(screen.getAllByText(/^✓ Doğrusu: /)).toHaveLength(count);
    expect(screen.queryByLabelText('Metni gizle')).toBeNull();
    await fireEvent.press(screen.getAllByLabelText('Metni göster')[0]);
    expect(screen.getByLabelText('Metni gizle')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Geri dön'));
    await flush();
    expect(screen.getByLabelText('Bu seviyeden öğrenmeye başla')).toBeTruthy();
  });

  it('moves a grown-up on theme 2 to the level of the result', async () => {
    const added = profilesStore.update((s, deps) =>
      addProfile(s, { nickname: 'Deniz', type: 'adult', courseId: 'tr-en' }, deps),
    );
    if (!added.ok) throw new Error('no profile');
    const id = added.value.activeId!;
    profilesStore.update((s) => setCourseLevel(s, id, 'A1'));
    await renderRouter(ROUTES, { initialUrl: '/level-test/run' });
    await playThrough(true);
    const level = loadExamRecord()!.level;
    expect(['C1', 'C2']).toContain(level);
    expect(screen.queryByLabelText(/Yanlış cevap/)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Bu seviyeden öğrenmeye başla'));

    const profile = profilesStore.getState().profiles.find((p) => p.id === id)!;
    const themes = pathOf(content, 'tr-en', 'adult');
    // The first theme of the level the exam gave.
    expect(loadPath(profile).themeIndex).toBe(themes.findIndex((t) => t.band === level));
    expect(profile.courses['tr-en']?.level).toBe(level);
  });
});
