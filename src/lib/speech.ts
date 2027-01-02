import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

import { getLanguage, type LanguageCode } from '@/features/languages';
import { partAt } from '@/features/stories/reader';

import { loadAudio, type AudioPlayerLike } from './sound';
import { VOICE_CLIPS } from './voiceClips';

/** Speech rate of the "listen slowly" button: half the normal speed. */
export const SLOW_RATE = 0.5;
/** The same for a recorded story: slower than this, a real voice starts to drag. */
export const SLOW_NARRATION = 0.75;
/** How often a playing story reports where it is (ms), so the mark follows the voice. */
const NARRATION_TICK_MS = 100;
/** A recording that has not started by then hands over to the phone's voice. */
const NARRATION_START_MS = 4_000;
/** A clip that never reports its end must not block what comes after it. */
const CLIP_TIMEOUT_MS = 20_000;
/** A clip that has not started by then is read by the phone instead. */
const CLIP_START_MS = 2_500;
/**
 * iOS sometimes swallows an utterance asked for right after another one was
 * stopped: when it has not started by then, it is asked for once more.
 */
const SPEECH_START_MS = 1_500;
/** The longest a phone voice can take: a fixed wait and a slow pace per letter. */
const speechLimitMs = (text: string, slow: boolean) => 6_000 + text.length * (slow ? 300 : 150);

export type SpokenPart = {
  text: string;
  language: LanguageCode;
  /** Voice pitch (1 = normal), so two speakers of a dialogue sound apart. Forces TTS. */
  pitch?: number;
};

/** The recorded clip for a text (scripts/voices.mjs), or null to use the phone's speech. */
export function clipFor(
  text: string,
  language: LanguageCode,
  clips: Readonly<Record<string, number>> = VOICE_CLIPS,
): number | null {
  return clips[`${language}|${text.trim()}`] ?? null;
}

// Every new utterance gets a number; parts of an older one stop when it changes.
let generation = 0;
let current: AudioPlayerLike | null = null;
/** Ends the wait for the phone's voice; set while it has words it has not finished. */
let endTalk: (() => void) | null = null;

/** Stops one utterance, and only while it is still the one playing. */
export type CancelSpeech = () => void;

function cancelFor(run: number): CancelSpeech {
  // A screen that goes away stops its own words, never the next screen's.
  return () => {
    if (run === generation) stopSpeaking();
  };
}

/** Reads text aloud in the given language, cutting off anything still playing. */
export function speak(text: string, language: LanguageCode, { slow = false } = {}): CancelSpeech {
  // The slow button is for the phone's speech: recordings have one speed.
  if (!slow && clipFor(text, language) !== null) return speakSequence([{ text, language }]);
  stopSpeaking();
  void say({ text, language }, generation, slow);
  return cancelFor(generation);
}

export function stopSpeaking(): void {
  generation++;
  if (current) {
    try {
      current.pause();
      current.remove();
    } catch {
      // Already released.
    }
    current = null;
  }
  // Only when it is talking: a stop just before new words can take them along.
  if (!endTalk) return;
  endTalk();
  Speech.stop().catch(() => undefined);
}

/**
 * Reads several parts one after another, each in its own language, e.g. a
 * Turkish instruction followed by the English word. Recorded clips play where
 * they exist; the rest is read by the phone's speech engine.
 */
export function speakSequence(parts: readonly SpokenPart[]): CancelSpeech {
  stopSpeaking();
  const cancel = cancelFor(generation);
  void playParts(
    parts.filter((p) => p.text.trim()),
    generation,
  );
  return cancel;
}

async function playParts(parts: readonly SpokenPart[], run: number): Promise<void> {
  for (const part of parts) {
    if (run !== generation) return;
    const clip = clipFor(part.text, part.language);
    if (clip !== null && (await playClip(clip, run))) continue;
    if (run !== generation) return;
    await say(part, run);
  }
}

/** Plays a clip to its end; false when audio is unavailable, so speech takes over. */
function playClip(clip: number, run: number): Promise<boolean> {
  const audio = loadAudio();
  if (!audio) return Promise.resolve(false);
  return new Promise((resolve) => {
    let player: AudioPlayerLike;
    try {
      player = audio.createAudioPlayer(clip);
    } catch {
      return resolve(false);
    }
    current = player;
    const finish = (played: boolean) => {
      clearTimeout(timer);
      clearTimeout(starter);
      subscription?.remove();
      if (current === player) {
        current = null;
        try {
          player.remove();
        } catch {
          // Already released.
        }
      }
      resolve(played || run !== generation);
    };
    const timer = setTimeout(() => finish(true), CLIP_TIMEOUT_MS);
    const starter = setTimeout(() => finish(false), CLIP_START_MS);
    const subscription = player.addListener?.('playbackStatusUpdate', (status) => {
      if (status.error) return finish(false);
      if (status.didJustFinish) return finish(true);
      if ((status.currentTime ?? 0) > 0) clearTimeout(starter);
    });
    try {
      player.play();
    } catch {
      finish(false);
    }
  });
}

type ReadAloudOptions = {
  slow?: boolean;
  /** Called as each part starts, with its index (story mode highlights it). */
  onPart?: (index: number) => void;
  /** Called once after the last part, unless stopped first. */
  onDone?: () => void;
};

/**
 * Reads parts one by one and reports which one is playing, e.g. the sentences
 * of a story. Unlike speakSequence it always waits for each part, so the
 * callbacks follow the voice; stopSpeaking() ends it without onDone.
 */
export function readAloud(
  parts: readonly SpokenPart[],
  { slow = false, onPart, onDone }: ReadAloudOptions = {},
): CancelSpeech {
  stopSpeaking();
  const run = generation;
  void (async () => {
    for (const [i, part] of parts.entries()) {
      if (run !== generation) return;
      if (!part.text.trim()) continue;
      onPart?.(i);
      const clip = slow || part.pitch !== undefined ? null : clipFor(part.text, part.language);
      if (clip !== null && (await playClip(clip, run))) continue;
      if (run !== generation) return;
      await say(part, run, slow);
    }
    if (run === generation) onDone?.();
  })();
  return cancelFor(run);
}

/** One recording of a whole text; `starts` are the sentence times in seconds. */
export type Narration = { source: number; starts: readonly number[] };

type NarrateOptions = Omit<ReadAloudOptions, 'slow'> & {
  /** Sentence to start with. */
  from?: number;
  slow?: boolean;
  /** The recording cannot be played; called instead of onDone, with the sentence reached. */
  onFail?: (index: number) => void;
};

/**
 * Plays a recorded story from one sentence to the end without gaps and reports
 * each sentence as the voice reaches it. stopSpeaking() ends it without onDone.
 */
export function narrate(
  { source, starts }: Narration,
  { from = 0, slow = false, onPart, onDone, onFail }: NarrateOptions = {},
): CancelSpeech {
  stopSpeaking();
  const run = generation;
  const cancel = cancelFor(run);
  let part = from;
  let over = false;
  const end = (then?: () => void) => {
    if (over) return;
    over = true;
    clearTimeout(watchdog);
    subscription?.remove();
    if (run !== generation) return;
    stopSpeaking();
    then?.();
  };
  const fail = () => end(() => onFail?.(part));
  const watchdog = setTimeout(fail, NARRATION_START_MS);
  let subscription: { remove(): void } | undefined;
  // Leaves this call first, so the caller has set its state before any callback.
  void Promise.resolve().then(() => {
    if (run !== generation) return end();
    try {
      const player = loadAudio()?.createAudioPlayer(source, { updateInterval: NARRATION_TICK_MS });
      if (!player?.addListener) return fail();
      current = player;
      onPart?.(from);
      let placed = from === 0;
      subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (run !== generation) return end();
        if (status.error) return fail();
        if (status.didJustFinish) return end(onDone);
        const time = status.currentTime ?? 0;
        if (!status.isLoaded) return;
        // A jump asked for before loading can get lost: ask once more.
        if (!placed) {
          placed = true;
          if (time < starts[from] - 0.5) {
            player.seekTo(starts[from]);
            return;
          }
        }
        if (time > 0) clearTimeout(watchdog);
        const now = partAt(starts, time);
        if (now > part) {
          part = now;
          onPart?.(now);
        }
      });
      if (slow) player.setPlaybackRate?.(SLOW_NARRATION, 'high');
      if (from > 0) player.seekTo(starts[from]);
      player.play();
    } catch {
      fail();
    }
  });
  return cancel;
}

/** The phone's voice; resolves when it is done, was stopped or cannot speak. Never hangs. */
function say({ text, language, pitch }: SpokenPart, run: number, slow = false): Promise<void> {
  return new Promise((resolve) => {
    let attempt = 0;
    let over = false;
    let starter: ReturnType<typeof setTimeout> | undefined;
    const end = () => {
      if (over) return;
      over = true;
      clearTimeout(starter);
      clearTimeout(limit);
      if (endTalk === end) endTalk = null;
      resolve();
    };
    const limit = setTimeout(end, speechLimitMs(text, slow));
    const ask = () => {
      const mine = ++attempt;
      // The events of a first try that was given up must not end the second one.
      const ifMine = (then: () => void) => () => {
        if (mine === attempt) then();
      };
      Speech.speak(text, {
        language: getLanguage(language).ttsVoice,
        ...(slow ? { rate: SLOW_RATE } : {}),
        ...(pitch !== undefined ? { pitch } : {}),
        onStart: ifMine(() => clearTimeout(starter)),
        onDone: ifMine(end),
        onStopped: ifMine(end),
        onError: ifMine(end),
      });
    };
    endTalk = end;
    // Android loads its voice on first use, which can take seconds, and then
    // says everything asked so far: a second try there would be heard twice.
    if (Platform.OS === 'ios') {
      starter = setTimeout(() => {
        if (over || run !== generation) return;
        attempt++;
        Speech.stop().catch(() => undefined);
        ask();
      }, SPEECH_START_MS);
    }
    ask();
  });
}
