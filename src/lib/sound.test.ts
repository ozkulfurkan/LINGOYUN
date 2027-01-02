import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { loadAudio, playSound } from './sound';

describe('sound (BUG-8)', () => {
  it('keeps the audio session on with one silent player and every other one', () => {
    loadAudio()!.createAudioPlayer(5, { updateInterval: 100 });
    playSound('correct');
    const calls = jest.mocked(createAudioPlayer).mock.calls as unknown as [number, object][];
    expect(calls).toHaveLength(3); // the silent holder, the clip, the effect
    for (const [, options] of calls)
      expect(options).toMatchObject({ keepAudioSessionActive: true });
    const holder = jest.mocked(createAudioPlayer).mock.results[0].value;
    expect(holder).toMatchObject({ volume: 0 });
    expect(holder.play).toHaveBeenCalledTimes(1);
  });

  it('is heard with the silent switch on, next to other sounds', () => {
    loadAudio();
    expect(setAudioModeAsync).toHaveBeenCalledWith({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    });
  });
});
