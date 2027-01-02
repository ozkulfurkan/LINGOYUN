import { content } from '@/content/bundle';
import { loadTopics, removeTopics, saveTopics } from '@/storage/topics';

import {
  currentStage,
  finishStageSession,
  NO_TOPICS,
  openTopics,
  parseTopics,
  setTopicOpen,
  topicState,
  type Topics,
} from './topics';
import { miniWorlds } from './worlds';

const worlds = miniWorlds(content, 'tr-en');
const [colors, numbers] = worlds;
const ids = (topics: Topics) => openTopics(worlds, topics).map((w) => w.id);
const done = (...list: string[]): Topics => ({
  progress: Object.fromEntries(list.map((id) => [id, { done: 4, met: [] }])),
  chosen: null,
});

describe('open topics', () => {
  it('starts with the first four; a finished one opens the next and stays open', () => {
    expect(ids(NO_TOPICS)).toEqual(['colors', 'numbers', 'animals', 'produce']);
    expect(ids(done('numbers'))).toEqual(['colors', 'numbers', 'animals', 'produce', 'body']);
    expect(ids(done(...worlds.map((w) => w.id)))).toHaveLength(27);
  });

  it("a grown-up's choice replaces that and does not grow on its own", () => {
    let topics = setTopicOpen(worlds, NO_TOPICS, 'nature', true);
    topics = setTopicOpen(worlds, topics, 'colors', false);
    expect(ids(topics)).toEqual(['numbers', 'animals', 'produce', 'nature']);
    expect(ids({ ...done('numbers'), chosen: topics.chosen })).toEqual(ids(topics));
    expect(ids({ ...topics, chosen: null })).toEqual(ids(NO_TOPICS));
  });

  it('never closes the last topic', () => {
    const one: Topics = { progress: {}, chosen: ['food'] };
    expect(setTopicOpen(worlds, one, 'food', false)).toBe(one);
    // A choice of topics that no longer exist falls back to the usual ones.
    expect(ids({ progress: {}, chosen: ['gone'] })).toEqual(ids(NO_TOPICS));
  });
});

describe('stages', () => {
  it('finishes once every new word has come up, over several sessions', () => {
    const own = numbers.stages[0];
    const first = finishStageSession(NO_TOPICS, numbers, 1, own.slice(0, 3));
    expect(first.stageDone).toBe(false);
    expect(topicState(first.topics, 'numbers')).toEqual({ done: 0, met: own.slice(0, 3) });
    const second = finishStageSession(first.topics, numbers, 1, own.slice(3));
    expect(second.stageDone).toBe(true);
    expect(topicState(second.topics, 'numbers')).toEqual({ done: 1, met: [] });
    expect(currentStage(second.topics, 'numbers')).toBe(2);
    expect(currentStage(second.topics, 'colors')).toBe(1);
  });

  it('playing a finished or a closed stage changes nothing', () => {
    const topics = done('colors');
    expect(finishStageSession(topics, colors, 2, colors.concepts)).toEqual({
      topics,
      stageDone: false,
    });
    expect(finishStageSession(NO_TOPICS, colors, 3, colors.concepts).topics).toBe(NO_TOPICS);
    expect(currentStage(topics, 'colors')).toBe(4);
  });
});

describe('stored topics', () => {
  it('come back as saved, per child, and go away with the profile', () => {
    const topics: Topics = { progress: { food: { done: 2, met: ['food.egg'] } }, chosen: ['food'] };
    saveTopics('a', 'tr-en', topics);
    expect(loadTopics('a', 'tr-en')).toEqual(topics);
    expect(loadTopics('b', 'tr-en')).toEqual(NO_TOPICS);
    removeTopics('a');
    expect(loadTopics('a', 'tr-en')).toEqual(NO_TOPICS);
  });

  it('survive broken data', () => {
    expect(parseTopics(null)).toEqual(NO_TOPICS);
    expect(
      parseTopics({ progress: { a: { done: 9 }, b: 3, c: { done: 'x' } }, chosen: [] }),
    ).toEqual({ progress: { a: { done: 4, met: [] } }, chosen: null });
  });
});
