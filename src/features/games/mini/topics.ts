import { STAGE_COUNT, type MiniWorld } from './worlds';

/** How far a child is in one topic. */
export type TopicState = {
  /** Stages finished, 0–4: the stars on the topic's card. */
  done: number;
  /** New words of the current stage that have come up so far. */
  met: string[];
};

/** Topics of one child in one course (LNG-58). */
export type Topics = {
  progress: Record<string, TopicState>;
  /** Topics a grown-up picked; null: they open on their own. */
  chosen: string[] | null;
};

export const NO_TOPICS: Topics = { progress: {}, chosen: null };

/** Unfinished topics open at once when no grown-up picked any (kids-ux: few choices). */
export const OPEN_AT_ONCE = 4;

export function parseTopics(raw: unknown): Topics {
  const data = (raw ?? {}) as { progress?: unknown; chosen?: unknown };
  const strings = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  const progress: Record<string, TopicState> = {};
  if (data.progress && typeof data.progress === 'object') {
    for (const [id, value] of Object.entries(data.progress)) {
      const done = (value as Partial<TopicState> | null)?.done;
      if (typeof done !== 'number' || !Number.isInteger(done)) continue;
      progress[id] = {
        done: Math.min(Math.max(done, 0), STAGE_COUNT),
        met: strings((value as Partial<TopicState>).met),
      };
    }
  }
  const chosen = strings(data.chosen);
  return { progress, chosen: chosen.length > 0 ? chosen : null };
}

export function topicState(topics: Topics, id: string): TopicState {
  return topics.progress[id] ?? { done: 0, met: [] };
}

/** The stage to play next, 1–4; a finished topic stays at its last one. */
export function currentStage(topics: Topics, id: string): number {
  return Math.min(topicState(topics, id).done + 1, STAGE_COUNT);
}

/**
 * Topics the child can pick, in course order: those a grown-up picked, or the
 * finished ones and the next four.
 */
export function openTopics<T extends Pick<MiniWorld, 'id'>>(
  worlds: readonly T[],
  topics: Topics,
): T[] {
  const chosen = topics.chosen && worlds.filter((w) => topics.chosen!.includes(w.id));
  if (chosen && chosen.length > 0) return chosen;
  let left = OPEN_AT_ONCE;
  return worlds.filter((w) => topicState(topics, w.id).done === STAGE_COUNT || left-- > 0);
}

/**
 * A grown-up opens or closes a topic. From then on the list is theirs. The
 * last open topic cannot be closed: the child would have nothing to play.
 */
export function setTopicOpen(
  worlds: readonly Pick<MiniWorld, 'id'>[],
  topics: Topics,
  id: string,
  open: boolean,
): Topics {
  const now = openTopics(worlds, topics).map((w) => w.id);
  const chosen = worlds.map((w) => w.id).filter((x) => (x === id ? open : now.includes(x)));
  return chosen.length === 0 ? topics : { ...topics, chosen };
}

/**
 * After a session in a stage. The stage is finished once each of its new words
 * has come up, however many sessions that takes; replaying an old one changes
 * nothing.
 */
export function finishStageSession(
  topics: Topics,
  world: MiniWorld,
  stage: number,
  words: readonly string[],
): { topics: Topics; stageDone: boolean } {
  const state = topicState(topics, world.id);
  if (stage !== state.done + 1) return { topics, stageDone: false };
  const own = world.stages[stage - 1];
  const met = own.filter((id) => state.met.includes(id) || words.includes(id));
  const stageDone = met.length === own.length;
  const next = stageDone ? { done: stage, met: [] } : { done: state.done, met };
  return {
    topics: { ...topics, progress: { ...topics.progress, [world.id]: next } },
    stageDone,
  };
}
