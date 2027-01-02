import type { FeedbackEvent } from './feedbackEvents';

const SOURCES: Record<FeedbackEvent, number> = {
  tap: require('../../assets/audio/sfx/tap.wav'),
  correct: require('../../assets/audio/sfx/correct.wav'),
  wrong: require('../../assets/audio/sfx/wrong.wav'),
  combo3: require('../../assets/audio/sfx/combo3.wav'),
  combo5: require('../../assets/audio/sfx/combo5.wav'),
  combo10: require('../../assets/audio/sfx/combo10.wav'),
  complete: require('../../assets/audio/sfx/complete.wav'),
  levelUp: require('../../assets/audio/sfx/levelUp.wav'),
};

/** The parts of an expo-audio player this app uses (effects and voice clips). */
export type AudioPlayerLike = {
  /** 0–1. */
  volume?: number;
  play(): void;
  pause(): void;
  remove(): void;
  seekTo(seconds: number): unknown;
  addListener?(
    event: 'playbackStatusUpdate',
    listener: (status: AudioStatusLike) => void,
  ): { remove(): void };
  setPlaybackRate?(rate: number, pitchCorrectionQuality?: 'low' | 'medium' | 'high'): void;
};
export type AudioStatusLike = {
  didJustFinish: boolean;
  /** Seconds from the start. */
  currentTime?: number;
  isLoaded?: boolean;
  error?: string | null;
};

/**
 * iOS: when a player ends or pauses, expo-audio switches the whole audio
 * session off 100 ms later unless a player asked to keep it. It does not know
 * about the phone's own speech, so the end of a tap or "correct" sound cut a
 * word off in the middle (BUG-8). Every player of the app is made with this.
 */
export const KEEP_SESSION = { keepAudioSessionActive: true } as const;

type PlayerOptions = { updateInterval?: number; keepAudioSessionActive?: boolean };
type AudioModule = {
  createAudioPlayer(source: number, options?: PlayerOptions): AudioPlayerLike;
  setAudioModeAsync(mode: {
    playsInSilentMode: boolean;
    interruptionMode: 'mixWithOthers';
  }): Promise<void>;
};
/** The app never makes a player without KEEP_SESSION, so nobody can forget it. */
type Audio = {
  createAudioPlayer(source: number, options?: { updateInterval?: number }): AudioPlayerLike;
};

let audio: Audio | null | undefined;
const players = new Map<FeedbackEvent | 'hold', AudioPlayerLike>();

/**
 * expo-audio is loaded lazily and guarded: a development build made before it
 * was added has no native module, and sound must then fail silently instead of
 * crashing the app.
 */
export function loadAudio(): Audio | null {
  if (audio !== undefined) return audio;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const module = require('expo-audio') as AudioModule;
    // iOS: a listening question cannot be answered without its voice, so the app
    // is heard with the silent switch on too (BUG-8), like other language apps.
    // Android has no switch; the media volume applies there.
    module
      .setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' })
      .catch(() => undefined);
    audio = {
      createAudioPlayer: (source, options) =>
        module.createAudioPlayer(source, { ...options, ...KEEP_SESSION }),
    };
    holdSession(audio);
  } catch {
    audio = null;
  }
  return audio;
}

/**
 * One silent player that lives as long as the app. A voice clip is released
 * when it ends, and with no other player left the session would go with it,
 * just as the phone's voice starts the next part.
 */
function holdSession(module: Audio): void {
  const holder = module.createAudioPlayer(SOURCES.tap);
  holder.volume = 0;
  holder.play();
  players.set('hold', holder);
}

/** Plays a short effect from the start; never throws. */
export function playSound(event: FeedbackEvent): void {
  const module = loadAudio();
  if (!module) return;
  try {
    let player = players.get(event);
    if (!player) {
      player = module.createAudioPlayer(SOURCES[event]);
      players.set(event, player);
    }
    player.seekTo(0);
    player.play();
  } catch {
    // A missing or broken audio route must not break the game.
  }
}
