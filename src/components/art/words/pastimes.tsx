import { pic } from './shapes';
import type { WordArtMap } from './WordCanvas';

// School, sports, play and dressing up in the 2–7 mode (LNG-67).

const school: WordArtMap = {
  'pic.notebook': pic(`
    r 20 8 64 84 5 sky.shade
    r 24 8 62 80 4 cream
    r 18 8 62 82 5 sky
    r 32 22 36 18 3 cream
    l grey 2.4 M38 29 H62 M38 34 H54
    ${[18, 32, 46, 60, 74].map((y) => `l grey 3.6 M13 ${y} H24`).join('\n')}
    g 66 16 8 2.6`),
  'pic.eraser': pic(`
    ( rotate(-24 50 54)
      r 12 38 76 34 7 pink
      r 40 38 48 34 5 sky
      l cream 4 M52 38 V72 M62 38 V72
      g 24 44 7 2.6
    )
    l pink 3 M18 90 h6 M30 92 h4 M12 84 h3`),
  'pic.ruler': pic(
    `
    ( rotate(-34 50 50)
      r 0 37 100 26 4 lemon
      ${[8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88]
        .map((x, i) => `l ink 2 M${x} 39 v${i % 2 ? 6 : 11}`)
        .join('\n')}
      g 50 58 34 1.6
    )`,
    30,
  ),
  'pic.blackboard': pic(
    `
    l brown 5 M26 70 L18 92 M74 70 L82 92
    r 6 10 88 64 5 brown
    r 12 16 76 52 3 mint.shade
    l cream 4 M26 54 L36 28 L46 54 M30 45 H42
    l cream 4 M56 54 V30 h7 q7 6 0 12 h-7 h8 q8 6 0 12 Z
    r 40 72 20 4 2 brown.light
    r 44 69 9 4 2 cream
    r 56 69 7 4 2 pink`,
    42,
  ),
  'pic.paint': pic(
    `
    ${[
      ['red', 22],
      ['lemon', 50],
      ['sky', 78],
    ]
      .map(
        ([tone, x]) => `r ${Number(x) - 13} 50 26 40 4 glass
        r ${Number(x) - 13} 62 26 28 4 ${tone}
        e ${x} 62 13 3.4 ${tone}.light
        r ${Number(x) - 15} 42 30 10 3 cream`,
      )
      .join('\n')}
    l brown 4 M58 42 L74 14
    p red M70 16 C70 8 78 2 84 2 C84 10 80 16 76 20 Z`,
    44,
  ),
  'pic.paintbrush': pic(
    `
    ( rotate(42 50 50)
      p orange M45 40 H55 L53 96 Q50 100 47 96 Z
      r 42 28 16 14 2 grey
      l grey.shade 2 M42 35 H58
      p brown M42 29 C36 16 46 10 50 -4 C54 10 64 16 58 29 Z
      p sky M39 18 C42 10 48 6 50 -4 C52 6 58 10 61 18 Q50 24 39 18 Z
    )
    l sky 7 M10 84 q12 -10 22 0 t22 2`,
    26,
  ),
  'pic.glue': pic(`
    p orange M44 20 L47 6 H53 L56 20 Z
    r 38 18 24 9 3 orange
    p cream M30 92 V42 Q30 27 42 27 H58 Q70 27 70 42 V92 Z
    r 30 48 40 26 2 sky
    c 50 61 8 cream
    l berry 3 M46 61 q4 5 8 0
    g 37 38 3 5
    p cream M72 92 q-2 -8 8 -7 q12 0 10 7 Z`),
  'pic.tape': pic(`
    p glass M50 78 H92 L88 84 L92 90 H50 Z
    c 46 50 40 lemon
    c 46 50 32 cream
    c 46 50 20 terracotta
    c 46 50 13 cream.shade
    g 26 26 7 3`),
  'pic.sharpener': pic(`
    p lemon M60 26 L92 10 L97 21 L66 38 Z
    p tan M44 42 L62 25 L68 38 Z
    p berry M16 44 L70 36 Q78 36 78 44 V78 Q78 86 70 86 H24 Q16 86 16 78 Z
    p grey M26 50 L66 44 V66 L26 72 Z
    c 46 58 4 charcoal
    l grey.light 2.4 M30 53 L62 48
    p tan M14 92 q6 -10 14 -2 q8 -9 14 2 Z`),
  'pic.map': pic(
    `
    p cream M6 24 L34 14 V80 L6 90 Z
    p cream.shade M34 14 L66 24 V90 L34 80 Z
    p cream M66 24 L94 14 V80 L66 90 Z
    p mint M12 40 Q20 30 30 36 V54 Q20 60 12 54 Z
    p sky M38 24 Q50 34 62 32 V50 Q50 54 38 44 Z
    p mint M70 60 Q80 50 90 56 V72 Q80 80 70 76 Z
    l berry 2.8 M18 72 L28 66 M36 62 L46 64 M54 60 L62 50
    p red M78 44 C68 32 72 22 79 22 C86 22 90 32 80 44 Z
    c 79 29 3 cream`,
    44,
  ),
  'pic.magnet': pic(`
    p red M16 20 H36 V54 C36 72 64 72 64 54 V20 H84 V54 C84 98 16 98 16 54 Z
    r 15 14 22 17 2 grey
    r 63 14 22 17 2 grey
    l lemon 3.4 M22 8 V2 M32 8 L36 2 M68 8 L64 2 M78 8 V2
    g 24 46 3 8`),
  'pic.computer': pic(
    `
    r 14 14 72 50 6 charcoal
    r 19 19 62 40 3 sky
    c 40 36 3 ink
    c 60 36 3 ink
    smile 50 42 6
    p grey M6 86 L14 66 H86 L94 86 Q94 91 88 91 H12 Q6 91 6 86 Z
    l cream 3.4 M21 72 H79 M19 78 H81
    r 41 82 18 5 2 grey.shade
    g 28 24 6 2`,
    46,
  ),
  'pic.envelope': pic(
    `
    r 8 24 84 58 6 cream
    l grey 3 M12 78 L40 54 M88 78 L60 54
    p cream.shade M8 30 Q8 24 14 24 H86 Q92 24 92 30 L54 58 Q50 61 46 58 Z
    l grey 2 M9 30 L46 58 Q50 61 54 58 L91 30
    p red M50 64 C40 56 42 46 50 50 C58 46 60 56 50 64 Z`,
    42,
  ),
  'pic.flag': pic(
    `
    l brown 6 M22 92 V10
    c 22 8 5 lemon
    p berry M25 14 C42 6 54 26 70 18 C78 14 84 14 90 16 V54 C74 50 68 62 52 58 C42 54 34 52 25 56 Z
    p berry.shade%50 M52 20 C58 22 64 21 70 18 V60 C62 61 58 60 52 58 Z
    c 46 38 8 cream
    g 34 20 6 2.6`,
    16,
  ),
  'pic.magnifying_glass': pic(
    `
    l brown 12 M62 62 L84 86
    l lemon 9 M60 60 L66 67
    c 42 40 32 grey
    c 42 40 25 glass
    l gloss 4 M28 36 Q30 26 40 23
    c 50 50 5 berry
    c 46 46 3 ink
    c 50 50 1.2 ink`,
    22,
  ),
};

const sports: WordArtMap = {
  'pic.soccer_ball': pic(`
    c 50 52 40 cream
    p charcoal M50 38 L63 48 L58 63 H42 L37 48 Z
    p charcoal M50 12 L62 16 L56 24 H44 L38 16 Z
    p charcoal M12 46 L22 40 L24 52 L15 62 L11 58 Z
    p charcoal M88 46 L78 40 L76 52 L85 62 L89 58 Z
    p charcoal M26 80 L36 74 L44 84 L42 91 L34 88 Z
    p charcoal M74 80 L64 74 L56 84 L58 91 L66 88 Z
    l grey 2.4 M50 38 V24 M63 48 L77 44 M58 63 L66 75 M42 63 L34 75 M37 48 L23 44
    g 34 26 8 4`),
  'pic.scooter': pic(
    `
    l sky 6 M34 78 L24 18
    l charcoal 7 M12 20 L36 16
    p sky M30 72 H80 Q90 72 90 78 H30 Z
    l sky 6 M32 76 H86
    c 32 84 9 charcoal
    c 32 84 4 grey
    c 82 84 9 charcoal
    c 82 84 4 grey
    l red 4 M78 70 Q88 66 94 74`,
    40,
  ),
  'pic.skis': pic(
    `
    ( rotate(14 34 50)
      p red M28 90 V16 Q28 4 34 4 Q40 4 40 16 V90 Z
      r 27 46 14 14 3 charcoal
      l cream 2.6 M34 14 V40
    )
    ( rotate(-14 66 50)
      p red M60 90 V16 Q60 4 66 4 Q72 4 72 16 V90 Z
      r 59 46 14 14 3 charcoal
      l cream 2.6 M66 14 V40
    )
    l grey 3 M12 20 L30 90 M88 20 L70 90
    l charcoal 5 M11 17 L14 28 M89 17 L86 28
    p glass M4 94 Q20 82 40 90 Q60 82 96 94 Z`,
    40,
  ),
  'pic.bowling': pic(
    `
    p cream M62 90 C52 72 62 56 64 44 C62 30 62 16 72 14 C82 16 82 30 80 44 C82 56 92 72 82 90 Z
    l red 4 M64 40 H80 M64 46 H80
    c 34 66 26 plum
    c 28 54 3.4 ink
    c 38 52 3.4 ink
    c 34 62 3.4 ink
    g 20 52 5 3`,
    40,
  ),
  'pic.seesaw': pic(
    `
    p lemon M50 52 L36 92 H64 Z
    ( rotate(-16 50 54)
      r 2 49 96 9 4 red
      l sky 4 M18 49 V38 M12 38 H24 M82 49 V38 M76 38 H88
    )
    c 50 54 5 lemon.shade`,
    42,
  ),
  'pic.spinning_top': pic(
    `
    l brown 6 M50 24 V8
    c 50 7 5 red
    p sky M12 46 C14 26 86 26 88 46 C88 58 64 74 50 92 C36 74 12 58 12 46 Z
    p lemon M13 50 Q50 64 87 50 C84 58 74 64 67 71 Q50 76 33 71 C26 64 16 58 13 50 Z
    p berry M33 71 Q50 76 67 71 C60 77 55 85 50 92 C45 85 40 77 33 71 Z
    g 32 38 9 4
    l grey 2.6 M4 82 q8 6 18 6 M96 82 q-8 6 -18 6`,
    16,
  ),
  'pic.trampoline': pic(
    `
    l grey 5 M18 62 L12 90 M82 62 L88 90 M38 68 V92 M62 68 V92
    e 50 60 45 14 sky
    e 50 58 37 10 charcoal
    l cream 2.4 M10 60 l7 -1 M90 60 l-7 -1 M50 46 v3 M50 74 v-6
    c 50 28 11 red
    g 46 24 3 2
    l grey 2.6 M36 34 V46 M64 34 V46 M50 42 V48`,
    42,
  ),
  'pic.surfboard': pic(
    `
    ( rotate(22 50 50)
      p orange M50 -2 C74 20 72 72 58 96 Q50 100 42 96 C28 72 26 20 50 -2 Z
      l cream 5 M50 6 V94
      l red 6 M33 40 H67
      l lemon 6 M32 50 H68
      g 40 22 3 9
    )
    p sky M2 92 q8 -12 16 -2 t16 0 t16 0 t16 0 t16 0 t16 2 Z`,
    34,
  ),
  'pic.dumbbell': pic(
    `
    r 24 45 52 11 5 grey
    r 16 28 13 44 5 charcoal
    r 71 28 13 44 5 charcoal
    r 6 36 12 28 5 charcoal
    r 82 36 12 28 5 charcoal
    g 21 33 2 5
    g 76 33 2 5`,
    40,
  ),
};

const party: WordArtMap = {
  'pic.bracelet': pic(
    `
    ${Array.from({ length: 14 }, (_, i) => {
      const a = (i * 2 * Math.PI) / 14;
      const tone = ['berry', 'lemon', 'sky', 'mint', 'plum', 'orange', 'pink'][i % 7];
      return `c ${(50 + 32 * Math.cos(a)).toFixed(1)} ${(54 + 30 * Math.sin(a)).toFixed(1)} 7.6 ${tone}`;
    }).join('\n')}
    p red M50 42 C40 32 42 14 50 20 C58 14 60 32 50 42 Z`,
    24,
  ),
  'pic.earrings': pic(
    [30, 70]
      .map(
        (x) => `l lemon 3 M${x - 6} 28 A7 9 0 1 1 ${x + 6} 28
        c ${x} 36 6 lemon
        p sky M${x} 42 C${x - 20} 66 ${x - 14} 86 ${x} 86 C${x + 14} 86 ${x + 20} 66 ${x} 42 Z
        g ${x - 6} 64 2.6 5`,
      )
      .join('\n'),
  ),
  'pic.vest': pic(`
    p cream M36 10 Q50 34 64 10 L66 40 H34 Z
    p plum M20 92 V50 Q28 40 24 20 L38 8 Q40 30 50 46 V92 Z
    p plum M80 92 V50 Q72 40 76 20 L62 8 Q60 30 50 46 V92 Z
    l plum.shade 2.4 M50 46 V92
    c 55 58 2.6 lemon
    c 55 70 2.6 lemon
    c 55 82 2.6 lemon
    l lemon 3 M28 66 H40 M62 66 H72
    g 30 34 3 7`),
  'pic.wallet': pic(
    `
    r 26 26 54 30 3 mint
    c 52 38 7 mint.light
    r 10 36 80 52 8 brown
    l brown.light 2 M16 42 H84 M16 82 H84
    r 62 54 32 18 7 terracotta
    c 72 63 4 lemon
    g 26 46 9 2.6`,
    40,
  ),
  'pic.bow_tie': pic(
    `
    p berry M50 50 C34 24 18 22 10 28 Q4 50 10 72 C18 78 34 76 50 50 Z
    p berry M50 50 C66 24 82 22 90 28 Q96 50 90 72 C82 78 66 76 50 50 Z
    c 22 42 4 cream
    c 20 58 4 cream
    c 34 50 4 cream
    c 78 42 4 cream
    c 80 58 4 cream
    c 66 50 4 cream
    r 41 37 18 26 6 berry
    g 20 32 7 2.6`,
    34,
  ),
  'pic.gift': pic(
    `
    r 16 46 68 46 4 sky
    r 11 32 78 18 4 sky
    r 43 32 14 60 1 berry
    l berry 7 M50 32 C30 30 24 10 36 10 C46 10 50 22 50 32 C50 22 54 10 64 10 C76 10 70 30 50 32
    c 50 32 6 berry
    g 24 38 7 2.4
    c 28 64 3 cream
    c 70 76 3 cream
    c 30 82 3 cream
    c 72 58 3 cream`,
    38,
  ),
  'pic.party_hat': pic(`
    p plum M50 14 L82 86 Q50 98 18 86 Z
    l lemon 6 M40 40 Q50 46 62 42 M30 62 Q50 72 70 62 M22 80 Q50 92 78 80
    ${[
      [50, 10, 'berry'],
      [43, 14, 'lemon'],
      [57, 14, 'sky'],
      [50, 18, 'orange'],
    ]
      .map(([x, y, tone]) => `c ${x} ${y} 6.4 ${tone}`)
      .join('\n')}
    c 12 40 3 berry
    c 88 46 3 mint
    l sky 3.4 M14 62 l5 4 M84 24 l5 -4
    g 42 54 2.6 7`),
  'pic.fireworks': pic(
    `
    ${[
      [32, 32, 22, 'berry', 0],
      [70, 28, 18, 'lemon', 15],
      [58, 64, 20, 'sky', 8],
    ]
      .map(([x, y, r, tone, turn]) =>
        Array.from({ length: 10 }, (_, i) => {
          const a = ((i * 36 + Number(turn)) * Math.PI) / 180;
          const at = (d: number) =>
            `${(Number(x) + d * Math.cos(a)).toFixed(1)} ${(Number(y) + d * Math.sin(a)).toFixed(1)}`;
          return `l ${tone} 4 M${at(Number(r) * 0.35)} L${at(Number(r))}`;
        }).join('\n'),
      )
      .join('\n')}
    c 32 32 4 cream
    c 70 28 3.6 cream
    c 58 64 4 cream
    l grey 2.4 M36 92 Q36 74 33 62 M58 94 V88 M78 92 Q80 70 74 50`,
    20,
  ),
};

export const pastimeArt: WordArtMap = { ...school, ...sports, ...party };
