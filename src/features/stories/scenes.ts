// Moving stories (LNG-59): one shot per sentence, played as the voice reaches
// it. Only data here; src/components/story draws and moves it.

/** The stage is 100 wide and this high; every place and size below uses these units. */
export const STAGE_HEIGHT = 62;

export type Point = readonly [x: number, y: number];

/** Small movement repeated for as long as the shot lasts. */
export type Act =
  | 'still'
  | 'breathe'
  | 'hop'
  | 'shiver'
  | 'laugh'
  | 'talk'
  | 'nod'
  | 'shake'
  | 'cheer'
  | 'sway'
  | 'float'
  | 'pulse';

export type Pose = {
  /** Top-left corner at the end of the shot's movement. */
  at: Point;
  /** Where the movement starts; without it, wherever the actor stands. */
  from?: Point;
  /** Places passed on the way. */
  via?: readonly Point[];
  /** Which version of the drawing, e.g. "asleep". */
  look: string;
  act?: Act;
  /** Movement of the head alone, for drawings with a separate head. */
  head?: Act;
  /** Mirrored: drawings that look left then look right. */
  flip?: boolean;
};

export type Shot = {
  /** Actors on stage; anyone not named is off it. */
  actors: Readonly<Record<string, Pose>>;
  /** The sky goes dark and light again: days go by. */
  daysPass?: boolean;
};

export type StoryScene = {
  /** Actors from back to front, with their size. */
  cast: readonly (readonly [name: string, size: number])[];
  /** One per sentence of the story. */
  shots: readonly Shot[];
};

const SUN: Pose = { at: [85, 3], look: 'sun' };
const LION: Point = [44, 9];
const NET: Point = [41, 4];
const PAW: Pose = { at: [65, 36], look: 'paw' };
const caughtMouse: Pose = { at: [57, 41], look: 'scared', act: 'shiver' };

const lionMouse: StoryScene = {
  cast: [
    ['sun', 13],
    ['moon', 13],
    ['heap', 58],
    ['lion', 50],
    ['net', 56],
    ['mouse', 20],
    ['paw', 20],
    ['waves', 18],
    ['zzz', 16],
    ['sparkles', 60],
    ['heart', 14],
  ],
  shots: [
    // A big lion is asleep.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'asleep', act: 'breathe' },
        zzz: { at: [36, 10], look: 'zzz', act: 'float' },
      },
    },
    // A little mouse runs over him.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'asleep', act: 'breathe' },
        mouse: {
          from: [-22, 41],
          via: [
            [24, 41],
            [41, 22],
            [52, 7],
            [66, 19],
          ],
          at: [80, 41],
          look: 'calm',
          act: 'hop',
          flip: true,
        },
      },
    },
    // The lion wakes up.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'awake', head: 'sway' },
        mouse: { at: [80, 41], look: 'scared', flip: true },
      },
    },
    // He catches the mouse.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'awake' },
        mouse: caughtMouse,
        paw: { ...PAW, from: [66, 22] },
      },
    },
    // "Please, let me go!"
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'awake' },
        mouse: { ...caughtMouse, look: 'talk' },
        paw: PAW,
      },
    },
    // "Maybe one day I can help you."
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'awake', head: 'sway' },
        mouse: { ...caughtMouse, look: 'talk', act: 'talk' },
        paw: PAW,
      },
    },
    // The lion laughs.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'laugh', act: 'breathe', head: 'laugh' },
        mouse: { ...caughtMouse, look: 'calm', act: 'still' },
        paw: PAW,
      },
    },
    // But he lets the mouse go.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'happy', act: 'breathe' },
        mouse: { at: [-22, 41], look: 'calm', act: 'hop' },
      },
    },
    // A few days pass.
    {
      daysPass: true,
      actors: {
        sun: { from: [85, 3], via: [[104, 26]], at: [104, 26], look: 'sun' },
        moon: { from: [-14, 24], via: [[30, 3]], at: [104, 20], look: 'moon' },
        lion: { at: LION, look: 'happy', act: 'breathe' },
      },
    },
    // The lion is in a net.
    {
      actors: {
        sun: { ...SUN, from: [-14, 24] },
        lion: { at: LION, look: 'sad' },
        net: { from: [41, -60], at: NET, look: 'whole' },
      },
    },
    // He cannot get out.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'sad', act: 'shake', head: 'shake' },
        net: { at: NET, look: 'whole', act: 'shake' },
      },
    },
    // He roars and roars.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'roar', head: 'laugh' },
        net: { at: NET, look: 'whole', act: 'shiver' },
        waves: { at: [27, 14], look: 'waves', act: 'pulse' },
      },
    },
    // The little mouse hears him.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'roar', head: 'laugh' },
        net: { at: NET, look: 'whole' },
        waves: { at: [23, 20], look: 'waves', act: 'pulse' },
        mouse: { from: [-22, 41], at: [5, 41], look: 'scared', flip: true, act: 'talk' },
      },
    },
    // She bites the net.
    {
      actors: {
        sun: SUN,
        lion: { at: LION, look: 'awake', act: 'breathe' },
        net: { at: NET, look: 'bitten', act: 'shiver' },
        mouse: { at: [33, 41], look: 'bite', flip: true, act: 'nod' },
      },
    },
    // The lion is free!
    {
      actors: {
        sun: SUN,
        heap: { at: [40, 6], look: 'heap' },
        lion: { at: LION, look: 'laugh', act: 'cheer' },
        mouse: { at: [20, 41], look: 'happy', flip: true, act: 'cheer' },
        sparkles: { at: [24, 0], look: 'sparkles', act: 'pulse' },
      },
    },
    // "Thank you, little friend!"
    {
      actors: {
        sun: SUN,
        heap: { at: [40, 6], look: 'heap' },
        lion: { at: LION, look: 'happy', act: 'breathe', head: 'talk' },
        mouse: { at: [23, 41], look: 'happy', flip: true, act: 'sway' },
        heart: { at: [35, 14], look: 'heart', act: 'pulse' },
      },
    },
  ],
};

const SCENES: Readonly<Record<string, StoryScene>> = { 'kid.lion_mouse': lionMouse };

/** The moving picture of a story; undefined for stories with a still one. */
export function sceneOf(storyId: string): StoryScene | undefined {
  return SCENES[storyId];
}

/** The shot for a sentence: the first one before reading, the last one after the end. */
export function shotAt(scene: StoryScene, sentence: number | null, finished: boolean): Shot {
  const last = scene.shots.length - 1;
  return scene.shots[finished ? last : Math.min(Math.max(sentence ?? 0, 0), last)];
}
