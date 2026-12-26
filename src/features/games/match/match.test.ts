import { content } from '@/content/bundle';
import { pathOf } from '@/content';
import { seededRng } from '@/features/quiz/rng';

import { buildMatch, isMatchDone, matchGrade, MATCH_PAIRS, tapMatch } from './match';

const greetings = pathOf(content, 'tr-en', 'adult')[0];
const board = () =>
  buildMatch({
    bundle: content,
    courseId: 'tr-en',
    conceptIds: greetings.words,
    rng: seededRng(2),
  })!;

describe('match pairs', () => {
  it('puts five words and their meanings in two shuffled columns', () => {
    const b = board();
    expect(b.pairs).toHaveLength(MATCH_PAIRS);
    expect(new Set(b.leftOrder)).toEqual(new Set(b.pairs.map((p) => p.conceptId)));
    expect(new Set(b.rightOrder)).toEqual(new Set(b.leftOrder));
    expect(b.pairs[0]).toEqual({
      conceptId: 'greeting.hello',
      left: content.languages.en.words['greeting.hello'].text,
      right: content.languages.tr.words['greeting.hello'].text,
    });
  });

  it('never puts two words with the same meaning on one board ("he" and "she" are both "o")', () => {
    const b = buildMatch({
      bundle: content,
      courseId: 'tr-en',
      conceptIds: [
        'pronoun.he',
        'pronoun.she',
        'pronoun.it',
        'greeting.hello',
        'greeting.goodbye',
        'greeting.yes',
      ],
      rng: seededRng(1),
    });
    const rights = b!.pairs.map((p) => p.right);
    expect(new Set(rights).size).toBe(rights.length);
  });

  it('needs at least three pairs', () => {
    expect(
      buildMatch({
        bundle: content,
        courseId: 'tr-en',
        conceptIds: ['greeting.hello', 'greeting.yes'],
        rng: seededRng(1),
      }),
    ).toBeNull();
  });

  it('selects, matches and misses; a matched pair ignores further taps', () => {
    let b = board();
    const [a, c] = b.pairs.map((p) => p.conceptId);
    let r = tapMatch(b, 'left', a);
    expect(r.result).toBe('select');
    r = tapMatch(r.board, 'right', c);
    expect(r.result).toBe('miss');
    expect(r.board.lastMiss).toEqual({ left: a, right: c });
    expect(r.board.misses).toBe(1);
    r = tapMatch(r.board, 'right', a);
    expect(r.result).toBe('select');
    r = tapMatch(r.board, 'left', a);
    expect(r.result).toBe('match');
    expect(tapMatch(r.board, 'left', a).result).toBe('ignored');
    b = r.board;
    for (const p of b.pairs.slice(1)) {
      b = tapMatch(tapMatch(b, 'left', p.conceptId).board, 'right', p.conceptId).board;
    }
    expect(isMatchDone(b)).toBe(true);
    expect(matchGrade(b, a)).toBe('hard');
    expect(matchGrade(b, b.pairs[2].conceptId)).toBe('good');
  });

  it('a second tap in the same column changes the selection', () => {
    const b = board();
    const [a, c] = b.pairs.map((p) => p.conceptId);
    const r = tapMatch(tapMatch(b, 'left', a).board, 'left', c);
    expect(r.board.selected).toEqual({ side: 'left', conceptId: c });
  });
});
