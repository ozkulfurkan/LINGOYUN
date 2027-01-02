import { pic } from './shapes';
import type { WordArtMap } from './WordCanvas';

// More food, things at home and the garden in the 2–7 mode (LNG-67).

const food: WordArtMap = {
  'pic.lettuce': pic(
    `
    p mint M50 92 C20 92 4 72 8 52 C2 40 14 26 24 28 C28 10 48 6 54 16 C66 6 84 16 82 32 C96 36 98 54 90 62 C90 82 72 92 50 92 Z
    p mint.light M50 88 C34 84 24 66 30 50 C28 38 40 32 48 38 C60 30 72 42 68 54 C74 68 64 84 50 88 Z
    l mint 3 M50 86 V48 M50 70 L38 58 M50 62 L62 52
    l mint.shade 3 M20 76 L14 58 M82 76 L86 56
    g 30 26 7 3`,
    34,
  ),
  'pic.avocado': pic(`
    p mint.shade M50 4 C66 4 68 26 76 42 C90 68 74 94 50 94 C26 94 10 68 24 42 C32 26 34 4 50 4 Z
    p lemon.light M50 12 C60 12 62 30 69 46 C80 68 68 86 50 86 C32 86 20 68 31 46 C38 30 40 12 50 12 Z
    c 50 64 15 brown
    g 44 58 5 3`),
  'pic.mango': pic(
    `
    p orange M52 20 C84 16 96 48 84 70 C72 92 36 96 20 76 C4 54 24 24 52 20 Z
    p red%60 M52 20 C84 16 96 48 84 70 C82 50 70 34 52 20 Z
    l brown 5 M52 21 L50 10
    p mint M52 14 C60 0 82 0 90 8 C80 20 64 22 52 14 Z
    g 34 42 9 4`,
    34,
  ),
  'pic.donut': pic(`
    c 50 50 41 ginger
    p pink M50 12 C76 10 90 32 88 52 C88 62 80 62 78 70 C74 80 64 78 58 84 C50 90 42 80 34 80 C22 78 22 66 15 60 C8 32 26 14 50 12 Z
    c 50 48 14 ginger.shade
    c 50 50 12 cream
    l lemon 4 M28 32 l5 5 M66 24 l6 3
    l sky 4 M44 20 l6 2 M76 46 l-1 7
    l mint 4 M24 52 l2 6 M62 68 l-6 3
    l red 4 M36 70 l6 1 M70 36 l4 4
    g 32 22 7 3`),
  'pic.croissant': pic(
    `
    p ginger M8 70 C4 34 30 14 52 14 C76 14 96 36 92 70 C90 84 78 82 74 70 C68 54 60 48 50 48 C40 48 32 54 26 70 C22 82 10 84 8 70 Z
    l ginger.shade 3.4 M24 30 C30 40 30 50 27 64 M40 17 C42 28 42 38 41 49 M62 17 C60 28 60 38 60 49 M78 30 C72 40 71 50 74 64
    g 34 26 6 2.6
    g 54 22 5 2`,
    42,
  ),
  'pic.ketchup': pic(`
    p cream M45 22 L48 4 H52 L55 22 Z
    r 36 20 28 12 4 cream
    p red M30 92 Q26 92 26 86 V50 C26 38 36 38 38 31 H62 C64 38 74 38 74 50 V86 Q74 92 70 92 Z
    e 50 64 17 16 cream
    c 50 65 10 red
    p mint M50 56 l-7 -3 l6 -1 l1 -4 l2 4 l6 1 Z
    g 33 50 3 7`),
  'pic.lollipop': pic(
    `
    l cream 6 M50 56 V94
    c 50 36 32 berry
    l cream 6 M50 36 C54 30 62 36 58 44 C50 54 36 46 38 34 C40 18 64 14 72 30 C78 46 66 60 54 62
    g 34 20 7 3
    p sky M50 70 L34 62 V80 Z
    p sky M50 70 L66 62 V80 Z
    c 50 71 4 sky`,
    18,
  ),
  'pic.raspberry': pic(`
    ${[
      [30, 42],
      [43, 38],
      [57, 38],
      [70, 42],
      [26, 54],
      [38, 52],
      [50, 50],
      [62, 52],
      [74, 54],
      [32, 65],
      [44, 64],
      [56, 64],
      [68, 65],
      [38, 76],
      [50, 77],
      [62, 76],
      [50, 87],
    ]
      .map(([x, y]) => `c ${x} ${y} 9 berry`)
      .join('\n')}
    p mint M50 34 C36 42 24 34 22 24 C34 24 42 24 46 18 L50 6 L54 18 C58 24 66 24 78 24 C76 34 64 42 50 34 Z
    l mint.shade 4 M50 20 V6`),
  'pic.cupcake': pic(`
    p sky M22 56 H78 L70 92 H30 Z
    l sky.light 3 M34 58 L38 90 M46 58 V90 M56 58 L55 90 M67 58 L63 90
    e 50 54 34 12 pink
    e 50 42 26 11 pink
    e 50 30 17 9 pink
    c 50 16 8 red
    l mint 3 M52 10 Q56 2 64 4
    l lemon 3.4 M34 48 l4 2 M62 38 l5 1 M46 32 l4 1
    l mint 3.4 M50 50 l4 -1 M36 38 l4 -2
    g 42 26 4 2`),
  'pic.walnut': pic(`
    p tan M50 12 C80 10 92 34 90 54 C88 78 70 92 50 92 C30 92 12 78 10 54 C8 34 20 10 50 12 Z
    l tan.shade 4 M50 13 C46 36 54 60 50 91
    l tan.shade 3 M38 20 C28 28 34 38 24 46 M40 40 C30 48 38 58 28 68 M42 62 C36 70 42 76 36 84 M62 20 C72 28 66 38 76 46 M60 40 C70 48 62 58 72 68 M58 62 C64 70 58 76 64 84
    g 30 24 7 3`),
};

const home: WordArtMap = {
  'pic.pot': pic(
    `
    l charcoal 7 M20 54 H8 M80 54 H92
    p red M16 42 H84 V74 Q84 90 68 90 H32 Q16 90 16 74 Z
    e 50 42 36 9 red
    p grey M16 38 C20 20 80 20 84 38 Q50 50 16 38 Z
    c 50 19 6 charcoal
    g 28 58 4 9
    l grey 3 M36 12 q-5 -5 0 -10 M64 12 q-5 -5 0 -10`,
    38,
  ),
  'pic.pan': pic(
    `
    l brown 11 M66 40 L92 12
    l grey 6 M60 46 L70 36
    e 40 62 37 24 charcoal
    e 40 58 30 17 charcoal.shade
    p cream M22 58 C16 46 32 44 38 48 C48 40 62 50 58 60 C60 70 46 70 40 68 C32 74 20 70 22 58 Z
    c 40 58 7.4 lemon
    g 37 55 3 1.6`,
    38,
  ),
  'pic.knife': pic(
    `
    ( rotate(40 50 50)
      p grey M42 60 V4 C60 14 62 40 60 60 Z
      l grey.light 3 M47 14 V58
      r 41 59 20 36 7 brown
      c 51 68 2.2 grey
      c 51 84 2.2 grey
    )`,
    22,
  ),
  'pic.teapot': pic(
    `
    l sky 7 M76 46 C98 40 96 76 72 74
    p sky M26 62 C12 60 14 42 4 34 L12 30 C22 36 24 46 32 48 Z
    e 50 62 31 28 sky
    r 34 86 32 6 3 sky.shade
    p sky.light M30 42 C34 28 66 28 70 42 Q50 50 30 42 Z
    c 50 27 5 lemon
    c 50 64 6 lemon
    c 50 54 5 cream
    c 59 60 5 cream
    c 56 71 5 cream
    c 44 71 5 cream
    c 41 60 5 cream
    c 50 63 4 lemon
    g 32 52 4 7`,
    38,
  ),
  'pic.toaster': pic(
    `
    p ginger M24 44 V18 C18 8 50 4 46 18 V44 Z
    p cream M28 42 V20 C26 12 44 12 42 20 V42 Z
    p ginger M54 44 V18 C48 8 80 4 76 18 V44 Z
    p cream M58 42 V20 C56 12 74 12 72 20 V42 Z
    r 10 38 80 50 14 berry
    r 20 38 60 6 3 charcoal
    l charcoal 5 M90 54 H96
    c 74 70 7 cream
    l ink 2.4 M74 70 L77 66
    r 18 86 12 6 2 charcoal
    r 70 86 12 6 2 charcoal
    g 24 52 7 3`,
    42,
  ),
  'pic.blender': pic(`
    r 32 8 36 8 3 charcoal
    p glass M30 16 H74 L68 60 H36 Z
    p pink M33 34 H71.5 L68 60 H36 Z
    l glass.shade 5 M74 22 C90 24 86 46 70 48
    p red M44 38 C38 44 42 54 50 56 C58 54 60 44 54 38 Z
    p grey M30 60 H72 L78 92 H24 Z
    c 51 78 7 charcoal
    c 36 80 3 red
    c 66 80 3 mint
    g 40 26 3 6`),
  'pic.rolling_pin': pic(
    `
    ( rotate(-32 50 50)
      r 0 45 16 10 5 brown
      r 84 45 16 10 5 brown
      r 14 36 72 28 9 tan
      g 42 42 20 2.6
    )
    p cream M12 94 q10 -10 22 -4 q16 -10 26 -1 q14 -7 24 5 Z`,
    34,
  ),
  'pic.whisk': pic(
    `
    ( rotate(35 50 50)
      r 44 58 12 38 5 sky
      r 43 52 14 8 2 grey
      l grey 3.4 M46 53 C18 24 34 -2 50 -2 C66 -2 82 24 54 53 M48 53 C36 24 42 2 50 -2 C58 2 64 24 52 53 M50 53 V-2
    )`,
    22,
  ),
  'pic.apron': pic(`
    l red 4 M36 26 C34 2 66 2 64 26
    l red 4 M22 52 L6 62 M78 52 L94 62
    p red M34 22 H66 C66 38 72 44 82 48 V86 Q82 92 76 92 H24 Q18 92 18 86 V48 C28 44 34 38 34 22 Z
    r 32 58 36 20 4 cream
    p red M50 75 C42 69 43 61 50 65 C57 61 58 69 50 75 Z
    g 42 30 4 2
    l red.shade 2.4 M24 84 H76`),
  'pic.tray': pic(
    `
    p brown M4 62 H96 L88 86 H12 Z
    l brown.light 6 M5 62 H95
    l brown 6 M6 64 C-2 56 4 50 12 56 M94 64 C102 56 96 50 88 56
    r 22 38 20 22 4 sky
    l sky 4 M42 44 C50 44 50 54 42 54
    e 66 58 17 5 cream
    c 66 47 10 ginger
    c 62 44 1.6 brown
    c 69 47 1.6 brown
    c 64 51 1.6 brown
    l grey 2.6 M28 32 q-4 -5 0 -10 M36 32 q-4 -5 0 -10
    g 27 46 2 5`,
    42,
  ),
  'pic.jug': pic(`
    l glass.shade 7 M70 34 C94 34 92 74 68 74
    p glass M26 20 L16 14 Q22 8 32 10 H70 Q70 30 74 50 C80 76 72 92 50 92 C28 92 20 76 26 50 Q30 34 26 20 Z
    p sky M26 46 H73.4 C80 76 72 92 50 92 C28 92 20 76 26 46 Z
    e 50 46 24 5 sky.light
    c 42 58 4 gloss%60
    c 58 70 3 gloss%60
    p lemon M60 44 a10 10 0 0 1 16 -10 Z
    g 32 62 3 9`),
  'pic.bottle': pic(`
    r 42 4 16 10 3 red
    p mint M43 14 H57 V30 C58 40 70 42 70 56 V84 Q70 92 62 92 H38 Q30 92 30 84 V56 C30 42 42 40 43 30 Z
    r 30 56 40 22 1 cream
    p sky M50 59 C44 67 46 74 50 74 C54 74 56 67 50 59 Z
    g 37 50 3 5`),
  'pic.basket': pic(
    `
    l brown 6 M18 48 C22 -4 78 -4 82 48
    c 34 44 10 red
    c 54 40 11 mint
    c 70 46 9 lemon
    p tan M10 48 H90 L80 92 H20 Z
    l tan.shade 3 M14 60 H86 M17 72 H83 M20 84 H80 M30 50 L34 90 M50 50 V90 M70 50 L66 90
    r 8 45 84 8 4 brown
    g 24 56 5 2`,
    38,
  ),
  'pic.broom': pic(
    `
    ( rotate(24 50 50)
      l brown 6 M50 -4 V52
      r 38 48 24 10 3 red
      p lemon M38 58 H62 L74 98 H26 Z
      l lemon.shade 2.4 M42 62 L36 96 M50 62 V96 M58 62 L64 96
    )`,
    30,
  ),
  'pic.vacuum': pic(
    `
    l charcoal 7 M34 70 C14 40 40 6 66 18
    l grey 6 M66 18 L82 74
    p charcoal M66 74 H98 V88 H66 Z
    p red M6 84 C4 54 50 52 56 74 V88 H8 Z
    c 20 84 9 charcoal
    c 20 84 3.6 grey
    c 48 86 6 charcoal
    r 24 60 16 6 3 lemon
    g 18 68 5 2.4
    l grey 2.4 M78 94 h3 M88 94 h4`,
    46,
  ),
  'pic.iron': pic(
    `
    l charcoal 9 M36 44 C36 22 64 22 74 30 L84 48
    p sky M8 74 C12 50 30 42 52 42 H78 Q88 42 90 74 Z
    p grey M4 74 H92 V82 Q92 86 86 86 H10 Q2 86 4 74 Z
    c 54 58 7 lemon
    l red 4 M74 54 H80
    l grey 3 M10 94 q4 -4 0 -6 M90 20 C98 10 92 4 98 0
    g 28 52 7 2.4`,
    44,
  ),
  'pic.washing_machine': pic(
    `
    r 14 8 72 84 7 cream
    r 14 8 72 18 7 grey
    c 28 17 4 sky
    c 40 17 4 red
    r 54 12 24 10 3 charcoal
    c 50 58 27 grey
    c 50 58 21 glass
    p sky M30 58 q7 -7 14 0 t14 0 t12 0 C70 86 30 86 30 58 Z
    c 44 66 4 berry
    c 56 70 5 lemon
    c 46 50 3 gloss
    c 56 48 4 gloss
    g 38 44 5 2.6`,
    40,
  ),
  'pic.trash_can': pic(`
    r 38 8 24 10 4 mint.shade
    r 12 15 76 11 5 mint
    p mint M18 28 H82 L75 88 Q74 92 70 92 H30 Q26 92 25 88 Z
    l mint.shade 4 M36 38 L39 82 M50 38 V82 M64 38 L61 82
    g 27 40 2.4 6`),
  'pic.sponge': pic(
    `
    r 12 42 76 44 9 lemon
    r 12 70 76 18 7 mint
    c 28 54 4 lemon.shade
    c 44 50 3 lemon.shade
    c 58 58 5 lemon.shade
    c 74 52 3.4 lemon.shade
    c 38 62 3 lemon.shade
    c 74 63 2.6 lemon.shade
    c 24 34 9 glass
    c 42 24 12 glass
    c 62 32 9 glass
    c 76 20 6 glass
    g 38 19 4 2
    g 21 31 3 1.6`,
    40,
  ),
  'pic.comb': pic(
    `
    ( rotate(-20 50 50)
      r 6 24 88 20 9 berry
      ${[13, 21, 29, 37, 45, 53, 61, 69, 77, 85].map((x) => `r ${x} 38 4.6 36 2.3 berry`).join('\n')}
      g 32 30 16 2.2
    )`,
    32,
  ),
  'pic.hair_dryer': pic(`
    p plum M48 52 L58 92 Q66 96 72 90 L66 52 Z
    c 62 38 26 plum
    p plum M58 14 L18 24 V52 L58 62 Z
    r 10 21 10 34 4 charcoal
    c 64 38 11 charcoal
    c 64 38 5 grey
    l sky 3.4 M6 28 H-2 M5 38 H-4 M6 48 H-2
    r 56 66 9 9 3 lemon
    g 46 24 9 2.6`),
  'pic.candle': pic(
    `
    e 50 86 32 8 sky
    l sky 5 M80 84 C96 80 94 94 82 92
    r 38 38 24 46 5 cream
    p cream M38 42 q4 -7 12 -5 q8 -2 12 5 v10 q-4 4 -5 -2 q-4 -5 -6 3 q-3 9 -6 0 q-2 -5 -7 1 Z
    l ink 3 M50 38 V30
    p orange M50 4 C62 18 60 32 50 32 C40 32 38 18 50 4 Z
    p lemon M50 15 C56 22 55 30 50 30 C45 30 44 22 50 15 Z
    g 43 62 2 7`,
    34,
  ),
  'pic.ladder': pic(
    `
    l brown 7 M32 92 L40 6 M68 92 L60 6
    l tan 6 M39 20 H61 M37.6 34 H62.4 M36.4 48 H63.6 M35 62 H65 M34 76 H66`,
    30,
  ),
  'pic.alarm_clock': pic(
    `
    l red 7 M30 84 L24 93 M70 84 L76 93
    e 27 18 13 9 lemon -38
    e 73 18 13 9 lemon 38
    l charcoal 4 M50 18 V8 M42 8 H58
    c 50 54 37 red
    c 50 54 28 cream
    l ink 4 M50 54 V36 M50 54 L62 62
    c 50 54 3.4 red
    l ink 2.6 M50 30 v3 M50 75 v3 M26 54 h3 M71 54 h3
    l red 3 M4 26 q2 -8 8 -12 M96 26 q-2 -8 -8 -12
    g 30 30 6 3`,
    30,
  ),
};

const PETALS = (x: number, y: number, r: number, size: number, tone: string, count = 10) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i * 360) / count;
    const rad = (a * Math.PI) / 180;
    return `e ${(x + r * Math.cos(rad)).toFixed(1)} ${(y + r * Math.sin(rad)).toFixed(1)} ${size} ${size * 0.45} ${tone} ${a}`;
  }).join('\n');

const garden: WordArtMap = {
  'pic.hammer': pic(
    `
    ( rotate(32 50 50)
      r 44 24 12 74 5 brown
      p grey M22 10 H66 Q80 10 84 24 Q72 22 66 30 H22 Z
      r 14 6 14 28 4 grey
      g 34 15 9 2.4
    )`,
    24,
  ),
  'pic.saw': pic(
    `
    ( rotate(-20 50 50)
      p grey M36 40 L102 50 V58 L96 64 L90 59 L84 65 L78 60 L72 66 L66 61 L60 67 L54 62 L48 68 L42 63 L36 69 Z
      p orange M6 42 Q8 32 22 32 H40 V70 H22 Q6 72 6 60 Z
      r 15 43 14 16 6 cream
      g 62 48 12 1.6
    )`,
    38,
  ),
  'pic.screwdriver': pic(
    `
    ( rotate(42 50 50)
      r 38 -2 24 44 10 red
      l red.shade 3 M45 6 V36 M55 6 V36
      r 43 40 14 8 2 charcoal
      r 47 47 6 40 1 grey
      p grey M46 84 H54 L53 100 H47 Z
    )`,
    22,
  ),
  'pic.nail': pic(
    `
    ( rotate(24 50 50)
      e 50 12 18 6 grey
      p grey M44 14 H56 V76 L50 98 L44 76 Z
      l grey.shade 2 M45 24 H55 M45 30 H55 M45 36 H55
      l gloss%70 2 M47.4 42 V74
    )`,
    18,
  ),
  'pic.wrench': pic(
    `
    ( rotate(40 50 50)
      r 43 26 14 50 5 sky
      p sky M36 4 L42 18 H58 L64 4 C76 12 76 32 58 36 H42 C24 32 24 12 36 4 Z
      c 50 82 15 sky
      c 50 82 6.4 cream
      g 46 50 2 9
    )`,
    24,
  ),
  'pic.rake': pic(
    `
    ( rotate(18 50 50)
      l brown 6 M50 -4 V66
      l red 7 M22 70 H78
      l red 5 M24 72 V90 M35 72 V92 M46 72 V93 M57 72 V93 M68 72 V92 M77 72 V90
    )
    p orange M6 92 q6 -12 14 0 Z
    p lemon M76 94 q6 -12 14 0 Z`,
    36,
  ),
  'pic.watering_can': pic(
    `
    l mint.shade 7 M40 40 C40 10 84 14 76 56
    p mint M36 64 L10 36 L4 42 L36 84 Z
    e 8 36 5 12 mint.shade 42
    p mint M34 44 H78 L82 90 Q58 96 32 90 Z
    e 56 44 22 5 mint.shade
    c 57 68 8 lemon
    l sky 3.4 M2 54 v6 M10 58 v6 M-2 66 v5 M8 72 v6
    g 42 56 3 7`,
    36,
  ),
  'pic.flowerpot': pic(`
    l mint 5 M50 58 V30
    e 38 46 12 5 mint 30
    e 62 42 12 5 mint -30
    ${PETALS(50, 22, 11, 8, 'berry', 7)}
    c 50 22 7 lemon
    p terracotta M24 62 H76 L68 92 H32 Z
    r 20 54 60 12 4 terracotta
    g 32 60 7 2.4`),
  'pic.wheelbarrow': pic(
    `
    l brown 6 M24 74 L96 50
    l charcoal 5 M68 66 L74 90
    p brown.light M34 46 Q50 22 70 36 Q80 34 84 44 Z
    p red M14 40 H92 L76 70 H34 Z
    c 22 80 13 charcoal
    c 22 80 5 lemon
    l brown 7 M88 53 L98 49
    g 34 48 9 2.4`,
    42,
  ),
  'pic.fence': pic(
    `
    r 4 38 92 8 3 brown
    r 4 66 92 8 3 brown
    ${[8, 30, 52, 74].map((x) => `p tan M${x} 92 V26 L${x + 9} 14 L${x + 18} 26 V92 Z`).join('\n')}
    c 17 42 1.8 brown
    c 39 42 1.8 brown
    c 61 42 1.8 brown
    c 83 42 1.8 brown
    l mint 4 M2 92 l3 -8 M26 92 l3 -9 M50 92 v-9 M96 92 l-3 -9`,
    46,
  ),
  'pic.birdhouse': pic(
    `
    l brown 7 M50 92 V72
    p lemon M26 36 L50 14 L74 36 V76 H26 Z
    p red M14 42 L50 6 L86 42 L78 48 L50 22 L22 48 Z
    c 50 46 10 charcoal
    c 50 48 7 sky
    eye 46 47 53 1.4
    p orange M48 49 H52 L50 52 Z
    l brown 4 M50 62 V68
    g 34 54 2.4 6`,
    20,
  ),
  'pic.axe': pic(
    `
    ( rotate(30 50 50)
      r 45 4 10 94 5 brown
      p grey M44 12 H56 V40 H44 C34 42 24 48 16 52 C8 36 10 16 18 4 C24 8 34 12 44 12 Z
      p grey.light M16 52 C8 36 10 16 18 4 L23 7 C15 20 15 36 22 48 Z
      r 42 10 16 32 3 red
    )`,
    24,
  ),
  'pic.windmill': pic(
    `
    p cream M34 92 L40 36 H60 L66 92 Z
    p red M36 38 Q50 14 64 38 Z
    p brown M44 92 V78 Q50 70 56 78 V92 Z
    r 46 54 8 9 3 sky
    ${[20, 110, 200, 290]
      .map((a) => `( rotate(${a} 50 34)\nl brown 3 M50 34 V-4\nr 51 -4 11 26 2 tan\n)`)
      .join('\n')}
    c 50 34 5 lemon
    l mint 4 M14 92 v-6 M22 92 v-9 M82 92 v-8`,
    30,
  ),
  'pic.scarecrow': pic(
    `
    l brown 6 M50 92 V50
    l brown 6 M12 54 H88
    p berry M30 50 H70 L74 80 H26 Z
    p berry M34 50 H10 V62 H34 Z M66 50 H90 V62 H66 Z
    l lemon 3 M8 52 l-6 -3 M8 57 h-7 M8 61 l-6 4 M92 52 l6 -3 M92 57 h7 M92 61 l6 4 M34 82 v7 M44 82 v8 M56 82 v8 M66 82 v7
    r 56 62 12 11 2 sky
    c 50 34 16 tan
    l ink 2.6 M41 30 l5 5 M46 30 l-5 5 M54 30 l5 5 M59 30 l-5 5
    l ink 2.2 M42 41 Q50 47 58 41 M46 41 v4 M54 41 v4
    p orange M48 37 H54 L51 42 Z
    p lemon M36 20 L44 2 H58 L64 20 Z
    e 50 21 25 5 lemon`,
    24,
  ),
  'pic.well': pic(
    `
    l brown 6 M24 58 V26 M76 58 V26
    p red M8 30 L50 4 L92 30 Z
    l brown 4 M24 38 H76
    l tan 2.6 M50 38 V48
    p lemon M42 47 H58 L56 60 H44 Z
    e 50 58 34 8 grey.shade
    p grey M16 58 Q50 72 84 58 V86 Q50 98 16 86 Z
    l grey.shade 2.4 M17 74 Q50 86 83 74 M34 66 V78 M52 69 V81 M70 66 V78 M26 78 V88 M44 82 V93 M62 81 V92
    l brown 4 M76 38 h10 v8`,
    38,
  ),
  'pic.bench': pic(
    `
    l charcoal 6 M20 40 V90 M80 40 V90 M28 66 V90 M72 66 V90
    r 8 32 84 9 4 brown
    r 8 45 84 9 4 brown
    r 4 60 92 10 4 brown.light
    g 30 35 12 1.8
    e 88 90 6 3 mint`,
    44,
  ),
  'pic.bridge': pic(
    `
    p sky M2 76 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V94 H2 Z
    p terracotta M2 84 V52 C26 30 74 30 98 52 V84 H84 C80 56 20 56 16 84 Z
    l cream 4 M4 50 C28 28 72 28 96 50
    l brown 4 M12 44 V30 M31 35 V21 M50 32 V18 M69 35 V21 M88 44 V30
    l brown 4 M8 33 C30 14 70 14 92 33
    g 30 44 6 2`,
    46,
  ),
  'pic.cactus': pic(`
    l mint 13 M50 64 V18 M50 52 H30 V34 M50 46 H70 V26
    l mint.light 2 M50 20 V60 M30 36 V46 M70 28 V40
    ${PETALS(50, 11, 5, 5, 'berry', 6)}
    c 50 11 3 lemon
    p terracotta M28 66 H72 L66 92 H34 Z
    r 24 60 52 10 4 terracotta
    eye 78 44 56 2.4
    smile 50 82 4`),
  'pic.rose': pic(
    `
    l mint.shade 5 M50 50 V94
    e 64 70 14 6 mint -28
    e 37 80 13 6 mint 28
    p red M22 26 C20 52 36 62 50 62 C64 62 80 52 78 26 C66 34 58 22 50 24 C42 22 34 34 22 26 Z
    c 50 26 18 red
    l red.shade 3.4 M50 27 C56 22 60 32 52 35 C42 38 38 26 46 19 C56 12 68 22 66 34
    l red.shade 2.6 M24 32 C30 48 42 52 50 54 C58 52 70 48 76 32
    g 38 17 5 2.4`,
    16,
  ),
  'pic.tulip': pic(
    `
    l mint.shade 5 M50 50 V94
    p mint M50 92 C30 84 24 66 26 52 C40 60 48 74 50 92 Z
    p mint M50 92 C70 84 76 66 74 52 C60 60 52 74 50 92 Z
    p pink M26 12 C34 14 38 18 42 24 C44 14 48 8 50 4 C52 8 56 14 58 24 C62 18 66 14 74 12 C80 36 70 54 50 54 C30 54 20 36 26 12 Z
    p berry%70 M50 4 C60 18 62 38 50 54 C38 38 40 18 50 4 Z
    g 34 28 3 6`,
    20,
  ),
  'pic.sunflower': pic(
    `
    l mint.shade 6 M50 54 V94
    e 66 78 15 7 mint -25
    e 34 84 14 7 mint 25
    ${PETALS(50, 36, 24, 13, 'lemon', 13)}
    c 50 36 18 brown
    eye 34 44 56 2.6
    smile 50 41 4
    g 41 26 4 2`,
    18,
  ),
  'pic.acorn': pic(
    `
    l brown 5 M50 18 Q50 8 58 4
    p ginger M22 42 H78 C80 68 62 84 50 94 C38 84 20 68 22 42 Z
    p brown M14 42 C14 22 34 16 50 16 C66 16 86 22 86 42 Q50 54 14 42 Z
    l brown.light 2.4 M26 26 L42 46 M42 18 L62 46 M60 18 L80 42 M74 26 L58 46 M58 18 L38 46 M40 18 L20 42
    g 34 58 4 9`,
    20,
  ),
};

export const householdMoreArt: WordArtMap = { ...food, ...home, ...garden };
