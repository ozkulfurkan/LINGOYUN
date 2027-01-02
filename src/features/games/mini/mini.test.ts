import { content } from '@/content/bundle';
import { seededRng } from '@/features/quiz/rng';
import { recordAnswer, type Deck } from '@/features/srs';
import type { Access } from '@/features/subscription';

import { miniCanStart } from './access';
import { closeOpen, flipCard, isFaceUp, isMemoryDone, startMemory } from './memory';
import { FOG_ENOUGH, isWiped, patchAt, wipePatch, wipeRow } from './fog';
import { hintPlace, isJigsawDone, placePiece, selectPiece, startJigsaw } from './jigsaw';
import {
  activityWords,
  buildMiniSession,
  choiceGrade,
  isGraded,
  OPTION_COUNT,
  pickChoice,
  SESSION_LENGTH,
  showHint,
  START_CHOICE,
  tapWord,
  type MiniKind,
} from './session';
import {
  canSpell,
  firstLetter,
  isSpelled,
  LETTER_OPTIONS,
  letterOptions,
  spellHint,
  startSpell,
  tapLetter,
} from './letters';
import { board, isAboard, nextPassenger, startTrain, trainGrade, trainHint } from './train';
import { sessionWords } from './stickers';
import { finishStageSession, topicState, type Topics } from './topics';
import { cutStages, findWorld, miniWorlds, STAGE_COUNT, stagePool } from './worlds';

const worlds = miniWorlds(content, 'tr-en');
const animals = findWorld(content, 'tr-en', 'animals')!;
const images = new Map(content.concepts.map((c) => [c.id, c.image]));

describe('miniWorlds', () => {
  it('has 27 topics in course order, easy ones first, each with a cover picture', () => {
    expect(worlds.map((w) => w.id)).toEqual([
      'colors',
      'numbers',
      'animals',
      'produce',
      'body',
      'food',
      'toys',
      'clothes',
      'home',
      'vehicles',
      'nature',
      'opposites',
      'people',
      'feelings',
      'jobs',
      'actions',
      'music',
      'school',
      'sports',
      'sea',
      'wildlife',
      'tasty',
      'chores',
      'garden',
      'party',
      'tales',
      'space',
    ]);
    for (const w of worlds) {
      expect(w.cover).toBe(images.get(w.concepts[0]));
      expect(w.stages).toHaveLength(STAGE_COUNT);
      expect(w.stages.flat()).toEqual(w.concepts);
    }
    expect(findWorld(content, 'tr-en', 'weather')).toBeUndefined();
  });

  it('keeps every topic to its own kind of thing', () => {
    const kinds = (id: string) => [
      ...new Set(findWorld(content, 'tr-en', id)!.concepts.map((c) => c.split('.')[0])),
    ];
    expect(kinds('nature')).toEqual(['nature']);
    expect(kinds('body')).toEqual(['body']);
    expect(kinds('numbers')).toEqual(['number']);
    expect(kinds('home')).toEqual(['home']);
  });

  it('cuts words into even stages, or into the sizes given', () => {
    const ids = Array.from({ length: 10 }, (_, i) => String(i));
    expect(cutStages(ids).map((s) => s.length)).toEqual([3, 3, 2, 2]);
    expect(cutStages(ids, [4, 4, 1, 1]).map((s) => s.length)).toEqual([4, 4, 1, 1]);
  });
});

const english = (id: string) => content.languages.en.words[id].text;

describe('buildMiniSession', () => {
  // The last stage plays every game.
  const session = (
    seed = 1,
    deck = {},
    world = animals,
    stage = STAGE_COUNT,
    met: string[] = [],
    reads = false,
  ) =>
    buildMiniSession({
      world,
      stage,
      met,
      deck,
      today: 100,
      rng: seededRng(seed),
      written: reads ? { word: english, language: 'en' } : undefined,
    });
  const STAGES = [1, 2, 3, 4];
  const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
  const ALL: MiniKind[] = [
    'balloon',
    'basket',
    'fog',
    'jigsaw',
    'listen',
    'memory',
    'missing',
    'shadow',
    'train',
  ];

  it('the last stage plays every game, in an order that changes', () => {
    const orders = SEEDS.map((seed) => session(seed).map((a) => a.kind));
    for (const order of orders) {
      expect(order).toHaveLength(SESSION_LENGTH);
      expect([...new Set(order)].sort()).toEqual(ALL);
      expect(order[0]).toBe('listen');
    }
    expect(new Set(orders.map(String)).size).toBeGreaterThan(10);
  });

  it('listens instead where shadows or puzzle pieces would all look alike', () => {
    const kinds = (id: string) =>
      session(1, {}, findWorld(content, 'tr-en', id)!).map((a) => a.kind);
    expect(kinds('colors')).toHaveLength(SESSION_LENGTH);
    expect(kinds('colors')).not.toContain('shadow');
    expect(kinds('colors')).not.toContain('jigsaw');
    expect(kinds('body')).not.toContain('shadow');
    expect(kinds('body')).toContain('jigsaw');
  });

  it('grades only the games that prove a word is known', () => {
    const kinds: MiniKind[] = [...ALL, 'read', 'letter', 'spell'];
    expect(kinds.filter(isGraded)).toEqual(['balloon', 'basket', 'listen', 'read']);
  });

  it('marks only the first activity of each kind for its spoken instruction', () => {
    const firsts = new Set<string>();
    for (const a of session(1, {}, findWorld(content, 'tr-en', 'colors')!)) {
      expect(a.intro).toBe(!firsts.has(a.kind));
      firsts.add(a.kind);
    }
  });

  it('offers the target among distinct pictures of the same world', () => {
    for (const seed of SEEDS) {
      for (const a of session(seed)) {
        const words = 'options' in a ? [...a.options] : activityWords(a);
        expect(new Set(words).size).toBe(words.length);
        expect(words.length).toBeLessThanOrEqual(4); // kids-ux
        expect(words.every((id) => animals.concepts.includes(id))).toBe(true);
        if ('options' in a) for (const id of activityWords(a)) expect(a.options).toContain(id);
        if ('options' in a && a.kind in OPTION_COUNT) {
          expect(a.options).toHaveLength(OPTION_COUNT[a.kind as keyof typeof OPTION_COUNT]);
        }
      }
    }
  });

  it('who is hiding: only the hidden picture of the three is offered again', () => {
    for (const seed of SEEDS) {
      const a = session(seed).find((x) => x.kind === 'missing');
      if (a?.kind !== 'missing') throw new Error('no missing game');
      expect(a.shown).toHaveLength(3);
      expect(a.options.filter((id) => a.shown.includes(id))).toEqual([a.target]);
    }
  });

  it('every stage of every topic is a full, playable session with only words reached so far', () => {
    for (const world of worlds) {
      for (const stage of STAGES) {
        for (const seed of SEEDS.slice(0, 8)) {
          const s = session(seed, {}, world, stage);
          const pool = stagePool(world, stage);
          expect(s).toHaveLength(SESSION_LENGTH);
          for (const a of s) {
            const shown = [
              ...activityWords(a),
              ...('options' in a ? a.options : []),
              ...(a.kind === 'missing' ? a.shown : []),
            ];
            expect(shown.every((id) => pool.includes(id))).toBe(true);
            if (a.kind in OPTION_COUNT && 'options' in a) {
              expect(new Set(a.options).size).toBe(
                OPTION_COUNT[a.kind as keyof typeof OPTION_COUNT],
              );
            }
            if (a.kind === 'missing') {
              expect(new Set([...a.shown, ...a.options]).size).toBe(5);
            }
          }
        }
      }
    }
  });

  it.each([false, true])(
    'a stage is finished after one or two sessions in every topic (reads: %s)',
    (reads) => {
      for (const world of worlds) {
        for (const stage of STAGES) {
          for (const seed of SEEDS.slice(0, 8)) {
            let topics: Topics = {
              progress: { [world.id]: { done: stage - 1, met: [] } },
              chosen: null,
            };
            let sessions = 0;
            for (let stageDone = false; !stageDone; sessions++) {
              const { met } = topicState(topics, world.id);
              const words = sessionWords(session(seed + sessions, {}, world, stage, met, reads));
              ({ topics, stageDone } = finishStageSession(topics, world, stage, words));
              expect(sessions).toBeLessThan(2);
            }
          }
        }
      }
    },
  );

  it('nobody who cannot read gets a written word; a starting reader does in every stage', () => {
    for (const world of worlds) {
      for (const stage of STAGES) {
        for (const seed of SEEDS.slice(0, 8)) {
          const kinds = (reads: boolean) =>
            session(seed, {}, world, stage, [], reads).map((a) => a.kind);
          for (const kind of ['read', 'letter', 'spell']) expect(kinds(false)).not.toContain(kind);
          expect(kinds(true)).toHaveLength(SESSION_LENGTH);
          expect(kinds(true)).toContain('read');
          expect(kinds(true)).toContain('letter');
        }
      }
    }
  });

  it('letter games: one right letter among three, and only short words met before to spell', () => {
    for (const world of worlds) {
      for (const stage of STAGES) {
        for (const seed of SEEDS.slice(0, 8)) {
          const s = session(seed, {}, world, stage, [], true);
          s.forEach((a, i) => {
            if (a.kind === 'letter') {
              expect(new Set(a.letters).size).toBe(LETTER_OPTIONS);
              expect(a.letters).toContain(firstLetter(english(a.target), 'en'));
            }
            if (a.kind === 'spell') {
              expect(canSpell(english(a.target))).toBe(true);
              expect(s.slice(0, i).flatMap(activityWords)).toContain(a.target);
            }
          });
        }
      }
    }
  });

  it('meets words by looking first: stage 1 listens only for a word it has shown', () => {
    for (const seed of SEEDS) {
      const s = session(seed, {}, animals, 1);
      const at = s.findIndex((a) => a.kind === 'listen');
      expect(at).toBeGreaterThan(0);
      expect(s.slice(0, at).flatMap(activityWords)).toContain(activityWords(s[at])[0]);
      expect(s.some((a) => a.kind === 'read')).toBe(false);
    }
  });

  it('offers colors next to colors, never a blue circle for "blue"', () => {
    const colors = findWorld(content, 'tr-en', 'colors')!;
    for (const seed of SEEDS) {
      for (const a of session(seed, {}, colors, 2)) {
        if (!('options' in a) || a.kind === 'train' || a.kind === 'missing') continue;
        expect(new Set(a.options.map((id) => id.split('.')[0])).size).toBe(1);
      }
    }
  });

  it('new words of the stage come first, then due ones of the same topic only', () => {
    const due = animals.stages[0][5];
    let deck: Deck = recordAnswer({}, due, 'again', 100);
    deck = recordAnswer(deck, 'fruit.apple', 'again', 90);
    // One new word left in this stage.
    const met = animals.stages[1].slice(1);
    for (const seed of SEEDS) {
      const s = session(seed, deck, animals, 2, met);
      expect(activityWords(s[0])).toEqual([animals.stages[1][0]]);
      expect(activityWords(s[1])).toEqual([due]);
      expect(s.flatMap(activityWords)).not.toContain('fruit.apple');
    }
  });

  it('the train and the memory pairs use words already met in the session', () => {
    for (const seed of SEEDS) {
      const s = session(seed);
      for (const kind of ['train', 'memory'] as const) {
        const at = s.findIndex((a) => a.kind === kind);
        const before = s.slice(0, at).flatMap(activityWords);
        expect(activityWords(s[at]).every((id) => before.includes(id))).toBe(true);
      }
    }
  });

  it('the train grows once a child knows ten words', () => {
    const train = (deck: Deck) => {
      const a = session(2, deck).find((x) => x.kind === 'train');
      if (a?.kind !== 'train') throw new Error('no train');
      return [a.order.length, a.options.length];
    };
    let deck: Deck = {};
    for (const id of animals.concepts.slice(0, 10))
      for (let day = 0; day < 3; day++) deck = recordAnswer(deck, id, 'good', day);
    expect(train({})).toEqual([2, 3]);
    expect(train(deck)).toEqual([3, 4]);
  });
});

describe('steamed-up window', () => {
  it('finds the patch under a finger, and nothing outside the window', () => {
    expect(patchAt(0, 0, 200)).toBe(0);
    expect(patchAt(199, 0, 200)).toBe(3);
    expect(patchAt(60, 199, 200)).toBe(13);
    expect(patchAt(-1, 10, 200)).toBeNull();
    expect(patchAt(10, 200, 200)).toBeNull();
  });

  it('is clear before the last corner; a patch counts once', () => {
    let cleared: readonly number[] = [];
    cleared = wipePatch(cleared, 5);
    expect(wipePatch(cleared, 5)).toBe(cleared);
    expect(wipePatch(cleared, null)).toBe(cleared);
    for (let i = 0; i < FOG_ENOUGH - 1; i++) {
      expect(isWiped(cleared)).toBe(false);
      cleared = wipePatch(cleared, i < 5 ? i : i + 1);
    }
    expect(isWiped(cleared)).toBe(true);
  });

  it('clears in a few presses without rubbing', () => {
    let cleared: readonly number[] = [];
    for (let i = 0; i < 3; i++) cleared = wipeRow(cleared);
    expect(isWiped(cleared)).toBe(true);
  });
});

describe('jigsaw', () => {
  it('a piece fits only its own place; four pieces finish it', () => {
    let s = startJigsaw(seededRng(3));
    expect([...s.tray].sort()).toEqual([0, 1, 2, 3]);
    const miss = placePiece(s, 1, 2);
    expect(miss.fits).toBe(false);
    expect(miss.state.placed).toEqual([]);
    for (const n of s.tray) s = placePiece(s, n, n).state;
    expect(isJigsawDone(s)).toBe(true);
    expect(selectPiece(s, 0)).toBe(s);
  });

  it('shows the place after two misses with the piece in hand', () => {
    let s = selectPiece(startJigsaw(seededRng(3)), 1);
    s = placePiece(s, 1, 0).state;
    expect(hintPlace(s)).toBeNull();
    s = placePiece(s, 1, 3).state;
    expect(hintPlace(s)).toBe(1);
    expect(hintPlace(placePiece(s, 1, 1).state)).toBeNull();
  });
});

describe('word train', () => {
  it('boards the words in the order they were said', () => {
    let s = startTrain(['cat', 'dog']);
    expect(board(s, 'dog').result).toBe('wrong');
    s = board(s, 'cat').state;
    expect(isAboard(s, 'cat')).toBe(true);
    expect(board(s, 'cat').result).toBe('ignored');
    const end = board(s, 'dog');
    expect(end.result).toBe('done');
    expect(nextPassenger(end.state)).toBeNull();
    expect(trainGrade(end.state)).toBe('good');
  });

  it('glows after two different misses on one word, and grades by misses', () => {
    let s = startTrain(['cat', 'dog', 'cow']);
    s = board(s, 'dog').state;
    expect(board(s, 'dog').result).toBe('ignored'); // same miss twice counts once
    expect(trainHint(s)).toBeNull();
    expect(trainGrade(s)).toBe('hard');
    s = board(s, 'cow').state;
    expect(trainHint(s)).toBe('cat');
    s = board(s, 'cat').state;
    expect(trainHint(s)).toBeNull();
    expect(trainGrade(s)).toBe('again');
  });
});

describe('letters', () => {
  it('never offers a letter that sounds like the right one', () => {
    const words = ['cat', 'kite', 'queen', 'sun', 'dog', 'ball'];
    for (let seed = 1; seed <= 30; seed++) {
      const letters = letterOptions('cat', words, 'en', seededRng(seed));
      expect([...letters].sort()).toEqual(['b', 'c', 'd']);
    }
  });

  it('spells short single words only', () => {
    expect(['cat', 'apple'].every(canSpell)).toBe(true);
    expect(['ox', 'banana', 'ice cream', 'T-shirt'].some(canSpell)).toBe(false);
    expect(firstLetter('T-shirt', 'en')).toBe('t');
  });

  it('places letters in order; a wrong one stays, two misses show the way', () => {
    let s = startSpell('egg', 'en', seededRng(4));
    expect(s.tiles.map((t) => t.letter).join('')).not.toBe('egg');
    const [g1, g2] = s.tiles.filter((t) => t.letter === 'g');
    const e = s.tiles.find((t) => t.letter === 'e')!;
    expect(tapLetter(s, g1.id).result).toBe('wrong');
    s = tapLetter(s, g1.id).state;
    expect(tapLetter(s, g1.id).result).toBe('ignored');
    expect(spellHint(s)).toBeNull();
    s = tapLetter(s, g2.id).state;
    expect(spellHint(s)).toBe(e.id);
    s = tapLetter(s, e.id).state;
    // Either of two equal letters fits.
    s = tapLetter(s, g2.id).state;
    const end = tapLetter(s, g1.id);
    expect(end.result).toBe('done');
    expect(isSpelled(end.state)).toBe(true);
  });
});

describe('choices', () => {
  const target = 'animal.cat';

  it('solves on the right picture, first time = good', () => {
    const { state, right } = pickChoice(START_CHOICE, target, target);
    expect(right).toBe(true);
    expect(choiceGrade(state)).toBe('good');
    expect(pickChoice(state, target, target).right).toBe(false); // already solved
  });

  it('hints after two different misses and grades by misses', () => {
    let s = pickChoice(START_CHOICE, target, 'animal.dog').state;
    expect(showHint(s)).toBe(false);
    s = pickChoice(s, target, 'animal.dog').state; // same miss twice counts once
    expect(showHint(s)).toBe(false);
    expect(choiceGrade(pickChoice(s, target, target).state)).toBe('hard');
    s = pickChoice(s, target, 'animal.bird').state;
    expect(showHint(s)).toBe(true);
    s = pickChoice(s, target, target).state;
    expect(showHint(s)).toBe(false);
    expect(choiceGrade(s)).toBe('again');
  });
});

describe('memory cards', () => {
  const pairs = ['animal.cat', 'animal.dog', 'animal.cow'];
  const start = () => startMemory(pairs, seededRng(5));
  const indexesOf = (state: ReturnType<typeof start>, id: string) =>
    state.cards.flatMap((c, i) => (c.conceptId === id ? [i] : []));

  it('deals two of each card', () => {
    const s = start();
    expect(s.cards).toHaveLength(6);
    for (const id of pairs) expect(indexesOf(s, id)).toHaveLength(2);
  });

  it('keeps a matching pair face up', () => {
    let s = start();
    const [a, b] = indexesOf(s, 'animal.cat');
    s = flipCard(s, a).state;
    const { state, result } = flipCard(s, b);
    expect(result).toBe('match');
    expect(isFaceUp(state, a) && isFaceUp(state, b)).toBe(true);
    expect(flipCard(state, a).result).toBe('ignored');
  });

  it('shows a mismatch until closed, and counts it', () => {
    let s = start();
    const [cat] = indexesOf(s, 'animal.cat');
    const [dog] = indexesOf(s, 'animal.dog');
    s = flipCard(s, cat).state;
    const { state, result } = flipCard(s, dog);
    expect(result).toBe('mismatch');
    expect(state.misses).toBe(1);
    expect(isFaceUp(state, cat)).toBe(true);
    expect(isFaceUp(closeOpen(state), cat)).toBe(false);
    // A third tap closes the mismatch and opens the new card.
    const [cow] = indexesOf(state, 'animal.cow');
    const third = flipCard(state, cow).state;
    expect(third.open).toEqual([cow]);
  });

  it('finishes when every pair is found', () => {
    let s = start();
    for (const id of pairs) {
      const [a, b] = indexesOf(s, id);
      s = flipCard(flipCard(s, a).state, b).state;
    }
    expect(isMemoryDone(s)).toBe(true);
  });
});

describe('miniCanStart', () => {
  const none: Access = { kind: 'notStarted' };
  const ended: Access = { kind: 'trialEnded', endedAt: 1 };
  const trial: Access = { kind: 'trial', endsAt: 2, daysLeft: 3, endingSoon: false };

  it('lets the first session be played for free, then needs access', () => {
    expect(miniCanStart(none, 0)).toBe(true);
    expect(miniCanStart(none, 1)).toBe(false);
    expect(miniCanStart(ended, 4)).toBe(false);
    expect(miniCanStart(trial, 4)).toBe(true);
  });
});

describe('tapWord', () => {
  it('selects on the first tap and answers on a second tap on the same word', () => {
    expect(tapWord(null, 'cat')).toEqual({ kind: 'select', selected: 'cat' });
    expect(tapWord('cat', 'dog')).toEqual({ kind: 'select', selected: 'dog' });
    expect(tapWord('cat', 'cat')).toEqual({ kind: 'answer', picked: 'cat' });
  });
});
