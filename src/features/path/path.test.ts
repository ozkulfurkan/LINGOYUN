import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { findCourse } from '@/features/languages';
import { seededRng } from '@/features/quiz/rng';
import { recordAnswer, type Deck } from '@/features/srs';

import {
  buildStep,
  difficultyFromPlacement,
  EXAM_SENTENCES,
  EXAM_STEP,
  EXAM_TYPING,
  failStep,
  HEARTS,
  isOutOfHearts,
  isPathComplete,
  isPerfect,
  isRefilled,
  isStepPassed,
  LISTEN_PER_STEP,
  MATCH_PER_STEP,
  missCurrent,
  nextQuestion,
  parsePathProgress,
  passStep,
  QUESTIONS_PER_STEP,
  refillAnswer,
  SENTENCES_PER_STEP,
  setDifficulty,
  bandAt,
  mapStart,
  moveToBand,
  pathBands,
  STEP_MIX,
  startPath,
  startRefill,
  startStepSession,
  stepWords,
  themeSentences,
  sentenceTier,
  relatedFirst,
  TYPING_PER_STEP,
  type PathProgress,
  type StepItem,
} from '.';

const adult = pathOf(content, 'tr-en', 'adult');
const kid = pathOf(content, 'tr-en', 'kid');
const scale = findCourse('tr-en')!.levels;
// A complete theme (40 words, sentences at every difficulty) so these tests do
// not depend on how far content writing has got: the words of the first
// adult themes with the restaurant's sentences.
const restaurant = {
  ...adult.find((t) => t.title === 'restaurant')!,
  words: [...new Set(adult.slice(0, 3).flatMap((t) => t.words))].slice(0, 40),
};

const build = (overrides: Partial<Parameters<typeof buildStep>[0]> = {}) =>
  buildStep({
    bundle: content,
    courseId: 'tr-en',
    profileType: 'adult',
    theme: restaurant,
    stepIndex: 0,
    difficulty: 1,
    mistakes: [],
    rng: seededRng(1),
    ...overrides,
  });
const count = (items: StepItem[], ...kinds: StepItem['kind'][]) =>
  items.filter((i) => kinds.includes(i.kind)).length;

describe('learning path content', () => {
  it('orders themes from easy to hard, starting with greetings', () => {
    expect(adult[0].title).toBe('greetings');
    expect(kid[0].title).toBe('kid_greetings');
    for (const [path, levels] of [
      [adult, scale.adult],
      [kid, scale.kid],
    ] as const) {
      const bands = path.map((t) => levels.indexOf(t.band));
      expect(bands).toEqual([...bands].sort((a, b) => a - b));
    }
  });
});

describe('buildStep', () => {
  it.each([0, 1, 2, 3])(
    'step %i has 18 questions: 10 words, 3 typed, 1 pairs board, 2 listening, 2 sentences',
    (step) => {
      const items = build({ stepIndex: step });
      expect(items).toHaveLength(QUESTIONS_PER_STEP);
      expect(QUESTIONS_PER_STEP).toBe(18);
      expect(count(items, 'choice')).toBe(10);
      expect(count(items, 'typing')).toBe(TYPING_PER_STEP);
      expect(count(items, 'listen')).toBe(LISTEN_PER_STEP);
      expect(count(items, 'match')).toBe(MATCH_PER_STEP);
      expect(count(items, 'sentence', 'blank')).toBe(SENTENCES_PER_STEP);
      expect(count(items, 'blank')).toBe(1);
    },
  );

  it('asks to produce more as the difficulty rises, never more questions', () => {
    for (const difficulty of [1, 2, 3] as const) {
      for (const stepIndex of [0, 1, 2, 3]) {
        const items = build({ difficulty, stepIndex });
        const mix = STEP_MIX[difficulty];
        expect(items).toHaveLength(QUESTIONS_PER_STEP);
        expect(count(items, 'choice')).toBe(mix.choices);
        expect(count(items, 'typing')).toBe(mix.typing);
        expect(count(items, 'sentence', 'blank')).toBe(mix.sentences);
        // Every word of the step is still asked on its own.
        const asked = items
          .filter((i) => i.kind === 'choice' || i.kind === 'typing')
          .map((i) => i.conceptId);
        expect(new Set(asked)).toEqual(new Set(stepWords(restaurant, stepIndex)));
        // No sentence twice.
        const sentences = items.filter((i) => i.kind === 'sentence' || i.kind === 'blank');
        expect(new Set(sentences.map((i) => i.conceptId)).size).toBe(sentences.length);
      }
    }
  });

  it('asks for the English word in every choice at the hardest setting', () => {
    for (const item of build({ difficulty: 3 })) {
      if (item.kind === 'choice') expect(item.question.direction).toBe('nativeToTarget');
    }
  });

  it('types only words met earlier in the same step, in English', () => {
    const items = build({ stepIndex: 1 });
    const firstTyped = items.findIndex((i) => i.kind === 'typing');
    for (const [i, item] of items.entries()) {
      if (item.kind !== 'typing') continue;
      expect(stepWords(restaurant, 1)).toContain(item.conceptId);
      expect(
        items.slice(0, i).some((x) => x.kind === 'choice' && x.conceptId === item.conceptId),
      ).toBe(true);
      expect(item.item.answerLang).toBe('en');
    }
    expect(firstTyped).toBeGreaterThan(0);
  });

  it('spells the typed words with letter tiles for kids', () => {
    const items = build({
      theme: kid[2],
      profileType: 'kid',
      stepIndex: 0,
      extraSentences: kid.flatMap((t) => t.sentences['1'] ?? []),
    });
    expect(count(items, 'typing')).toBe(0);
    expect(count(items, 'letters')).toBeGreaterThan(0);
    expect(items).toHaveLength(QUESTIONS_PER_STEP);
  });

  it('teaches ten new words per step, in theme order', () => {
    const items = build({ stepIndex: 1 });
    const asked = items.filter((i) => i.kind === 'choice').map((i) => i.conceptId);
    expect(asked).toEqual(stepWords(restaurant, 1));
  });

  it('listens only to words of the step, asked English → Turkish', () => {
    const items = build({ stepIndex: 2 });
    const words = new Set(stepWords(restaurant, 2));
    for (const item of items.filter((i) => i.kind === 'listen')) {
      expect(words.has(item.conceptId)).toBe(true);
      if (item.kind === 'listen') expect(item.question.direction).toBe('targetToNative');
    }
  });

  it('asks the previous mistakes first, without growing the step', () => {
    const mistakes = [stepWords(restaurant, 0)[3], restaurant.sentences['1']![0]];
    const items = build({ stepIndex: 1, mistakes });
    expect(items.slice(0, 2).map((i) => i.conceptId)).toEqual(mistakes);
    expect(items).toHaveLength(QUESTIONS_PER_STEP);
    // The missed word takes a listening slot, the missed sentence a sentence slot.
    expect(count(items, 'listen')).toBe(LISTEN_PER_STEP - 1);
    expect(count(items, 'sentence', 'blank')).toBe(SENTENCES_PER_STEP);
  });

  it('builds an exam from every taught word, with letter tiles and typing', () => {
    const items = build({ stepIndex: EXAM_STEP });
    expect(items).toHaveLength(QUESTIONS_PER_STEP);
    expect(count(items, 'letters')).toBeGreaterThan(0);
    expect(count(items, 'typing')).toBe(EXAM_TYPING);
    expect(count(items, 'sentence', 'blank')).toBe(EXAM_SENTENCES);
    expect(count(items, 'match')).toBe(MATCH_PER_STEP);
    const taught = new Set(restaurant.words);
    for (const i of items.filter((x) => x.kind !== 'sentence' && x.kind !== 'blank')) {
      expect(taught.has(i.conceptId)).toBe(true);
    }
  });

  it('asks the weakest words in the exam first', () => {
    let deck: Deck = {};
    for (const id of restaurant.words) {
      for (let n = 0; n < 4; n++) deck = recordAnswer(deck, id, 'good', 1);
    }
    const weak = restaurant.words[7];
    deck = recordAnswer(deck, weak, 'again', 2);
    const asked = build({ stepIndex: EXAM_STEP, deck }).map((i) => i.conceptId);
    expect(asked).toContain(weak);
  });

  it('uses harder sentences at a higher difficulty', () => {
    const words = (items: StepItem[]) =>
      items
        .filter((i) => i.kind === 'sentence')
        .map((i) => (i.kind === 'sentence' ? i.puzzle.words.length : 0));
    const easy = Math.max(...words(build({ difficulty: 1 })));
    const hard = Math.min(...words(build({ difficulty: 3 })));
    expect(hard).toBeGreaterThan(easy);
  });

  it('keeps the lower bands to tier 2 sentences, however well they placed (LNG-48)', () => {
    expect(sentenceTier('A1', 3)).toBe(2);
    expect(sentenceTier('A2', 3)).toBe(2);
    expect(sentenceTier('L1', 3)).toBe(2);
    expect(sentenceTier('L3', 3)).toBe(3);
    expect(sentenceTier('B1', 3)).toBe(3);
    expect(sentenceTier('A1', 1)).toBe(1);
    const a1 = adult.find((t) => t.band === 'A1')!;
    expect(themeSentences(a1, 3)).toEqual(a1.sentences['2']);
    const b1 = adult.find((t) => t.band === 'B1')!;
    expect(themeSentences(b1, 3)).toEqual(b1.sentences['3']);
  });

  it('never gives an A1 or L1 learner a sentence of more than a dozen words', () => {
    for (const theme of [...adult, ...kid].filter((t) => ['A1', 'L1'].includes(t.band))) {
      for (let seed = 1; seed <= 3; seed++) {
        const items = buildStep({
          bundle: content,
          courseId: 'tr-en',
          profileType: theme.id.startsWith('kid.') ? 'kid' : 'adult',
          theme,
          stepIndex: 0,
          difficulty: 3,
          mistakes: [],
          rng: seededRng(seed),
        });
        for (const item of items) {
          if (item.kind === 'sentence') {
            expect(item.puzzle.words.length).toBeLessThanOrEqual(12);
          }
        }
      }
    }
  });

  it('puts a pairs board of the step words right after them', () => {
    const items = build({ stepIndex: 1 });
    const at = items.findIndex((i) => i.kind === 'match');
    const words = new Set(stepWords(restaurant, 1));
    const item = items[at];
    if (item?.kind !== 'match') throw new Error('no pairs board');
    expect(items.slice(0, at).every((i) => i.kind === 'choice')).toBe(true);
    for (const p of item.board.pairs) expect(words.has(p.conceptId)).toBe(true);
  });

  it('fills a gap with a word taught in the theme so far', () => {
    for (let seed = 1; seed <= 5; seed++) {
      const items = build({ stepIndex: 1, rng: seededRng(seed) });
      const taught = new Set(restaurant.words.slice(0, 20));
      for (const i of items) {
        if (i.kind === 'blank') expect(taught.has(i.item.wordId)).toBe(true);
      }
    }
  });

  it('practises sentences that use the theme words first', () => {
    const greetings = adult[0];
    const ordered = relatedFirst(content, 'tr-en', greetings, greetings.sentences['1']!);
    expect(new Set(ordered)).toEqual(new Set(greetings.sentences['1']));
    const en = content.languages.en.sentences;
    // "How are you?" style sentences come before "My daughter reads a book every day."
    expect(ordered.indexOf('sentence.a1_daughter_reads')).toBeGreaterThan(
      ordered.indexOf('sentence.a1_sorry_late'),
    );
    expect(en['sentence.a1_sorry_late'].text.toLowerCase()).toContain('sorry');
  });

  it('falls back to an easier tier, then to other themes of the band', () => {
    const greetings = adult[0];
    const easyOnly = { ...greetings, sentences: { '1': greetings.sentences['1'] } };
    expect(themeSentences(easyOnly, 3)).toEqual(greetings.sentences['1']);
    const empty = { ...greetings, sentences: {} };
    const extra = adult[1].sentences['1']!;
    const items = build({ theme: empty, extraSentences: extra });
    expect(count(items, 'sentence')).toBe(SENTENCES_PER_STEP);
  });

  it('never repeats a word of an earlier step in any theme', () => {
    for (const [path, profileType] of [
      [adult, 'adult'],
      [kid, 'kid'],
    ] as const) {
      for (const theme of path) {
        const asked = new Set<string>();
        for (let stepIndex = 0; stepIndex < EXAM_STEP; stepIndex++) {
          const items = build({ theme, stepIndex, profileType });
          const sentences = new Set(Object.values(theme.sentences).flat());
          const ids = items.map((i) => i.conceptId).filter((id) => !sentences.has(id));
          const repeated = ids.filter((id) => asked.has(id));
          expect({ theme: theme.id, stepIndex, repeated }).toEqual({
            theme: theme.id,
            stepIndex,
            repeated: [],
          });
          ids.forEach((id) => asked.add(id));
        }
      }
    }
  });

  it('works for every theme of both paths', () => {
    for (const [path, profileType] of [
      [adult, 'adult'],
      [kid, 'kid'],
    ] as const) {
      for (const theme of path) {
        const band = path.filter((t) => t.band === theme.band);
        const extra = band.flatMap((t) => themeSentences(t, 1));
        for (const stepIndex of [0, EXAM_STEP]) {
          const items = build({ theme, stepIndex, profileType, extraSentences: extra });
          expect({ theme: theme.id, stepIndex, n: items.length }).toEqual({
            theme: theme.id,
            stepIndex,
            n: QUESTIONS_PER_STEP,
          });
        }
      }
    }
  });
});

describe('hearts', () => {
  it('passes a step with two mistakes', () => {
    let s = startStepSession(15);
    s = missCurrent(s, 'a');
    s = nextQuestion(s);
    s = missCurrent(s, 'b');
    for (let i = 0; i < 15; i++) s = nextQuestion(s);
    expect(s.hearts).toBe(HEARTS - 2);
    expect(isStepPassed(s)).toBe(true);
    expect(isPerfect(s)).toBe(false);
    expect(s.mistakes).toEqual(['a', 'b']);
  });

  it('stops at the third mistake', () => {
    let s = startStepSession(15);
    for (const id of ['a', 'b', 'c']) s = nextQuestion(missCurrent(s, id));
    expect(isOutOfHearts(s)).toBe(true);
    expect(isStepPassed(s)).toBe(false);
    expect(nextQuestion(s)).toBe(s);
  });

  it('charges one heart per question, even after several wrong tries', () => {
    let s = startStepSession(15);
    s = missCurrent(missCurrent(s, 'a'), 'a');
    expect(s.hearts).toBe(HEARTS - 1);
  });

  it('counts a step without mistakes as perfect', () => {
    let s = startStepSession(2);
    s = nextQuestion(nextQuestion(s));
    expect(isPerfect(s)).toBe(true);
  });
});

describe('earning hearts back', () => {
  it('gives a heart per right answer and repeats missed words', () => {
    let r = startRefill(['a', 'b', 'c']);
    r = refillAnswer(r, true);
    r = refillAnswer(r, false);
    expect(r).toEqual({ queue: ['c', 'a', 'b'], hearts: 1 });
    r = refillAnswer(refillAnswer(r, true), true);
    expect(r.hearts).toBe(HEARTS);
    expect(isRefilled(r)).toBe(true);
    expect(refillAnswer(r, true).hearts).toBe(HEARTS);
  });
});

describe('path progress', () => {
  const start: PathProgress = startPath(adult, scale.adult, 'A1');

  it('starts placed learners at the first theme of their band', () => {
    expect(start.themeIndex).toBe(0);
    const a2 = startPath(adult, scale.adult, 'A2', 2);
    expect(adult[a2.themeIndex].band).toBe('A2');
    expect(adult[a2.themeIndex - 1].band).toBe('A1');
    expect(a2.difficulty).toBe(2);
  });

  it('starts above the top level at the beginning of the top level', () => {
    const shorter = adult.filter((t) => t.band !== 'C2');
    const c2 = startPath(shorter, scale.adult, 'C2');
    expect(shorter[c2.themeIndex].band).toBe('C1');
    expect(shorter[c2.themeIndex - 1].band).toBe('B2');
  });

  it('changes level, and comes back to where the level was left', () => {
    const at = { ...start, themeIndex: 1, stepIndex: 3, difficulty: 3 as const };
    const up = moveToBand(at, adult, scale.adult, 'B2');
    expect(bandAt(adult, up.themeIndex)).toBe('B2');
    expect(up).toMatchObject({ stepIndex: 0, difficulty: 3, lastMistakes: [] });
    // Playing on and storing keep the bookmark.
    const later = parsePathProgress(
      JSON.parse(JSON.stringify(passStep(up, { mistakes: [], perfect: false }))),
    )!;
    const back = moveToBand(later, adult, scale.adult, 'A1');
    expect(back).toMatchObject({ themeIndex: 1, stepIndex: 3 });
    expect(moveToBand(back, adult, scale.adult, 'B2')).toMatchObject({
      themeIndex: up.themeIndex,
      stepIndex: 1,
    });
    expect(moveToBand(at, adult, scale.adult, 'A1')).toBe(at);
    expect(pathBands(adult)).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  });

  it('starts the map three finished themes above the current one', () => {
    expect([0, 1, 6, 7, 41].map(mapStart)).toEqual([0, 0, 0, 4, 38]);
  });

  it('drops broken bookmarks', () => {
    const p = parsePathProgress({ ...start, bookmarks: { A1: { themeIndex: -1 }, B1: 4 } });
    expect(p).toEqual(start);
  });

  it('moves step by step, then to the next theme after the exam', () => {
    let p = passStep(start, { mistakes: ['x'], perfect: false });
    expect(p).toMatchObject({ themeIndex: 0, stepIndex: 1, lastMistakes: ['x'] });
    p = { ...p, stepIndex: EXAM_STEP };
    p = passStep(p, { mistakes: ['y'], perfect: false });
    expect(p).toMatchObject({ themeIndex: 1, stepIndex: 0, lastMistakes: [] });
  });

  it('completes the path after the last exam', () => {
    const last = { ...start, themeIndex: adult.length - 1, stepIndex: EXAM_STEP };
    expect(isPathComplete(passStep(last, { mistakes: [], perfect: true }), adult.length)).toBe(
      true,
    );
  });

  it('gets harder after two perfect steps, easier after losing all hearts', () => {
    let p = passStep(start, { mistakes: [], perfect: true });
    expect(p.difficulty).toBe(1);
    p = passStep(p, { mistakes: [], perfect: true });
    expect(p.difficulty).toBe(2);
    expect(failStep(p).difficulty).toBe(1);
    expect(failStep(failStep(p)).difficulty).toBe(1);
    let top = setDifficulty(p, 3);
    for (let i = 0; i < 4; i++) top = passStep(top, { mistakes: [], perfect: true });
    expect(top.difficulty).toBe(3);
  });

  it('resets the perfect run after a step with mistakes', () => {
    let p = passStep(start, { mistakes: [], perfect: true });
    p = passStep(p, { mistakes: ['a'], perfect: false });
    p = passStep(p, { mistakes: [], perfect: true });
    expect(p.difficulty).toBe(1);
  });

  it('maps placement scores to a difficulty', () => {
    expect(difficultyFromPlacement(18, 20)).toBe(3);
    expect(difficultyFromPlacement(10, 20)).toBe(2);
    expect(difficultyFromPlacement(3, 20)).toBe(1);
    expect(difficultyFromPlacement(0, 0)).toBe(1);
  });

  it('reads stored progress and rejects broken data', () => {
    expect(parsePathProgress(JSON.parse(JSON.stringify(start)))).toEqual(start);
    expect(parsePathProgress({ ...start, stepIndex: 9 })).toBeNull();
    expect(parsePathProgress({ ...start, difficulty: 5 })).toBeNull();
    expect(parsePathProgress('x')).toBeNull();
  });
});
