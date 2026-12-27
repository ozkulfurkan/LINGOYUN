import { on, shot, type StoryScene } from './types';

const flip = true;
const SUN = on(91.5, 'sun', undefined, { y: 15 });

// --- The Ugly Duckling --------------------------------------------------------

const chicks = (look: string, act: 'hop' | 'laugh' | 'talk') => ({
  chick: on(18, look, act, { flip }),
  chick2: on(34, look, act, { y: 60, flip }),
  chick3: on(84, look, act, { y: 60 }),
});
/** Swans float: the water covers nothing, so they sit a little lower. */
const FLOAT = { y: 60 };

export const uglyDuckling: StoryScene = {
  place: 'meadow',
  cast: [
    ['sun', 13],
    ['falling', 112],
    ['mother', 46, 'motherDuck'],
    ['nest', 40],
    ['hen', 32, 'picture'],
    ['cat', 38],
    ['farmer', 46],
    ['zeynep', 40],
    ['kerem', 40],
    ['swan', 38],
    ['swan2', 34, 'swan'],
    ['swan3', 34, 'swan'],
    ['gray', 34, 'grayDuckling'],
    ['reflection', 38],
    ['egg', 34],
    ['chick', 18, 'duckling'],
    ['chick2', 18, 'duckling'],
    ['chick3', 18, 'duckling'],
    ['sparkles', 60],
    ['heart', 14],
  ],
  shots: [
    // A mother duck sat on her eggs near a lake.
    shot({ sun: SUN, mother: on(56, 'happy', 'breathe', { y: 50 }), nest: on(58, 'eggs') }),
    // One by one, the eggs cracked, and little yellow ducklings came out.
    shot({
      sun: SUN,
      mother: on(74, 'happy', 'breathe'),
      egg: on(36, 'open', undefined, { y: 59, scale: 0.6 }),
      chick: on(20, 'happy', 'hop'),
      chick2: on(36, 'happy', 'hop', { y: 53 }),
      chick3: on(52, 'happy', 'hop', { y: 60 }),
    }),
    // But the last egg was very big.
    shot({
      sun: SUN,
      egg: on(56, 'whole', 'shake', { scale: 1.3 }),
      chick: on(20, 'shock', 'talk', { flip }),
      chick2: on(33, 'shock', 'talk', { y: 60, flip }),
    }),
    // When it cracked, a big gray bird came out.
    shot({
      sun: SUN,
      gray: on(56, 'calm', 'hop', { y: 50 }),
      egg: on(56, 'open', undefined, { y: 59, scale: 1.2 }),
      chick: on(20, 'shock', 'talk', { flip }),
    }),
    // "You are so ugly!" said the other ducklings.
    shot({ sun: SUN, gray: on(60, 'sad'), ...chicks('talk', 'talk') }),
    // The hens laughed at him, and the cat chased him.
    shot({
      sun: SUN,
      hen: on(86, 'animal.chicken', 'laugh', { y: 54 }),
      cat: on(60, 'angry', 'hop', { fromX: 78 }),
      gray: on(24, 'shock', 'hop', { fromX: 48, y: 59 }),
    }),
    // The ugly duckling felt very sad and lonely.
    shot({ gray: on(56, 'sad', 'breathe', { scale: 1.2 }) }),
    // One morning, he ran away from the farm.
    shot(
      { sun: SUN, gray: on(-18, 'sad', 'hop', { fromX: 70, slow: true }) },
      { place: 'village' },
    ),
    // He walked through fields and swam in cold rivers.
    shot({ gray: on(30, 'calm', 'drift', { fromX: 100, y: 60, slow: true }) }, { place: 'lake' }),
    // Autumn came, and the leaves fell from the trees.
    shot(
      { falling: on(50, 'leaves', 'drift', { y: 74 }), gray: on(58, 'sad', 'breathe') },
      { place: 'autumn' },
    ),
    // Then winter came, and the lake froze.
    shot(
      { falling: on(50, 'snow', 'drift', { y: 72 }), gray: on(58, 'sad', 'shiver', { y: 54 }) },
      { place: 'ice' },
    ),
    // The duckling was cold and hungry, but he did not give up.
    shot(
      {
        falling: on(50, 'snow', 'drift', { y: 72 }),
        gray: on(30, 'calm', 'hop', { fromX: 90, slow: true }),
      },
      { place: 'winter' },
    ),
    // A kind farmer took him home for the winter.
    shot(
      {
        farmer: on(62, 'happy', 'breathe'),
        gray: on(34, 'happy', 'breathe', { flip }),
        heart: on(44, 'heart', 'pulse', { y: 26 }),
      },
      { place: 'room' },
    ),
    // At last, spring came and the sun was warm again.
    shot({ sun: on(82, 'sun', 'pulse', { y: 24, scale: 1.7 }), gray: on(48, 'happy', 'hop') }),
    // The duckling saw three beautiful white birds on the lake.
    shot(
      {
        swan: on(34, 'happy', 'drift', FLOAT),
        swan2: on(60, 'happy', 'drift', { y: 53 }),
        swan3: on(84, 'happy', 'drift', FLOAT),
      },
      { place: 'lake' },
    ),
    // They were swans.
    shot({ swan: on(50, 'happy', 'drift', { y: 60, scale: 1.35 }) }, { place: 'lake' }),
    // He swam to them slowly.
    shot(
      {
        swan2: on(20, 'calm', 'drift', { y: 53, flip }),
        swan3: on(42, 'calm', 'drift', { y: 60, flip }),
        gray: on(76, 'calm', 'drift', { fromX: 112, y: 60, slow: true }),
      },
      { place: 'lake' },
    ),
    // Then he looked down into the water.
    shot(
      {
        swan: on(50, 'shock', undefined, { y: 45, scale: 0.62 }),
        reflection: on(50, 'swan', undefined, { y: 60.5, scale: 0.62 }),
      },
      { cut: true, place: 'lake' },
    ),
    // He was not a gray, ugly duckling anymore!
    shot(
      {
        gray: on(24, 'sad', undefined, { y: 58, scale: 0.7 }),
        swan: on(64, 'happy', 'cheer', { y: 60, scale: 1.2 }),
      },
      { cut: true, place: 'lake' },
    ),
    // He was a beautiful white swan.
    shot(
      {
        swan: on(52, 'happy', 'drift', { y: 60, scale: 1.35 }),
        sparkles: on(100, 'sparkles', 'pulse', { y: 48 }),
      },
      { cut: true, place: 'lake' },
    ),
    // The other swans swam around him happily.
    shot(
      {
        swan: on(50, 'happy', 'drift', FLOAT),
        swan2: on(20, 'happy', 'drift', { fromX: -16, y: 55, flip, slow: true }),
        swan3: on(82, 'happy', 'drift', { fromX: 116, y: 55, slow: true }),
      },
      { cut: true, place: 'lake' },
    ),
    // "Look at the new swan!" said the children.
    shot(
      {
        zeynep: on(70, 'talking', 'cheer', { y: 45 }),
        kerem: on(88, 'happy', 'cheer', { y: 45 }),
        swan: on(34, 'happy', 'drift', FLOAT),
      },
      { cut: true, place: 'lake' },
    ),
    // "He is the most beautiful of all!"
    shot(
      {
        zeynep: on(70, 'happy', 'breathe', { y: 45 }),
        kerem: on(88, 'talking', 'talk', { y: 45 }),
        swan: on(34, 'happy', 'drift', FLOAT),
        sparkles: on(62, 'sparkles', 'pulse', { y: 47 }),
      },
      { place: 'lake' },
    ),
    // The young swan was happy at last.
    shot(
      {
        swan: on(46, 'happy', 'sway', { y: 60, scale: 1.3 }),
        heart: on(74, 'heart', 'pulse', { y: 28 }),
      },
      { cut: true, place: 'lake' },
    ),
  ],
};

// --- The Elves and the Shoemaker ----------------------------------------------

const BENCH = on(66, 'bare', undefined, { y: 60 });
/** Height of the top of the bench. */
const TOP = 43;
const pairs = (n: 1 | 2 | 3) => ({
  shoes: on(n === 1 ? 66 : 54, 'berry', 'pulse', { y: TOP }),
  ...(n > 1 ? { shoes2: on(n === 2 ? 76 : 68, 'brown', 'pulse', { y: TOP }) } : null),
  ...(n > 2 ? { shoes3: on(82, 'berry', 'pulse', { y: TOP }) } : null),
});
const elves = (look: string, act: 'nod' | 'cheer' | 'sway' | 'hop' | 'breathe', y = 60) => ({
  elf: on(26, look, act, { y }),
  elf2: on(46, look, act, { y }),
});

export const elvesShoemaker: StoryScene = {
  place: 'room',
  cast: [
    ['moon', 13, 'sun'],
    ['door', 44, 'picture'],
    ['bed', 54, 'picture'],
    ['wife', 42],
    ['shoemaker', 44],
    ['richMan', 44],
    ['curtain', 58],
    ['bench', 50, 'table'],
    ['leather', 22, 'shoes'],
    ['leather2', 20, 'shoes'],
    ['shoes', 17],
    ['shoes2', 17, 'shoes'],
    ['shoes3', 17, 'shoes'],
    ['tinyClothes', 20],
    ['tinyShoes', 11, 'shoes'],
    ['coins', 16],
    ['elf', 27, 'elfOld'],
    ['elf2', 27, 'elfOld'],
    ['newElf', 29, 'elfNew'],
    ['newElf2', 29, 'elfNew'],
    ['notes', 14],
    ['bubble', 28],
    ['zzz', 15],
    ['heart', 13],
  ],
  shots: [
    // Once upon a time, there was a poor shoemaker.
    shot({ shoemaker: on(54, 'calm', 'breathe') }),
    // He worked hard, but he had very little money.
    shot(
      {
        shoemaker: on(36, 'sad/hold', 'nod'),
        bench: BENCH,
        coins: on(66, 'one', undefined, { y: TOP }),
      },
      { cut: true },
    ),
    // One evening, he had leather for only one pair of shoes.
    shot(
      {
        shoemaker: on(32, 'calm', 'breathe'),
        bench: BENCH,
        leather: on(66, 'leather', undefined, { y: TOP }),
      },
      { place: 'roomNight' },
    ),
    // He cut the leather and left it on his table.
    shot(
      {
        shoemaker: on(36, 'calm/hold', 'nod'),
        bench: BENCH,
        leather: on(66, 'cut', undefined, { y: TOP }),
      },
      { place: 'roomNight' },
    ),
    // Then he went to bed.
    shot(
      { bed: on(56, 'home.bed', 'breathe', { y: 60 }), zzz: on(64, 'zzz', 'float', { y: 26 }) },
      { place: 'roomNight' },
    ),
    // In the morning, he could not believe his eyes.
    shot({ shoemaker: on(54, 'shock/up', 'cheer') }),
    // There was a beautiful pair of shoes on the table!
    shot(
      {
        shoemaker: on(28, 'happy', 'breathe'),
        bench: BENCH,
        shoes: on(66, 'berry', 'pulse', { y: TOP, scale: 1.4 }),
      },
      { cut: true },
    ),
    // A rich man bought them for a good price.
    shot(
      {
        shoemaker: on(26, 'happy/hold', 'nod'),
        richMan: on(72, 'happy/hold', 'breathe', { fromX: 122 }),
        coins: on(48, 'many', 'pulse', { y: 42 }),
      },
      { cut: true },
    ),
    // With the money, the shoemaker bought leather for two pairs.
    shot(
      {
        shoemaker: on(28, 'happy', 'breathe'),
        bench: BENCH,
        leather: on(56, 'leather', undefined, { y: TOP }),
        leather2: on(77, 'leather', undefined, { y: TOP }),
      },
      { cut: true },
    ),
    // The next morning, there were two new pairs of shoes!
    shot({ shoemaker: on(28, 'shock/up', 'cheer'), bench: BENCH, ...pairs(2) }),
    // This happened again and again.
    shot({ bench: BENCH, ...pairs(3), shoemaker: on(28, 'laugh', 'cheer') }, { daysPass: true }),
    // Soon, the shoemaker and his wife were not poor anymore.
    shot(
      {
        shoemaker: on(32, 'happy', 'sway'),
        wife: on(56, 'happy', 'sway'),
        coins: on(82, 'many', undefined, { y: 58, scale: 1.4 }),
      },
      { cut: true },
    ),
    // One night, they hid behind a curtain and waited.
    shot(
      {
        wife: on(72, 'calm', 'breathe'),
        shoemaker: on(30, 'calm', 'breathe'),
        curtain: on(51, 'curtain', undefined, { y: 53 }),
      },
      { place: 'roomNight' },
    ),
    // At midnight, two tiny elves came in.
    shot(
      {
        door: on(80, 'home.door', undefined, { y: 53 }),
        elf: on(30, 'happy', 'hop', { from: [76, 60], y: 60, slow: true }),
        elf2: on(50, 'happy', 'hop', { from: [92, 60], y: 60, slow: true }),
      },
      { place: 'roomNight' },
    ),
    // Their clothes were old and full of holes.
    shot(
      {
        elf: on(38, 'sad', 'breathe', { y: 59, scale: 1.5 }),
        elf2: on(68, 'sad', 'breathe', { y: 59, scale: 1.5 }),
      },
      { cut: true, place: 'roomNight' },
    ),
    // But they worked fast and made shoes all night.
    shot(
      { bench: BENCH, ...pairs(3), ...elves('happy/hold', 'nod') },
      { cut: true, place: 'roomNight' },
    ),
    // "The elves helped us," said the wife.
    shot(
      {
        shoemaker: on(28, 'happy', 'breathe'),
        wife: on(56, 'talk', 'talk'),
        heart: on(42, 'heart', 'pulse', { y: 20 }),
      },
      { cut: true },
    ),
    // "Let's make them some warm clothes."
    shot({
      shoemaker: on(26, 'happy', 'nod'),
      wife: on(52, 'talk', 'talk'),
      bubble: on(80, 'clothes.shirt', undefined, { y: 34 }),
    }),
    // She made tiny shirts and coats, and he made tiny shoes.
    shot(
      {
        wife: on(16, 'happy/hold', 'nod'),
        shoemaker: on(38, 'happy/hold', 'nod'),
        bench: BENCH,
        tinyClothes: on(62, 'clothes', 'pulse', { y: TOP }),
        tinyShoes: on(82, 'tiny', 'pulse', { y: TOP }),
      },
      { cut: true },
    ),
    // That night, they put the presents on the table.
    shot(
      {
        wife: on(16, 'happy', 'breathe'),
        shoemaker: on(36, 'happy', 'breathe'),
        bench: BENCH,
        tinyClothes: on(62, 'clothes', undefined, { y: TOP }),
        tinyShoes: on(82, 'tiny', undefined, { y: TOP }),
      },
      { cut: true, place: 'roomNight' },
    ),
    // The elves found the clothes and put them on.
    shot(
      {
        bench: BENCH,
        newElf: on(26, 'shock/up', 'hop', { y: 60 }),
        newElf2: on(48, 'happy/up', 'hop', { y: 60 }),
      },
      { place: 'roomNight' },
    ),
    // They were so happy that they danced and sang.
    shot(
      {
        newElf: on(36, 'laugh/up', 'laugh', { y: 59, scale: 1.3 }),
        newElf2: on(66, 'laugh/up', 'cheer', { y: 59, scale: 1.3 }),
        notes: on(51, 'notes', 'float', { y: 24 }),
      },
      { cut: true, place: 'roomNight' },
    ),
    // Then they danced out of the door.
    shot(
      {
        door: on(80, 'home.door', undefined, { y: 53 }),
        newElf: on(118, 'happy/wave', 'hop', { from: [46, 60], y: 60, slow: true }),
        newElf2: on(96, 'happy/up', 'hop', { from: [24, 60], y: 60, slow: true }),
      },
      { place: 'roomNight' },
    ),
    // The elves never came back.
    shot({ bench: BENCH, shoemaker: on(30, 'calm', 'breathe') }),
    // But the shoemaker and his wife were happy all their lives.
    shot(
      {
        shoemaker: on(38, 'happy', 'sway'),
        wife: on(64, 'happy', 'sway'),
        heart: on(51, 'heart', 'pulse', { y: 18 }),
      },
      { cut: true },
    ),
  ],
};

// --- Eat, My Coat, Eat! -------------------------------------------------------

const DINNER = on(66, 'cloth', undefined, { y: 62 });
const SOUP = on(47, 'food.soup', undefined, { y: 43 });
const guests = (look: string, act: 'breathe' | 'talk' | 'nod' | 'still' | 'shake' = 'breathe') => ({
  guest: on(62, look, act, { y: 55 }),
  guestWoman: on(79, look, act, { y: 55 }),
  guestTall: on(95, look, act, { y: 55 }),
});
/** The Hodja at the table, in front of his soup. */
const seated = (look: string, act?: 'talk' | 'breathe' | 'nod') => on(26, look, act);
const table = { dinner: DINNER, soup: SOUP };

export const hocaCoat: StoryScene = {
  place: 'hall',
  cast: [
    ['house', 54, 'picture'],
    ['door', 46, 'picture'],
    ['flower', 20, 'picture'],
    ['guest', 38],
    ['guestTall', 38],
    ['guestWoman', 37],
    ['cushion', 34, 'table'],
    ['old', 44, 'hodjaOld'],
    ['fine', 44, 'hodja'],
    ['dinner', 66, 'table'],
    ['soup', 17, 'picture'],
    // In front of the table: the sleeve must be seen in the soup.
    ['dipping', 44, 'hodja'],
    ['bubble', 28],
    ['sparkles', 50],
  ],
  shots: [
    // One day, Nasreddin Hodja went to a big dinner.
    shot(
      {
        house: on(74, 'home.house', undefined, { y: 56 }),
        old: on(38, 'happy', 'hop', { fromX: -20, slow: true }),
      },
      { place: 'village' },
    ),
    // He was coming from his garden, so he was wearing old clothes.
    shot(
      { flower: on(28, 'nature.flower', 'sway', { y: 58 }), old: on(56, 'happy', 'breathe') },
      { place: 'meadow' },
    ),
    // At the door, nobody said hello to him.
    shot({ old: on(24, 'calm/wave', 'breathe'), ...guests('calm') }),
    // Nobody gave him a seat or any food.
    shot(
      { old: on(24, 'sad', 'breathe'), ...guests('happy', 'talk'), dinner: DINNER },
      { cut: true },
    ),
    // The Hodja waited for a long time.
    shot({ old: on(48, 'sad/hold', 'breathe') }, { cut: true }),
    // Then he went home quietly.
    shot({ old: on(-20, 'sad', 'sway', { fromX: 60, slow: true }) }, { place: 'evening' }),
    // He put on his best coat, a beautiful fur coat.
    shot(
      { fine: on(52, 'happy', 'sway'), sparkles: on(92, 'sparkles', 'pulse', { y: 48 }) },
      { place: 'room' },
    ),
    // Then he went back to the dinner.
    shot(
      {
        house: on(74, 'home.house', undefined, { y: 56 }),
        fine: on(40, 'happy', 'hop', { fromX: -20, slow: true }),
      },
      { place: 'village' },
    ),
    // This time, everybody smiled at him.
    shot({ fine: on(24, 'happy', 'breathe'), ...guests('happy', 'nod') }),
    // "Welcome, Hodja! Please sit here!" they said.
    shot(
      {
        fine: on(20, 'happy', 'breathe'),
        cushion: on(42, 'cushion', undefined, { y: 60 }),
        guest: on(64, 'talk/wave', 'talk', { y: 55 }),
        guestTall: on(86, 'happy', 'nod', { y: 55 }),
      },
      { cut: true },
    ),
    // They gave him the best seat and a hot bowl of soup.
    shot({ fine: seated('happy', 'breathe'), ...guests('happy'), ...table }, { cut: true }),
    // The Hodja took the sleeve of his coat.
    shot({ fine: seated('calm/hold', 'breathe'), ...guests('calm'), ...table }),
    // He put it into the soup.
    shot({
      dipping: on(33, 'happy/dip', 'nod', { flip, y: 55 }),
      ...guests('shock', 'still'),
      ...table,
    }),
    // "Eat, my coat, eat!" he said.
    shot({
      dipping: on(33, 'talk/dip', 'nod', { flip, y: 55 }),
      ...guests('shock', 'still'),
      ...table,
    }),
    // Everybody looked at him in surprise.
    shot(
      {
        guest: on(24, 'shock', 'breathe'),
        guestWoman: on(50, 'shock', 'breathe'),
        guestTall: on(76, 'shock', 'breathe'),
      },
      { cut: true },
    ),
    // "Hodja, what are you doing?" asked a man.
    shot(
      {
        fine: seated('calm'),
        ...guests('shock', 'still'),
        guest: on(62, 'talk/up', 'talk', { y: 55 }),
        ...table,
      },
      { cut: true },
    ),
    // The Hodja smiled.
    shot({ fine: on(50, 'happy', 'breathe', { scale: 1.15 }) }, { cut: true }),
    // "When I came in old clothes, nobody gave me food."
    shot(
      {
        fine: on(28, 'talk', 'talk'),
        old: on(74, 'sad', undefined, { scale: 0.8 }),
        bubble: on(52, 'no:food.soup', undefined, { y: 32 }),
      },
      { cut: true },
    ),
    // "Now I have a fine coat, and you give me soup."
    shot(
      { fine: on(34, 'talk/wave', 'talk'), bubble: on(66, 'food.soup', undefined, { y: 34 }) },
      { cut: true },
    ),
    // "So the soup is for my coat, not for me!"
    shot({ fine: seated('talk/wave', 'talk'), ...guests('sad', 'still'), ...table }, { cut: true }),
    // The people were quiet, and their faces turned red.
    shot(
      {
        guest: on(24, 'blush', 'breathe'),
        guestWoman: on(50, 'blush', 'breathe'),
        guestTall: on(76, 'blush', 'breathe'),
      },
      { cut: true },
    ),
    // We should not judge people by their clothes.
    shot({ old: on(32, 'happy', 'sway'), fine: on(70, 'happy', 'sway') }, { cut: true }),
  ],
};

// --- Our Teeth ----------------------------------------------------------------

const MOUTH = { y: 58 };

export const ourTeeth: StoryScene = {
  place: 'plain',
  cast: [
    ['mirror', 52, 'picture'],
    ['mouth', 62, 'bigMouth'],
    ['apple', 24, 'picture'],
    ['zeynep', 48],
    ['kerem', 48],
    ['nehir', 48],
    ['baby', 44],
    ['grownUp', 46],
    ['dentist', 46],
    ['tooth', 44],
    ['small', 24, 'tooth'],
    ['germ', 22],
    ['germ2', 18, 'germ'],
    ['candy', 24, 'picture'],
    ['candy2', 24, 'picture'],
    ['water', 26, 'picture'],
    ['brush', 32, 'hanging'],
    ['sun', 16],
    ['moon', 16, 'sun'],
    ['clock', 30, 'picture'],
    ['bubble', 30],
    ['cross', 30, 'bubble'],
    ['heart', 14],
  ],
  shots: [
    // Smile and look in a mirror.
    shot({ mirror: on(70, 'home.mirror'), zeynep: on(34, 'happy', 'breathe') }),
    // Can you see your teeth?
    shot({ mouth: on(50, 'milk', 'breathe', MOUTH) }),
    // Teeth help us bite and chew our food.
    shot(
      { mouth: on(40, 'milk', 'talk', MOUTH), apple: on(84, 'fruit.apple', 'nod', { y: 44 }) },
      { cut: true },
    ),
    // They also help us speak clearly.
    shot({ kerem: on(30, 'talking', 'talk'), nehir: on(72, 'happy', 'nod') }),
    // Babies usually have no teeth.
    shot(
      {
        baby: on(28, 'laugh', 'laugh'),
        mouth: on(72, 'gums', 'breathe', { y: 54, scale: 0.75 }),
      },
      { cut: true },
    ),
    // Their first teeth come in when they are about six months old.
    shot({
      baby: on(28, 'happy', 'breathe'),
      mouth: on(72, 'first', 'pulse', { y: 54, scale: 0.75 }),
    }),
    // These are called baby teeth, or milk teeth.
    shot({
      tooth: on(38, 'happy', 'sway', { scale: 0.8 }),
      bubble: on(70, 'drink.milk', undefined, { y: 40 }),
    }),
    // Children have twenty baby teeth.
    shot({ mouth: on(50, 'milk', 'breathe', MOUTH) }, { cut: true }),
    // At about six years old, baby teeth start to fall out.
    shot(
      {
        mouth: on(50, 'gap', undefined, MOUTH),
        small: {
          ...on(56, 'shock', undefined, { slow: true, scale: 0.7 }),
          from: [54, 36],
          at: [80, 56],
        },
      },
      { cut: true },
    ),
    // New, bigger teeth grow in their place.
    shot({ mouth: on(50, 'new', 'breathe', MOUTH) }),
    // Adults usually have thirty-two teeth.
    shot(
      {
        grownUp: on(20, 'happy', 'breathe'),
        mouth: on(68, 'grown', 'breathe', { y: 56, scale: 0.95 }),
      },
      { cut: true },
    ),
    // These teeth must last for the rest of our lives.
    shot(
      {
        tooth: on(50, 'happy/shine', 'sway'),
        heart: on(84, 'heart', 'pulse', { y: 32 }),
      },
      { cut: true },
    ),
    // The outside of a tooth is called enamel.
    shot({ tooth: on(50, 'calm/strong', 'pulse') }),
    // Enamel is the hardest part of the human body.
    shot({ tooth: on(50, 'happy/strong', 'cheer') }),
    // But sugar and germs can make holes in it.
    shot({
      tooth: on(52, 'shock/holes', 'shiver'),
      germ: on(20, 'laugh', 'hop', { fromX: -14 }),
      germ2: on(82, 'laugh', 'hop', { fromX: 114, y: 34 }),
      candy: on(82, 'food.candy', 'sway', { y: 58 }),
    }),
    // These holes are called cavities.
    shot({ tooth: on(50, 'sad/holes', 'breathe', { scale: 1.15 }) }),
    // So how can we keep our teeth healthy?
    shot({
      kerem: on(32, 'talking', 'breathe'),
      bubble: on(66, 'body.tooth', undefined, { y: 38 }),
    }),
    // Brush your teeth twice a day, in the morning and at night.
    shot(
      {
        sun: on(18, 'sun', 'pulse', { y: 22 }),
        moon: on(84, 'moon', 'pulse', { y: 22 }),
        tooth: on(48, 'happy/shine', 'breathe'),
        brush: on(66, 'home.toothbrush', 'shake', { y: 46 }),
      },
      { cut: true },
    ),
    // Brush for two minutes every time.
    shot(
      {
        tooth: on(34, 'happy/shine', 'breathe'),
        brush: on(52, 'home.toothbrush', 'shake', { y: 46 }),
        clock: on(82, 'home.clock', 'shiver', { y: 48 }),
      },
      { cut: true },
    ),
    // Eat less candy and drink water instead of sugary drinks.
    shot({
      nehir: on(26, 'happy', 'breathe'),
      cross: on(56, 'no:food.candy', undefined, { y: 38 }),
      water: on(82, 'drink.water', 'pulse', { y: 54 }),
    }),
    // Visit the dentist regularly.
    shot(
      {
        dentist: on(34, 'happy/wave', 'breathe'),
        zeynep: on(70, 'happy', 'breathe', { fromX: 116 }),
      },
      { cut: true },
    ),
    // Take care of your teeth, and they will take care of you!
    shot(
      {
        zeynep: on(18, 'happy', 'cheer'),
        tooth: on(50, 'happy/shine', 'sway'),
        kerem: on(82, 'happy', 'cheer'),
        heart: on(50, 'heart', 'pulse', { y: 14 }),
      },
      { cut: true },
    ),
  ],
};
