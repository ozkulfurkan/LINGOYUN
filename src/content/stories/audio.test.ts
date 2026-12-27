import fs from 'fs';
import path from 'path';

import { storySentences } from '@/features/stories';

import { narrationOf } from './audio';
import { storiesFor } from './index';
import timings from './timings.json';

const stories = [...storiesFor('tr-en', 'adult'), ...storiesFor('tr-en', 'kid')];
const FOLDER = path.join(__dirname, '../../../assets/audio/stories');

describe('recorded stories', () => {
  it.each(stories.map((s) => [s.id, s] as const))(
    '%s says exactly its text (else run scripts/story-voices.py again)',
    (id, story) => {
      const { texts, starts, duration } = timings[id as keyof typeof timings];
      expect(texts).toEqual(storySentences(story).map((s) => s.target));
      expect(starts).toHaveLength(texts.length);
      expect(starts[0]).toBe(0);
      expect(starts.every((t, i) => i === 0 || t > starts[i - 1])).toBe(true);
      expect(duration).toBeGreaterThan(starts.at(-1)!);
      expect(narrationOf(id)?.starts).toBe(starts);
    },
  );

  it('ships a file for every story and nothing else', () => {
    expect(fs.readdirSync(FOLDER).sort()).toEqual(stories.map((s) => `${s.id}.m4a`).sort());
  });

  it('has none for an unknown story: the phone reads it', () => {
    expect(narrationOf('kid.not_there')).toBeNull();
    expect(narrationOf('toString')).toBeNull();
  });
});
