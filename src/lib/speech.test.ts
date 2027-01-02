import * as Speech from 'expo-speech';

import { clipFor, narrate, readAloud, speak, speakSequence, stopSpeaking } from './speech';

import type { AudioStatusLike } from './sound';

jest.mock('expo-speech', () => ({
  speak: jest.fn((_text: string, options?: { onDone?: () => void }) => options?.onDone?.()),
  stop: jest.fn(() => Promise.resolve()),
}));

// One recorded clip; everything else falls back to the phone's speech.
jest.mock('./voiceClips', () => ({ VOICE_CLIPS: { 'en|apple': 7 } }));

type Listener = (status: AudioStatusLike) => void;
const played: number[] = [];
const players: { listener?: Listener; seekTo?: unknown; setPlaybackRate?: unknown }[] = [];
jest.mock('./sound', () => ({
  loadAudio: () => ({
    createAudioPlayer: (clip: number) => {
      const player: { listener?: Listener } & Record<string, unknown> = {
        play: () => played.push(clip),
        pause: jest.fn(),
        remove: jest.fn(),
        seekTo: jest.fn(),
        setPlaybackRate: jest.fn(),
        addListener: (_event: string, listener: Listener) => {
          player.listener = listener;
          return { remove: jest.fn() };
        },
      };
      players.push(player);
      return player;
    },
    setAudioModeAsync: () => Promise.resolve(),
  }),
}));

const flush = () => new Promise((r) => setImmediate(r));
const spoken = () => jest.mocked(Speech.speak).mock.calls.map((c) => c[0]);

beforeEach(() => {
  jest.mocked(Speech.speak).mockClear();
  played.length = 0;
  players.length = 0;
});

describe('clipFor', () => {
  const clips = { 'tr|Aferin!': 1, 'en|apple': 2 };
  it('finds a clip by language and text', () => {
    expect(clipFor('Aferin!', 'tr', clips)).toBe(1);
    expect(clipFor(' apple ', 'en', clips)).toBe(2);
  });
  it('has none for other texts or languages', () => {
    expect(clipFor('apple', 'tr', clips)).toBeNull();
    expect(clipFor('pear', 'en', clips)).toBeNull();
  });
});

describe('speakSequence', () => {
  it('speaks everything through the phone when nothing is recorded', async () => {
    speakSequence([
      { text: 'Hangisi?', language: 'tr' },
      { text: 'pear', language: 'en' },
    ]);
    await flush();
    expect(spoken()).toEqual(['Hangisi?', 'pear']);
    expect(played).toEqual([]);
  });

  it('plays a recording in its turn, then goes on after it ends', async () => {
    speakSequence([
      { text: 'Hangisi?', language: 'tr' },
      { text: 'apple', language: 'en' },
      { text: 'Aferin!', language: 'tr' },
    ]);
    await flush();
    expect(spoken()).toEqual(['Hangisi?']);
    expect(played).toEqual([7]);
    players[0].listener?.({ didJustFinish: true });
    await flush();
    expect(spoken()).toEqual(['Hangisi?', 'Aferin!']);
  });

  it("a screen's cancel stops only its own words, never the next screen's", async () => {
    const cancelHome = speakSequence([{ text: 'Merhaba!', language: 'tr' }]);
    // The game opens and speaks; then the home screen loses focus and cleans up.
    const cancelGame = speakSequence([
      { text: 'apple', language: 'en' },
      { text: 'Aferin!', language: 'tr' },
    ]);
    cancelHome();
    await flush();
    expect(played).toEqual([7]);
    players[0].listener?.({ didJustFinish: true });
    await flush();
    expect(spoken()).toEqual(['Merhaba!', 'Aferin!']);

    jest.mocked(Speech.speak).mockClear();
    speakSequence([
      { text: 'apple', language: 'en' },
      { text: 'Aferin!', language: 'tr' },
    ]);
    cancelGame(); // an old cancel: the new words keep going
    await flush();
    players[1].listener?.({ didJustFinish: true });
    await flush();
    expect(spoken()).toEqual(['Aferin!']);
  });

  it('drops the rest when stopped', async () => {
    speakSequence([
      { text: 'apple', language: 'en' },
      { text: 'Aferin!', language: 'tr' },
    ]);
    await flush();
    stopSpeaking();
    players[0].listener?.({ didJustFinish: true });
    await flush();
    expect(spoken()).toEqual([]);
  });
});

describe('a voice that does not start (BUG-8)', () => {
  const silent = () => jest.mocked(Speech.speak).mockImplementationOnce(() => undefined);
  beforeEach(() => {
    jest.mocked(Speech.stop).mockClear();
    jest.useFakeTimers();
  });
  afterEach(() => {
    stopSpeaking();
    jest.useRealTimers();
  });

  it('asks once more when iOS swallows the word', () => {
    silent();
    speak('pear', 'en');
    expect(spoken()).toEqual(['pear']);
    jest.advanceTimersByTime(2_000);
    expect(spoken()).toEqual(['pear', 'pear']);
    jest.advanceTimersByTime(60_000);
    expect(spoken()).toHaveLength(2);
  });

  it('leaves a voice alone that has started', () => {
    jest.mocked(Speech.speak).mockImplementationOnce((_text, options) => {
      (options as { onStart(): void }).onStart();
    });
    speak('a longer sentence', 'en');
    jest.advanceTimersByTime(5_000);
    expect(spoken()).toHaveLength(1);
  });

  it('never asks again after it was stopped', () => {
    silent();
    speak('pear', 'en');
    stopSpeaking();
    jest.advanceTimersByTime(5_000);
    expect(spoken()).toEqual(['pear']);
  });

  it('stops the phone only while it talks, so new words are not taken along', () => {
    speak('pear', 'en'); // the mock finishes at once
    speak('plum', 'en');
    expect(Speech.stop).not.toHaveBeenCalled();
    silent();
    speak('fig', 'en');
    speak('lime', 'en');
    expect(Speech.stop).toHaveBeenCalledTimes(1);
  });

  it.each(['breaks', 'never starts'])('reads a clip itself when it %s', async (how) => {
    speak('apple', 'en');
    expect(played).toEqual([7]);
    if (how === 'breaks') players[0].listener?.({ didJustFinish: false, error: 'gone' });
    else jest.advanceTimersByTime(3_000);
    await jest.advanceTimersByTimeAsync(0);
    expect(spoken()).toEqual(['apple']);
  });

  it('lets a clip that has started play to its end', async () => {
    speak('apple', 'en');
    players[0].listener?.({ didJustFinish: false, currentTime: 0.2 });
    await jest.advanceTimersByTimeAsync(10_000);
    expect(spoken()).toEqual([]);
  });
});

describe('readAloud', () => {
  it('reports each part as it starts, then the end', async () => {
    const started: number[] = [];
    const done = jest.fn();
    readAloud(
      [
        { text: 'One.', language: 'en' },
        { text: 'Two.', language: 'en' },
      ],
      { onPart: (i) => started.push(i), onDone: done },
    );
    await flush();
    await flush();
    expect(started).toEqual([0, 1]);
    expect(spoken()).toEqual(['One.', 'Two.']);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('reads slowly through the phone, and stopping skips the end', async () => {
    jest.mocked(Speech.speak).mockImplementationOnce(() => undefined);
    const done = jest.fn();
    readAloud([{ text: 'apple', language: 'en' }], { slow: true, onDone: done });
    await flush();
    expect(jest.mocked(Speech.speak).mock.calls[0][1]).toMatchObject({ rate: 0.5 });
    expect(played).toEqual([]);
    stopSpeaking();
    await flush();
    expect(done).not.toHaveBeenCalled();
  });
});

describe('readAloud pitch', () => {
  it("passes a part's pitch to the voice", async () => {
    const done = jest.fn();
    readAloud([{ text: 'Hello there.', language: 'en', pitch: 0.75 }], { onDone: done });
    for (let i = 0; i < 10; i++) await Promise.resolve();
    expect(jest.mocked(Speech.speak)).toHaveBeenCalledWith(
      'Hello there.',
      expect.objectContaining({ pitch: 0.75 }),
    );
  });
});

describe('narrate', () => {
  const story = { source: 9, starts: [0, 2, 4.5] };
  const at = (currentTime: number) => ({ didJustFinish: false, isLoaded: true, currentTime });
  const watch = () => ({ onPart: jest.fn(), onDone: jest.fn(), onFail: jest.fn() });

  it('follows the voice sentence by sentence to the end', async () => {
    const on = watch();
    narrate(story, on);
    await flush();
    expect(played).toEqual([9]);
    for (const t of [0.5, 1, 2.1, 3, 4.6, 5]) players[0].listener?.(at(t));
    expect(on.onPart.mock.calls.flat()).toEqual([0, 1, 2]);
    players[0].listener?.({ didJustFinish: true });
    players[0].listener?.({ didJustFinish: true });
    expect(on.onDone).toHaveBeenCalledTimes(1);
    expect(on.onFail).not.toHaveBeenCalled();
  });

  it('starts at a sentence, asks again when the jump got lost, and slows down', async () => {
    const on = watch();
    narrate(story, { ...on, from: 1, slow: true });
    await flush();
    players[0].listener?.(at(0));
    expect(players[0].seekTo).toHaveBeenCalledTimes(2);
    expect(players[0].seekTo).toHaveBeenLastCalledWith(2);
    expect(players[0].setPlaybackRate).toHaveBeenCalledWith(0.75, 'high');
    expect(on.onPart.mock.calls.flat()).toEqual([1]);
    stopSpeaking();
  });

  it('hands over once when the recording breaks or never starts', async () => {
    const broken = watch();
    narrate(story, broken);
    await flush();
    players[0].listener?.(at(2.2));
    players[0].listener?.({ didJustFinish: false, error: 'gone' });
    expect(broken.onFail).toHaveBeenCalledWith(1);

    jest.useFakeTimers();
    const silent = watch();
    narrate(story, silent);
    await Promise.resolve();
    jest.advanceTimersByTime(5000);
    jest.useRealTimers();
    expect(silent.onFail).toHaveBeenCalledWith(0);
    expect(silent.onDone).not.toHaveBeenCalled();
  });

  it('is quiet after being stopped', async () => {
    const on = watch();
    narrate(story, on);
    await flush();
    stopSpeaking();
    players[0].listener?.(at(3));
    players[0].listener?.({ didJustFinish: true });
    expect(on.onPart.mock.calls.flat()).toEqual([0]);
    expect(on.onDone).not.toHaveBeenCalled();
  });
});
