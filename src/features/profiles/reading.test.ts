import { addProfile, EMPTY_STATE, setCourseLevel } from './profiles';
import { profileFor, READING_STAGES, readingStage, setReadingStage } from './reading';
import type { ProfileType } from './types';

function withChild(type: ProfileType = 'mini') {
  const added = addProfile(
    EMPTY_STATE,
    { nickname: 'Deniz', type, courseId: 'tr-en' },
    { id: 'a', now: 1 },
  );
  if (!added.ok) throw new Error(added.error);
  return added.value;
}

describe('reading stages', () => {
  it('every stage has a profile that reads back as the same stage', () => {
    for (const stage of READING_STAGES) expect(readingStage(profileFor(stage))).toBe(stage);
  });

  it('a child from before the question is not reading yet; adults have no stage', () => {
    expect(readingStage(withChild().profiles[0])).toBe('none');
    expect(readingStage(withChild('kid').profiles[0])).toBe('fluent');
    expect(readingStage({ type: 'adult' })).toBeNull();
  });

  it('keeps the level while a child goes back to pictures and returns', () => {
    const placed = setCourseLevel(withChild('kid'), 'a', 'L2');
    if (!placed.ok) throw new Error(placed.error);
    const pictures = setReadingStage(placed.value, 'a', 'starting');
    expect(pictures.profiles[0]).toMatchObject({ type: 'mini', reads: true });
    const back = setReadingStage(pictures, 'a', 'fluent').profiles[0];
    expect(back.type).toBe('kid');
    expect(back).not.toHaveProperty('reads');
    expect(back.courses['tr-en']?.level).toBe('L2');
  });

  it('never changes an adult', () => {
    const state = withChild('adult');
    expect(setReadingStage(state, 'a', 'none').profiles).toEqual(state.profiles);
  });
});
