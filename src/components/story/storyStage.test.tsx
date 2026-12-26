import { render, screen } from '@testing-library/react-native';

import { storiesFor } from '@/content/stories';
import { sceneOf, sentenceSeconds, shotAt, storySentences } from '@/features/stories';

import { MOODS } from '../art/face';
import { wordArt } from '../art/words';
import { POSES } from './people';
import { DRAWINGS, StoryStage } from './StoryStage';

const moving = storiesFor('tr-en', 'kid');

/** Whether a drawing knows this look; a typo would show a wrong face or nothing. */
function knows(drawing: string, look: string): boolean {
  if (drawing === 'picture' || drawing === 'hanging' || drawing === 'bubble')
    return !!wordArt(look.replace('no:', ''));
  const { mood, looks } = DRAWINGS[drawing];
  const [first, second] = look.split('/');
  const extra = [...POSES, 'violin', 'holes', 'shine', 'strong'] as readonly string[];
  if (second !== undefined && !extra.includes(second)) return false;
  return !!looks?.includes(first) || (!!mood && (MOODS as readonly string[]).includes(first));
}

describe('moving stories (LNG-59)', () => {
  it('every children’s story moves', () => {
    expect(moving).toHaveLength(12);
    expect(moving.filter((s) => !sceneOf(s.id))).toEqual([]);
  });

  it.each(moving.map((s) => s.id))('%s has one shot per sentence, with known actors', (id) => {
    const scene = sceneOf(id)!;
    expect(scene.shots).toHaveLength(storySentences(moving.find((s) => s.id === id)!).length);
    const cast = new Map(scene.cast.map(([name, , drawing]) => [name, drawing ?? name]));
    const wrong = scene.shots.flatMap(({ actors }, i) =>
      Object.entries(actors)
        .filter(([name, { look }]) => {
          const drawing = cast.get(name);
          return !drawing || !(drawing in DRAWINGS) || !knows(drawing, look);
        })
        .map(([name, { look }]) => `${i}: ${name} ${look}`),
    );
    expect(wrong).toEqual([]);
  });

  it.each(moving.map((s) => s.id))('%s draws every shot, reading and paused', async (id) => {
    const scene = sceneOf(id)!;
    const stage = (i: number, playing: boolean) => (
      <StoryStage scene={scene} shot={scene.shots[i]} playing={playing} width={320} />
    );
    await render(stage(0, false));
    for (let i = 0; i < scene.shots.length; i++) {
      await screen.rerender(stage(i, true));
      expect(screen.getByTestId('story-stage', { includeHiddenElements: true })).toBeTruthy();
    }
  });

  it('knows how long a sentence takes, also when read slowly', () => {
    expect(sentenceSeconds([0, 2, 5], 1)).toBe(3);
    expect(sentenceSeconds([0, 2, 5], 1, 0.75)).toBe(4);
    expect(sentenceSeconds([0, 2, 5], 2)).toBeUndefined();
  });

  it('shows the first shot before reading and the last one at the end', () => {
    const scene = sceneOf('kid.lion_mouse')!;
    expect(shotAt(scene, null, false)).toBe(scene.shots[0]);
    expect(shotAt(scene, 3, false)).toBe(scene.shots[3]);
    expect(shotAt(scene, null, true)).toBe(scene.shots.at(-1));
    expect(shotAt(scene, 99, false)).toBe(scene.shots.at(-1));
  });
});
