import '@/i18n';

import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import LevelTestLayout from '@/app/level-test/_layout';
import LevelTestIntro from '@/app/level-test/index';
import LevelTestRun from '@/app/level-test/run';
import { examBank } from '@/content/exam';
import i18n from '@/i18n';
import { loadExamRecord } from '@/storage/exam';
import { storage } from '@/storage/storage';

jest.mock('expo-speech', () => ({
  speak: jest.fn((_t: string, o?: { onDone?: () => void }) => o?.onDone?.()),
  stop: jest.fn(() => Promise.resolve()),
}));

const ROUTES = {
  'level-test/_layout': LevelTestLayout,
  'level-test/index': LevelTestIntro,
  'level-test/run': LevelTestRun,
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
    expect(screen.getByText('A1 · Başlangıç')).toBeTruthy();
    expect(loadExamRecord()?.level).toBe('A1');
  });

  it('places a learner who answers everything right at C1 or C2', async () => {
    await renderRouter(ROUTES, { initialUrl: '/level-test/run' });
    await playThrough(true);
    expect(['C1', 'C2']).toContain(loadExamRecord()?.level);
  });
});
