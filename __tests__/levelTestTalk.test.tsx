import { act, fireEvent, screen } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import { renderRouter } from 'expo-router/testing-library';

import LevelTestRun from '@/app/level-test/run';
import { examBank } from '@/content/exam';
import { talkNarration } from '@/content/exam/audio';
import i18n from '@/i18n';
import type { AudioStatusLike } from '@/lib/sound';

jest.mock('expo-speech', () => ({
  speak: jest.fn((_t: string, o?: { onDone?: () => void }) => o?.onDone?.()),
  stop: jest.fn(() => Promise.resolve()),
}));

type Listener = (status: AudioStatusLike) => void;
const mockPlayers: { source: number; listener?: Listener }[] = [];
jest.mock('@/lib/sound', () => ({
  playSound: jest.fn(),
  loadAudio: () => ({
    createAudioPlayer: (source: number) => {
      const player: { source: number; listener?: Listener } = { source };
      mockPlayers.push(player);
      return {
        play: jest.fn(),
        pause: jest.fn(),
        remove: jest.fn(),
        seekTo: jest.fn(),
        addListener: (_e: string, listener: Listener) => {
          player.listener = listener;
          return { remove: jest.fn() };
        },
      };
    },
  }),
}));

const flush = () => act(() => Promise.resolve());

/** Skips to the first talk and presses "listen"; returns the talk on screen. */
async function startTalk() {
  await renderRouter({ 'level-test/run': LevelTestRun }, { initialUrl: '/level-test/run' });
  for (let guard = 0; guard < 100; guard++) {
    await flush();
    const listen = screen.queryByLabelText('Konuşmayı dinle');
    if (listen) {
      const talk = examBank.listening.find((p) => screen.queryByText(p.context))!;
      await fireEvent.press(listen);
      await flush();
      return talk;
    }
    await fireEvent.press(
      screen.queryByLabelText('Bölümü başlat') ?? screen.getByLabelText('Bilmiyorum'),
    );
  }
  throw new Error('no talk came');
}

describe('exam talks (LNG-54)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
    mockPlayers.length = 0;
    jest.mocked(Speech.speak).mockClear();
  });

  it('plays the recording and opens the question when it ends', async () => {
    const talk = await startTalk();
    expect(mockPlayers.map((p) => p.source)).toEqual([talkNarration(talk.id)!.source]);
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    await act(async () => mockPlayers[0].listener?.({ didJustFinish: true }));
    expect(screen.queryAllByRole('radio').length).toBeGreaterThan(1);
    expect(Speech.speak).not.toHaveBeenCalled();
  });

  it('is read by the phone when the recording cannot play', async () => {
    const talk = await startTalk();
    await act(async () => mockPlayers[0].listener?.({ didJustFinish: false, error: 'gone' }));
    for (let i = 0; i < 40; i++) await flush();
    expect(jest.mocked(Speech.speak).mock.calls.map((c) => c[0])).toEqual(
      talk.lines.map((l) => l.text),
    );
    expect(screen.queryAllByRole('radio').length).toBeGreaterThan(1);
  });
});
