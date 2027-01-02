import type { LanguageCode } from '@/features/languages';
import { planConcepts } from '@/features/games/multiple-choice/round';
import { shuffle, type Rng } from '@/features/quiz/rng';
import { learnedCount, type Deck, type Grade } from '@/features/srs';

import { canSpell, letterOptions } from './letters';
import { STAGE_COUNT, stagePool, type MiniWorld } from './worlds';

/**
 * listen: hear a word, tap its picture among 4.
 * read: see a picture, find its written word among 4; a tap reads a word out,
 *   a second tap on the same word answers.
 * basket: hear a word, drag (or tap) its picture into the basket among 3.
 * memory: turn cards to find 3 pairs; each card says its word.
 * shadow: see a picture (its word is said), tap its shadow among 3.
 * balloon: hear a word, pop the balloon that carries its picture among 4.
 * fog: rub a steamy window until the picture shows; its word is said.
 * jigsaw: put a picture cut in four back together; its word is said.
 * missing: look at 3 pictures, one hides; pick it among 3.
 * train: hear 2-3 words in a row, put their pictures on the train in that order.
 * letter: see a picture and its word without the first letter; pick it among 3.
 * spell: put the letters of a short word in order.
 *
 * "read", "letter" and "spell" are only for children who have started to read.
 *
 * `intro` marks the first activity of its kind in a session: only then is
 * the instruction ("Which one?") spoken; later ones say just the word.
 */
export type ChoiceKind = 'listen' | 'read' | 'basket' | 'shadow' | 'balloon';
export type MiniActivity =
  | { kind: ChoiceKind; target: string; options: string[]; intro: boolean }
  | { kind: 'fog' | 'jigsaw' | 'spell'; target: string; intro: boolean }
  | { kind: 'letter'; target: string; letters: string[]; intro: boolean }
  | { kind: 'missing'; target: string; shown: string[]; options: string[]; intro: boolean }
  | { kind: 'train'; order: string[]; options: string[]; intro: boolean }
  | { kind: 'memory'; pairs: string[]; intro: boolean };
export type MiniKind = MiniActivity['kind'];

/**
 * Games of looking and touching: they show a word and say it, but winning them
 * does not prove the word is known.
 */
export const LOOK_KINDS = ['shadow', 'fog', 'jigsaw', 'missing'] as const;

/** kids-ux: about 8–10 activities, five minutes. */
export const SESSION_LENGTH = 10;
export const OPTION_COUNT = { listen: 4, read: 4, basket: 3, shadow: 3, balloon: 4 } as const;

/**
 * Topics whose pictures share one outline (color swatches, body parts drawn on
 * the same child, both halves of an opposite): their shadows look alike.
 */
export const NO_SHADOW_WORLDS: readonly string[] = [
  'colors',
  'body',
  'opposites',
  // Heads and shoulders make nearly the same shadow.
  'people',
  'feelings',
  'jobs',
  'actions',
  'tales',
];
/** Plain color swatches: four pieces of one color are no puzzle. */
export const NO_JIGSAW_WORLDS: readonly string[] = ['colors'];

/**
 * The games of a session, by stage (LNG-58):
 * 1 meet: windows and puzzles show a word, then listening asks for it.
 * 2 find: hear a word and find it, in balloons, a basket or shadows.
 * 3 remember: memory, the train and "who is hiding".
 * 4 master: every game once.
 * The order changes a little each time, so a child never knows what is behind
 * the next door. A looking game keeps following a word game.
 */
export function planFor(
  world: Pick<MiniWorld, 'id'>,
  stage: number,
  rng: Rng,
  reads = false,
): MiniKind[] {
  const [look, puzzle] = shuffle(['fog', 'jigsaw'] as const, rng);
  const [grab, drop] = shuffle(['balloon', 'basket'] as const, rng);
  const plans: MiniKind[][] = reads
    ? readerPlans(rng, { look, puzzle, grab, drop })
    : [
        [look, puzzle, 'listen', look, puzzle, 'listen', look, 'listen', puzzle, 'listen'],
        ['listen', 'shadow', grab, drop, 'shadow', grab, 'listen', drop, 'shadow', grab],
        [
          'missing',
          'listen',
          grab,
          'memory',
          'missing',
          'train',
          drop,
          'missing',
          'memory',
          'train',
        ],
        masterPlan(rng, [grab, drop]),
      ];
  return plans[stage - 1].map((kind) =>
    (kind === 'shadow' && NO_SHADOW_WORLDS.includes(world.id)) ||
    (kind === 'jigsaw' && NO_JIGSAW_WORLDS.includes(world.id))
      ? // "Who is hiding" already has its place in the last stage.
        stage === STAGE_COUNT
        ? 'listen'
        : 'missing'
      : kind,
  );
}

/**
 * The same four steps for a child who has started to read (LNG-61): letters
 * from the first stage on, whole words to find, then words to build.
 */
function readerPlans(
  rng: Rng,
  { look, puzzle, grab, drop }: Record<'look' | 'puzzle' | 'grab' | 'drop', MiniKind>,
): MiniKind[][] {
  const looks = shuffle(LOOK_KINDS, rng);
  const [middle, last] = shuffle([drop, 'train'] as const, rng);
  return [
    [look, puzzle, 'listen', 'letter', look, 'listen', 'letter', puzzle, 'read', 'letter'],
    ['listen', 'letter', grab, 'shadow', 'read', 'letter', drop, 'spell', 'shadow', 'read'],
    ['missing', 'letter', 'spell', 'memory', grab, 'read', 'train', 'letter', 'missing', drop],
    ['listen', looks[0], 'letter', middle, 'spell', 'memory', looks[1], 'read', 'letter', last],
  ];
}

function masterPlan(rng: Rng, [first, second]: readonly MiniKind[]): MiniKind[] {
  const looks = shuffle(LOOK_KINDS, rng);
  const [middle, last] = shuffle([second, 'train'] as const, rng);
  return [
    'listen',
    looks[0],
    first,
    looks[1],
    middle,
    'memory',
    looks[2],
    'listen',
    looks[3],
    last,
  ];
}

/** Whether an activity's answer goes into the spaced-repetition deck. */
export function isGraded(kind: MiniKind): boolean {
  return kind === 'listen' || kind === 'read' || kind === 'basket' || kind === 'balloon';
}
export const MEMORY_PAIRS = 3;
export const MISSING_SHOWN = 3;
/** A child who knows this many words gets three wagons (and four pictures) instead of two. */
export const LONG_TRAIN_FROM = 10;

/** Before this activity stage 1 listens only for words it has just shown. */
const MEET_FIRST = 6;

type BuildInput = {
  world: MiniWorld;
  /** 1–4. */
  stage: number;
  /** New words of this stage met in earlier sessions; the others come first. */
  met?: readonly string[];
  deck: Deck;
  today: number;
  rng: Rng;
  /** For a child who has started to read: adds the letter and word games. */
  written?: { word: (id: string) => string; language: LanguageCode };
};

/**
 * A session in one stage of a topic. The stage's new words come first, then
 * words of the topic in spaced-repetition order (due, then weakest). Nothing
 * from other topics or later stages ever shows up. The train, the memory pairs
 * and "find the word" use words already met in the session.
 */
export function buildMiniSession({
  world,
  stage,
  met: metBefore = [],
  deck,
  today,
  rng,
  written,
}: BuildInput): MiniActivity[] {
  const own = world.stages[stage - 1];
  const pool = stagePool(world, stage);
  const unmet = own.filter((id) => !metBefore.includes(id));
  const inPool = Object.fromEntries(Object.entries(deck).filter(([id]) => pool.includes(id)));
  const queue = [...new Set([...unmet, ...planConcepts(inPool, today, pool)])];

  const met: string[] = [];
  const asked: string[] = [];
  const spelled: string[] = [];
  const seen = new Set<MiniKind>();
  /** Other pictures; of the same kind first ("blue" among colors, not next to a blue circle). */
  const others = (not: readonly string[], count: number) => {
    const kindOf = (id: string) => id.split('.')[0];
    const rest = shuffle(
      pool.filter((id) => !not.includes(id)),
      rng,
    );
    const same = rest.filter((id) => kindOf(id) === kindOf(not[0] ?? ''));
    return [...same, ...rest.filter((id) => !same.includes(id))].slice(0, count);
  };
  const known = (count: number) => {
    const words = shuffle([...new Set(met)], rng);
    return [...words, ...others(words, count)].slice(0, count);
  };
  /** The word used least in this session; never the same twice in a row. */
  const leastUsed = (from: readonly string[], used: readonly string[]) => {
    const times = (id: string) => used.filter((x) => x === id).length;
    const last = used.at(-1);
    const free = from.length > 1 ? from.filter((id) => id !== last) : from;
    return free.reduce((best, id) => (times(id) < times(best) ? id : best));
  };
  const nextWord = () => leastUsed(queue, met);
  const metWord = () => (met.length > 0 ? leastUsed([...new Set(met)], asked) : nextWord());

  return planFor(world, stage, rng, !!written).map((planned, i): MiniActivity => {
    const short = (written ? [...new Set(met)] : []).filter((id) => canSpell(written!.word(id)));
    // No short word met yet: its first letter instead.
    const kind = planned === 'spell' && short.length === 0 ? 'letter' : planned;
    const intro = !seen.has(kind);
    seen.add(kind);
    if (kind === 'memory') return { kind, intro, pairs: known(MEMORY_PAIRS) };
    if (kind === 'train') {
      const long = learnedCount(deck) >= LONG_TRAIN_FROM && pool.length > 3;
      const order = known(long ? 3 : 2);
      return { kind, intro, order, options: shuffle([...order, ...others(order, 1)], rng) };
    }
    if (kind === 'spell') {
      const target = leastUsed(short, spelled);
      spelled.push(target);
      return { kind, intro, target };
    }
    const target =
      kind === 'read' || (stage === 1 && kind === 'listen' && i < MEET_FIRST)
        ? metWord()
        : nextWord();
    met.push(target);
    if (isGraded(kind)) asked.push(target);
    if (kind === 'fog' || kind === 'jigsaw') return { kind, intro, target };
    if (kind === 'letter') {
      const { word, language } = written!;
      const letters = letterOptions(word(target), world.concepts.map(word), language, rng);
      return { kind, intro, target, letters };
    }
    if (kind === 'missing') {
      const extra = others([target], MISSING_SHOWN + 1);
      return {
        kind,
        intro,
        target,
        shown: shuffle([target, ...extra.slice(0, MISSING_SHOWN - 1)], rng),
        options: shuffle([target, ...extra.slice(MISSING_SHOWN - 1)], rng),
      };
    }
    const rest = others([target], OPTION_COUNT[kind] - 1);
    return { kind, intro, target, options: shuffle([target, ...rest], rng) };
  });
}

/** The words an activity is about. */
export function activityWords(a: MiniActivity): string[] {
  return a.kind === 'memory' ? a.pairs : a.kind === 'train' ? a.order : [a.target];
}

/** Tries on one listen/basket activity. */
export type ChoiceState = { wrong: string[]; solved: boolean };

export const START_CHOICE: ChoiceState = { wrong: [], solved: false };
/** kids-ux: after two misses the right picture glows. */
export const HINT_AFTER_MISSES = 2;

export function pickChoice(
  state: ChoiceState,
  target: string,
  picked: string,
): { state: ChoiceState; right: boolean } {
  if (state.solved) return { state, right: false };
  if (picked === target) return { state: { ...state, solved: true }, right: true };
  const wrong = state.wrong.includes(picked) ? state.wrong : [...state.wrong, picked];
  return { state: { ...state, wrong }, right: false };
}

export function showHint(state: ChoiceState): boolean {
  return !state.solved && state.wrong.length >= HINT_AFTER_MISSES;
}

/** Right first time: good. One miss: hard. With the hint: again (it comes back soon). */
export function choiceGrade(state: ChoiceState): Grade {
  if (state.wrong.length === 0) return 'good';
  return state.wrong.length < HINT_AFTER_MISSES ? 'hard' : 'again';
}

/**
 * "read": the first tap on a word selects it (and the screen reads it out);
 * a tap on the word already selected is the answer.
 */
export function tapWord(
  selected: string | null,
  picked: string,
): { kind: 'select'; selected: string } | { kind: 'answer'; picked: string } {
  return selected === picked ? { kind: 'answer', picked } : { kind: 'select', selected: picked };
}
