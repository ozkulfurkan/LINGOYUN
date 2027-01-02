import { bust } from './figures';
import { pic } from './shapes';
import type { WordArtMap } from './WordCanvas';

// Fairy tales, space and music of the 2–7 mode (LNG-67).

const CROWN = (
  y = 24,
  tone = 'lemon',
) => `p ${tone} M30 ${y} L28 ${y - 18} L40 ${y - 9} L50 ${y - 22} L60 ${y - 9} L72 ${y - 18} L70 ${y} Z
  c 28 ${y - 19} 3 red
  c 50 ${y - 23} 3 sky
  c 72 ${y - 19} 3 red
  l ${tone}.shade 3 M32 ${y - 3} H68`;
const BEARD = (c: string, end = 74) =>
  `p ${c} M30 44 C30 ${end - 4} 42 ${end} 50 ${end} C58 ${end} 70 ${end - 4} 70 44 C66 50 60 50 50 49 C40 50 34 50 30 44 Z
  l mouth 2.6 M45 54 q5 4 10 0`;
const STAR = (x: number, y: number, r: number, tone: string) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.48 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
  });
  return `p ${tone} M${points.join(' L')} Z\nl ${tone} 1.6 M${points.join(' L')} Z`;
};
const POINTED_HAT = (tone: string, band: string) => `p ${tone} M30 26 Q44 10 52 -2 Q60 12 70 26 Z
  e 50 27 32 6 ${tone}
  l ${band} 4 M33 23 Q50 29 67 23`;
const KING_ROBE = `p cream M30 92 L40 65 H60 L70 92 Z
  c 42 78 1.8 ink
  c 56 74 1.8 ink
  c 50 87 1.8 ink`;

const tales: WordArtMap = {
  'pic.king': pic(
    bust({
      who: 'kerem',
      top: 'red',
      clothes: KING_ROBE,
      face: 'eye 40 42 58 3',
      over: `${BEARD('keremHair')}\n${CROWN()}`,
    }),
  ),
  'pic.queen': pic(
    bust({
      who: 'nehir',
      style: 'long',
      top: 'plum',
      clothes: KING_ROBE,
      over: `${CROWN()}\nc 29 50 3 lemon\nc 71 50 3 lemon`,
    }),
  ),
  'pic.prince': pic(
    bust({
      who: 'zeynep',
      top: 'sky',
      clothes: `l lemon 5 M28 70 L64 92\nc 50 70 4 lemon
      e 28 70 9 4 lemon
      e 72 70 9 4 lemon`,
      over: `p lemon M36 22 L35 10 L43 16 L50 6 L57 16 L65 10 L64 22 Q50 18 36 22 Z`,
    }),
  ),
  'pic.princess': pic(
    bust({
      who: 'zeynep',
      hair: 'ginger',
      style: 'long',
      top: 'pink',
      clothes: `c 42 68 2.6 cream\nc 50 71 2.6 cream\nc 58 68 2.6 cream`,
      over: `l lemon 4 M34 24 Q50 14 66 24\n${STAR(50, 15, 8, 'lemon')}`,
    }),
  ),
  'pic.knight': pic(
    bust({
      who: 'kerem',
      top: 'grey',
      clothes: `l grey.shade 3 M50 68 V92 M28 80 H72`,
      over: `p grey M26 62 C22 10 78 10 74 62 L62 66 V36 H38 V66 Z
      l grey.shade 3 M36 34 H64
      p red M50 14 C40 0 62 -6 78 8 C66 6 58 8 50 14 Z
      l grey 5 M90 92 V74
      l brown 5 M82 76 H98
      p grey.light M86 74 V36 L90 28 L94 36 V74 Z`,
    }),
  ),
  'pic.pirate': pic(
    bust({
      who: 'nehir',
      top: 'cream',
      clothes: `l red 4 M24 76 H76 M20 86 H80`,
      over: `l ink 2.4 M30 34 L68 42
      e 58 41 7 6 ink
      p charcoal M18 28 C30 22 36 4 50 4 C64 4 70 22 82 28 Q50 20 18 28 Z
      c 50 14 4.4 cream
      c 48.4 13.6 1 ink
      c 51.6 13.6 1 ink
      c 71 50 3 lemon
      l brown.shade 2 M42 52 q8 6 16 0`,
    }),
  ),
  'pic.fairy': pic(
    bust({
      who: 'zeynep',
      style: 'bun',
      top: 'mint',
      behind: `e 18 60 16 24 glass 30
      e 82 60 16 24 glass -30
      e 20 84 11 14 glass -20
      e 80 84 11 14 glass 20`,
      over: `l lemon 3 M80 84 L88 56\n${STAR(89, 50, 10, 'lemon')}
      c 74 42 2 lemon
      c 96 68 2 lemon`,
    }),
  ),
  'pic.witch': pic(
    bust({
      who: 'zeynep',
      hair: 'ginger',
      style: 'bob',
      top: 'plum',
      face: `eye 40 42 58 3
      p zeynepSkin.shade M47 44 L54 52 L48 52 Z
      c 62 50 1.8 brown
      smile 48 55 5`,
      over: `${POINTED_HAT('charcoal', 'plum')}
      l brown 4 M88 92 V58
      p lemon M80 60 L88 34 L96 60 Z`,
    }),
  ),
  'pic.wizard': pic(
    bust({
      who: 'nehir',
      top: 'sky',
      face: 'eye 40 42 58 3',
      over: `${BEARD('cream', 90)}
      ${POINTED_HAT('sky', 'lemon')}
      ${STAR(50, 15, 5, 'lemon')}
      l brown 4 M88 92 V50
      c 88 44 7 plum
      g 86 41 2.4 1.4`,
    }),
  ),
  'pic.mermaid': pic(
    `
    p ginger M26 30 C24 2 64 2 62 30 C64 44 66 52 60 58 H28 C22 52 24 44 26 30 Z
    l zeynepSkin 7 M36 52 L24 62
    p mint M34 60 C32 84 50 92 66 82 C74 77 76 70 76 62 L84 62 C84 80 72 94 54 94 C32 94 26 76 30 58 Z
    p mint M80 64 C70 56 66 46 72 42 C78 44 80 50 81 54 C84 48 90 44 96 46 C98 54 90 62 84 66 Z
    l zeynepSkin 15 M44 50 V56
    p mint M31 56 H57 V66 H33 Z
    c 39 52 4 plum
    c 49 52 4 plum
    l zeynepSkin 7 M52 50 L62 60
    c 44 30 14 zeynepSkin
    p ginger M30 31 C26 10 62 10 58 31 C54 22 48 21 44 21 C38 21 34 24 30 31 Z
    eye 31 39 49 2.2
    smile 44 35 3.6
    l mint.shade 2 M40 72 q4 4 8 0 M50 80 q4 4 8 0`,
    34,
  ),
  'pic.dragon': pic(
    `
    p orange M58 52 C60 30 76 20 92 22 C84 30 92 36 86 42 C92 48 84 54 78 52 C76 60 66 60 58 52 Z
    p mint M22 90 C18 70 30 56 50 56 C72 56 78 74 74 88 C82 90 90 84 90 74 L98 76 C98 90 86 96 70 92 Z
    l mint 22 M46 40 L48 66
    e 44 74 13 15 lemon
    p lemon M44 12 L50 2 L54 14 Z
    p lemon M24 14 L24 3 L33 11 Z
    c 40 32 22 mint
    e 30 42 17 12 mint
    c 22 38 2 mint.shade
    c 31 37 2 mint.shade
    eye 26 34 50 3.4
    smile 30 47 6
    e 32 92 10 5 mint
    e 62 92 10 5 mint
    p lemon M60 26 l9 2 l-6 7 Z
    p lemon M62 42 l9 4 l-8 5 Z
    g 34 17 7 3`,
    38,
  ),
  'pic.unicorn': pic(`
    p cream M34 92 C30 70 34 60 42 52 C24 54 12 52 12 42 C12 34 28 20 46 16 C66 12 80 26 82 46 C84 64 82 80 84 92 Z
    p lemon M46 20 L32 -2 L40 24 Z
    l lemon.shade 2 M36 9 l6 -2 M39 15 l6 -2
    p cream M52 18 L60 4 L64 20 Z
    p pink M62 14 C90 12 96 44 86 62 C96 72 92 86 84 92 C74 86 78 74 74 62 C64 50 74 36 62 26 Z
    p plum M58 16 C72 14 78 28 74 40 C66 42 62 30 54 26 Z
    c 46 34 3.4 ink
    c 45 33 1.1 gloss
    c 19 42 2 pink.shade
    c 36 46 4 cheek%50
    smile 24 48 4
    g 44 24 7 3`),
  'pic.ghost': pic(
    `
    p cream M20 88 C18 40 22 10 50 10 C78 10 82 40 80 88 Q72 80 65 88 Q58 96 50 88 Q42 80 35 88 Q28 96 20 88 Z
    e 41 40 4.6 6.6 ink
    e 59 40 4.6 6.6 ink
    c 39.6 37 1.6 gloss
    c 57.6 37 1.6 gloss
    e 50 56 6 7 mouth
    c 32 52 4 cheek%60
    c 68 52 4 cheek%60
    e 16 58 8 6 cream -30
    e 84 58 8 6 cream 30
    g 36 22 8 4`,
    22,
  ),
  'pic.monster': pic(`
    p lemon M26 26 L20 8 L38 20 Z
    p lemon M74 26 L80 8 L62 20 Z
    p plum M18 88 C10 40 26 16 50 16 C74 16 90 40 82 88 Z
    c 50 42 15 gloss
    c 50 42 8 mint
    c 50 42 4 ink
    c 48 39 1.8 gloss
    p mouth M30 64 Q50 84 70 64 Z
    p gloss M36 65 l4 7 l4 -7 Z M56 65 l4 7 l4 -7 Z
    l plum 9 M18 62 L8 50 M82 62 L92 50
    e 36 90 11 5 plum
    e 64 90 11 5 plum
    c 28 50 3 plum.light
    c 72 54 4 plum.light
    g 34 28 7 3`),
  'pic.giant': pic(
    `
    l brown 13 M40 72 V86 M60 72 V86
    e 37 90 11 5 charcoal
    e 63 90 11 5 charcoal
    l keremSkin 11 M28 42 L16 60 M72 42 L84 60
    p mint M26 78 C22 40 32 32 50 32 C68 32 78 40 74 78 Z
    l brown 5 M27 62 H73
    r 45 58 10 8 2 lemon
    c 50 20 15 keremSkin
    p ginger M35 19 C32 0 68 0 65 19 C60 10 40 10 35 19 Z
    p ginger M35 22 C36 40 64 40 65 22 C60 27 40 27 35 22 Z
    eye 18 45 55 2.3
    l mouth 2 M46 29 q4 3 8 0
    p terracotta M4 92 V84 L10 78 L16 84 V92 Z
    r 6 86 8 6 1 cream
    l mint 4 M90 92 V86
    c 90 81 6 mint`,
    40,
  ),
  'pic.dwarf': pic(`
    e 36 90 11 5 brown
    e 64 90 11 5 brown
    p sky M24 88 C22 66 34 60 50 60 C66 60 78 66 76 88 Z
    l brown 5 M26 78 H74
    r 45 74 10 8 2 lemon
    c 50 46 18 zeynepSkin
    p cream M31 46 C28 76 42 84 50 84 C58 84 72 76 69 46 C62 54 38 54 31 46 Z
    c 50 50 5 zeynepSkin.shade
    eye 43 43 57 2.6
    l mouth 2.4 M46 60 q4 3 8 0
    p red M28 40 C32 24 42 16 58 2 C60 16 68 28 72 40 Q50 32 28 40 Z
    c 58 4 5 cream
    g 42 28 5 2.4`),
  'pic.castle': pic(
    `
    r 26 42 48 50 2 grey
    r 8 30 22 62 2 grey
    r 70 30 22 62 2 grey
    p red M5 31 L19 6 L33 31 Z
    p red M67 31 L81 6 L95 31 Z
    p grey M26 44 V34 H34 V40 H42 V34 H50 V34 H58 V40 H66 V34 H74 V44 Z
    p brown M38 92 V72 C38 58 62 58 62 72 V92 Z
    l brown.shade 2 M50 62 V92
    c 57 78 1.8 lemon
    p sky.shade M15 52 V46 Q19 40 23 46 V52 Z M77 52 V46 Q81 40 85 46 V52 Z
    l brown 2 M50 34 V16
    p lemon M50 16 L64 21 L50 26 Z
    g 14 38 3 2`,
    44,
  ),
  'pic.crown': pic(
    `
    p lemon M16 84 L10 36 L32 56 L50 20 L68 56 L90 36 L84 84 Z
    r 14 74 72 16 6 lemon
    c 10 34 6 red
    c 50 18 7 sky
    c 90 34 6 red
    c 30 82 4.6 mint
    c 50 82 5.4 berry
    c 70 82 4.6 mint
    g 30 62 5 3`,
    38,
  ),
  'pic.magic_wand': pic(
    `
    l charcoal 8 M18 88 L56 46
    l cream 8 M18 88 L24 81.4
    ${STAR(66, 34, 24, 'lemon')}
    g 60 24 5 2.6
    ${STAR(28, 30, 7, 'pink')}
    ${STAR(86, 74, 7, 'sky')}
    c 42 18 2.6 plum
    c 74 82 2.4 berry
    c 90 54 2.6 mint`,
    20,
  ),
  'pic.treasure': pic(
    `
    r 14 54 72 38 4 brown
    p brown M14 48 C14 16 86 16 86 48 Z
    p lemon M18 56 C24 42 34 48 38 42 C46 36 54 46 60 41 C70 40 78 46 82 56 Z
    c 32 50 5 lemon
    c 46 47 5 lemon
    c 62 48 5 lemon
    c 54 52 4 red
    c 40 54 3.6 sky
    c 72 53 4 mint
    r 24 56 8 36 1 lemon
    r 68 56 8 36 1 lemon
    r 43 60 14 14 3 lemon
    c 50 66 2.6 ink
    l lemon 5 M28 26 V34 M72 26 V34
    g 34 28 8 3`,
    40,
  ),
  'pic.sword': pic(
    `
    ( rotate(40 50 50)
      p grey M43 64 V12 L50 0 L57 12 V64 Z
      l grey.light 3 M50 10 V60
      r 30 62 40 8 4 lemon
      r 45 68 10 20 3 brown
      c 50 92 7 lemon
      c 50 66 3 red
    )`,
    22,
  ),
  'pic.shield': pic(`
    p grey M50 6 C64 16 78 16 88 14 C90 54 76 80 50 94 C24 80 10 54 12 14 C22 16 36 16 50 6 Z
    p sky M50 16 C62 24 72 24 80 23 C80 54 68 74 50 84 C32 74 20 54 20 23 C28 24 38 24 50 16 Z
    ${STAR(50, 47, 18, 'lemon')}
    g 32 28 6 3`),
  'pic.magic_lamp': pic(`
    p lemon M18 60 C4 52 2 40 8 38 C14 46 26 48 34 50 H70 C74 66 64 76 50 76 C34 76 24 70 18 60 Z
    l lemon 5 M70 54 C92 40 96 70 66 68
    e 50 50 20 6 lemon
    c 50 40 4.6 lemon
    l lemon 6 M50 76 V84
    e 50 88 18 5 lemon
    l plum.light%80 6 M8 34 C2 22 16 20 12 8
    c 24 18 4 plum.light%80
    g 36 58 6 3`),
  'pic.flying_carpet': pic(
    `
    p berry M8 56 C22 42 34 66 50 54 C66 42 78 62 92 46 L84 68 C72 80 62 62 48 74 C34 84 24 64 14 76 Z
    p lemon M18 59 C28 54 36 70 50 61 C64 52 74 64 84 55 L80 63 C70 72 62 56 49 67 C36 76 28 60 20 67 Z
    l lemon 2.6 M8 56 l-4 4 M11 66 l-5 4 M14 76 l-4 5 M92 46 l4 3 M88 57 l5 3 M84 68 l4 4
    p cream M14 90 q-8 0 -6 -6 q4 -5 9 -1 q6 -5 11 1 q6 1 3 6 Z
    p cream M66 30 q-8 0 -6 -6 q4 -5 9 -1 q6 -7 12 0 q8 0 5 7 Z`,
    20,
  ),
};

const space: WordArtMap = {
  'pic.satellite': pic(
    `
    ( rotate(-25 50 50)
      r 2 38 30 24 2 sky
      r 68 38 30 24 2 sky
      l sky.shade 2 M12 38 V62 M22 38 V62 M78 38 V62 M88 38 V62 M2 50 H32 M68 50 H98
      l grey 4 M32 50 H68
      r 36 34 28 32 5 grey
      r 40 40 20 8 2 lemon
      l grey 3 M50 66 V74
      p cream M36 86 C36 70 64 70 64 86 Z
    )
    l berry 2.6 M78 84 q6 -2 8 -8 M82 92 q10 -3 13 -13`,
    14,
  ),
  'pic.space_shuttle': pic(
    `
    p orange M42 84 L50 99 L58 84 Z
    p lemon M45 84 L50 92 L55 84 Z
    p grey M36 46 L10 82 H36 Z
    p grey M64 46 L90 82 H64 Z
    p cream M34 84 V34 C34 16 44 4 50 2 C56 4 66 16 66 34 V84 Z
    p charcoal M39 26 C40 16 46 9 50 8 C54 9 60 16 61 26 Z
    r 42 36 16 8 3 sky
    l red 4 M36 64 H64
    l charcoal 3 M14 82 H34 M66 82 H86
    r 40 82 7 6 1 charcoal
    r 53 82 7 6 1 charcoal
    g 41 50 2 9`,
    16,
  ),
  'pic.galaxy': pic(
    `
    c 50 48 42 ink
    l plum 9 M50 48 C60 36 76 46 72 60 C66 78 34 80 22 62
    l pink 9 M50 48 C40 60 24 50 28 36 C34 18 66 16 78 34
    l lemon.light 3 M50 48 C60 36 76 46 72 60 C66 78 34 80 22 62 M50 48 C40 60 24 50 28 36 C34 18 66 16 78 34
    c 50 48 10 lemon
    c 50 48 5 cream
    c 18 48 1.6 cream
    c 82 50 1.8 cream
    c 50 14 1.6 cream
    c 48 84 1.8 cream
    c 76 74 1.4 sky
    c 26 24 1.4 sky`,
    22,
  ),
  'pic.moon_rover': pic(
    `
    l grey 3 M68 50 V22
    p cream M54 20 C58 8 80 10 82 24 Z
    l berry 2.6 M84 8 q6 2 7 8
    r 16 50 66 20 6 lemon
    r 22 38 26 14 4 sky
    l grey 4 M20 50 L10 34 L4 38
    c 24 78 13 charcoal
    c 50 78 13 charcoal
    c 76 78 13 charcoal
    c 24 78 5.6 grey
    c 50 78 5.6 grey
    c 76 78 5.6 grey
    c 72 60 3 red
    g 26 54 6 2`,
    42,
  ),
};

const music: WordArtMap = {
  'pic.flute': pic(
    `
    ( rotate(-32 50 50)
      r 2 43 96 13 6 grey
      r 24 41 5 17 2 lemon
      r 74 41 5 17 2 lemon
      e 14 48 4.4 3 charcoal
      c 38 49 3.6 charcoal
      c 47 49 3.6 charcoal
      c 56 49 3.6 charcoal
      c 65 49 3.6 charcoal
      g 50 45.4 26 1.2
    )
    l plum 3 M74 78 v-14 l8 -2 v12
    e 71 78 3.8 3 plum
    e 79 74 3.8 3 plum`,
    24,
  ),
  'pic.harp': pic(`
    l lemon.light 2 M34 30 V80 M42 34 V76 M50 38 V72 M58 41 V66 M66 42 V58
    l lemon 10 M26 88 V18 C44 8 52 36 84 30 C86 50 60 78 28 88
    c 26 15 7 lemon
    e 36 92 24 5 brown
    g 23 30 2 9`),
  'pic.accordion': pic(
    `
    r 6 24 24 58 5 red
    r 70 24 24 58 5 red
    p charcoal M30 28 L37 36 L43 28 L50 36 L57 28 L63 36 L70 28 V78 L63 70 L57 78 L50 70 L43 78 L37 70 L30 78 Z
    l charcoal.light 2 M37 36 V70 M43 28 V78 M50 36 V70 M57 28 V78 M63 36 V70
    r 11 30 9 46 2 cream
    l ink 1.8 M11 39 h9 M11 48 h9 M11 57 h9 M11 66 h9
    c 78 36 2.8 cream
    c 86 36 2.8 cream
    c 78 48 2.8 cream
    c 86 48 2.8 cream
    c 78 60 2.8 cream
    c 86 60 2.8 cream
    c 82 72 2.8 lemon
    g 25 34 2 6`,
    42,
  ),
  'pic.maracas': pic(`
    ( rotate(-28 34 50)
      r 30 52 9 40 4 brown
      e 34.5 32 17 22 orange
      l lemon 4 M19 28 Q34 36 50 28
      l berry 4 M19 37 Q34 45 50 37
      g 28 18 4 2
    )
    ( rotate(28 66 50)
      r 61 52 9 40 4 brown
      e 65.5 32 17 22 mint
      l lemon 4 M50 28 Q66 36 81 28
      l berry 4 M50 37 Q66 45 81 37
      g 59 18 4 2
    )`),
  'pic.tambourine': pic(`
    c 50 50 41 terracotta
    c 50 50 33 cream
    ${[0, 60, 120, 180, 240, 300]
      .map((a) => {
        const x = 50 + 37 * Math.cos((a * Math.PI) / 180);
        const y = 50 + 37 * Math.sin((a * Math.PI) / 180);
        return `c ${x.toFixed(1)} ${y.toFixed(1)} 6.4 lemon\nc ${x.toFixed(1)} ${y.toFixed(1)} 1.8 lemon.shade`;
      })
      .join('\n')}
    g 38 32 9 4`),
  'pic.saxophone': pic(`
    l charcoal 6 M18 20 L30 12
    l lemon 9 M30 12 C44 8 46 18 46 28 V66
    l lemon 15 M46 50 V68 C46 86 72 86 72 68 V56
    p lemon M60 60 L56 38 H92 L82 60 Z
    e 74 38 18 6 lemon.shade
    c 46 34 4 cream
    c 46 45 4 cream
    c 46 56 4 cream
    c 46 67 4 cream
    l lemon.shade 2.4 M54 32 v12 M54 52 v10
    g 58 78 5 2`),
  'pic.radio': pic(
    `
    l grey 3 M70 34 L88 6
    c 88 6 3 red
    l brown 5 M26 34 Q50 14 74 34
    r 8 32 84 56 10 terracotta
    c 31 62 17 cream
    c 31 62 11 charcoal
    c 31 62 4 grey
    r 54 42 32 14 3 glass
    l red 2.6 M68 44 V54
    c 61 72 6 lemon
    c 79 72 6 lemon
    l ink 2 M61 72 V67 M79 72 L83 69
    g 22 39 8 2.6`,
    42,
  ),
};

export const fantasyArt: WordArtMap = { ...tales, ...space, ...music };
