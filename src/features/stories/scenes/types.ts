// Moving stories (LNG-59): one shot per sentence, played as the voice reaches
// it. Only data here; src/components/story draws and moves it.

/** The stage is 100 wide and this high; every place and size uses these units. */
export const STAGE_HEIGHT = 62;

/** Where an actor's feet are. */
export type Point = readonly [x: number, y: number];

/** Small movement repeated for as long as the shot lasts. */
export type Act =
  | 'still'
  | 'breathe'
  | 'hop'
  | 'leap'
  | 'shiver'
  | 'laugh'
  | 'talk'
  | 'nod'
  | 'shake'
  | 'cheer'
  | 'sway'
  | 'float'
  | 'drift'
  | 'pulse';

export type Place =
  | 'meadow'
  | 'village'
  | 'evening'
  | 'night'
  | 'autumn'
  | 'winter'
  | 'lake'
  | 'ice'
  | 'bamboo'
  | 'mountains'
  | 'room'
  | 'roomNight'
  | 'hall'
  | 'burrow'
  | 'space'
  | 'moonGround'
  | 'plain';

export type Pose = {
  /** Where the actor stands at the end of the shot's movement. */
  at: Point;
  /** Where the movement starts; without it, wherever the actor stands. */
  from?: Point;
  /** Places passed on the way. */
  via?: readonly Point[];
  /** The way takes the whole sentence. */
  slow?: boolean;
  /** Which version of the drawing, e.g. "asleep". */
  look: string;
  act?: Act;
  /** Movement of the head alone, for drawings with a separate head. */
  head?: Act;
  /** Mirrored: drawings that look left then look right. */
  flip?: boolean;
  scale?: number;
  /** Grows or shrinks from this to `scale`. */
  fromScale?: number;
};

export type Shot = {
  /** Actors on stage; anyone not named is off it. */
  actors: Readonly<Record<string, Pose>>;
  /** Another place than the story's own. */
  place?: Place;
  /** A new view of the same place: actors stand there at once, nobody slides over. */
  cut?: boolean;
  /** The sky goes dark and light again: days go by. */
  daysPass?: boolean;
};

export type StoryScene = {
  place: Place;
  /** Actors from back to front: name, size and drawing (the name, if left out). */
  cast: readonly (readonly [name: string, size: number, drawing?: string])[];
  /** One per sentence of the story. */
  shots: readonly Shot[];
};

/** Height of the ground most actors stand on. */
const GROUND = 57;

type Extra = Omit<Pose, 'at' | 'look' | 'act' | 'from'> & {
  y?: number;
  /** Starts at this x, on the same height. */
  fromX?: number;
  from?: Point;
};

/** An actor standing at `x`. */
export function on(x: number, look: string, act?: Act, extra: Extra = {}): Pose {
  const { y = GROUND, fromX, ...rest } = extra;
  return {
    at: [x, y],
    look,
    ...(act ? { act } : null),
    ...(fromX !== undefined ? { from: [fromX, y] as const } : null),
    ...rest,
  };
}

export const shot = (actors: Shot['actors'], extra?: Omit<Shot, 'actors'>): Shot => ({
  actors,
  ...extra,
});
