import { bust, FACE, figure } from './figures';
import { pic } from './shapes';
import type { WordArtMap } from './WordCanvas';

// People of the 2–7 mode (LNG-67): family, feelings, jobs and actions.

const SLEEPY_EYES = `l ink 2.4 M37 41 q5 4 10 0 M53 41 q5 4 10 0`;
const CHEEKS = `c 36 46 3 cheek%60
  c 64 46 3 cheek%60`;
const PAIR_FACE = (x: number, y: number) => `eye ${y} ${x - 6} ${x + 6} 2.4
  smile ${x} ${y + 6} 4`;
const CHILD = (x: number, skin: string, hair: string, top: string) => `
  p ${top} M${x - 15} 93 C${x - 15} 78 ${x - 8} 74 ${x} 74 C${x + 8} 74 ${x + 15} 78 ${x + 15} 93 Z
  c ${x} 63 13 ${skin}
  p ${hair} M${x - 13} 63 C${x - 15} 44 ${x + 15} 44 ${x + 13} 63 C${x + 8} 55 ${x - 8} 55 ${x - 13} 63 Z
  ${PAIR_FACE(x, 64)}`;
const HEAD = (x: number, y: number, r: number, skin: string, hair: string) => `
  c ${x} ${y} ${r} ${skin}
  p ${hair} M${x - r} ${y} C${x - r * 1.15} ${y - r * 1.4} ${x + r * 1.15} ${y - r * 1.4} ${x + r} ${y} C${x + r * 0.6} ${y - r * 0.6} ${x - r * 0.6} ${y - r * 0.6} ${x - r} ${y} Z
  eye ${y + 1} ${x - r * 0.36} ${x + r * 0.36} ${r * 0.16}
  smile ${x} ${y + r * 0.4} ${r * 0.26}`;
const BODY = (x: number, top: string, half = 14, from = 62) =>
  `p ${top} M${x - half} 92 C${x - half} ${from + 8} ${x - half * 0.6} ${from} ${x} ${from} C${x + half * 0.6} ${from} ${x + half} ${from + 8} ${x + half} 92 Z`;

const family: WordArtMap = {
  'pic.family': pic(
    `e 31 34 15 17 nehirHair
    ${BODY(31, 'berry', 19, 46)}
    ${BODY(69, 'sky', 19, 44)}
    ${HEAD(31, 33, 14, 'nehirSkin', 'nehirHair')}
    ${HEAD(69, 30, 14, 'keremSkin', 'keremHair')}
    ${BODY(50, 'lemon', 14, 74)}
    ${HEAD(50, 64, 12, 'nehirSkin', 'nehirHair')}`,
    40,
  ),
  'pic.mom': pic(
    bust({
      who: 'nehir',
      style: 'long',
      top: 'plum',
      over: CHILD(70, 'nehirSkin', 'nehirHair', 'lemon') + `\nl nehirSkin 7 M26 78 Q34 92 54 88`,
    }),
  ),
  'pic.dad': pic(
    bust({
      who: 'kerem',
      top: 'mint',
      over: `l keremHair 4 M41 51 Q50 47 59 51
      ${CHILD(28, 'keremSkin', 'keremHair', 'orange')}
      l keremSkin 7 M76 78 Q66 92 46 88`,
    }),
  ),
  'pic.baby': pic(`
    e 50 78 30 14 mint
    p mint M24 76 C24 60 76 60 76 76 Z
    c 50 42 25 zeynepSkin
    l zeynepHair 4 M50 17 q-8 -2 -6 -9 q7 0 7 6
    eye 40 41 59 3.4
    c 34 48 4 cheek%60
    c 66 48 4 cheek%60
    e 50 53 8 6 sky
    c 50 53 3.4 lemon
    g 40 25 8 3.5
    l lemon.light 3 M34 78 h32`),
  'pic.grandma': pic(
    bust({
      hair: 'grey',
      style: 'bun',
      top: 'plum',
      clothes: `l cream 3 M36 70 Q50 82 64 70`,
      over: `l ink 2 M34 40 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M50 40 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0`,
    }),
  ),
  'pic.grandpa': pic(
    bust({
      hair: 'grey',
      style: 'short',
      top: 'brown',
      face: `eye 40 42 58 3`,
      over: `p cream M34 50 Q42 44 50 48 Q58 44 66 50 Q58 58 50 53 Q42 58 34 50 Z
      l grey.shade 3 M37 34 h9 M54 34 h9
      p brown.shade M26 27 C28 8 72 8 74 27 Q50 20 26 27 Z
      l brown.light 4 M24 28 Q50 20 76 28`,
    }),
  ),
  'pic.girl': pic(
    bust({
      style: 'pigtails',
      top: 'berry',
      over: `c 27 34 3.6 lemon\nc 73 34 3.6 lemon`,
    }),
  ),
  'pic.boy': pic(bust({ who: 'kerem', style: 'curly', top: 'lemon' })),
  'pic.twins': pic(
    [30, 70]
      .map(
        (x) => `e ${x - 15} 46 5 9 zeynepHair 15
        e ${x + 15} 46 5 9 zeynepHair -15
        ${BODY(x, 'berry', 20, 56)}
        ${HEAD(x, 42, 16, 'zeynepSkin', 'zeynepHair')}`,
      )
      .join('\n'),
    40,
  ),
  'pic.friends': pic(
    `${BODY(29, 'mint', 18, 56)}
    ${BODY(71, 'orange', 18, 56)}
    ${HEAD(29, 42, 16, 'keremSkin', 'keremHair')}
    ${HEAD(71, 42, 16, 'nehirSkin', 'nehirHair')}
    l keremSkin 6 M40 76 L50 82
    l nehirSkin 6 M60 76 L50 82
    p berry M50 24 C44 14 34 20 40 28 L50 37 L60 28 C66 20 56 14 50 24 Z`,
    40,
  ),
  'pic.bride': pic(
    bust({
      who: 'nehir',
      style: 'bun',
      top: 'cream',
      behind: `p glass M50 10 C86 14 90 60 94 92 H6 C10 60 14 14 50 10 Z`,
      over: `c 34 22 4 pink
      c 42 17 4 cream
      c 50 15 4 pink
      c 58 17 4 cream
      c 66 22 4 pink
      c 44 82 5 berry
      c 54 80 5 pink
      c 50 87 5 lemon`,
    }),
  ),
  'pic.groom': pic(
    bust({
      who: 'kerem',
      top: 'charcoal',
      clothes: `p cream M38 66 L50 92 L62 66 Q50 74 38 66 Z
      p berry M50 72 L41 67 V78 Z
      p berry M50 72 L59 67 V78 Z
      c 70 80 4 pink`,
    }),
  ),
};

const feelings: WordArtMap = {
  'pic.angry': pic(
    bust({
      top: 'red',
      face: `eye 42 42 58 3
      l ink 3 M35 32 L46 37 M65 32 L54 37
      smile 50 53 -6`,
      over: `l red 4 M82 18 q-6 4 -2 10 M90 24 q-8 0 -9 7`,
    }),
  ),
  'pic.surprised': pic(
    bust({
      who: 'nehir',
      style: 'pigtails',
      top: 'lemon',
      face: `c 41 39 6 gloss
      c 59 39 6 gloss
      c 41 39 3 ink
      c 59 39 3 ink
      e 50 52 5 6 mouth`,
    }),
  ),
  'pic.sleepy': pic(
    bust({
      who: 'kerem',
      style: 'curly',
      top: 'sky',
      face: `${SLEEPY_EYES}
      e 50 52 4 5 mouth`,
      over: `l plum 3.4 M78 30 h8 l-8 9 h8 M86 12 h10 l-10 11 h10`,
    }),
  ),
  'pic.scared': pic(
    bust({
      who: 'zeynep',
      style: 'bob',
      top: 'mint',
      face: `c 41 39 6 gloss
      c 59 39 6 gloss
      c 41 40 2 ink
      c 59 40 2 ink
      l ink 2.4 M40 53 l4 -3 l4 3 l4 -3 l4 3 l4 -3`,
      over: `l zeynepSkin 8 M20 88 Q16 62 27 54
      l zeynepSkin 8 M80 88 Q84 62 73 54
      l sky 3 M78 28 v6 M84 38 v5`,
    }),
  ),
  'pic.shy': pic(
    bust({
      who: 'nehir',
      style: 'long',
      top: 'pink',
      face: `l ink 2.4 M37 41 q5 3 9 1 M54 42 q4 2 9 -1
      c 36 48 6 cheek
      c 64 48 6 cheek
      smile 50 50 3`,
      over: `l nehirSkin 8 M34 90 L44 74\nl nehirSkin 8 M66 90 L56 74`,
    }),
  ),
  'pic.sick': pic(
    bust({
      top: 'grey',
      face: `l ink 2.4 M38 38 q4 -3 8 0 M54 38 q4 -3 8 0
      c 50 46 3.6 red
      smile 48 53 -4`,
      over: `l cream 4 M54 53 L74 48
      c 53 53 3 red
      e 52 20 15 7 glass
      c 52 15 4 sky`,
    }),
  ),
  'pic.hungry': pic(
    bust({
      who: 'kerem',
      top: 'orange',
      face: `eye 39 42 58 3
      e 50 51 7 5 mouth
      e 52 54 4 2.6 tongue`,
      over: `l grey 4 M14 92 V62
      l grey 2.6 M9 50 v9 q5 5 10 0 v-9 M14 50 v9
      l grey 4 M86 92 V66
      e 86 56 5 9 grey`,
    }),
  ),
  'pic.thirsty': pic(
    bust({
      who: 'zeynep',
      style: 'pigtails',
      top: 'lemon',
      face: `eye 39 42 58 3
      e 50 52 5 4 mouth
      e 50 57 4 6 tongue`,
      over: `p glass M68 62 H92 L88 92 H72 Z
      p sky M70 72 H90 L88 90 H73 Z
      c 24 20 3 sky
      p sky M82 20 C74 32 78 38 82 38 C86 38 90 32 82 20 Z`,
    }),
  ),
  'pic.excited': pic(
    bust({
      who: 'nehir',
      style: 'pigtails',
      top: 'berry',
      face: `p lemon M41 33 l2 5 l5 0 l-4 3.4 l1.6 5 l-4.6 -3 l-4.6 3 l1.6 -5 l-4 -3.4 l5 0 Z
      p lemon M59 33 l2 5 l5 0 l-4 3.4 l1.6 5 l-4.6 -3 l-4.6 3 l1.6 -5 l-4 -3.4 l5 0 Z
      p mouth M41 49 H59 Q50 62 41 49 Z`,
      over: `l nehirSkin 8 M22 84 L12 62
      l nehirSkin 8 M78 84 L88 62
      l lemon 3 M10 48 L6 40 M90 48 L94 40 M18 44 V36 M82 44 V36`,
    }),
  ),
  'pic.bored': pic(
    bust({
      who: 'kerem',
      style: 'curly',
      top: 'mint',
      face: `eye 41 42 58 3
      r 36 33 12 6 2 keremSkin.shade
      r 52 33 12 6 2 keremSkin.shade
      l ink 2.4 M43 52 h13`,
      over: `l keremSkin 9 M84 92 L68 58\nc 67 56 6 keremSkin`,
    }),
  ),
  'pic.confused': pic(
    bust({
      style: 'bob',
      top: 'orange',
      face: `eye 41 42 58 3
      l ink 2.6 M37 32 L46 34 M54 33 Q59 28 64 32
      l ink 2.4 M43 52 q4 -4 7 0 t7 0`,
      over: `l plum 4.6 M80 16 q1 -9 9 -8 q8 2 5 9 q-5 4 -5 9
      c 89 33 2.8 plum`,
    }),
  ),
  'pic.silly': pic(
    bust({
      who: 'zeynep',
      style: 'pigtails',
      top: 'sky',
      face: `eye 40 42 42 3.4
      l ink 2.6 M54 40 q5 -5 10 0
      c 36 46 3 cheek%60
      c 64 46 3 cheek%60
      p mouth M40 48 H60 Q50 58 40 48 Z
      e 53 57 4.6 7 tongue`,
    }),
  ),
};

const WHITE_COAT = `p cream M18 92 C18 72 32 64 50 64 C68 64 82 72 82 92 Z
  p sky M41 65 L50 86 L59 65 Q50 70 41 65 Z`;
const CAP = (tone: string, badge: string) => `p ${tone} M26 28 C22 8 78 8 74 28 Q50 20 26 28 Z
  p ${tone}.shade M28 28 Q50 20 72 28 Q50 36 28 28 Z
  c 50 17 4 ${badge}`;
const APRON = (tone: string) => `p ${tone} M34 92 V76 H66 V92 Z
  l ${tone} 3 M36 78 L42 64 M64 78 L58 64`;

const jobs: WordArtMap = {
  'pic.doctor': pic(
    bust({
      who: 'kerem',
      clothes: `${WHITE_COAT}
      l charcoal 3 M38 66 C36 82 48 82 46 88 M62 66 Q66 76 62 82
      c 62 84 4.4 grey`,
      over: `c 50 20 5 grey\nl charcoal 3 M30 26 Q50 16 70 26`,
    }),
  ),
  'pic.nurse': pic(
    bust({
      who: 'nehir',
      style: 'bun',
      top: 'mint',
      over: `p cream M34 26 L37 12 H63 L66 26 Q50 20 34 26 Z
      l red 4 M50 13 v8 M46 17 h8
      r 66 72 22 18 3 cream
      l red 4 M77 76 v10 M72 81 h10`,
    }),
  ),
  'pic.teacher': pic(
    bust({
      who: 'nehir',
      style: 'bob',
      top: 'berry',
      behind: `r 4 8 92 56 5 brown\nr 9 13 82 46 3 mint.shade
      l cream 3 M14 24 h10 M14 32 h10 M82 22 h-8 M78 18 v8`,
      over: `l ink 2 M34 40 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M50 40 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0
      l nehirSkin 8 M76 86 L84 72
      l tan 3.4 M84 72 L92 44`,
    }),
  ),
  'pic.police': pic(
    bust({
      who: 'zeynep',
      top: 'sky',
      clothes: `l sky.shade 4 M50 72 V92
      p lemon M66 74 l7 2 q1 9 -7 12 q-8 -3 -7 -12 Z`,
      over: CAP('sky', 'lemon'),
    }),
  ),
  'pic.firefighter': pic(
    bust({
      who: 'kerem',
      top: 'red',
      clothes: `l lemon 5 M22 82 H78\nl lemon 4 M50 68 V92`,
      over: `p red M27 30 C25 6 75 6 73 30 Z
      p red.shade M18 31 Q50 20 82 31 Q50 40 18 31 Z
      p lemon M50 10 l8 4 q0 9 -8 13 q-8 -4 -8 -13 Z`,
    }),
  ),
  'pic.chef': pic(
    bust({
      who: 'nehir',
      top: 'cream',
      clothes: `p red M38 66 L50 76 L62 66 Q50 72 38 66 Z
      c 44 84 2.2 charcoal
      c 56 84 2.2 charcoal`,
      over: `c 34 13 10 cream
      c 66 13 10 cream
      c 50 10 12 cream
      r 32 16 36 14 3 cream
      l grey.light 2.4 M34 26 H66
      l brown 5 M86 92 L82 60
      e 81 54 6 9 brown`,
    }),
  ),
  'pic.farmer': pic(
    bust({
      who: 'zeynep',
      top: 'red',
      clothes: `p sky M32 92 V78 H68 V92 Z\nl sky 5 M34 80 L38 65 M66 80 L62 65`,
      over: `p lemon M33 26 C34 8 66 8 67 26 Z
      e 50 27 32 7 lemon
      l red 4 M34 24 Q50 30 66 24
      l brown 4 M88 92 V50
      l grey 3 M80 36 v10 q0 5 8 5 q8 0 8 -5 v-10 M88 34 v16`,
    }),
  ),
  'pic.pilot': pic(
    bust({
      who: 'kerem',
      top: 'charcoal',
      clothes: `p cream M40 65 L50 84 L60 65 Q50 70 40 65 Z
      l charcoal 4 M50 72 V86
      l lemon 3 M24 78 l10 -4 M76 78 l-10 -4`,
      over: `${CAP('charcoal', 'lemon')}
      p charcoal.light M33 37 H48 Q48 47 40 47 Q33 46 33 37 Z
      p charcoal.light M52 37 H67 Q67 46 60 47 Q52 47 52 37 Z
      l charcoal 2.4 M46 38 h8`,
    }),
  ),
  'pic.dentist': pic(
    bust({
      who: 'nehir',
      style: 'bun',
      clothes: WHITE_COAT,
      face: `eye 38 42 58 3`,
      over: `p glass M32 44 Q50 40 68 44 L65 56 Q50 62 35 56 Z
      l glass.shade 2 M32 45 L29 40 M68 45 L71 40
      c 77 77 17 sky
      p cream M72 66 C66 64 64 74 68 80 C70 92 74 92 76 84 C78 92 82 92 84 80 C88 74 86 64 80 66 Q76 69 72 66 Z`,
    }),
  ),
  'pic.builder': pic(
    bust({
      who: 'zeynep',
      top: 'sky',
      clothes: `p orange M28 92 V70 L40 66 L46 92 Z
      p orange M72 92 V70 L60 66 L54 92 Z
      l lemon 4 M29 82 H45 M55 82 H71`,
      over: `p lemon M28 30 C26 8 74 8 72 30 Z
      l lemon.shade 4 M50 12 V26
      r 23 26 54 7 3.5 lemon`,
    }),
  ),
  'pic.painter': pic(
    bust({
      who: 'nehir',
      style: 'bob',
      top: 'cream',
      clothes: `c 34 80 4 sky\nc 60 84 4 berry\nc 46 88 3 lemon`,
      over: `e 46 18 23 9 red -8
      l red 4 M44 10 v-4
      p tan M66 78 C66 66 94 62 96 76 C96 90 84 92 80 88 C78 84 74 92 68 88 Z
      c 76 74 3 red
      c 84 71 3 sky
      c 90 77 3 lemon`,
    }),
  ),
  'pic.singer': pic(
    bust({
      who: 'kerem',
      style: 'curly',
      top: 'plum',
      face: `${SLEEPY_EYES}
      ${CHEEKS}
      e 50 52 5 5 mouth`,
      over: `l keremSkin 8 M78 90 L62 74
      l charcoal 5 M64 78 L56 64
      c 54 61 6 grey
      l plum 3.4 M84 34 V18 l8 -3 V30
      e 81 35 4 3 plum
      e 89 31 4 3 plum`,
    }),
  ),
  'pic.waiter': pic(
    bust({
      who: 'zeynep',
      top: 'cream',
      clothes: `p charcoal M26 92 V72 L40 66 L48 92 Z
      p charcoal M74 92 V72 L60 66 L52 92 Z
      p red M50 70 L42 65 V75 Z
      p red M50 70 L58 65 V75 Z`,
      over: `l zeynepSkin 8 M80 88 L86 64
      e 84 57 15 4 grey
      p glass M79 40 h10 l-2 15 h-6 Z
      p orange M80 45 h8 l-1.4 10 h-5 Z`,
    }),
  ),
  'pic.hairdresser': pic(
    bust({
      who: 'nehir',
      style: 'long',
      top: 'berry',
      clothes: APRON('plum'),
      over: `l grey 4 M80 46 L90 72 M90 46 L80 72
      l plum 3 M73 78 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M87 78 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0`,
    }),
  ),
  'pic.mail_carrier': pic(
    bust({
      who: 'kerem',
      top: 'sky',
      clothes: `l brown 5 M26 72 L66 92`,
      over: `${CAP('sky', 'cream')}
      r 60 66 32 21 3 cream
      l grey 2.4 M62 68 L76 79 L90 68
      c 86 82 2.4 red`,
    }),
  ),
  'pic.soldier': pic(
    bust({
      who: 'zeynep',
      top: 'mint',
      clothes: `e 34 80 6 4 mint.shade
      e 60 86 7 4 brown
      e 62 73 5 3 mint.shade`,
      over: `p mint.shade M26 32 C22 4 78 4 74 32 Q50 24 26 32 Z
      e 40 16 6 3.6 mint
      e 60 20 6 3.6 brown
      l charcoal 2.6 M29 34 Q30 58 50 62 Q70 58 71 34`,
    }),
  ),
  'pic.sailor': pic(
    bust({
      who: 'nehir',
      top: 'cream',
      clothes: `p sky M32 68 L50 90 L68 68 L60 64 L50 76 L40 64 Z
      l sky 3 M20 84 h12 M80 84 h-12`,
      over: `p cream M34 20 C36 8 64 8 66 20 Z
      r 29 17 42 10 5 cream
      l sky 3 M33 24 H67`,
    }),
  ),
  'pic.mechanic': pic(
    bust({
      who: 'kerem',
      top: 'orange',
      clothes: `p sky M32 92 V76 H68 V92 Z\nl sky 5 M34 78 L38 65 M66 78 L62 65
      e 50 85 5 3 charcoal%50`,
      over: `${CAP('orange', 'cream')}
      e 62 50 4 2 charcoal%50
      l grey 6 M88 92 L82 66
      l grey 5 M76 54 q-2 8 5 10 q8 -1 7 -11`,
    }),
  ),
  'pic.scientist': pic(
    bust({
      who: 'zeynep',
      hair: 'grey',
      style: 'curly',
      clothes: WHITE_COAT,
      over: `l ink 2.2 M34 40 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M50 40 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0
      p glass M78 52 h8 v14 l9 20 q1 6 -5 6 h-16 q-6 0 -5 -6 l9 -20 Z
      p mint M74 76 h16 l5 10 q1 5 -5 5 h-16 q-6 0 -5 -5 Z
      c 80 82 2 gloss%70
      c 86 86 2.4 gloss%70`,
    }),
  ),
  'pic.vet': pic(
    bust({
      who: 'kerem',
      top: 'mint',
      over: `l charcoal 3 M38 66 Q38 80 46 82 M60 66 V72
      e 68 84 20 9 ginger
      p ginger M70 66 L72 54 L79 62 Z
      p ginger M92 66 L92 54 L84 62 Z
      c 81 69 12 ginger
      eye 68 77 86 2
      c 81 73 1.6 tongue
      smile 81 75 2.6`,
    }),
  ),
  'pic.fisherman': pic(
    bust({
      who: 'nehir',
      top: 'lemon',
      face: FACE,
      over: `p lemon M32 24 C34 6 66 6 68 24 Z
      e 50 26 28 6 lemon.shade
      l brown 3 M70 92 L92 20
      l grey 1.6 M92 20 V56
      e 90 64 6 10 sky
      p sky M90 72 l-6 8 h12 Z
      c 88 60 1.4 ink`,
    }),
  ),
  'pic.gardener': pic(
    bust({
      who: 'zeynep',
      style: 'bob',
      top: 'pink',
      clothes: APRON('mint'),
      over: `p tan M32 24 C34 6 66 6 68 24 Z
      e 50 25 32 6 tan
      p terracotta M70 76 H94 L91 92 H73 Z
      l mint 3.4 M82 76 V58
      e 76 66 6 3.4 mint 25
      c 82 51 4 lemon
      c 76 51 4 berry
      c 88 51 4 berry
      c 82 45 4 berry
      c 82 57 4 berry`,
    }),
  ),
  'pic.photographer': pic(
    bust({
      who: 'nehir',
      style: 'long',
      top: 'sky',
      over: `l nehirSkin 8 M22 88 L32 64 M78 88 L68 64
      r 27 36 46 27 6 charcoal
      r 40 31 16 9 3 charcoal
      c 50 50 10 grey
      c 50 50 6.4 sky
      g 47 46 3 1.6
      c 66 42 2.4 lemon`,
    }),
  ),
  'pic.diver': pic(
    bust({
      who: 'kerem',
      top: 'charcoal',
      clothes: `l sky 5 M34 68 V92 M66 68 V92`,
      over: `p charcoal M28 38 C24 12 76 12 72 38 Q50 24 28 38 Z
      r 29 31 42 19 8 sky
      r 33 34 34 13 6 glass
      eye 41 42 58 2.8
      l orange 5 M74 20 V50 Q72 60 58 56
      c 82 20 3 glass
      c 88 10 4 glass`,
    }),
  ),
};

const NOTE = (x: number, y: number) => `l plum 3 M${x} ${y} v-13 l7 -2 v11
  e ${x - 2.6} ${y} 3.4 2.6 plum
  e ${x + 4.4} ${y - 4} 3.4 2.6 plum`;

const actions: WordArtMap = {
  'pic.run': pic(
    figure({
      who: 'kerem',
      head: [60, 24],
      neck: [55, 42],
      hip: [46, 60],
      arms: [
        [
          [40, 44],
          [34, 56],
        ],
        [
          [68, 54],
          [80, 46],
        ],
      ],
      feet: [
        [
          [34, 72],
          [18, 70],
        ],
        [
          [62, 68],
          [64, 86],
        ],
      ],
      behind: `l grey 3 M8 36 h16 M4 48 h14 M8 84 h10`,
    }),
  ),
  'pic.jump': pic(
    figure({
      who: 'zeynep',
      style: 'pigtails',
      top: 'lemon',
      head: [50, 24],
      neck: [50, 40],
      hip: [50, 56],
      arms: [
        [
          [34, 34],
          [24, 20],
        ],
        [
          [66, 34],
          [76, 20],
        ],
      ],
      feet: [
        [
          [36, 62],
          [32, 76],
        ],
        [
          [64, 62],
          [68, 76],
        ],
      ],
      behind: `l grey 3 M40 86 v6 M50 84 v8 M60 86 v6`,
    }),
    20,
  ),
  'pic.sleep': pic(
    `
    r 6 62 88 24 7 brown
    r 8 54 84 18 8 cream
    e 28 50 17 11 glass
    c 30 46 14 zeynepSkin
    p zeynepHair M16 46 C12 26 46 26 44 42 C38 36 24 36 16 46 Z
    l ink 2.2 M24 47 q3 3 6 0 M34 47 q3 3 6 0
    smile 32 53 2.6
    p sky M40 62 C46 46 92 46 94 64 V76 H40 Z
    l sky.light 3 M52 58 V74 M68 54 V74 M82 56 V74
    l plum 3.2 M56 30 h7 l-7 8 h7 M70 16 h10 l-10 11 h10
    r 6 50 7 40 3 brown.shade
    r 88 58 7 32 3 brown.shade`,
    42,
  ),
  'pic.eat': pic(
    bust({
      who: 'kerem',
      style: 'curly',
      top: 'mint',
      face: `eye 39 42 58 3
      e 50 51 6 5 mouth`,
      over: `l keremSkin 8 M84 90 L72 66
      l grey 4 M72 68 L58 54
      e 56 52 5 4 orange
      e 42 88 26 6 cream
      e 42 84 18 6 orange`,
    }),
  ),
  'pic.drink': pic(
    bust({
      who: 'nehir',
      style: 'pigtails',
      top: 'orange',
      face: `eye 38 42 58 3`,
      over: `l nehirSkin 8 M82 90 L64 66
      l red 3.4 M50 50 L56 64
      p glass M42 62 H66 L63 88 H45 Z
      p orange M43 69 H65 L63 87 H45 Z
      e 50 49 3.4 2.6 mouth`,
    }),
  ),
  'pic.sing': pic(
    figure({
      who: 'nehir',
      style: 'long',
      top: 'plum',
      face: `l ink 2 M-8 1 q3 3 6 0 M2 1 q3 3 6 0\ne 0 7 3.4 3.4 mouth`,
      arms: [
        [
          [36, 54],
          [28, 46],
        ],
        [
          [64, 56],
          [58, 44],
        ],
      ],
      over: `c 57 40 4.6 charcoal\n${NOTE(80, 30)}\n${NOTE(16, 40)}`,
    }),
  ),
  'pic.dance': pic(
    figure({
      who: 'zeynep',
      style: 'pigtails',
      top: 'berry',
      tilt: -10,
      arms: [
        [
          [34, 42],
          [26, 24],
        ],
        [
          [64, 50],
          [78, 54],
        ],
      ],
      feet: [
        [
          [44, 78],
          [42, 89],
        ],
        [
          [66, 70],
          [76, 80],
        ],
      ],
      over: `p berry M40 58 Q50 54 60 58 L70 74 Q50 82 32 74 Z\n${NOTE(82, 30)}`,
    }),
  ),
  'pic.swim': pic(
    `
    l keremSkin 9 M44 56 L26 40 L12 52
    l red 20 M48 60 L72 66
    c 58 42 15 keremSkin
    p red M43 41 C41 20 75 20 73 41 Q58 30 43 41 Z
    eye 44 53 64 2.3
    smile 58 50 4
    p sky M2 66 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V92 H2 Z
    l sky.light 3 M8 78 q7 -6 14 0 t14 0 M56 82 q7 -6 14 0 t14 0
    l keremSkin 9 M70 62 L88 56`,
    44,
  ),
  'pic.read': pic(
    bust({
      who: 'zeynep',
      style: 'bob',
      top: 'mint',
      face: `l ink 2.4 M38 42 q4 3 8 0 M54 42 q4 3 8 0
      ${CHEEKS}
      smile 50 48 4`,
      over: `l zeynepSkin 8 M20 90 L26 78 M80 90 L74 78
      p berry M14 64 Q34 58 50 66 Q66 58 86 64 V90 Q66 84 50 92 Q34 84 14 90 Z
      p cream M18 62 Q36 57 50 65 V87 Q34 80 18 85 Z
      p cream M82 62 Q64 57 50 65 V87 Q66 80 82 85 Z
      l grey 2 M24 69 q11 -3 20 2 M24 76 q11 -3 20 2 M76 69 q-11 -3 -20 2 M76 76 q-11 -3 -20 2`,
    }),
  ),
  'pic.write': pic(
    `
    r 10 42 62 48 5 cream -8
    l sky 2.6 M22 58 l32 -5 M24 68 l34 -5 M26 78 l16 -2
    ( rotate(35 62 50)
      r 57 12 11 52 2 lemon
      p tan M57 64 H68 L62.5 77 Z
      c 62.5 75 2 ink
      r 57 8 11 9 4 pink
    )
    e 76 54 17 13 nehirSkin 30
    l nehirSkin.shade 7 M58 46 L72 44 M56 54 L70 54 M60 62 L72 62
    l berry 18 M86 64 L94 74`,
    36,
  ),
  'pic.draw': pic(
    figure({
      who: 'kerem',
      top: 'orange',
      head: [30, 36],
      neck: [30, 54],
      hip: [30, 70],
      arms: [
        [
          [20, 62],
          [18, 72],
        ],
        [
          [44, 60],
          [56, 50],
        ],
      ],
      feet: [
        [
          [26, 80],
          [25, 90],
        ],
        [
          [35, 80],
          [36, 90],
        ],
      ],
      behind: `l brown 4 M60 92 L70 20 M92 92 L82 20\nr 52 22 44 48 3 cream
      c 84 34 5 lemon
      p mint M56 66 Q66 46 76 58 Q84 48 92 66 Z
      l berry 4 M60 46 q4 -8 8 0`,
      over: `l sky 4 M56 50 L62 43`,
    }),
    40,
  ),
  'pic.walk': pic(
    figure({
      who: 'nehir',
      style: 'long',
      top: 'mint',
      legs: 'plum',
      arms: [
        [
          [40, 56],
          [32, 62],
        ],
        [
          [60, 56],
          [68, 62],
        ],
      ],
      feet: [
        [
          [42, 76],
          [34, 88],
        ],
        [
          [58, 76],
          [66, 88],
        ],
      ],
      behind: `r 4 88 92 7 3.5 tan`,
    }),
    40,
  ),
  'pic.sit': pic(
    figure({
      who: 'zeynep',
      style: 'pigtails',
      top: 'sky',
      legs: 'berry',
      head: [42, 28],
      neck: [42, 46],
      hip: [42, 62],
      arms: [
        [
          [36, 58],
          [48, 62],
        ],
        [
          [50, 56],
          [60, 62],
        ],
      ],
      feet: [
        [
          [62, 64],
          [62, 86],
        ],
        [
          [68, 66],
          [70, 88],
        ],
      ],
      behind: `r 20 36 7 56 3 brown\nr 20 68 42 7 3 brown\nr 52 70 6 22 3 brown.shade`,
    }),
  ),
  'pic.climb': pic(
    figure({
      who: 'kerem',
      top: 'lemon',
      head: [44, 30],
      neck: [42, 48],
      hip: [40, 66],
      arms: [
        [
          [52, 42],
          [64, 26],
        ],
        [
          [52, 54],
          [66, 48],
        ],
      ],
      feet: [
        [
          [52, 66],
          [64, 72],
        ],
        [
          [44, 80],
          [62, 88],
        ],
      ],
      behind: `p brown M66 92 C72 60 68 40 70 8 H90 C88 40 92 60 96 92 Z
      c 72 12 15 mint
      c 92 10 14 mint
      l brown.shade 3 M78 40 v14 M84 64 v12`,
    }),
  ),
  'pic.cry': pic(
    bust({
      who: 'zeynep',
      style: 'pigtails',
      top: 'plum',
      face: `l ink 2.6 M36 40 q5 4 10 0 M54 40 q5 4 10 0
      l ink 2.4 M36 32 L45 30 M64 32 L55 30
      l sky 6 M40 46 V60 M60 46 V60
      e 50 54 6 4.6 mouth`,
      over: `c 34 72 4 sky\nc 66 74 4 sky\nc 42 82 3 sky`,
    }),
  ),
  'pic.laugh': pic(
    bust({
      who: 'nehir',
      style: 'bob',
      top: 'lemon',
      face: `l ink 2.8 M36 41 q5 -6 10 0 M54 41 q5 -6 10 0
      c 34 48 4 cheek
      c 66 48 4 cheek
      p mouth M38 46 H62 Q60 60 50 60 Q40 60 38 46 Z
      p cream M40 46 H60 V50 H40 Z
      e 50 57 5 2.6 tongue`,
    }),
  ),
  'pic.hug': pic(
    `${BODY(36, 'berry', 20, 54)}
    ${BODY(64, 'sky', 20, 54)}
    ${HEAD(38, 38, 17, 'zeynepSkin', 'zeynepHair')}
    ${HEAD(66, 42, 15, 'keremSkin', 'keremHair')}
    l berry 9 M26 72 Q48 84 74 72
    c 76 71 5 zeynepSkin
    l sky 9 M76 84 Q52 92 32 82
    c 30 81 5 keremSkin
    p red M54 18 C50 10 42 14 46 20 L54 27 L62 20 C66 14 58 10 54 18 Z`,
    36,
  ),
  'pic.wave': pic(
    figure({
      who: 'kerem',
      top: 'sky',
      legs: 'brown',
      arms: [
        [
          [36, 56],
          [34, 66],
        ],
        [
          [68, 42],
          [76, 22],
        ],
      ],
      over: `c 77 18 6 keremSkin\nl keremSkin 3 M73 15 l-3 -6 M77 13 v-7 M81 15 l4 -6
      l grey 2.6 M90 12 q5 6 1 13 M64 10 q-4 5 -1 10`,
    }),
  ),
  'pic.throw': pic(
    figure({
      who: 'nehir',
      top: 'orange',
      head: [40, 28],
      neck: [40, 46],
      hip: [42, 64],
      arms: [
        [
          [28, 54],
          [20, 60],
        ],
        [
          [56, 42],
          [68, 30],
        ],
      ],
      feet: [
        [
          [34, 78],
          [24, 88],
        ],
        [
          [54, 76],
          [60, 89],
        ],
      ],
      over: `c 84 18 9 red\ng 81 14 3 1.6\nl grey 2.6 M70 20 l-6 4 M74 30 l-3 6`,
    }),
  ),
  'pic.kick': pic(
    figure({
      who: 'kerem',
      top: 'red',
      legs: 'cream',
      head: [38, 26],
      neck: [38, 44],
      hip: [42, 62],
      arms: [
        [
          [26, 50],
          [18, 42],
        ],
        [
          [52, 52],
          [60, 44],
        ],
      ],
      feet: [
        [
          [38, 76],
          [34, 89],
        ],
        [
          [56, 70],
          [70, 74],
        ],
      ],
      over: `c 86 70 9 cream\np charcoal M86 65 l5 3 l-2 6 h-6 l-2 -6 Z\nl grey 2.6 M92 54 l4 -5 M96 62 h4`,
    }),
  ),
  'pic.brush_teeth': pic(
    bust({
      who: 'nehir',
      style: 'pigtails',
      top: 'sky',
      face: `eye 38 42 58 3
      p mouth M38 46 H62 Q60 58 50 58 Q40 58 38 46 Z
      p cream M40 46 H60 V52 H40 Z`,
      over: `l nehirSkin 8 M86 88 L80 60
      l berry 4.6 M86 58 L56 48
      r 50 43 13 7 2 glass 18
      c 46 55 4 cream
      c 54 58 3 cream
      c 58 54 3.4 cream`,
    }),
  ),
  'pic.wash': pic(
    `
    r 40 4 9 18 3 grey
    r 40 4 26 9 4 grey
    l sky 7 M45 28 V46
    e 50 72 40 16 glass
    e 50 66 38 9 sky
    l zeynepSkin 13 M10 42 Q26 50 42 54
    l zeynepSkin 13 M90 42 Q74 50 56 54
    l zeynepSkin.shade 4 M44 50 l8 4 M44 57 l8 3 M54 50 l-6 9
    c 34 60 6 cream
    c 62 61 7 cream
    c 48 64 6 cream
    c 72 54 3.4 cream
    c 26 52 3 cream
    l berry 15 M4 40 L10 42 M96 40 L90 42`,
    34,
  ),
  'pic.cook': pic(
    figure({
      who: 'zeynep',
      style: 'pigtails',
      top: 'cream',
      head: [32, 30],
      neck: [32, 48],
      hip: [32, 64],
      arms: [
        [
          [24, 58],
          [26, 66],
        ],
        [
          [46, 54],
          [62, 44],
        ],
      ],
      feet: [
        [
          [28, 78],
          [27, 90],
        ],
        [
          [37, 78],
          [38, 90],
        ],
      ],
      behind: `r 52 66 44 27 4 grey\nr 58 74 32 14 3 charcoal`,
      over: `c 25 13 6 cream
      c 39 13 6 cream
      c 32 11 7 cream
      r 21 14 22 7 2 cream
      l brown 4 M62 44 L70 58
      r 56 48 36 18 5 berry
      l charcoal 4 M54 53 h-4 M94 53 h4
      e 74 48 18 4 orange
      l grey 3 M68 40 q-4 -5 0 -10 M80 40 q-4 -5 0 -10`,
    }),
    42,
  ),
  'pic.listen': pic(
    bust({
      who: 'kerem',
      top: 'plum',
      face: `l ink 2.6 M37 41 q5 -4 9 0 M54 41 q5 -4 9 0
      ${CHEEKS}
      smile 50 48 5`,
      over: `l charcoal 5 M28 38 C26 8 74 8 72 38
      r 21 34 12 20 5 red
      r 67 34 12 20 5 red
      ${NOTE(90, 30)}
      ${NOTE(10, 30)}`,
    }),
  ),
  'pic.sweep': pic(
    figure({
      who: 'nehir',
      style: 'long',
      top: 'mint',
      legs: 'berry',
      head: [36, 28],
      neck: [38, 46],
      hip: [38, 64],
      arms: [
        [
          [48, 50],
          [58, 48],
        ],
        [
          [50, 60],
          [62, 60],
        ],
      ],
      feet: [
        [
          [32, 78],
          [28, 89],
        ],
        [
          [44, 78],
          [48, 89],
        ],
      ],
      over: `l brown 4 M56 24 L72 72
      p lemon M64 72 L80 67 L94 88 L70 94 Z
      l lemon.shade 2 M72 76 l6 14 M78 74 l8 13
      l lemon 2.4 M58 92 h6 M56 86 h4`,
    }),
    40,
  ),
  'pic.clap': pic(
    bust({
      who: 'zeynep',
      style: 'bun',
      top: 'orange',
      over: `l zeynepSkin 8 M24 90 L44 78
      l zeynepSkin 8 M76 90 L56 78
      e 46 74 6 9 zeynepSkin -12
      e 54 74 6 9 zeynepSkin.shade 12
      e 53 73 6 9 zeynepSkin 12
      l lemon 3.4 M32 66 L26 60 M68 66 L74 60 M50 62 V58`,
    }),
  ),
  'pic.carry': pic(
    figure({
      who: 'kerem',
      top: 'lemon',
      over: `r 30 46 42 28 3 tan
      l tan.shade 4 M51 46 V74
      l keremSkin 7 M30 56 L36 68 M72 56 L66 68
      c 37 70 4.4 keremSkin
      c 65 70 4.4 keremSkin`,
    }),
  ),
  'pic.dig': pic(
    figure({
      who: 'zeynep',
      top: 'berry',
      head: [36, 28],
      neck: [40, 46],
      hip: [34, 62],
      arms: [
        [
          [50, 48],
          [56, 50],
        ],
        [
          [48, 62],
          [62, 62],
        ],
      ],
      feet: [
        [
          [28, 76],
          [24, 88],
        ],
        [
          [44, 74],
          [42, 88],
        ],
      ],
      over: `l brown 4 M50 36 L72 76
      p grey M66 74 L80 68 Q88 84 82 92 Q70 90 66 74 Z
      p brown M56 94 Q66 82 76 90 Q86 78 98 94 Z
      l brown 3 M88 64 l3 -4 M94 72 l4 -2`,
    }),
    40,
  ),
};

export const peopleArt: WordArtMap = { ...family, ...feelings, ...jobs, ...actions };
