import { planConcepts } from '@/features/games/multiple-choice/round';
import { shuffle, type Rng } from '@/features/quiz/rng';
import { learnedCount, type Deck, type Grade } from '@/features/srs';

import type { MiniWorld } from './worlds';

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
 *
 * `intro` marks the first activity of its kind in a session: only then is
 * the instruction ("Which one?") spoken; later ones say just the word.
 */
export type ChoiceKind = 'listen' | 'read' | 'basket' | 'shadow' | 'balloon';
export type MiniActivity =
  | { kind: ChoiceKind; target: string; options: string[]; intro: boolean }
  | { kind: 'fog' | 'jigsaw'; target: string; intro: boolean }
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
 * Worlds whose pictures share one outline (colour swatches, body parts drawn
 * on the same child): their shadows look alike, so "listen" takes the place
 * of "shadow" there.
 */
export const NO_SHADOW_WORLDS: readonly string[] = ['colors', 'body'];
/** Plain colour swatches: four pieces of one colour are no puzzle. */
export const NO_JIGSAW_WORLDS: readonly string[] = ['colors'];

/**
 * The session plan for a world. Every game comes up in every session, but in a
 * new order each time, so a child never knows what is behind the next door.
 * Fixed points: a listening game opens, a looking game follows every word game,
 * and the train waits until there are enough words to put on it.
 */
export function planFor(world: Pick<MiniWorld, 'id'>, rng: Rng): MiniKind[] {
  const looks = shuffle(LOOK_KINDS, rng).map((kind): MiniKind =>
    (kind === 'shadow' && NO_SHADOW_WORLDS.includes(world.id)) ||
    (kind === 'jigsaw' && NO_JIGSAW_WORLDS.includes(world.id))
      ? 'listen'
      : kind,
  );
  const [first, second] = shuffle(['balloon', 'basket'] as const, rng);
  const [middle, last] = shuffle([second, 'train'] as const, rng);
  return ['listen', looks[0], first, looks[1], middle, 'memory', looks[2], 'read', looks[3], last];
}

/** Whether an activity's answer goes into the spaced-repetition deck. */
export function isGraded(kind: MiniKind): boolean {
  return kind === 'listen' || kind === 'read' || kind === 'basket' || kind === 'balloon';
}
export const MEMORY_PAIRS = 3;
export const MISSING_SHOWN = 3;
/** A child who knows this many words gets three wagons (and four pictures) instead of two. */
export const LONG_TRAIN_FROM = 10;

type BuildInput = { world: MiniWorld; deck: Deck; today: number; rng: Rng };

/**
 * A session in one world. Words to ask come in spaced-repetition order (due,
 * then new, then weakest); wrong options are other words of the same world.
 * The train, the memory pairs and the later looking games use words already
 * met in the session, so children meet them again.
 */
export function buildMiniSession({ world, deck, today, rng }: BuildInput): MiniActivity[] {
  const { concepts } = world;
  const queue = planConcepts(deck, today, concepts);
  // The missing game shows three pictures and offers two others.
  if (concepts.length < MISSING_SHOWN + 2 || queue.length === 0) return [];

  const met: string[] = [];
  const seen = new Set<MiniKind>();
  let next = 0;
  let again = 0;
  const others = (not: readonly string[], count: number) =>
    shuffle(
      concepts.filter((id) => !not.includes(id)),
      rng,
    ).slice(0, count);
  const known = (count: number) => {
    const words = shuffle([...new Set(met)], rng);
    return [...words, ...others(words, count)].slice(0, count);
  };
  const newWord = () => {
    const id = queue[next % queue.length];
    next += 1;
    met.push(id);
    return id;
  };

  return planFor(world, rng).map((kind, i): MiniActivity => {
    const intro = !seen.has(kind);
    seen.add(kind);
    if (kind === 'memory') return { kind, intro, pairs: known(MEMORY_PAIRS) };
    if (kind === 'train') {
      const long = learnedCount(deck) >= LONG_TRAIN_FROM;
      const order = known(long ? 3 : 2);
      return { kind, intro, order, options: shuffle([...order, ...others(order, 1)], rng) };
    }
    if (kind === 'fog' || kind === 'jigsaw' || kind === 'missing' || kind === 'shadow') {
      // Early ones bring a new word, later ones one the child has just met.
      const target = i < 5 ? newWord() : met[again++ % met.length];
      if (kind === 'fog' || kind === 'jigsaw') return { kind, intro, target };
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
      const rest = others([target], OPTION_COUNT.shadow - 1);
      return { kind, intro, target, options: shuffle([target, ...rest], rng) };
    }
    const target = newWord();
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
