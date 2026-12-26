import { on, shot, type StoryScene } from './types';

const flip = true;
const SUN = on(91.5, 'sun', undefined, { y: 15 });

// --- The Ant and the Grasshopper ----------------------------------------------

const LEAF = on(66, 'leaf', undefined, { y: 59 });
const singer = (look: string, act?: 'sway' | 'talk' | 'laugh') => on(66, look, act, { y: 43 });
const SNOW = on(50, 'snow', 'drift', { y: 72 });
const STORE = {
  corn: on(80, 'vegetable.corn', undefined, { y: 56 }),
  apple: on(66, 'fruit.apple', undefined, { y: 58 }),
  bread: on(91, 'food.bread', undefined, { y: 59 }),
};

export const antGrasshopper: StoryScene = {
  place: 'meadow',
  cast: [
    ['sun', 13],
    ['house', 48, 'picture'],
    ['corn', 26, 'picture'],
    ['bread', 17, 'picture'],
    ['apple', 15, 'picture'],
    ['flower', 22, 'picture'],
    ['leafSeat', 46],
    ['grasshopper', 36],
    ['ant', 30],
    ['seed', 12],
    ['notes', 15],
    ['bubble', 27],
    ['falling', 112],
    ['heart', 13],
  ],
  shots: [
    // It is summer, and the sun is shining.
    shot({
      sun: on(56, 'sun', 'pulse', { y: 34, scale: 2 }),
      flower: on(82, 'nature.flower', 'sway'),
    }),
    // A grasshopper is sitting on a green leaf.
    shot({ sun: SUN, leafSeat: LEAF, grasshopper: singer('happy', 'sway') }),
    // He is singing and playing his violin.
    shot({
      sun: SUN,
      leafSeat: LEAF,
      grasshopper: singer('talk/violin', 'sway'),
      notes: on(40, 'notes', 'float', { y: 26 }),
    }),
    // There is an ant near the leaf.
    shot({
      sun: SUN,
      leafSeat: LEAF,
      grasshopper: singer('calm/violin'),
      ant: on(26, 'happy', 'breathe', { fromX: -16, flip }),
    }),
    // The ant is carrying a big seed.
    shot({
      sun: SUN,
      leafSeat: LEAF,
      grasshopper: singer('calm/violin'),
      ant: on(38, 'calm', undefined, { fromX: 20, flip, slow: true }),
      seed: on(33, 'seed', undefined, { from: [15, 43], y: 43, slow: true, scale: 1.3 }),
    }),
    // "Why are you working so hard?" asks the grasshopper.
    shot({
      sun: SUN,
      leafSeat: LEAF,
      grasshopper: singer('talk', 'talk'),
      ant: on(26, 'calm', undefined, { flip }),
      seed: on(21, 'seed', undefined, { y: 43, scale: 1.3 }),
    }),
    // "I am saving food for winter."
    shot({
      sun: SUN,
      leafSeat: LEAF,
      grasshopper: singer('calm'),
      ant: on(22, 'talk', 'talk', { flip }),
      bubble: on(37, 'vegetable.corn', undefined, { y: 37 }),
    }),
    // "Winter is cold, and there is no food."
    shot({
      sun: SUN,
      leafSeat: LEAF,
      grasshopper: singer('calm'),
      ant: on(22, 'talk', 'talk', { flip }),
      bubble: on(37, 'nature.snow', undefined, { y: 37 }),
    }),
    // The grasshopper laughs and plays all summer.
    shot({
      sun: SUN,
      leafSeat: LEAF,
      grasshopper: singer('laugh/violin', 'laugh'),
      notes: on(40, 'notes', 'float', { y: 26 }),
    }),
    // Now it is winter, and it is snowing.
    shot({ falling: SNOW }, { place: 'winter' }),
    // The grasshopper is cold and hungry.
    shot({ falling: SNOW, grasshopper: on(54, 'sad', 'shiver') }, { place: 'winter' }),
    // He can't find any food.
    shot(
      {
        falling: SNOW,
        grasshopper: on(44, 'sad', 'shiver'),
        bubble: on(68, 'no:vegetable.corn', undefined, { y: 31 }),
      },
      { place: 'winter' },
    ),
    // He knocks on the ant's door.
    shot(
      {
        falling: SNOW,
        house: on(74, 'home.house', undefined, { y: 58 }),
        grasshopper: on(40, 'sad', 'nod'),
      },
      { place: 'winter' },
    ),
    // The ant is warm in her little house.
    shot({ ant: on(48, 'happy', 'breathe', { scale: 1.3 }) }, { place: 'burrow' }),
    // There is a lot of food inside.
    shot({ ...STORE, ant: on(34, 'happy', 'breathe', { flip }) }, { place: 'burrow' }),
    // "Come in and eat with me," says the ant.
    shot(
      {
        ...STORE,
        ant: on(46, 'talk', 'talk'),
        grasshopper: on(20, 'calm', undefined, { fromX: -20 }),
      },
      { place: 'burrow' },
    ),
    // "Thank you," says the grasshopper.
    shot(
      {
        ...STORE,
        ant: on(46, 'happy', 'breathe'),
        grasshopper: on(20, 'happy', 'nod'),
        heart: on(35, 'heart', 'pulse', { y: 24 }),
      },
      { place: 'burrow' },
    ),
    // "Next summer, I will work, too!"
    shot(
      {
        ...STORE,
        ant: on(56, 'happy', 'breathe'),
        grasshopper: on(20, 'talk', 'talk'),
        bubble: on(41, 'nature.sun', undefined, { y: 34 }),
      },
      { place: 'burrow' },
    ),
  ],
};

// --- The Boy Who Cried Wolf ---------------------------------------------------

const FLOCK = {
  sheep: on(60, 'animal.sheep', 'nod', { y: 52 }),
  sheep2: on(78, 'animal.sheep', 'breathe', { y: 58 }),
  sheep3: on(90, 'animal.sheep', 'nod', { y: 51 }),
};
const people = (look: string, act: 'hop' | 'shake' | 'talk' | 'still', fromX?: number) => ({
  villager: on(52, look, act, { fromX: fromX === undefined ? undefined : fromX }),
  villagerWoman: on(72, look, act, {
    y: 59,
    fromX: fromX === undefined ? undefined : fromX + 20,
  }),
  villagerOld: on(90, look, act, { fromX: fromX === undefined ? undefined : fromX + 38 }),
});

export const boyWolf: StoryScene = {
  place: 'meadow',
  cast: [
    ['sun', 13],
    ['forest', 44, 'picture'],
    ['sheep', 24, 'picture'],
    ['sheep3', 22, 'picture'],
    ['sheep2', 26, 'picture'],
    ['wolf', 42],
    ['villager', 36],
    ['villagerOld', 35],
    ['villagerWoman', 35],
    ['boy', 38],
    ['bulb', 13],
    ['waves', 15],
    ['bubble', 28],
  ],
  shots: [
    // A boy lives in a small village.
    shot({ sun: SUN, boy: on(64, 'happy', 'sway') }, { place: 'village' }),
    // Every day, he looks after the sheep.
    shot({ sun: SUN, ...FLOCK, boy: on(30, 'happy', 'breathe') }),
    // The sheep are eating grass on the hill.
    shot({
      sun: SUN,
      sheep: on(36, 'animal.sheep', 'nod', { y: 54, scale: 1.3 }),
      sheep3: on(84, 'animal.sheep', 'nod', { y: 52, scale: 1.2 }),
      sheep2: on(62, 'animal.sheep', 'nod', { y: 59, scale: 1.3 }),
    }),
    // The boy is bored.
    shot({ sun: SUN, ...FLOCK, boy: on(30, 'sad', 'breathe') }),
    // He has an idea.
    shot({
      sun: SUN,
      ...FLOCK,
      boy: on(30, 'happy/wave', 'breathe'),
      bulb: on(46, 'bulb', 'pulse', { y: 20 }),
    }),
    // "Wolf! Wolf!" he shouts. "Help me!"
    shot({
      sun: SUN,
      ...FLOCK,
      boy: on(30, 'laugh/up', 'talk'),
      waves: on(11, 'waves', 'pulse', { y: 38 }),
      bubble: on(54, 'animal.wolf', undefined, { y: 31 }),
    }),
    // The people run up the hill.
    shot({ sun: SUN, ...people('shock/up', 'hop', 110), boy: on(20, 'happy') }),
    // There is no wolf.
    shot({
      sun: SUN,
      ...people('calm', 'still'),
      boy: on(20, 'happy'),
      bubble: on(38, 'no:animal.wolf', undefined, { y: 27 }),
    }),
    // The boy is laughing.
    shot({ sun: SUN, ...people('shock', 'still'), boy: on(20, 'laugh/hold', 'laugh') }),
    // The people are angry, and they go home.
    shot({
      sun: SUN,
      boy: on(20, 'happy'),
      villager: on(116, 'angry', 'hop', { slow: true, from: [52, 57] }),
      villagerWoman: on(134, 'angry', 'hop', { y: 59, slow: true, from: [72, 59] }),
      villagerOld: on(150, 'angry', 'hop', { slow: true, from: [90, 57] }),
    }),
    // The next day, he shouts again.
    shot({
      sun: { ...SUN, from: [-8, 40] },
      ...FLOCK,
      boy: on(30, 'laugh/up', 'talk'),
      waves: on(11, 'waves', 'pulse', { y: 38 }),
      bubble: on(54, 'animal.wolf', undefined, { y: 31 }),
    }),
    // The people run up the hill again.
    shot({ sun: SUN, ...people('shock/up', 'hop', 110), boy: on(20, 'happy') }),
    // Again, there is no wolf.
    shot({
      sun: SUN,
      ...people('angry', 'shake'),
      boy: on(20, 'laugh', 'laugh'),
      bubble: on(38, 'no:animal.wolf', undefined, { y: 27 }),
    }),
    // Then one evening, a real wolf comes.
    shot(
      {
        sheep: on(38, 'animal.sheep', 'shiver', { y: 53 }),
        wolf: on(74, 'angry', 'breathe', { fromX: 124, slow: true }),
      },
      { place: 'evening' },
    ),
    // "Wolf! Wolf! Please help!" shouts the boy.
    shot(
      {
        boy: on(30, 'shock/up', 'shiver'),
        wolf: on(76, 'angry', 'breathe'),
        waves: on(11, 'waves', 'pulse', { y: 38 }),
      },
      { place: 'evening' },
    ),
    // But nobody comes.
    shot({ boy: on(50, 'sad', 'breathe') }, { place: 'evening' }),
    // They think he is lying again.
    shot(
      { ...people('calm', 'still'), bubble: on(36, 'no:animal.wolf', undefined, { y: 27 }) },
      { place: 'village' },
    ),
    // The sheep run away into the forest.
    shot(
      {
        forest: on(80, 'nature.forest', undefined, { y: 54 }),
        sheep: on(82, 'animal.sheep', 'hop', { fromX: 20, y: 53, flip, slow: true, scale: 0.6 }),
        sheep2: on(70, 'animal.sheep', 'hop', { fromX: 6, y: 58, flip, slow: true, scale: 0.7 }),
        sheep3: on(92, 'animal.sheep', 'hop', { fromX: 34, y: 57, flip, slow: true, scale: 0.6 }),
      },
      { place: 'evening' },
    ),
    // Nobody believes a liar.
    shot({ boy: on(50, 'sad/hold', 'breathe') }, { place: 'evening' }),
  ],
};

// --- The Town Mouse and the Country Mouse -------------------------------------

const OAK = on(66, 'nature.tree', undefined, { y: 59 });
const PANTRY = {
  corn: on(70, 'vegetable.corn', undefined, { y: 57 }),
  apple: on(84, 'fruit.apple', undefined, { y: 59 }),
  seed: on(57, 'seed', undefined, { y: 59 }),
};
const FEAST = {
  table: on(50, 'cloth', undefined, { y: 62 }),
  cake: on(50, 'food.cake', undefined, { y: 41 }),
  cheese: on(29, 'food.cheese', undefined, { y: 41 }),
  bread: on(72, 'food.bread', undefined, { y: 41 }),
};
const HOLE = on(20, 'hole', undefined, { y: 48 });

export const townCountryMouse: StoryScene = {
  place: 'burrow',
  cast: [
    ['tree', 62, 'picture'],
    ['house', 58, 'picture'],
    ['door', 44, 'picture'],
    ['hole', 26],
    ['corn', 24, 'picture'],
    ['apple', 15, 'picture'],
    ['seed', 9],
    ['table', 76],
    ['cake', 24, 'picture'],
    ['cheese', 17, 'picture'],
    ['bread', 18, 'picture'],
    ['cat', 46],
    ['country', 26, 'countryMouse'],
    ['town', 26, 'townMouse'],
    ['bubble', 28],
    ['heart', 13],
  ],
  shots: [
    // The country mouse lives under an old tree.
    shot({ tree: OAK, country: on(42, 'happy', 'breathe') }, { place: 'meadow' }),
    // Her life is quiet and simple.
    shot({ country: on(48, 'happy', 'breathe', { scale: 1.4 }) }),
    // She eats seeds, corn and apples.
    shot({ ...PANTRY, country: on(36, 'bite', 'nod', { flip }) }),
    // One day, her cousin visits her.
    shot(
      {
        country: on(30, 'happy', 'hop', { flip }),
        town: on(68, 'happy', 'breathe', { fromX: 116 }),
      },
      { cut: true },
    ),
    // He is the town mouse.
    shot({ town: on(50, 'happy', 'sway', { scale: 1.5 }) }, { cut: true }),
    // "This food is boring," says the town mouse.
    shot(
      {
        ...PANTRY,
        country: on(20, 'calm', undefined, { flip }),
        town: on(41, 'talk', 'talk', { flip }),
      },
      { cut: true },
    ),
    // "Come to the town with me!"
    shot({
      country: on(24, 'calm', 'breathe', { flip }),
      town: on(56, 'talk', 'talk'),
      bubble: on(80, 'home.house', undefined, { y: 34 }),
    }),
    // In the town, there is a big house.
    shot(
      {
        house: on(68, 'home.house', undefined, { y: 58 }),
        country: on(14, 'calm', 'hop', { fromX: -34, y: 60, flip, scale: 0.7 }),
        town: on(34, 'happy', 'hop', { fromX: -14, y: 60, flip, scale: 0.7 }),
      },
      { place: 'village' },
    ),
    // There is cake, cheese and bread on the table.
    shot(FEAST, { place: 'room' }),
    // The two mice are eating happily.
    shot(
      {
        ...FEAST,
        cheese: on(37, 'food.cheese', undefined, { y: 41 }),
        cake: on(52, 'food.cake', undefined, { y: 41 }),
        country: on(21, 'happy', 'nod', { y: 42, flip, scale: 0.8 }),
        town: on(83, 'happy', 'nod', { y: 42, scale: 0.8 }),
        bread: on(68, 'food.bread', undefined, { y: 42 }),
      },
      { place: 'room' },
    ),
    // Suddenly, the door opens.
    shot(
      {
        door: on(80, 'home.door', 'shake', { y: 55 }),
        country: on(26, 'scared', 'shiver', { flip }),
        town: on(48, 'scared', 'shiver', { flip }),
      },
      { place: 'room' },
    ),
    // A big cat is running into the room!
    shot(
      {
        door: on(82, 'home.door', undefined, { y: 53 }),
        cat: on(64, 'angry', 'hop', { fromX: 122 }),
        country: on(14, 'scared', 'shiver', { y: 59, scale: 0.8 }),
        town: on(32, 'scared', 'shiver', { y: 59, scale: 0.8 }),
      },
      { place: 'room' },
    ),
    // The mice run and hide in a hole.
    shot(
      {
        hole: HOLE,
        cat: on(80, 'angry', 'hop', { fromX: 110 }),
        country: on(20, 'scared', 'hop', { from: [70, 59], y: 47, scale: 0.55 }),
        town: on(24, 'scared', 'hop', { from: [84, 59], y: 48, scale: 0.55 }),
      },
      { place: 'room' },
    ),
    // The country mouse is shaking.
    shot(
      {
        hole: on(50, 'hole', undefined, { y: 57, scale: 2.1 }),
        country: on(50, 'scared', 'shiver', { y: 57, scale: 1.2 }),
      },
      { place: 'room' },
    ),
    // "Thank you, cousin, but I am going home."
    shot(
      {
        country: on(34, 'talk', 'talk', { flip }),
        town: on(70, 'calm', 'breathe'),
        bubble: on(52, 'nature.tree', undefined, { y: 33 }),
      },
      { place: 'village' },
    ),
    // "My food is simple, but I am safe."
    shot(
      {
        country: on(34, 'talk', 'talk', { flip }),
        town: on(70, 'calm', 'nod'),
        bubble: on(52, 'vegetable.corn', undefined, { y: 33 }),
      },
      { place: 'village' },
    ),
    // She goes back to her quiet house.
    shot(
      { tree: OAK, country: on(50, 'happy', 'hop', { fromX: -16, flip, slow: true }) },
      { place: 'meadow' },
    ),
    // A simple, safe life is better.
    shot(
      {
        ...PANTRY,
        country: on(34, 'happy', 'sway', { flip, scale: 1.2 }),
        heart: on(34, 'heart', 'pulse', { y: 24 }),
      },
      { cut: true },
    ),
  ],
};

// --- The Moon -----------------------------------------------------------------

const MID = { y: 54 };

export const theMoon: StoryScene = {
  place: 'space',
  cast: [
    ['sun', 34, 'hanging'],
    ['earth', 34],
    ['rays', 32],
    ['moon', 50],
    ['banana', 26, 'hanging'],
    ['rocket', 44, 'picture'],
    ['footprints', 40],
    ['astronaut', 38],
    ['friend', 34, 'astronaut'],
    ['nehir', 42],
    ['kerem', 42],
    ['bubble', 32],
  ],
  shots: [
    // Look at the sky at night.
    shot(
      { nehir: on(38, 'happy', 'breathe'), kerem: on(62, 'happy', 'breathe') },
      { place: 'night' },
    ),
    // Can you see the Moon?
    shot(
      {
        moon: on(76, 'full', 'pulse', { y: 28, scale: 0.5 }),
        nehir: on(32, 'talking', 'breathe'),
        kerem: on(54, 'happy', 'breathe'),
      },
      { place: 'night' },
    ),
    // The Moon is a big ball of rock.
    shot({ moon: on(50, 'rock', 'breathe', MID) }),
    // It goes around the Earth.
    shot({
      earth: on(50, 'earth', undefined, { y: 46 }),
      moon: {
        from: [18, 36],
        via: [
          [30, 58],
          [50, 64],
          [72, 58],
          [86, 34],
          [70, 14],
        ],
        at: [50, 8],
        look: 'full',
        scale: 0.26,
      },
    }),
    // The Moon does not make its own light.
    shot({ moon: on(50, 'new', undefined, MID) }),
    // Light from the Sun shines on it.
    shot({
      sun: on(14, 'nature.sun', 'pulse', { y: 47 }),
      rays: on(42, 'rays', 'pulse', { y: 46 }),
      // Flipped: the side towards the Sun is the bright one.
      moon: on(78, 'half', undefined, { y: 48, scale: 0.8, flip }),
    }),
    // That is why the Moon looks bright.
    shot({ moon: on(50, 'full', 'pulse', { ...MID, scale: 0.9 }) }, { cut: true }),
    // The Moon seems to change its shape.
    shot({ moon: on(50, 'half', 'breathe', MID) }, { cut: true }),
    // Sometimes it is round and full.
    shot({ moon: on(50, 'full', 'breathe', MID) }),
    // Sometimes it is thin like a banana.
    shot(
      {
        moon: on(32, 'thin', 'breathe', MID),
        banana: on(80, 'fruit.banana', 'sway', { y: 44 }),
      },
      { cut: true },
    ),
    // Some nights, we can't see it at all.
    shot({ nehir: on(38, 'sad', 'breathe'), kerem: on(62, 'idle', 'breathe') }, { place: 'night' }),
    // There is no air on the Moon.
    shot(
      {
        astronaut: on(40, 'calm', 'float'),
        bubble: on(70, 'no:nature.wind', undefined, { y: 36 }),
      },
      { place: 'moonGround' },
    ),
    // There are no rivers or seas.
    shot(
      {
        astronaut: on(40, 'calm', 'breathe'),
        bubble: on(70, 'no:nature.sea', undefined, { y: 36 }),
      },
      { place: 'moonGround' },
    ),
    // The sky there is always black.
    shot({ earth: on(74, 'earth', undefined, { y: 26, scale: 0.6 }) }, { place: 'moonGround' }),
    // Astronauts wear space suits on the Moon.
    shot(
      {
        rocket: on(84, 'vehicle.rocket', undefined, { y: 52 }),
        astronaut: on(34, 'happy/wave', 'float'),
        friend: on(60, 'happy', 'float'),
      },
      { cut: true, place: 'moonGround' },
    ),
    // Their footprints are still there today!
    shot(
      {
        earth: on(16, 'earth', undefined, { y: 24, scale: 0.5 }),
        footprints: on(50, 'footprints', undefined, { y: 60, scale: 1.4 }),
      },
      { place: 'moonGround' },
    ),
  ],
};
