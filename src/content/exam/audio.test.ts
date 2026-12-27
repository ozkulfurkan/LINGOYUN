import fs from 'fs';
import path from 'path';

import { talkNarration } from './audio';
import { examBank } from './index';
import timings from './timings.json';

const talks = examBank.listening;
const FOLDER = path.join(__dirname, '../../../assets/audio/exam');

describe('recorded exam talks', () => {
  it.each(talks.map((p) => [p.id, p] as const))(
    '%s says exactly its lines (else run scripts/story-voices.py again)',
    (id, talk) => {
      const { texts, starts, duration } = timings[id as keyof typeof timings];
      expect(texts).toEqual(talk.lines.map((l) => l.text));
      expect(starts[0]).toBe(0);
      expect(starts.every((t, i) => i === 0 || t > starts[i - 1])).toBe(true);
      expect(duration).toBeGreaterThan(starts.at(-1)!);
      expect(talkNarration(id)?.starts).toBe(starts);
    },
  );

  it('ships a file for every talk and nothing else', () => {
    expect(fs.readdirSync(FOLDER).sort()).toEqual(talks.map((p) => `${p.id}.m4a`).sort());
    expect(talkNarration('l.X')).toBeNull();
  });
});
