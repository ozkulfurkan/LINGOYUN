import { bubblePosition, markRead, parseReadStories, partAt, storySentences } from './reader';
import type { Story } from './types';

const story: Story = {
  id: 'kid.x',
  profileType: 'kid',
  band: 'L1',
  kind: 'tale',
  title: 'X',
  nativeTitle: 'X',
  summary: '-',
  glossary: {},
  paragraphs: [
    [
      { target: 'A.', native: 'A.' },
      { target: 'B.', native: 'B.' },
    ],
    [{ target: 'C.', native: 'C.' }],
  ],
};

describe('story reader', () => {
  it('lists sentences in reading order with their place', () => {
    expect(storySentences(story).map((s) => [s.paragraph, s.sentence, s.target])).toEqual([
      [0, 0, 'A.'],
      [0, 1, 'B.'],
      [1, 0, 'C.'],
    ]);
  });

  it('puts the bubble above the word, inside the screen', () => {
    const area = { width: 400, height: 800 };
    const bubble = { width: 200, height: 80 };
    expect(bubblePosition({ x: 200, y: 400 }, area, bubble, 16, 12)).toEqual({
      left: 100,
      top: 308,
      below: false,
      arrowX: 100,
    });
    const edge = bubblePosition({ x: 390, y: 400 }, area, bubble, 16, 12);
    expect(edge.left).toBe(184);
    expect(edge.arrowX).toBe(184);
  });

  it('goes below a word near the top', () => {
    const pos = bubblePosition(
      { x: 50, y: 60 },
      { width: 400, height: 800 },
      { width: 200, height: 80 },
      16,
      12,
    );
    expect(pos.below).toBe(true);
    expect(pos.top).toBe(72);
    expect(pos.left).toBe(16);
  });

  it('remembers stories read to the end', () => {
    expect(markRead(markRead([], 'a'), 'a')).toEqual(['a']);
    expect(parseReadStories(['a', 3, 'a', 'b'])).toEqual(['a', 'b']);
    expect(parseReadStories({})).toEqual([]);
  });
});

describe('partAt', () => {
  it('finds the sentence being read at a moment of the recording', () => {
    const starts = [0, 2.5, 6];
    expect([0, 2.3, 2.5, 5.8, 6, 99].map((s) => partAt(starts, s))).toEqual([0, 0, 1, 1, 2, 2]);
  });
});
