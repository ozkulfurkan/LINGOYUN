// Which words clearly belong together, for "which one is different?" (LNG-55).
// A topic of the content is not enough: "tail" is filed under pets and
// "breakfast" under food. Words that fit two groups are left out: a chicken is
// an animal and a meal, a toy car is a toy and a vehicle.

export const GROUPS = {
  animals: ['animal', 'kid_zoo'],
  food: ['food', 'fruit', 'vegetable', 'drink', 'kid_food', 'kid_fruits_vegetables'],
  clothes: ['clothes'],
  body: ['body'],
  vehicles: ['vehicle'],
  toys: ['toy'],
  colors: ['color'],
  numbers: ['number'],
  days: ['day'],
  months: ['month'],
  jobs: ['kid_jobs'],
  sports: ['kid_sports'],
} as const satisfies Record<string, readonly string[]>;

export type GroupId = keyof typeof GROUPS;

const LEFT_OUT = new Set([
  ...['fish', 'chicken', 'duck', 'octopus', 'crab', 'worm'].map((n) => `animal.${n}`),
  ...['food', 'breakfast', 'lunch', 'dinner', 'salt'].map((n) => `food.${n}`),
  'fruit.fruit',
  'fruit.orange',
  'fruit.peach',
  'vegetable.vegetable',
  'color.orange',
  ...['bag', 'umbrella', 'button', 'zipper', 'glasses', 'belt'].map((n) => `clothes.${n}`),
  ...['wheel', 'road', 'traffic_light', 'skateboard', 'sled'].map((n) => `vehicle.${n}`),
  ...['toy_car', 'toy_train', 'ball', 'jump_rope', 'bubbles', 'slide', 'swing'].map(
    (n) => `toy.${n}`,
  ),
  ...['first', 'second', 'third'].map((n) => `number.${n}`),
  'month.may',
  'month.march',
  ...['worker', 'hammer', 'tool', 'inventor'].map((n) => `kid_jobs.${n}`),
]);
/** Only the sports themselves, not players, places and things. */
const SPORTS = new Set(
  [
    'basketball',
    'volleyball',
    'tennis',
    'swimming',
    'table_tennis',
    'gymnastics',
    'karate',
    'skiing',
    'ice_skating',
    'horse_riding',
    'baseball',
    'golf',
    'bowling',
  ].map((n) => `kid_sports.${n}`),
);

/** The group a concept clearly belongs to, or null. */
export function groupOf(conceptId: string): GroupId | null {
  if (LEFT_OUT.has(conceptId)) return null;
  const [topic, name = ''] = conceptId.split('.');
  // Example sentences share their topic's name: "kid_zoo.s1_lion_big".
  if (/^s\d_/.test(name)) return null;
  if (topic === 'kid_sports' && !SPORTS.has(conceptId)) return null;
  for (const [group, topics] of Object.entries(GROUPS))
    if ((topics as readonly string[]).includes(topic)) return group as GroupId;
  return null;
}
