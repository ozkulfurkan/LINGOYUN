import { pic } from './shapes';
import type { WordArtMap } from './WordCanvas';

// The sea and more animals of the 2–7 mode (LNG-67).

const sea: WordArtMap = {
  'pic.starfish': pic(
    `
    p orange M50 8 C58 8 60 30 65 36 C74 36 94 36 94 46 C94 54 78 60 73 66 C76 74 84 90 76 94 C68 98 56 82 50 78 C44 82 32 98 24 94 C16 90 24 74 27 66 C22 60 6 54 6 46 C6 36 26 36 35 36 C40 30 42 8 50 8 Z
    c 50 20 2.4 lemon
    c 82 45 2.4 lemon
    c 18 45 2.4 lemon
    c 71 82 2.4 lemon
    c 29 82 2.4 lemon
    eye 50 42 58 3.4
    smile 50 57 5
    c 36 56 3 cheek%60
    c 64 56 3 cheek%60
    g 40 38 5 2.4`,
    34,
  ),
  'pic.seahorse': pic(
    `
    p orange M68 42 L82 50 L70 60 Z
    l lemon 13 M50 26 C64 34 66 52 56 64 C48 74 52 88 62 84 C68 80 62 74 58 78
    l lemon.light 3 M50 44 h10 M51 53 h10 M48 62 h9
    c 46 24 15 lemon
    l lemon 9 M40 28 L22 34
    p orange M40 12 L42 2 L48 9 L54 2 L57 12 Z
    c 44 22 3.2 ink
    c 43 21 1 gloss
    c 50 30 3 cheek%70
    g 44 14 4 2`,
    18,
  ),
  'pic.lobster': pic(`
    l red 6 M40 40 C26 38 18 32 18 24 M60 40 C74 38 82 32 82 24
    p red M18 28 C4 24 4 6 16 4 L18 14 L26 6 C34 14 28 28 18 28 Z
    p red M82 28 C96 24 96 6 84 4 L82 14 L74 6 C66 14 72 28 82 28 Z
    l red.shade 3.4 M38 52 L22 50 M38 58 L22 62 M40 64 L26 74 M62 52 L78 50 M62 58 L78 62 M60 64 L74 74
    e 50 50 16 22 red
    r 38 66 24 8 4 red
    r 40 73 20 7 3 red
    p red M50 78 L30 92 Q50 98 70 92 Z
    l red 3 M44 30 L42 20 M56 30 L58 20
    c 42 19 3.6 ink
    c 58 19 3.6 ink
    smile 50 44 5
    g 44 36 4 2.4`),
  'pic.shrimp': pic(`
    l orange 3 M30 36 C20 20 10 22 6 14 M32 32 C28 14 20 10 18 4
    l pink 20 M34 40 C60 20 86 42 78 64 C74 76 62 80 54 78
    l orange 2.6 M52 24 Q50 34 52 44 M66 30 Q60 38 60 48 M76 44 Q68 48 66 54 M78 62 Q70 62 66 60
    p orange M56 70 L34 72 L44 80 L36 92 L60 86 Z
    c 32 42 13 pink
    l orange 3 M42 50 L40 60 M50 50 L50 60
    c 29 38 3 ink
    c 28 37 1 gloss
    smile 25 47 3
    g 52 27 7 2.4`),
  'pic.stingray': pic(
    `
    l grey 5 M50 70 C46 80 58 84 52 96
    p grey M50 14 C64 24 90 36 96 52 C80 52 66 62 50 76 C34 62 20 52 4 52 C10 36 36 24 50 14 Z
    c 32 46 3.4 sky
    c 68 46 3.4 sky
    c 40 56 2.8 sky
    c 60 56 2.8 sky
    c 50 62 2.4 sky
    eye 32 43 57 3.2
    smile 50 40 5
    g 38 28 6 2.6`,
    22,
  ),
  'pic.coral': pic(
    `
    l red 9 M50 90 V36 M50 64 C34 62 30 50 30 34 M50 56 C66 56 72 46 70 28 M30 48 C20 46 16 38 16 28 M70 46 C82 44 86 36 84 26 M50 40 C46 30 44 24 46 12
    c 30 32 6 red
    c 70 26 6 red
    c 16 27 5.6 red
    c 84 25 5.6 red
    c 46 11 6 red
    c 50 62 2 red.light
    c 50 46 2 red.light
    p tan M10 94 Q24 80 50 84 Q78 80 90 94 Z
    c 80 64 4 glass
    c 88 54 2.6 glass`,
    40,
  ),
  'pic.seaweed': pic(
    `
    l mint 9 M30 90 C18 76 42 66 30 50 C20 38 38 28 30 14
    l mint.shade 9 M52 90 C40 72 64 60 52 42 C42 28 60 18 52 6
    l mint 9 M74 90 C62 78 84 68 74 54 C66 44 80 36 74 24
    p tan M8 94 Q30 82 50 88 Q76 82 92 94 Z
    c 88 40 4 glass
    c 14 34 3 glass
    c 90 26 2.6 glass`,
    40,
  ),
  'pic.anchor': pic(`
    l charcoal 8 M50 28 V84
    l charcoal 8 M30 36 H70
    l charcoal 9 M14 58 C18 92 82 92 86 58
    p charcoal M6 64 L14 46 L26 60 Z
    p charcoal M94 64 L86 46 L74 60 Z
    l charcoal 6 M41 18 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0
    l tan 4 M58 20 C80 20 62 40 78 46 C90 50 84 62 92 66
    g 46 44 2 10`),
  'pic.lighthouse': pic(
    `
    p lemon%50 M58 22 L98 8 V40 Z
    p lemon%50 M42 22 L2 8 V40 Z
    p cream M36 88 L40 34 H60 L64 88 Z
    p red M39.4 42 H60.6 L61.8 56 H38.2 Z
    p red M37.4 68 H62.6 L64 82 H36.4 Z
    r 34 30 32 6 2 charcoal
    r 40 14 20 17 2 lemon
    p red M36 15 L50 2 L64 15 Z
    p brown M45 88 V78 Q50 72 55 78 V88 Z
    p grey M18 94 Q30 80 50 86 Q72 80 84 94 Z`,
    40,
  ),
  'pic.pearl': pic(
    `
    p plum M10 60 C8 24 30 8 50 8 C70 8 92 24 90 60 Q50 46 10 60 Z
    l plum.light 3 M50 12 V48 M32 16 L36 50 M68 16 L64 50 M18 30 L24 54 M82 30 L76 54
    p pink M14 60 Q50 46 86 60 Q50 76 14 60 Z
    p plum M8 62 Q50 78 92 62 C90 84 70 92 50 92 C30 92 10 84 8 62 Z
    c 50 58 14 cream
    g 45 52 5 3`,
    38,
  ),
  'pic.sailboat': pic(
    `
    l brown 5 M50 78 V6
    p berry M54 10 C76 24 86 46 86 66 H54 Z
    p cream M46 18 C34 32 22 48 18 66 H46 Z
    p lemon M50 4 L64 9 L50 14 Z
    p brown M10 72 H90 C86 90 74 92 64 92 H34 C24 92 14 88 10 72 Z
    l lemon 3 M15 78 H85
    p sky M2 90 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V98 H2 Z
    g 66 34 3 7`,
    44,
  ),
  'pic.palm_tree': pic(
    `
    l brown 10 M50 88 C46 66 48 50 58 32
    l brown.light 2.6 M45 78 h9 M45 66 h9 M47 54 h9 M51 42 h9
    p mint M58 30 C40 12 20 16 10 32 C28 28 42 28 58 30 Z
    p mint M58 30 C48 8 32 2 22 6 C34 14 46 20 58 30 Z
    p mint M58 30 C66 8 84 4 92 12 C78 14 68 20 58 30 Z
    p mint M58 30 C76 18 94 26 96 42 C82 34 72 32 58 30 Z
    p mint.shade M58 30 C46 32 32 42 30 56 C42 48 52 42 58 30 Z
    c 54 36 5 brown
    c 64 37 5 brown
    p lemon M12 94 Q50 76 90 94 Z`,
    40,
  ),
  'pic.sandcastle': pic(
    `
    p tan M8 94 Q50 80 92 94 Z
    r 18 48 20 42 2 tan
    r 62 48 20 42 2 tan
    r 34 58 32 32 2 tan
    p tan M14 50 V40 H20 V45 H25 V40 H31 V45 H36 V40 H42 V50 Z
    p tan M58 50 V40 H64 V45 H69 V40 H75 V45 H80 V40 H86 V50 Z
    p brown M43 90 V78 Q50 68 57 78 V90 Z
    r 25 60 6 9 3 brown
    r 69 60 6 9 3 brown
    l brown 3 M50 58 V30
    p red M50 30 L68 36 L50 43 Z
    c 50 66 3 pink
    g 24 54 3 2`,
    42,
  ),
  'pic.shovel': pic(
    `
    ( rotate(28 50 50)
      l red 7 M50 54 V12
      l red 7 M38 8 H62
      p sky M32 52 H68 C72 78 62 94 50 98 C38 94 28 78 32 52 Z
      l sky.shade 3 M50 60 V82
      g 40 64 3 7
    )`,
    24,
  ),
  'pic.beach_umbrella': pic(
    `
    l brown 5 M52 90 L46 24
    p red M4 50 C6 14 32 8 46 10 C66 10 90 24 94 46 Q84 40 77 47 Q68 40 60 48 Q50 42 40 49 Q31 43 23 50 Q12 44 4 50 Z
    p cream M46 10 C32 18 24 34 23 50 Q31 43 40 49 C40 34 42 22 46 10 Z
    p cream M46 10 C54 20 60 34 60 48 Q68 40 77 47 C74 30 62 16 46 10 Z
    c 46 9 4 lemon
    p lemon M10 94 Q50 80 92 94 Z
    c 80 82 8 sky
    l cream 2.6 M73 80 Q80 86 87 80`,
    42,
  ),
  'pic.life_buoy': pic(`
    c 50 50 42 cream
    p red M50 8 A42 42 0 0 1 79.7 20.3 L62.7 37.3 A18 18 0 0 0 50 32 Z
    p red M92 50 A42 42 0 0 1 79.7 79.7 L62.7 62.7 A18 18 0 0 0 68 50 Z
    p red M50 92 A42 42 0 0 1 20.3 79.7 L37.3 62.7 A18 18 0 0 0 50 68 Z
    p red M8 50 A42 42 0 0 1 20.3 20.3 L37.3 37.3 A18 18 0 0 0 32 50 Z
    c 50 50 18 sky.light
    l grey 2.6 M20 20 Q8 50 20 80 M80 20 Q92 50 80 80
    g 34 20 7 3`),
  'pic.flippers': pic(
    `
    ( rotate(-14 30 50)
      p mint M22 10 Q31 4 40 10 L42 46 L50 86 Q32 98 12 86 L20 46 Z
      e 31 22 7 12 charcoal
      l mint.shade 3 M31 48 V86 M25 52 L21 84 M37 52 L41 84
    )
    ( rotate(14 70 50)
      p mint M60 10 Q69 4 78 10 L80 46 L88 86 Q68 98 50 86 L58 46 Z
      e 69 22 7 12 charcoal
      l mint.shade 3 M69 48 V86 M63 52 L59 84 M75 52 L79 84
    )`,
    42,
  ),
};

const FACE = (x: number, y: number, gap = 7, w = 4) =>
  `eye ${y} ${x - gap} ${x + gap} 3\nsmile ${x} ${y + 8} ${w}`;
const FLY_WINGS = `e 32 40 21 11 glass%85 30
  e 68 40 21 11 glass%85 -30`;

const animals: WordArtMap = {
  'pic.ostrich': pic(`
    l pink 4 M44 74 V90 M58 74 V90 M44 90 h-7 M58 90 h-7
    l pink 7 M34 56 C22 46 30 34 28 20
    e 54 58 28 20 charcoal
    e 76 50 14 9 cream -35
    e 72 64 13 8 cream 20
    e 46 52 14 9 charcoal.light%70 20
    c 28 17 9 pink
    p orange M20 15 L6 19 L20 23 Z
    c 26 14 3 ink
    c 25 13 1 gloss
    l charcoal 2.4 M28 8 l-2 -5 M32 9 l1 -5
    g 44 44 7 3`),
  'pic.swan': pic(
    `
    p cream M24 66 C20 84 40 90 58 90 C82 90 94 74 92 54 C82 62 72 54 60 56 C46 58 34 56 24 66 Z
    p cream.shade M44 66 C56 56 76 62 90 56 C86 76 60 84 44 66 Z
    l cream 10 M30 74 C14 62 42 44 32 26 C28 18 20 18 18 24
    c 24 22 9 cream
    p orange M17 20 L4 30 L18 31 Z
    l ink 2.6 M17 21 L21 23
    c 24 20 2.4 ink
    p sky M2 90 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V97 H2 Z
    g 30 15 3 1.6`,
    42,
  ),
  'pic.peacock': pic(
    `
    ${[-57, -38, -19, 0, 19, 38, 57]
      .map(
        (a) => `( rotate(${a} 50 72)
          e 50 34 9 32 mint
          c 50 17 7 sky
          c 50 17 3.6 lemon
        )`,
      )
      .join('\n')}
    p sky M38 90 C32 70 40 58 44 42 H56 C60 58 68 70 62 90 Z
    c 50 38 12 sky
    l sky 2.4 M50 26 V18 M45 27 L42 20 M55 27 L58 20
    c 50 17 2 lemon
    c 42 19 2 lemon
    c 58 19 2 lemon
    eye 37 45 55 2.4
    p orange M46 42 H54 L50 49 Z
    l orange 3 M45 90 v4 M55 90 v4`,
    24,
  ),
  'pic.gorilla': pic(
    `
    l charcoal 17 M26 52 L16 82 M74 52 L84 82
    e 50 66 30 26 charcoal
    e 50 72 17 16 charcoal.light
    c 50 32 23 charcoal
    e 50 14 12 8 charcoal
    e 50 38 17 14 grey
    e 42 30 8 7 grey
    e 58 30 8 7 grey
    eye 31 43 57 3
    c 47 39 1.6 ink
    c 53 39 1.6 ink
    smile 50 44 6
    e 16 86 9 6 grey.shade
    e 84 86 9 6 grey.shade
    g 42 14 5 2.4`,
    40,
  ),
  'pic.leopard': pic(
    `
    l lemon 7 M76 78 C94 78 88 58 94 50
    e 54 72 28 18 lemon
    l lemon 11 M38 78 V88 M70 78 V88
    c 20 24 8 lemon
    c 56 24 8 lemon
    c 38 38 24 lemon
    e 38 47 11 8 cream
    ${[
      [27, 24],
      [38, 20],
      [49, 24],
      [20, 40],
      [56, 40],
      [56, 66],
      [66, 62],
      [74, 70],
      [62, 76],
      [48, 78],
    ]
      .map(([x, y]) => `c ${x} ${y} 3.4 brown\nc ${x} ${y} 1.4 ginger.light`)
      .join('\n')}
    eye 36 29 47 3.2
    e 38 43 3.6 2.6 ink
    smile 38 47 4
    l ink 1.4 M26 46 H16 M27 50 L18 53 M50 46 H60 M49 50 L58 53`,
    38,
  ),
  'pic.lizard': pic(
    `
    l mint 8 M58 62 C84 62 94 44 80 34 C72 30 66 38 74 42
    l mint 6 M34 56 L20 46 L14 50 M38 72 L26 84 L20 82 M58 52 L64 38 L60 32 M62 70 L74 82 L80 80
    e 46 62 23 12 mint -8
    e 22 66 15 11 mint
    c 18 58 5 mint
    c 18 58 3.2 lemon
    c 18 58 1.7 ink
    smile 15 70 4
    l berry 2.4 M8 70 L1 74
    c 40 58 2.6 lemon
    c 50 60 2.6 lemon
    c 58 56 2.6 lemon
    g 42 54 6 2`,
    40,
  ),
  'pic.bat': pic(
    `
    p plum M40 46 C28 24 10 26 2 40 C10 40 12 48 12 56 C20 50 26 54 28 64 C34 58 40 62 44 68 Z
    p plum M60 46 C72 24 90 26 98 40 C90 40 88 48 88 56 C80 50 74 54 72 64 C66 58 60 62 56 68 Z
    p plum M34 32 L34 12 L46 26 Z
    p plum M66 32 L66 12 L54 26 Z
    e 50 62 13 16 plum
    c 50 40 18 plum
    c 43 38 5 gloss
    c 57 38 5 gloss
    eye 39 44 56 2.8
    smile 50 47 5
    p gloss M45 49 l1.6 5 l2 -4 Z M55 49 l-1.6 5 l-2 -4 Z
    g 42 27 4 2`,
    18,
  ),
  'pic.chick': pic(
    `
    l orange 4 M42 84 V92 M58 84 V92 M42 92 h-6 M58 92 h6
    c 50 58 30 lemon
    l lemon 4 M50 28 q-6 -6 -2 -12 M52 28 q4 -6 8 -6
    e 22 60 8 14 lemon.shade 20
    e 78 60 8 14 lemon.shade -20
    eye 50 40 60 3.6
    p orange M43 56 H57 L50 66 Z
    c 33 60 4 cheek%60
    c 67 60 4 cheek%60
    g 38 38 8 4`,
    24,
  ),
  'pic.lamb': pic(`
    l charcoal 7 M36 76 V90 M64 76 V90
    c 30 62 13 cream
    c 44 54 14 cream
    c 60 54 14 cream
    c 72 64 13 cream
    c 62 74 13 cream
    c 42 74 14 cream
    e 30 36 9 5 tan -25
    e 70 36 9 5 tan 25
    e 50 40 17 19 tan
    c 40 22 8 cream
    c 50 18 9 cream
    c 60 22 8 cream
    ${FACE(50, 38)}
    e 50 44 3 2 tongue
    c 50 62 5 lemon
    l berry 3.4 M40 58 Q50 64 60 58`),
  'pic.dragonfly': pic(
    `
    ( rotate(35 50 50)
      e 24 36 25 7 glass 10
      e 76 36 25 7 glass -10
      e 26 50 23 6.4 glass -12
      e 74 50 23 6.4 glass 12
      l mint 8 M50 40 V94
      l mint.shade 2 M47 58 h6 M47 68 h6 M47 78 h6
      e 50 38 8 13 mint
      c 50 20 10 mint
      c 42 17 6 berry
      c 58 17 6 berry
      c 41 15.6 2 gloss
      c 57 15.6 2 gloss
    )`,
    18,
  ),
  'pic.caterpillar': pic(
    `
    l charcoal 3.4 M34 82 v8 M48 76 v10 M62 82 v8 M78 80 v9
    c 84 72 12 mint
    c 70 66 13 lemon
    c 55 62 13 mint
    c 41 66 13 lemon
    c 26 50 19 mint
    l charcoal 2.6 M18 34 L12 20 M32 33 L36 18
    c 12 19 3.4 berry
    c 36 17 3.4 berry
    eye 48 20 32 3.2
    smile 26 55 5
    c 14 56 3 cheek%70
    c 38 56 3 cheek%70
    g 20 38 5 2.4`,
    42,
  ),
  'pic.fly': pic(
    `
    l ink 2.6 M36 66 L22 78 M36 58 L18 60 M64 66 L78 78 M64 58 L82 60
    e 50 64 17 22 charcoal
    ${FLY_WINGS}
    c 50 34 15 charcoal
    c 40 31 9 red
    c 60 31 9 red
    g 37 27 3 1.6
    g 57 27 3 1.6
    smile 50 43 4
    l grey 2.4 M12 20 q6 -4 8 2 M88 20 q-6 -4 -8 2`,
    16,
  ),
  'pic.beaver': pic(
    `
    e 82 74 9 20 brown.shade -35
    l brown 2 M74 66 L92 80 M72 74 L88 90 M86 62 L72 84
    e 50 70 26 22 brown
    e 50 76 15 15 tan
    c 30 20 7 brown
    c 70 20 7 brown
    c 50 36 24 brown
    e 42 46 9 7 tan
    e 58 46 9 7 tan
    eye 34 41 59 3.2
    e 50 40 5 3.6 ink
    r 45 51 10 10 2 cream
    l grey 1.4 M50 52 V60
    e 36 91 10 5 brown.shade
    e 64 91 10 5 brown.shade
    g 42 20 6 3`,
    38,
  ),
  'pic.raccoon': pic(
    `
    l grey 14 M72 82 C94 82 92 60 84 52
    l charcoal 14 M88 74 V72 M87 60 V58
    e 50 74 24 18 grey
    p grey M26 30 L20 8 L42 18 Z
    p grey M74 30 L80 8 L58 18 Z
    e 50 38 29 23 grey
    p charcoal M22 40 C26 28 42 30 48 40 C44 50 30 52 22 40 Z
    p charcoal M78 40 C74 28 58 30 52 40 C56 50 70 52 78 40 Z
    e 50 50 11 8 cream
    c 37 39 4 gloss
    c 63 39 4 gloss
    c 37 39 2.4 ink
    c 63 39 2.4 ink
    e 50 46 4 3 ink
    smile 50 51 4
    g 42 20 6 2.6
    e 38 90 9 5 charcoal
    e 62 90 9 5 charcoal`,
    36,
  ),
  'pic.pigeon': pic(`
    l red 3.4 M44 78 V91 M56 78 V91 M44 91 h-6 M56 91 h-6
    p grey.shade M70 62 L96 72 L74 76 Z
    p grey M22 46 C20 70 36 82 54 82 C72 82 84 70 78 62 C64 62 54 50 46 42 Z
    p grey.shade M44 58 C56 52 72 58 84 66 C70 78 50 76 44 58 Z
    l charcoal 2.6 M60 62 L66 72 M68 63 L74 70
    p mint M22 46 L46 42 L46 52 Q34 60 23 54 Z
    c 34 32 15 grey
    p orange M20 30 L8 36 L21 39 Z
    c 30 29 3.4 orange
    c 30 29 1.8 ink
    g 36 21 4 2`),
  'pic.turkey': pic(
    `
    ${[-54, -36, -18, 0, 18, 36, 54]
      .map(
        (a, i) =>
          `( rotate(${a} 50 66)\ne 50 30 10 28 ${['brown', 'orange', 'red', 'lemon', 'red', 'orange', 'brown'][i]}\n)`,
      )
      .join('\n')}
    l orange 4 M42 84 V92 M58 84 V92
    e 50 68 24 21 brown
    c 50 42 14 brown.light
    eye 39 44 56 2.8
    p lemon M45 44 H55 L50 52 Z
    p red M51 50 C48 58 50 64 54 62 C58 60 56 54 53 50 Z
    e 32 70 8 12 brown.shade 20
    e 68 70 8 12 brown.shade -20
    g 42 58 5 2.4`,
    26,
  ),
  'pic.stork': pic(
    `
    l red 3.4 M44 66 V90 M54 66 V90 M44 90 h-7 M54 90 h-7
    l cream 8 M34 50 C22 42 34 30 30 20
    p cream M28 52 C32 40 54 42 66 46 C80 50 90 52 92 60 C78 72 34 74 28 52 Z
    p charcoal M58 50 C74 48 88 54 96 64 C80 70 64 66 58 50 Z
    c 30 17 9 cream
    p red M23 13 L-2 26 L24 22 Z
    c 29 14 2.4 ink
    g 46 48 6 2.4`,
    22,
  ),
  'pic.sloth': pic(
    `
    l brown 8 M4 16 H96
    p mint M80 14 C84 2 96 2 98 6 C96 14 88 16 80 14 Z
    l tan 11 M34 54 L26 18 M66 54 L74 18
    l cream 2.6 M21 12 v9 M26 11 v10 M31 12 v9 M69 12 v9 M74 11 v10 M79 12 v9
    e 50 68 25 23 tan
    c 50 46 21 tan
    e 50 48 16 14 cream
    e 41 46 7 4 brown 25
    e 59 46 7 4 brown -25
    eye 45 42 58 2.4
    e 50 51 4 3 ink
    smile 50 55 5
    g 42 30 5 2.4`,
    20,
  ),
  'pic.chameleon': pic(
    `
    l brown 6 M2 78 H98
    l mint 7 M72 62 C92 62 92 40 78 40 C68 42 72 54 80 50
    l mint.shade 6 M42 66 V76 M62 66 V76
    p mint M8 52 C12 34 26 30 34 30 C44 16 70 36 76 58 C76 72 50 72 36 70 C20 70 8 64 8 52 Z
    p lemon M44 36 L50 66 L56 66 L51 34 Z
    p sky M60 40 L62 67 L68 65 L67 46 Z
    c 24 46 8 lemon
    c 22 45 3 ink
    l mint.shade 2.4 M9 57 Q20 63 30 60
    l berry 3 M8 56 C-2 54 2 44 8 46
    g 32 36 5 2`,
    40,
  ),
  'pic.scorpion': pic(
    `
    l terracotta 9 M66 66 C90 68 96 46 84 32 C78 24 68 24 62 28
    p terracotta.shade M64 22 L48 30 L62 36 Z
    l terracotta 5 M34 66 L18 54 M34 74 L16 78
    l terracotta.shade 3 M44 76 L38 90 M52 78 L50 92 M60 76 L64 90
    p terracotta M20 58 C4 58 0 42 10 36 L14 46 L22 38 C30 46 28 56 20 58 Z
    p terracotta M18 84 C6 94 -2 82 2 74 L10 80 L12 70 C22 72 24 80 18 84 Z
    e 52 68 22 13 terracotta
    l terracotta.shade 2.4 M50 57 Q46 68 50 80 M60 58 Q56 68 60 79
    eye 64 36 44 2.6
    smile 39 71 4
    g 50 60 6 2`,
    40,
  ),
};

export const wildlifeArt: WordArtMap = { ...sea, ...animals };
