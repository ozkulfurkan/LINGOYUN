import { on, shot, type StoryScene } from './types';

const SUN = on(91.5, 'sun', undefined, { y: 15 });
const flip = true;

// --- The Lion and the Mouse ---------------------------------------------------

const LION = { y: 55 };
const net = (look: string, act?: 'shake' | 'shiver') => on(69, look, act, { y: 55.5 });
const caught = { y: 59.4 };
const PAW = on(75, 'paw', undefined, { y: 54.4 });

export const lionMouse: StoryScene = {
  place: 'meadow',
  cast: [
    ['sun', 13],
    ['moon', 13, 'sun'],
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
    shot({
      sun: SUN,
      lion: on(69, 'asleep', 'breathe', LION),
      zzz: on(44, 'zzz', 'float', { y: 25 }),
    }),
    // A little mouse runs over him.
    shot({
      sun: SUN,
      lion: on(69, 'asleep', 'breathe', LION),
      mouse: {
        from: [-12, 59],
        via: [
          [34, 59],
          [51, 40],
          [62, 25],
          [76, 37],
        ],
        at: [90, 59],
        look: 'calm',
        act: 'hop',
        flip,
      },
    }),
    // The lion wakes up.
    shot({
      sun: SUN,
      lion: on(69, 'awake', undefined, { ...LION, head: 'sway' }),
      mouse: on(90, 'scared', undefined, { y: 59.4, flip }),
    }),
    // He catches the mouse.
    shot({
      sun: SUN,
      lion: on(69, 'awake', undefined, LION),
      mouse: on(67, 'scared', 'shiver', caught),
      paw: { ...PAW, from: [76, 40] },
    }),
    // "Please, let me go!"
    shot({
      sun: SUN,
      lion: on(69, 'awake', undefined, LION),
      mouse: on(67, 'talk', 'shiver', caught),
      paw: PAW,
    }),
    // "Maybe one day I can help you."
    shot({
      sun: SUN,
      lion: on(69, 'awake', undefined, { ...LION, head: 'sway' }),
      mouse: on(67, 'talk', 'talk', caught),
      paw: PAW,
    }),
    // The lion laughs.
    shot({
      sun: SUN,
      lion: on(69, 'laugh', 'breathe', { ...LION, head: 'laugh' }),
      mouse: on(67, 'calm', undefined, caught),
      paw: PAW,
    }),
    // But he lets the mouse go.
    shot({
      sun: SUN,
      lion: on(69, 'happy', 'breathe', LION),
      mouse: on(-12, 'calm', 'hop', caught),
    }),
    // A few days pass.
    shot(
      {
        sun: { from: [91.5, 15], via: [[111, 38]], at: [111, 38], look: 'sun' },
        moon: { from: [-8, 36], via: [[37, 15]], at: [111, 32], look: 'moon' },
        lion: on(69, 'happy', 'breathe', LION),
      },
      { daysPass: true },
    ),
    // The lion is in a net.
    shot({
      sun: { ...SUN, from: [-8, 36] },
      lion: on(69, 'sad', undefined, LION),
      net: { ...net('whole'), from: [69, -8] },
    }),
    // He cannot get out.
    shot({
      sun: SUN,
      lion: on(69, 'sad', 'shake', { ...LION, head: 'shake' }),
      net: net('whole', 'shake'),
    }),
    // He roars and roars.
    shot({
      sun: SUN,
      lion: on(69, 'roar', undefined, { ...LION, head: 'laugh' }),
      net: net('whole', 'shiver'),
      waves: on(36, 'waves', 'pulse', { y: 31 }),
    }),
    // The little mouse hears him.
    shot({
      sun: SUN,
      lion: on(69, 'roar', undefined, { ...LION, head: 'laugh' }),
      net: net('whole'),
      waves: on(32, 'waves', 'pulse', { y: 37 }),
      mouse: on(15, 'scared', 'talk', { ...caught, fromX: -12, flip }),
    }),
    // She bites the net.
    shot({
      sun: SUN,
      lion: on(69, 'awake', 'breathe', LION),
      net: net('bitten', 'shiver'),
      mouse: on(43, 'bite', 'nod', { ...caught, flip }),
    }),
    // The lion is free!
    shot({
      sun: SUN,
      heap: on(69, 'heap', undefined, { y: 59.4 }),
      lion: on(69, 'laugh', 'cheer', LION),
      mouse: on(30, 'happy', 'cheer', { ...caught, flip }),
      sparkles: on(54, 'sparkles', 'pulse', { y: 55 }),
    }),
    // "Thank you, little friend!"
    shot({
      sun: SUN,
      heap: on(69, 'heap', undefined, { y: 59.4 }),
      lion: on(69, 'happy', 'breathe', { ...LION, head: 'talk' }),
      mouse: on(33, 'happy', 'sway', { ...caught, flip }),
      heart: on(42, 'heart', 'pulse', { y: 27 }),
    }),
  ],
};

// --- The Turtle and the Rabbit ------------------------------------------------

const SHADE = on(80, 'nature.tree', undefined, { y: 55 });
const FLAG = on(88, 'flag', undefined, { y: 58 });
const sleeper = on(80, 'asleep', 'breathe', { y: 58 });
const Z = on(94, 'zzz', 'float', { y: 34 });

export const turtleRabbit: StoryScene = {
  place: 'meadow',
  cast: [
    ['sun', 13],
    ['tree', 56, 'picture'],
    ['finish', 40],
    ['rabbit', 40],
    ['runner', 36, 'rabbitRun'],
    ['turtle', 32],
    ['bubble', 26],
    ['zzz', 14],
    ['sparkles', 50],
  ],
  shots: [
    // This is a rabbit.
    shot({ sun: SUN, rabbit: on(54, 'happy', 'sway') }),
    // The rabbit is very fast.
    shot({ sun: SUN, runner: on(118, 'happy', 'hop', { fromX: -20, flip, slow: true }) }),
    // This is a turtle.
    shot({ sun: SUN, turtle: on(54, 'happy', 'breathe', { flip, scale: 1.2 }) }),
    // The turtle is very slow.
    shot({
      sun: SUN,
      turtle: on(62, 'calm', 'sway', { fromX: 50, flip, slow: true, scale: 1.2 }),
    }),
    // "Let's have a race!" says the turtle.
    shot({
      sun: SUN,
      turtle: on(34, 'talk', 'talk', { flip }),
      rabbit: on(74, 'calm', 'breathe'),
      bubble: on(56, 'vehicle.road', undefined, { y: 28 }),
    }),
    // The rabbit laughs.
    shot({
      sun: SUN,
      turtle: on(34, 'calm', undefined, { flip }),
      rabbit: on(74, 'laugh', 'laugh'),
    }),
    // "You are so slow!"
    shot({
      sun: SUN,
      turtle: on(34, 'sad', undefined, { flip }),
      rabbit: on(74, 'talk', 'talk'),
      bubble: on(54, 'animal.snail', undefined, { y: 28 }),
    }),
    // The race starts.
    shot({
      sun: SUN,
      finish: on(14, 'flag', 'shiver'),
      runner: on(66, 'happy', 'hop', { fromX: 32, y: 52, flip }),
      turtle: on(38, 'happy', 'sway', { fromX: 30, y: 60, flip, slow: true }),
    }),
    // The rabbit runs and runs.
    shot({ sun: SUN, runner: on(118, 'happy', 'hop', { fromX: -20, flip, slow: true }) }),
    // He is tired, so he sleeps under a tree.
    shot({ sun: SUN, tree: SHADE, rabbit: sleeper, zzz: Z }),
    // The turtle walks and walks.
    shot({
      sun: SUN,
      tree: SHADE,
      rabbit: sleeper,
      zzz: Z,
      turtle: on(30, 'calm', 'sway', { fromX: -16, y: 60, flip, slow: true }),
    }),
    // She does not stop.
    shot({
      sun: SUN,
      tree: SHADE,
      rabbit: sleeper,
      zzz: Z,
      turtle: on(118, 'happy', 'sway', { y: 60, flip, slow: true }),
    }),
    // The rabbit wakes up.
    shot({ sun: SUN, tree: SHADE, rabbit: on(80, 'shock', 'hop', { y: 58 }) }),
    // Oh no! The turtle is at the finish line!
    shot({
      sun: SUN,
      finish: FLAG,
      turtle: on(74, 'laugh', 'cheer', { fromX: 60, y: 59, flip }),
      runner: on(24, 'shock', 'hop', { fromX: -20, flip }),
    }),
    // Slow and steady wins the race.
    shot({
      sun: SUN,
      finish: FLAG,
      rabbit: on(24, 'happy', 'nod'),
      turtle: on(62, 'happy', 'cheer', { y: 59, flip, scale: 1.2 }),
      sparkles: on(68, 'sparkles', 'pulse', { y: 46 }),
    }),
  ],
};

// --- The Fox and the Grapes ---------------------------------------------------

const VINE = on(74, 'vine', undefined, { y: 48 });
const BUNCHES = {
  vine: VINE,
  grapes: on(66, 'fruit.grapes', 'sway', { y: 29 }),
  grapes2: on(84, 'fruit.grapes', 'sway', { y: 27 }),
};

export const foxGrapes: StoryScene = {
  place: 'meadow',
  cast: [
    ['grapes', 19, 'hanging'],
    ['grapes2', 17, 'hanging'],
    ['vine', 52],
    ['fox', 38],
    ['bubble', 28],
    ['big', 44, 'picture'],
    ['heart', 14],
  ],
  shots: [
    // This is a fox.
    shot({ fox: on(54, 'happy', 'sway') }),
    // The fox is hungry.
    shot({ fox: on(46, 'sad', 'breathe'), bubble: on(74, 'home.plate', undefined, { y: 32 }) }),
    // She sees some grapes.
    shot({ ...BUNCHES, fox: on(38, 'shock', 'breathe') }),
    // The grapes are very high.
    shot({
      ...BUNCHES,
      grapes: on(66, 'fruit.grapes', 'pulse', { y: 29 }),
      grapes2: on(84, 'fruit.grapes', 'pulse', { y: 27 }),
      fox: on(66, 'calm', 'breathe', { y: 60, scale: 0.8 }),
    }),
    // The fox jumps.
    shot({ ...BUNCHES, fox: on(66, 'happy', 'leap', { y: 60, scale: 0.8 }) }),
    // She cannot get them.
    shot({ ...BUNCHES, fox: on(66, 'sad', undefined, { y: 60, scale: 0.8 }) }),
    // She jumps again and again.
    shot({ ...BUNCHES, fox: on(78, 'angry', 'leap', { y: 60, scale: 0.8 }) }),
    // Still no grapes!
    shot({
      ...BUNCHES,
      fox: on(40, 'sad', 'shake', { scale: 0.9 }),
      bubble: on(18, 'no:fruit.grapes', undefined, { y: 30 }),
    }),
    // The fox is tired now.
    shot({ ...BUNCHES, fox: on(40, 'asleep', 'breathe', { scale: 0.9 }) }),
    // She sits down.
    shot({ ...BUNCHES, fox: on(30, 'sad', 'breathe', { y: 59 }) }),
    // "I don't want them!"
    shot({ ...BUNCHES, fox: on(30, 'angry', 'shake', { y: 59 }) }),
    // "The grapes are sour!"
    shot({
      ...BUNCHES,
      fox: on(26, 'talk', 'talk', { y: 59 }),
      bubble: on(47, 'fruit.lemon', undefined, { y: 32 }),
    }),
    // She walks away.
    shot({ ...BUNCHES, fox: on(-22, 'angry', 'hop', { slow: true }) }),
    // But the grapes are sweet.
    shot({
      big: on(52, 'fruit.grapes', 'breathe', { y: 56 }),
      heart: on(80, 'heart', 'pulse', { y: 28 }),
    }),
    // Don't be like the fox!
    shot({
      fox: on(38, 'sad', 'breathe'),
      bubble: on(66, 'fruit.grapes', undefined, { y: 32 }),
    }),
  ],
};

// --- Pandas -------------------------------------------------------------------

export const pandas: StoryScene = {
  place: 'bamboo',
  cast: [
    ['sun', 13],
    ['tree', 64, 'picture'],
    ['stalks', 50, 'bamboo'],
    ['panda', 46],
    ['friend', 40, 'panda'],
    ['swimWater', 110],
    ['pinkCub', 24],
    ['bear', 46, 'picture'],
    ['zeynep', 42],
    ['kerem', 42],
    ['zzz', 16],
    ['heart', 14],
  ],
  shots: [
    // This is a panda.
    shot({ panda: on(50, 'happy', 'sway') }),
    // Pandas are black and white.
    shot({ panda: on(34, 'calm', 'breathe'), friend: on(70, 'happy', 'breathe') }),
    // They live in China.
    shot(
      { stalks: on(16, 'bamboo', 'sway'), panda: on(54, 'calm', 'breathe') },
      { place: 'mountains' },
    ),
    // They live in the mountains.
    shot(
      {
        stalks: on(16, 'bamboo', 'sway'),
        panda: on(48, 'happy', 'sway', { slow: true }),
        friend: on(80, 'calm', 'breathe'),
      },
      { place: 'mountains' },
    ),
    // Pandas eat bamboo.
    shot({ stalks: on(84, 'bamboo', 'sway'), panda: on(46, 'eat', 'nod') }),
    // They eat all day!
    shot(
      {
        sun: { from: [-8, 40], via: [[50, 14]], at: [108, 40], look: 'sun' },
        stalks: on(16, 'bamboo'),
        panda: on(54, 'eat', 'nod'),
      },
      { place: 'mountains' },
    ),
    // A panda eats a lot.
    shot(
      {
        stalks: on(12, 'bamboo', 'sway'),
        panda: on(38, 'eat', 'nod'),
        friend: on(74, 'eat', 'nod'),
      },
      { cut: true },
    ),
    // They sleep a lot, too.
    shot({ panda: on(48, 'asleep', 'breathe'), zzz: on(74, 'zzz', 'float', { y: 26 }) }),
    // Pandas climb trees.
    shot(
      {
        tree: on(56, 'nature.tree', undefined, { y: 60 }),
        panda: on(56, 'happy', 'sway', { from: [56, 60], y: 38, scale: 0.55, slow: true }),
      },
      { place: 'mountains' },
    ),
    // They swim, too.
    shot(
      {
        panda: on(56, 'happy', 'drift', { from: [40, 60], y: 60, slow: true }),
        swimWater: on(50, 'water', undefined, { y: 65 }),
      },
      { place: 'lake' },
    ),
    // A baby panda is very small.
    shot(
      { panda: on(40, 'happy', 'breathe'), friend: on(72, 'happy', 'hop', { scale: 0.42 }) },
      { cut: true },
    ),
    // At first, it is pink.
    shot(
      {
        panda: on(40, 'calm', 'breathe'),
        pinkCub: on(76, 'asleep', 'breathe'),
        heart: on(76, 'heart', 'pulse', { y: 32 }),
      },
      { cut: true },
    ),
    // Then it grows big.
    shot({ panda: on(52, 'happy', 'breathe', { fromScale: 0.35 }) }, { cut: true }),
    // Pandas are bears.
    shot(
      { panda: on(32, 'happy', 'breathe'), bear: on(70, 'animal.bear', 'breathe') },
      { cut: true },
    ),
    // People love pandas.
    shot(
      {
        panda: on(50, 'happy', 'sway'),
        zeynep: on(16, 'happy', 'cheer'),
        kerem: on(84, 'happy', 'cheer'),
        heart: on(70, 'heart', 'pulse', { y: 15 }),
      },
      { cut: true },
    ),
  ],
};
