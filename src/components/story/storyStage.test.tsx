import { render, screen } from '@testing-library/react-native';

import { storiesFor } from '@/content/stories';
import { sceneOf, shotAt, storySentences } from '@/features/stories';

import { StoryStage } from './StoryStage';

const moving = storiesFor('tr-en', 'kid').filter((s) => sceneOf(s.id));

describe('moving stories (LNG-59)', () => {
  it('starts with "The Lion and the Mouse"', () => {
    expect(moving.map((s) => s.id)).toContain('kid.lion_mouse');
  });

  it.each(moving.map((s) => s.id))('%s has one shot per sentence, with known actors', (id) => {
    const scene = sceneOf(id)!;
    expect(scene.shots).toHaveLength(storySentences(moving.find((s) => s.id === id)!).length);
    const cast = scene.cast.map(([name]) => name);
    for (const shot of scene.shots) {
      for (const name of Object.keys(shot.actors)) expect(cast).toContain(name);
    }
  });

  it.each(moving.map((s) => s.id))('%s draws every shot, reading and paused', async (id) => {
    const scene = sceneOf(id)!;
    const stage = (i: number, playing: boolean) => (
      <StoryStage storyId={id} scene={scene} shot={scene.shots[i]} playing={playing} width={320} />
    );
    await render(stage(0, false));
    for (let i = 0; i < scene.shots.length; i++) {
      await screen.rerender(stage(i, true));
      expect(screen.getByTestId('story-stage', { includeHiddenElements: true })).toBeTruthy();
    }
  });

  it('shows the first shot before reading and the last one at the end', () => {
    const scene = sceneOf('kid.lion_mouse')!;
    expect(shotAt(scene, null, false)).toBe(scene.shots[0]);
    expect(shotAt(scene, 3, false)).toBe(scene.shots[3]);
    expect(shotAt(scene, null, true)).toBe(scene.shots.at(-1));
    expect(shotAt(scene, 99, false)).toBe(scene.shots.at(-1));
  });
});
