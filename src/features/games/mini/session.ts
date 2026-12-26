import { planConcepts } from '@/features/games/multiple-choice/round';
import { shuffle, type Rng } from '@/features/quiz/rng';
import type { Deck, Grade } from '@/features/srs';

import type { MiniWorld } from './worlds';

/**
 * listen: hear a word, tap its picture among 4.
 * read: see a picture, find its written word among 4; a tap reads a word out,
 *   a second tap on the same word answers.
 * basket: hear a word, drag (or tap) its picture into the basket among 3.
 * memory: turn cards to find 3 pairs; each card says its word.
 * shadow: see a picture (its word is said), tap its shadow among 3.
 * balloon: hear a word, pop the balloon that carries its picture among 4.
 *
 * `intro` marks the first activity of its kind in a session: only then is
 * the instruction ("Which one?") spoken; later ones say just the word.
 */
export type MiniActivity =
  | {
      kind: 'listen' | 'read' | 'basket' | 'shadow' | 'balloon';
      target: string;
      options: string[];
      intro: boolean;
    }
  | { kind: 'memory'; pairs: string[]; intro: boolean };

/**
 * kids-ux: about 8–10 activities, five minutes. Picture games come first; the
 * one reading game ("read") sits late in the session.
 */
export const SESSION_PLAN: readonly MiniActivity['kind'][] = [
  'listen',
  'shadow',
  'balloon',
  'basket',
  'memory',
  'listen',
  'read',
  'shadow',
  'balloon',
];
export const OPTION_COUNT = { listen: 4, read: 4, basket: 3, shadow: 3, balloon: 4 } as const;

/**
 * Worlds whose pictures share one outline (colour swatches, body parts drawn
 * on the same child): their shadows look alike, so "listen" takes the place
 * of "shadow" there.
 */
export const NO_SHADOW_WORLDS: readonly string[] = ['colors', 'body'];

/** The session plan for a world. */
export function planFor(world: Pick<MiniWorld, 'id'>): MiniActivity['kind'][] {
  return SESSION_PLAN.map((kind) =>
    kind === 'shadow' && NO_SHADOW_WORLDS.includes(world.id) ? 'listen' : kind,
  );
}

/** Activities that teach the word and go into the review deck ("shadow" matches shapes, "memory" only repeats). */
export function isGraded(kind: MiniActivity['kind']): boolean {
  return kind !== 'shadow' && kind !== 'memory';
}
export const MEMORY_PAIRS = 3;

type BuildInput = { world: MiniWorld; deck: Deck; today: number; rng: Rng };

/**
 * A session in one world. Words to ask come in spaced-repetition order (due,
 * then new, then weakest); wrong options are other words of the same world.
 * Memory pairs use words already asked in the session, so children meet them
 * again.
 */
export function buildMiniSession({ world, deck, today, rng }: BuildInput): MiniActivity[] {
  const { concepts } = world;
  const plan = planFor(world);
  const asks = plan.filter((k) => k !== 'memory').length;
  const queue = planConcepts(deck, today, concepts).slice(0, asks);
  if (concepts.length < OPTION_COUNT.listen || queue.length === 0) return [];

  const asked: string[] = [];
  const seen = new Set<MiniActivity['kind']>();
  let next = 0;
  return plan.map((kind): MiniActivity => {
    const intro = !seen.has(kind);
    seen.add(kind);
    if (kind === 'memory') {
      const known = [...new Set(asked)];
      const extra = shuffle(
        concepts.filter((id) => !known.includes(id)),
        rng,
      );
      return { kind, intro, pairs: [...shuffle(known, rng), ...extra].slice(0, MEMORY_PAIRS) };
    }
    const target = queue[next % queue.length];
    next += 1;
    asked.push(target);
    const others = shuffle(
      concepts.filter((id) => id !== target),
      rng,
    ).slice(0, OPTION_COUNT[kind] - 1);
    return { kind, intro, target, options: shuffle([target, ...others], rng) };
  });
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
