import { content } from './bundle';
import { conceptsOf, findConcept, getEntry, unitsFor } from './query';

describe('content queries', () => {
  it('finds concepts and entries in both languages', () => {
    expect(findConcept(content, 'fruit.apple')?.image).toBe('fruit.apple');
    expect(getEntry(content, 'en', 'fruit.apple')?.text).toBe('apple');
    expect(getEntry(content, 'tr', 'fruit.apple')?.text).toBe('elma');
  });

  it('reads sentences from the sentences file', () => {
    expect(getEntry(content, 'en', 'emotion.reluctant_leave')?.text).toMatch(/reluctant to leave/);
  });

  it('returns undefined for unknown ids', () => {
    expect(getEntry(content, 'en', 'fruit.kiwi')).toBeUndefined();
  });

  it('lists units by profile type and level', () => {
    expect(unitsFor(content, 'tr-en', 'mini').map((u) => u.id)).toEqual([
      'mini.colors',
      'mini.numbers',
      'mini.animals',
      'mini.produce',
      'mini.body',
      'mini.food',
      'mini.toys',
      'mini.clothes',
      'mini.home',
      'mini.vehicles',
      'mini.nature',
      'mini.opposites',
      'mini.people',
      'mini.feelings',
      'mini.jobs',
      'mini.actions',
      'mini.music',
      'mini.school',
      'mini.sports',
      'mini.sea',
      'mini.wildlife',
      'mini.tasty',
      'mini.chores',
      'mini.garden',
      'mini.party',
      'mini.tales',
      'mini.space',
    ]);
    expect(unitsFor(content, 'tr-en', 'kid', 'L1').map((u) => u.id)).toContain('kid.l1.fruits');
    expect(unitsFor(content, 'tr-en', 'kid', 'L4')).toEqual([]);
    expect(unitsFor(content, 'tr-en', 'adult', 'B1')).toHaveLength(3);
  });

  it('resolves a unit to concepts in order', () => {
    const food = unitsFor(content, 'tr-en', 'mini').find((u) => u.id === 'mini.produce')!;
    expect(
      conceptsOf(content, food)
        .slice(0, 4)
        .map((c) => c.id),
    ).toEqual(['fruit.apple', 'fruit.banana', 'fruit.orange', 'fruit.strawberry']);
  });

  it('has 600 picture words in 27 topics for mini', () => {
    const worlds = unitsFor(content, 'tr-en', 'mini');
    expect(worlds).toHaveLength(27);
    const all = worlds.flatMap((u) => conceptsOf(content, u));
    expect(new Set(all.map((c) => c.id)).size).toBe(600);
    expect(all.every((c) => c.image && c.kind === 'word')).toBe(true);
  });
});
