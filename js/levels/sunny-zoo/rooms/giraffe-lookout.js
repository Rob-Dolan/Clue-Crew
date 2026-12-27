// Giraffe Lookout: the first half of the Song Card is stuck high in the tall tree.
// Pull the rope to lift the leaf basket; the giraffe comes to eat and knocks the card down.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, shadow, distant, lighten } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { stickerTap, takeCard } from '../common.js';
import { ZOO, sky, hills, bush, bunting, windLeaves, tufts, flower, signpost } from '../scenery.js';

const ID = 'giraffe-lookout';
const H = T.hints[ID];

// Where things are drawn (the art below uses the same numbers).
const LIFT = 110;                                  // how far one pull of the rope moves the basket
const level = s => Math.min(2, s.flags.basket || 0);
const BASKET = { x: 702, y: n => 524 - LIFT * n };  // middle of the basket
const HANDLE = { x: 919, y: n => 340 + LIFT * n };  // middle of the rope handle
const PULLEY_Y = 232;
const GIRAFFE = { left: 204, tree: 544, ground: 596 };

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#e3b23c',
  wind: 0.7,

  objects: [
    { id: 'bird', label: 'bird', box: [14, 356, 104, 104], fun: true, sound: 'twinkle', tap: g => g.react('bird', 'pop') },
    { id: 'binoculars', label: 'binoculars', box: [402, 566, 100, 98], fun: true, sound: 'boing', tap: g => g.react('binoculars') },
    { id: 'meerkat', label: 'meerkat\nmound', box: [270, 520, 120, 120], fun: true, sound: 'squeak', tap: g => g.react('meerkat', 'pop') },
    {
      id: 'giraffe',
      box: s => s.flags.cardDown ? [446, 158, 236, 360] : [122, 158, 236, 360],
      mouth: s => s.flags.cardDown ? [470, 268] : [394, 268],
      label: s => s.flags.cardDown ? 'giraffe\n(eating leaves)' : 'giraffe',
      fun: true, sound: 'boing',
      // first tap: her sticker. After that she thinks of leaves until she has some.
      tap: stickerTap('sticker-giraffe', 'giraffe', async g => {
        if (!g.flags.cardDown) g.think('giraffe', b => { g.icon(b, 'leaves', -24, 4, 0.8); g.icon(b, 'heart', 36, -8, 0.6); });
        await g.react('giraffe');
      }),
    },
    {
      id: 'basket',
      box: s => [BASKET.x - 58, BASKET.y(level(s)) - 66, 116, 108],
      label: s => `leaf basket\n(${['low', 'half way', 'at the top'][level(s)]})`,
      fun: true, sound: 'squeak', tap: g => g.react('basket'),
    },
    {
      // the whole rope, from the pulley down to its handle
      id: 'rope', label: 'rope', box: s => [HANDLE.x - 50, PULLEY_Y + 18, 100, HANDLE.y(level(s)) + 30 - PULLEY_Y - 18],
      tap: async g => {
        const n = g.flags.basket || 0;
        if (n >= 2 && g.flags.cardDown) return g.react('rope');
        if (n < 2) {
          g.sfx.ratchet();
          g.set('basket', n + 1);
          await g.react('rope', 'pop', 350);
          if (n + 1 < 2) return;
        }
        // (if the game was closed after the last pull but before the card fell, another pull finishes the job)
        // the basket is at the top: the giraffe walks over, eats, and bumps the branch
        await g.react('giraffe-walk');
        g.sfx.flutter();
        g.set('cardDown');
        await g.react('card-fall');
      },
    },
    {
      id: 'card-high', label: 'half a card\n(too high)', box: [690, 104, 110, 90], mouth: [612, 264],
      show: s => !s.flags.cardDown && !s.notebook.includes('song-a'),
      fun: true, sound: 'flutter',
      tap: async g => {
        g.think('card-high', b => g.icon(b, 'qmark', 0, 0, 0.7));
        await g.react('card-high');
      },
    },
    {
      id: 'card', label: 'half of the\nSong Card', box: [666, 566, 120, 80],
      show: s => !!s.flags.cardDown && !s.notebook.includes('song-a'),
      tap: takeCard('song-a', 'card'),
    },
  ],

  hint(s) {
    if (s.notebook.includes('song-a')) return null;
    if (s.flags.cardDown) return { id: 'take', nudge: H.take, sparkle: 'card' };
    if (s.flags.basket) return { id: 'again', nudge: H.again, sparkle: 'rope' };
    return { id: 'high', nudge: H.high[0], clear: H.high[1], sparkle: 'rope' };
  },

  art,
};

// ============================================================================
// Art. A bright, windy morning on the savanna paddock, seen from the lookout deck.
// One-point perspective, vanishing point (512, 420) on the horizon: the mown
// stripes, the sandy track and both side fences run back to it.
// ============================================================================

// The room's colours. Sky, grass, leaf, bark, wood and sand come from the zoo's shared palette.
const K = {
  grass: ZOO.grass, grassLt: ZOO.grassLt, haze: ZOO.sky[3], water: ZOO.sky[1], peak: '#a9c6ea',
  sand: ZOO.path, sandLt: ZOO.pathLt, sandDk: ZOO.pathDk,
  leaf: ZOO.leaf, leafLt: ZOO.leafLt, leafDk: ZOO.leafDk,
  trunk: ZOO.trunk, trunkLt: ZOO.trunkLt, trunkDk: ZOO.trunkDk,
  wood: ZOO.wood, woodLt: ZOO.woodLt, woodDk: ZOO.woodDk,
  gir: '#f7c948', girLt: '#fbe191', girDk: '#e2a730', spot: '#c8782c', cream: '#fff0c4',
  red: '#e9483f', blue: '#4f8fe8', blueDk: '#2f6fd0', yellow: '#ffd23f',
  paper: '#fffdf2', metal: '#8d96b3', metalLt: '#c5cedb', blush: '#ff8f85',
};

const VP = { x: 512, y: 420 };
const NECK = { left: -2, tree: 0 };    // how far the giraffe's neck leans (degrees)
const HEAD_TILT = 14;                  // her head dips to the basket when she eats

const f = n => (+n).toFixed(1);
/** One giraffe spot: a lumpy rounded patch. */
const spot = (x, y, r) => `M${f(x - r)},${f(y)}C${f(x - r)},${f(y - r * 0.8)} ${f(x - r * 0.3)},${f(y - r * 1.1)} ${f(x + r * 0.3)},${f(y - r * 0.9)}C${f(x + r * 1.1)},${f(y - r * 0.7)} ${f(x + r * 1.1)},${f(y + r * 0.3)} ${f(x + r * 0.5)},${f(y + r * 0.85)}C${f(x)},${f(y + r * 1.15)} ${f(x - r)},${f(y + r * 0.8)} ${f(x - r)},${f(y)}Z`;
const spots = list => list.map(a => spot(...a)).join('');
/** Several round dots as one path. */
const rounds = list => list.map(([x, y, r]) => `M${f(x - r)},${f(y)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`).join('');

/** Half of the torn Song Card, small: cream paper, a ragged right edge, three coloured notes. */
function tornCard(g) {
  P(g, 'M-33,-23 H24 L30,-17 L24,-10 L31,-3 L25,4 L31,11 L25,17 L29,23 H-33 Q-36,23 -36,20 V-20 Q-36,-23 -33,-23Z', K.paper, { 'stroke-width': 2.6 });
  Ln(g, 'M-29,-10 H20 M-29,0 H20 M-29,10 H20', K.sandDk, 1.6, { opacity: 0.7 });
  [[-19, ZOO.flags[2]], [-3, ZOO.flags[1]], [13, ZOO.flags[3]]].forEach(([x, c]) => C(g, x, 0, 6.8, c, { 'stroke-width': 2 }));
}

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const back = game.depth('savanna', 4);
  const mid = game.depth('paddock', 7);
  const fg = game.depth('lookout-deck', 12);
  const parts = {};
  const loops = [];     // idle animations, stopped when the room is left
  const held = [];      // walk animations that hold their last frame until the next sync
  const loop = (node, frames, ms, opts) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts })); };
  const once = (node, frames, ms, opts) => tween(node, frames, { duration: ms, fill: 'none', ...opts });
  const rot = (...degs) => degs.map(d => ({ transform: `rotate(${d}deg)` }));
  const HZ = VP.y;

  // ------------------------------------------------------------ far background
  sky(far, HZ + 10, { sun: [455, 178], clouds: [[150, 150, 0.95], [336, 300, 0.55], [612, 318, 0.5], [948, 296, 0.7]] });
  // a far blue mountain with a snow cap, and two birds riding the wind
  el('path', { d: 'M250,424 L372,338 Q392,326 414,332 L452,340 L560,424Z', fill: K.peak }, far);
  el('path', { d: 'M372,338 Q392,326 414,332 L452,340 L466,351 L452,356 L440,348 L428,358 L414,348 L400,358 L388,349 L372,358 L358,348Z', fill: '#ffffff' }, far);
  hills(far, 398, ZOO.hillFar, 40, 1);
  [[236, 236, 0], [286, 262, -5]].forEach(([x, y, dl], i) => {
    const b = el('g', { class: 'swim', style: `--sx:${110 - i * 30}px;--sy:-14px;--t:${15 + i * 4}s;--dl:${dl}s` }, far);
    Ln(b, `M${x},${y} q7,-9 13,0 q6,-9 13,0`, INK, 2.5, { opacity: 0.7 });
  });

  // ---------------------------------------------------------------- the savanna
  // nearer hills, flat-topped trees and two giraffes far away: thin outlines, paler and bluer
  hills(back, 412, ZOO.hillMid, 22, 2);
  const dLeaf = distant(K.leaf, 0.3), dLeafLt = distant(K.leafLt, 0.3), dTrunk = distant(K.trunk, 0.35);
  const thin = s => ({ stroke: INK, 'stroke-width': 1.5 / s, 'stroke-opacity': 0.55, 'stroke-linejoin': 'round' });
  [[52, 426, 1.15], [318, 422, 0.75], [612, 422, 0.7], [748, 424, 0.95], [990, 428, 1.2]].forEach(([x, y, s]) => {
    const n = G(back, x, y, s);
    Ln(n, 'M0,0 C-1,-18 -6,-30 -18,-40 M0,-16 C4,-28 10,-34 20,-40', dTrunk, 4.5);
    el('path', { d: 'M-44,-40 C-50,-54 -22,-64 0,-60 C26,-66 52,-54 46,-42 C30,-34 -30,-34 -44,-40Z', fill: dLeaf, ...thin(s) }, n);
    patch(n, 'M-30,-52 C-18,-60 6,-60 20,-56 C4,-56 -14,-54 -30,-52Z', dLeafLt);
  });
  const dGir = distant(K.gir, 0.3), dSpot = distant(K.spot, 0.3);
  [[452, 428, 0.8, 0], [494, 428, 0.5, -1.4]].forEach(([x, y, s, dl]) => {
    const a = el('g', { class: 'nod', style: `animation-duration:3.4s;animation-delay:${dl}s` }, G(back, x, y, s));
    el('path', { d: 'M-11,-26 h4 v26 h-4Z M-4,-26 h4 v26 h-4Z M5,-26 h4 v26 h-4Z M11,-26 h4 v26 h-4Z M8,-32 L17,-62 L14,-67 L19,-71 L28,-65 L29,-61 L22,-59 L18,-30Z', fill: dGir, ...thin(s) }, a);
    el('ellipse', { cx: 1, cy: -30, rx: 16, ry: 9, fill: dGir, ...thin(s) }, a);
    el('path', { d: rounds([[-7, -32, 2.6], [1, -27, 2.4], [8, -33, 2.6], [15, -44, 1.8], [18, -54, 1.6]]), fill: dSpot }, a);
  });
  bush(back, 180, 430, 0.5, { far: true, leaf: dLeaf, leafLt: dLeafLt });
  bush(back, 884, 432, 0.6, { far: true, leaf: dLeaf, leafLt: dLeafLt });

  // ---------------------------------------------------------------- the paddock
  // mown grass in stripes that fan out from the vanishing point, and a sandy track
  el('rect', { x: -30, y: HZ, width: 1084, height: 778 - HZ, fill: K.grass }, mid);
  let stripes = '';
  for (let i = -27; i < 27; i += 2) stripes += `M${VP.x + i * 20},${HZ}L${VP.x + (i + 1) * 20},${HZ}L${VP.x + (i + 1) * 230},778L${VP.x + i * 230},778Z`;
  el('path', { d: stripes, fill: K.grassLt, opacity: 0.55 }, mid);
  el('path', { d: 'M96,516 q64,-14 136,-4 q30,8 -10,16 q-84,10 -138,0 q-20,-6 12,-12Z M566,482 q50,-10 112,-2 q24,6 -8,12 q-62,8 -108,0 q-14,-4 4,-10Z M872,552 q50,-12 110,-2 q22,8 -10,14 q-64,8 -106,-2 q-14,-4 6,-10Z M176,648 q70,-16 150,-4 q30,10 -14,18 q-90,10 -146,-2 q-18,-6 10,-12Z', fill: K.sandLt, opacity: 0.5 }, mid);
  el('path', { d: 'M404,778 C430,690 492,620 478,548 C468,498 498,452 506,420 H518 C516,452 498,494 520,548 C552,626 536,700 566,778Z', fill: K.sand }, mid);
  el('path', { d: 'M446,778 C466,696 510,624 494,548 C488,504 506,456 510,420 H513 C511,456 500,500 506,548 C522,628 506,700 516,778Z', fill: K.sandLt, opacity: 0.8 }, mid);
  // further back is paler and bluer, in two flat steps
  el('rect', { x: -30, y: HZ, width: 1084, height: 26, fill: K.haze, opacity: 0.42 }, mid);
  el('rect', { x: -30, y: HZ + 26, width: 1084, height: 34, fill: K.haze, opacity: 0.2 }, mid);

  // the paddock fence: both sides run back to the vanishing point and meet a far fence
  const dWood = distant(K.wood, 0.18), dWoodDk = distant(K.woodDk, 0.18);
  const fb = x => HZ + (VP.x - x) * 0.1107, fh = x => 104 * (VP.x - x) / 542;
  for (const side of [1, -1]) {
    const X = x => f(side > 0 ? x : 1024 - x);
    let d = '';
    for (const [a, b] of [[0.84, 0.72], [0.44, 0.32]]) d += `M${X(-30)},${f(fb(-30) - fh(-30) * a)}L${X(360)},${f(fb(360) - fh(360) * a)}L${X(360)},${f(fb(360) - fh(360) * b)}L${X(-30)},${f(fb(-30) - fh(-30) * b)}Z`;
    let posts = '', shade = '';
    for (const px of [-30, 78, 165, 234, 290, 334, 364]) {
      const w = 5 + 9 * (VP.x - px) / 542, y0 = fb(px), y1 = y0 - fh(px) - 3;
      posts += `M${X(px - w / 2)},${f(y0)}V${f(y1)}H${X(px + w / 2)}V${f(y0)}Z`;
      shade += `M${X(px + w * 0.1)},${f(y0)}V${f(y1)}H${X(px + w / 2)}V${f(y0)}Z`;
    }
    P(mid, d, dWood, { 'stroke-width': 2 });
    P(mid, posts, dWood, { 'stroke-width': 2 });
    patch(mid, shade, dWoodDk, 0.55);
  }
  let farFence = `M364,${f(fb(364) - 25)}H660v4H364Z M364,${f(fb(364) - 13)}H660v4H364Z`;
  for (let x = 401; x < 650; x += 37) farFence += `M${x - 2.5},${f(fb(364))}v-31h5v31Z`;
  P(mid, farFence, distant(K.wood, 0.3), { 'stroke-width': 1.5, 'stroke-opacity': 0.7 });

  // a water hole with reeds and a stone
  E(mid, 398, 484, 86, 15, K.sandDk, { 'stroke-width': 2 });
  el('ellipse', { cx: 398, cy: 485, rx: 75, ry: 11, fill: K.water }, mid);
  el('ellipse', { cx: 386, cy: 483, rx: 46, ry: 5, fill: K.haze }, mid);
  Ln(mid, 'M352,487 h20 M414,482 h24 M388,491 h14', '#ffffff', 2.5, { class: 'ln shimmer' });
  P(mid, 'M462,492 C460,480 474,474 484,480 C492,484 492,492 486,494Z', K.metalLt, { 'stroke-width': 2 });
  tufts(mid, [[322, 488, 0.9], [476, 478, 0.7], [240, 474, 0.6], [590, 468, 0.6], [716, 458, 0.5], [904, 500, 0.8], [134, 560, 1.1], [760, 572, 0.9]]);

  // a ball to play with, and stones by the rope post
  shadow(mid, 412, 556, 24, 5);
  C(mid, 412, 536, 20, K.red);
  patch(mid, 'M398,522 C406,516 418,516 426,522 C422,534 422,542 426,550 C418,556 406,556 398,550 C402,542 402,534 398,522Z', K.paper);
  patch(mid, 'M400,526 C404,520 412,518 418,520 C410,521 404,523 400,526Z', '#ffffff', 0.7);
  C(mid, 412, 536, 20, 'none');
  P(mid, 'M886,606 C884,594 898,588 908,594 C916,598 916,606 910,608Z M916,612 C916,604 926,602 932,606 C936,610 934,614 930,615Z', K.metalLt, { 'stroke-width': 2 });

  // the picture sign (leaves for the giraffe) with a little bird on top
  signpost(game, mid, 66, 566, 'leaves', 1.1);
  const birdG = G(mid, 66, 424);
  const birdHop = el('g', null, birdG);
  const bird = el('g', { class: 'bob', style: 'animation-duration:1.9s' }, birdHop);
  P(bird, 'M-14,-16 L-38,-28 L-31,-15 L-40,-6 L-15,-7Z', K.blueDk);
  Ln(bird, 'M-5,-4 V1 M6,-4 V1', INK, 5); Ln(bird, 'M-5,-4 V1 M6,-4 V1', K.girDk, 2.4);
  C(bird, 0, -24, 22, K.blue);
  patch(bird, 'M-15,-36 C-9,-44 3,-46 11,-43 C1,-43 -8,-41 -15,-36Z', lighten(K.blue, 0.4));
  el('ellipse', { cx: 6, cy: -13, rx: 12, ry: 9, fill: K.yellow }, bird);
  const wing = el('g', { style: 'transform-origin:-4px -30px' }, bird);
  P(wing, 'M-18,-28 C-10,-37 6,-31 4,-18 C-4,-9 -16,-13 -18,-28Z', K.blueDk);
  P(bird, 'M19,-31 L33,-26 L19,-20Z', K.girDk, { 'stroke-width': 2.4 });
  E(bird, 9, -31, 3.6, 5, INK, NO); C(bird, 10.2, -33.2, 1.5, '#fff', NO);
  el('ellipse', { cx: 14, cy: -22, rx: 4.5, ry: 3, fill: K.blush, opacity: 0.7 }, bird);
  Ln(bird, 'M-4,-45 q1,-9 6,-3 q2,-8 7,0', INK, 2.4);
  parts.bird = bird;

  // ------------------------------------------------------- the tall acacia tree
  el('ellipse', { cx: 812, cy: 606, rx: 210, ry: 20, fill: '#141038', opacity: 0.12 }, mid);
  shadow(mid, 844, 606, 62, 10);
  const branches = 'M830,342 C806,272 742,224 664,202 M840,338 C842,292 828,244 806,204 M848,342 C870,284 916,232 980,204';
  Ln(mid, branches, INK, 19);
  P(mid, 'M806,604 C820,548 822,470 816,404 C812,368 816,346 826,328 H852 C860,352 862,384 860,424 C858,484 866,552 882,604 C858,612 830,612 806,604Z', K.trunk);
  Ln(mid, branches, K.trunk, 13);
  patch(mid, 'M813,598 C825,540 828,470 822,404 C819,372 822,350 830,334 H837 C831,352 829,374 831,404 C837,470 834,540 826,600Z', K.trunkLt, 0.85);
  patch(mid, 'M848,334 C856,354 858,384 856,424 C854,484 862,552 877,603 C870,606 863,607 857,607 C849,552 845,484 847,424 C849,384 848,354 844,334Z', K.trunkDk, 0.6);
  Ln(mid, 'M837,566 q4,-14 0,-28 M842,474 q-4,-12 0,-24 M836,402 q4,-10 2,-20 M786,262 q-10,-10 -22,-14 M880,266 q10,-12 22,-18', K.trunkDk, 2.5);
  E(mid, 839, 510, 5.5, 8, K.trunkDk, { 'stroke-width': 2 });
  tufts(mid, [[800, 606, 1], [888, 604, 0.9]]);

  // the wide flat top, in three tones; tufts on top rustle in the wind
  const canopy = el('g', null, mid);
  [['M642,114 C634,92 660,78 682,90 C702,80 724,96 716,116Z', -0.6], ['M800,106 C794,86 822,74 842,86 C862,76 884,90 876,110Z', -2.4]].forEach(([d, dl]) => {
    const t = el('g', { class: 'sway-s', style: `transform-origin:50% 100%;animation-duration:3.1s;animation-delay:${dl}s` }, canopy);
    P(t, d, K.leaf);
  });
  P(canopy, 'M546,188 C532,160 566,138 600,142 C612,112 672,98 720,110 C764,90 838,88 884,104 C932,92 996,110 1006,142 C1040,146 1052,184 1030,200 C1012,222 964,216 934,206 C884,226 812,224 768,208 C712,226 646,224 610,208 C584,216 556,208 546,188Z', K.leaf);
  patch(canopy, 'M612,136 C628,112 676,104 716,115 C680,113 640,121 612,136Z M734,112 C770,96 836,94 880,108 C836,104 776,104 734,112Z M898,108 C936,100 986,114 1000,140 C972,120 936,112 898,108Z M556,172 C556,158 574,148 596,148 C578,154 564,162 556,172Z M652,92 C660,84 674,84 684,90 C672,90 662,90 652,92Z M812,88 C820,80 834,80 844,86 C832,86 822,86 812,88Z', K.leafLt);
  patch(canopy, 'M554,194 C584,208 600,203 612,199 C650,215 712,217 768,199 C812,215 884,217 934,197 C964,207 1010,211 1030,194 C1014,222 964,216 934,206 C884,226 812,224 768,208 C712,226 646,224 610,208 C584,216 562,210 554,194Z', K.leafDk, 0.8);
  patch(canopy, 'M604,170 C618,154 646,152 662,162 C642,160 622,162 604,170Z M806,152 C824,138 856,138 872,148 C850,146 826,146 806,152Z M902,140 C918,128 946,128 960,138 C940,136 920,136 902,140Z M944,178 C956,166 980,166 994,174 C976,172 958,174 944,178Z M820,196 C834,186 858,186 872,192 C854,192 836,192 820,196Z M668,134 C680,124 698,124 708,130 C694,130 680,130 668,134Z', K.leafLt, 0.9);
  el('path', { d: rounds([[626, 182, 4], [680, 150, 4], [792, 172, 4], [858, 124, 4], [912, 172, 4], [966, 150, 4], [1000, 190, 4], [584, 160, 4], [884, 198, 4], [700, 200, 4], [756, 104, 4]]), fill: K.yellow, stroke: INK, 'stroke-width': 1.3 }, canopy);
  Ln(canopy, 'M640,152 q9,8 20,2 M812,132 q10,8 22,0 M900,152 q9,8 20,2 M664,184 q8,6 18,0 M846,172 q10,8 22,2 M958,174 q8,6 18,0 M590,176 q8,6 16,0', K.leafDk, 3);

  // half of the Song Card, stuck high in the leaves and flapping in the wind
  const cardHigh = G(mid, 745, 150);
  const cardFlap = el('g', { style: 'transform-origin:-30px 20px' }, cardHigh);
  const cardFlutter = el('g', { style: 'transform-origin:-30px 20px' }, cardFlap);
  el('ellipse', { cx: 2, cy: 8, rx: 44, ry: 26, fill: K.leafDk, opacity: 0.55 }, cardHigh);
  cardHigh.appendChild(cardFlap);
  tornCard(G(cardFlutter, 0, 0, 1.12, { transform: 'rotate(-12) scale(1.12)' }));
  loop(cardFlutter, rot(-3, 5), 520);
  P(cardHigh, 'M-46,30 C-44,12 -22,10 -14,22 C-2,12 14,20 10,34 C-8,42 -34,42 -46,30Z', K.leafLt);
  patch(cardHigh, 'M-40,30 C-28,36 -6,36 8,30 C-8,42 -34,42 -46,30Z', K.leaf);
  parts['card-high'] = cardFlap;

  // two pulleys under the branches, and the rope that runs over them
  const wheels = [716, 905].map(x => {
    Ln(mid, `M${x},${PULLEY_Y - 24} V${PULLEY_Y}`, INK, 8); Ln(mid, `M${x},${PULLEY_Y - 24} V${PULLEY_Y}`, K.metal, 4);
    const w = el('g', null, G(mid, x, PULLEY_Y));
    C(w, 0, 0, 13, K.metalLt);
    Ln(w, 'M-8.5,0 H8.5 M0,-8.5 V8.5', K.metal, 2.8);
    C(w, 0, 0, 4.2, K.red, { 'stroke-width': 2 });
    return w;
  });
  const over = `M${BASKET.x},${PULLEY_Y} A14,14 0 0 1 716,${PULLEY_Y - 14} Q810,${PULLEY_Y - 5} 905,${PULLEY_Y - 14} A14,14 0 0 1 ${HANDLE.x},${PULLEY_Y}`;
  Ln(mid, over, INK, 7.5); Ln(mid, over, K.cream, 4);
  // a hanging length of rope: a line 100 long, stretched to fit
  const ropeLine = x => {
    const st = el('g', null, G(mid, x, PULLEY_Y));   // sync sets its length
    const tw = el('g', null, st);                    // the lift animates it
    Ln(tw, 'M0,0 V100', INK, 7.5, { 'stroke-linecap': 'butt' });
    Ln(tw, 'M0,0 V100', K.cream, 4, { 'stroke-linecap': 'butt' });
    return { st, tw };
  };

  // the post at the far right, with a picture sign: pull, and the leaves go up
  shadow(mid, 966, 602, 24, 5);
  R(mid, 959, 492, 14, 110, K.wood, { rx: 3 });
  patch(mid, 'M962,496 h4 v104 h-4Z', K.woodLt);
  const board = G(mid, 966, 468);
  R(board, -29, -32, 58, 62, K.paper, { rx: 9 });
  P(board, 'M0,-26 L11,-13 H4.5 V-5 H-4.5 V-13 H-11Z', K.red, { 'stroke-width': 2 });
  P(board, 'M-9,6 C-12,-4 -2,-7 0,2 C2,-7 12,-4 9,6Z', K.leaf, { 'stroke-width': 2 });
  P(board, 'M-12,5 H12 L8,22 H-8Z', K.woodLt, { 'stroke-width': 2 });
  tufts(mid, [[944, 604, 0.8], [990, 606, 1]]);

  // the rope handle: a red ring on the end of the rope
  const ropeB = ropeLine(HANDLE.x);
  const handlePos = el('g', null, mid);
  const handleTw = el('g', null, handlePos);
  const handle = el('g', { style: 'transform-origin:0px -24px' }, handleTw);
  C(handle, 0, -23, 5, K.cream, { 'stroke-width': 2.4 });
  C(handle, 0, 0, 17, 'none', { stroke: INK, 'stroke-width': 13, class: 'ln' });
  C(handle, 0, 0, 17, 'none', { stroke: K.red, 'stroke-width': 7.5, class: 'ln' });
  Ln(handle, 'M-13,-11 A17,17 0 0 1 1,-17', lighten(K.red, 0.45), 2.6);
  loop(handle, rot(-4, 4), 1500);
  parts.rope = handle;

  // the leaf basket on its rope
  const ropeA = ropeLine(BASKET.x);
  const basketPos = el('g', null, mid);
  const basketTw = el('g', null, basketPos);
  const basketIdle = el('g', { style: 'transform-origin:0px -56px' }, basketTw);
  const basket = el('g', { style: 'transform-origin:0px -56px' }, basketIdle);
  [[-27, -20, -38, K.leaf], [27, -20, 38, K.leaf], [-12, -24, -14, K.leafLt], [12, -24, 16, K.leafLt], [0, -20, 0, K.leaf]].forEach(([x, y, a, c]) => {
    P(basket, 'M0,2 C-15,-9 -13,-30 0,-39 C13,-30 15,-9 0,2Z', c, { transform: `translate(${x} ${y}) rotate(${a})`, 'stroke-width': 2.4 });
  });
  Ln(basket, 'M-25,-26 l-13,-17 M25,-26 l13,-17 M-11,-30 l-5,-20 M11,-30 l6,-20 M0,-24 V-46', K.leafDk, 1.8);
  Ln(basket, 'M-38,-20 C-36,-66 36,-66 38,-20', INK, 7.5); Ln(basket, 'M-38,-20 C-36,-66 36,-66 38,-20', K.wood, 3.5);
  C(basket, 0, -55, 5.5, K.cream, { 'stroke-width': 2.4 });
  P(basket, 'M-40,-14 H40 L31,30 Q0,39 -31,30Z', K.woodLt);
  patch(basket, 'M20,-12 H38 L30,29 Q22,33 12,35Z', K.wood, 0.7);
  Ln(basket, 'M-37,2 H37 M-34,17 H34 M-24,-12 L-19,32 M-6,-12 L-5,35 M12,-12 L10,35 M28,-12 L23,32', K.woodDk, 2);
  R(basket, -45, -25, 90, 14, K.wood, { rx: 6 });
  patch(basket, 'M-40,-22 h80 v3.5 h-80Z', K.woodLt);
  loop(basketIdle, rot(-2.5, 2.5), 1900);
  parts.basket = basket;

  // ------------------------------------------------------------- the giraffe
  // Drawn around the middle of her feet, facing right; about 430 tall.
  const girPos = el('g', null, mid);
  const girWalk = el('g', null, girPos);
  shadow(girWalk, 0, 2, 98, 13);
  const girHop = el('g', null, girWalk);
  const gir = el('g', { class: 'breathe' }, girHop);
  const tail = el('g', { style: 'transform-origin:-80px -168px' }, gir);
  Ln(tail, 'M-80,-168 C-100,-156 -104,-124 -98,-100', INK, 8); Ln(tail, 'M-80,-168 C-100,-156 -104,-124 -98,-100', K.gir, 3.5);
  P(tail, 'M-98,-104 C-108,-96 -110,-80 -104,-70 C-100,-78 -96,-78 -92,-70 C-88,-82 -90,-96 -98,-104Z', K.spot);
  loop(tail, rot(-7, 9), 1300);
  const leg = (x, farSide) => {
    const l = el('g', { style: `transform-origin:${x}px -128px` }, gir);
    P(l, `M${x - 12},-132 L${x - 9},-14 H${x + 9} L${x + 12},-132Z`, farSide ? K.girDk : K.gir);
    if (!farSide) el('path', { d: spots([[x - 1, -88, 5.5], [x + 2, -56, 4.5], [x - 2, -34, 3.5]]), fill: K.spot }, l);
    P(l, `M${x - 11},-16 H${x + 11} L${x + 13},-3 Q${x},1 ${x - 13},-3Z`, K.trunk);
    return l;
  };
  const legs = [leg(-30, true), leg(38, true)];

  // neck and head: neckPose is her stance (set by sync), the groups inside it animate
  const neckPose = el('g', null, gir);
  const neckTw = el('g', { style: 'transform-origin:58px -172px' }, neckPose);
  const neckUp = el('g', null, neckTw);
  const neck = el('g', { style: 'transform-origin:58px -172px' }, neckUp);
  P(neck, 'M57,-338 C55,-292 43,-232 19,-170 L7,-176 C33,-236 44,-294 46,-336Z', K.spot);
  P(neck, 'M20,-170 C44,-232 56,-292 58,-338 H102 C102,-282 100,-222 96,-150Z', K.gir);
  patch(neck, 'M97,-336 C97,-280 95,-222 92,-160 L84,-162 C88,-222 90,-280 90,-336Z', K.girLt, 0.9);
  el('path', { d: spots([[76, -312, 8], [84, -284, 7], [68, -268, 9], [84, -244, 8], [62, -226, 9], [80, -204, 10], [54, -196, 8], [72, -176, 9]]), fill: K.spot }, neck);
  loop(neck, rot(-1.2, 1.2), 2600);

  const S = 1.7, hs = { 'stroke-width': 3 / S };
  const headPose = el('g', null, G(neck, 80, -345, S));
  const headTw = el('g', { style: 'transform-origin:0px 8px' }, headPose);
  const ears = [-1, 1].map(sx => {
    const e = el('g', { style: `transform-origin:${sx * 22}px -20px` }, headTw);
    P(e, `M${sx * 20},-26 L${sx * 42},-32 L${sx * 26},-12Z`, K.gir, hs);
    patch(e, `M${sx * 24},-24 L${sx * 36},-28 L${sx * 27},-17Z`, K.girDk, 0.8);
    return e;
  });
  Ln(headTw, 'M-10,-34 V-46 M10,-34 V-46', INK, 8); Ln(headTw, 'M-10,-34 V-46 M10,-34 V-46', K.gir, 4.4);
  C(headTw, -10, -47, 5, K.trunk, hs); C(headTw, 10, -47, 5, K.trunk, hs);
  P(headTw, 'M-24,-20 C-24,-42 24,-42 24,-20 C24,-6 20,12 0,12 C-20,12 -24,-6 -24,-20Z', K.gir, hs);
  patch(headTw, 'M-18,-28 C-11,-37 6,-38 13,-34 C3,-35 -8,-33 -18,-28Z', K.girLt);
  el('path', { d: rounds([[-16, -25, 3.4], [15, -27, 3.2], [1, -32, 2.6]]), fill: K.spot }, headTw);
  el('path', { d: 'M-25.5,-6 a6.5,4.5 0 1,0 13,0 a6.5,4.5 0 1,0 -13,0Z M12.5,-6 a6.5,4.5 0 1,0 13,0 a6.5,4.5 0 1,0 -13,0Z', fill: K.blush, opacity: 0.65 }, headTw);
  const chew = el('g', { style: 'animation-duration:.46s' }, headTw);
  const munch = el('g', null, chew);
  P(munch, 'M9,7 C15,-1 27,1 31,9 C24,16 14,15 9,7Z', K.leafLt, hs);
  P(munch, 'M-7,8 C-15,3 -24,8 -25,15 C-17,18 -10,15 -7,8Z', K.leaf, hs);
  E(chew, 0, 2, 17, 11, K.cream, hs);
  el('path', { d: rounds([[-6, 0, 2.3], [6, 0, 2.3]]), fill: K.trunk }, chew);
  Ln(chew, 'M-4,6 Q0,10 4,6', INK, 1.7);
  const eyes = el('g', { class: 'blink' }, headTw);
  for (const x of [-11, 11]) { E(eyes, x, -16, 4.2, 6, INK, NO); C(eyes, x + 1.3, -18.5, 1.7, '#fff', NO); }
  ears.forEach((e, i) => loop(e, [{ transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(0deg)', offset: 0.82 }, { transform: `rotate(${i ? 16 : -16}deg)`, offset: 0.9 }, { transform: 'rotate(0deg)', offset: 1 }], 3600, { direction: 'normal', delay: i * -300 }));

  legs.push(leg(-54, false), leg(58, false));
  P(gir, 'M-84,-152 C-86,-196 -40,-206 6,-204 C52,-204 90,-190 90,-152 C90,-116 54,-100 2,-100 C-52,-100 -82,-116 -84,-152Z', K.gir);
  patch(gir, 'M-70,-178 C-54,-197 -18,-200 22,-198 C-10,-192 -44,-188 -70,-178Z', K.girLt);
  patch(gir, 'M-80,-134 C-62,-110 -12,-103 2,-103 C50,-103 80,-116 88,-142 C70,-120 30,-112 0,-112 C-36,-112 -62,-118 -80,-134Z', K.girDk, 0.7);
  el('path', { d: spots([[-52, -166, 12], [-20, -178, 10], [14, -170, 13], [50, -174, 10], [-38, -140, 11], [-2, -142, 12], [34, -138, 11], [66, -150, 9], [-66, -150, 7]]), fill: K.spot }, gir);
  parts.giraffe = gir;

  // grass and flowers nearer than her feet
  tufts(mid, [[30, 612, 1.2], [612, 626, 1.2], [806, 634, 1.1], [468, 618, 0.9], [252, 622, 1]]);
  flower(mid, 164, 618, ZOO.flags[5], 1.1);
  flower(mid, 590, 600, '#ffffff', 1);
  flower(mid, 842, 638, K.yellow, 1.1);
  // two butterflies
  [[566, 524, ZOO.flags[5], 9], [404, 448, '#ffffff', 12]].forEach(([x, y, c, t], i) => {
    const b = el('g', { class: 'swim', style: `--sx:${i ? 90 : -70}px;--sy:-34px;--t:${t}s;--dl:${-i * 3}s` }, mid);
    const w = el('g', { style: `transform-origin:${x}px ${y}px` }, b);
    P(w, `M${x},${y} c-11,-12 -18,-4 -12,3 c-5,6 3,11 12,-3 c9,14 17,9 12,3 c6,-7 -1,-15 -12,-3Z`, c, { 'stroke-width': 1.8 });
    loop(w, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.25)' }], 170);
  });

  // the meerkat mound: the meerkat peeps out of the hole in the top
  const mound = G(mid, 330, 604);
  shadow(mound, 0, 32, 70, 10);
  P(mound, 'M-62,30 C-56,-6 -30,-30 0,-30 C30,-30 56,-6 62,30Z', K.sand);
  el('ellipse', { cx: 0, cy: -13, rx: 33, ry: 11, fill: K.trunkDk }, mound);
  const mkPop = el('g', null, el('g', { transform: 'translate(0 48)' }, mound));   // rests 48 down the hole
  const mkPeep = el('g', null, mkPop);
  const tan = K.woodLt;
  P(mkPeep, 'M-17,0 C-19,-40 -13,-58 0,-58 C13,-58 19,-40 17,0Z', tan);
  el('ellipse', { cx: 0, cy: -27, rx: 9, ry: 17, fill: K.cream }, mkPeep);
  Ln(mkPeep, 'M-13,-42 q-3,11 4,14 M13,-42 q3,11 -4,14', INK, 6); Ln(mkPeep, 'M-13,-42 q-3,11 4,14 M13,-42 q3,11 -4,14', tan, 2.6);
  const mkHead = el('g', { style: 'transform-origin:0px -58px' }, mkPeep);
  C(mkHead, -16, -82, 5.5, K.trunk, { 'stroke-width': 2.4 }); C(mkHead, 16, -82, 5.5, K.trunk, { 'stroke-width': 2.4 });
  E(mkHead, 0, -70, 22, 18.5, tan);
  patch(mkHead, 'M-14,-82 C-8,-88 6,-88 12,-85 C2,-85 -6,-84 -14,-82Z', lighten(tan, 0.4));
  el('path', { d: 'M-15.5,-72 a7,8 0 1,0 14,0 a7,8 0 1,0 -14,0Z M1.5,-72 a7,8 0 1,0 14,0 a7,8 0 1,0 -14,0Z', fill: K.trunk }, mkHead);
  const mkEyes = el('g', { class: 'blink', style: 'animation-duration:3.7s' }, mkHead);
  for (const x of [-8.5, 8.5]) { E(mkEyes, x, -72, 3.6, 5, INK, NO); C(mkEyes, x + 1.1, -74, 1.5, '#fff', NO); }
  el('ellipse', { cx: 0, cy: -61, rx: 8.5, ry: 6.5, fill: K.cream }, mkHead);
  C(mkHead, 0, -64, 2.8, INK, NO);
  Ln(mkHead, 'M-3.5,-58.5 Q0,-55.5 3.5,-58.5', INK, 2);
  el('path', { d: 'M-21,-63 a4.5,3 0 1,0 9,0 a4.5,3 0 1,0 -9,0Z M12,-63 a4.5,3 0 1,0 9,0 a4.5,3 0 1,0 -9,0Z', fill: K.blush, opacity: 0.7 }, mkHead);
  // he bobs up for a look now and then
  loop(mkPeep, [{ transform: 'translateY(0px)', offset: 0 }, { transform: 'translateY(0px)', offset: 0.62 }, { transform: 'translateY(-15px)', offset: 0.7 }, { transform: 'translateY(-15px)', offset: 0.9 }, { transform: 'translateY(0px)', offset: 1 }], 4600, { direction: 'normal' });
  // sand round the foot of the mound, then its front face
  el('ellipse', { cx: 0, cy: 34, rx: 80, ry: 15, fill: K.sandLt }, mound);
  P(mound, 'M-62,30 C-58,8 -48,-6 -34,-13 C-18,-2 18,-2 34,-13 C48,-6 58,8 62,30 C30,36 -30,36 -62,30Z', K.sand);
  patch(mound, 'M-52,22 C-48,8 -40,0 -28,-6 C-36,4 -42,14 -44,24Z', K.sandLt);
  patch(mound, 'M62,30 C58,10 46,-4 30,-10 C40,2 46,16 44,33Z', K.sandDk, 0.7);
  el('path', { d: rounds([[-18, 18, 3], [8, 12, 2.4], [24, 22, 3.2], [-34, 28, 2.2]]), fill: K.sandDk }, mound);
  tufts(mound, [[-70, 36, 0.9], [72, 38, 0.8]]);
  parts.meerkat = mkPop;

  // the card when it has fallen: lying on the grass under the tree
  const cardLow = G(mid, 726, 608);
  el('ellipse', { cx: 0, cy: 22, rx: 44, ry: 8, fill: '#141038', opacity: 0.2 }, cardLow);
  const cardFly = el('g', null, cardLow);
  tornCard(el('g', { class: 'bob', style: 'animation-duration:1.8s' }, G(cardFly, 0, 0, 1.25, { transform: 'rotate(8) scale(1.25)' })));
  parts.card = cardFly;
  const fx = el('g', { 'pointer-events': 'none' }, mid);

  // ------------------------------------------------- foreground: the lookout deck
  // roof posts at both edges and a straw fringe along the top frame the view
  for (const x of [-30, 1010]) {
    P(fg, `M${x},-10 h44 v800 h-44Z`, K.wood);
    patch(fg, `M${x + 4},-8 h8 v796 h-8Z`, K.woodLt, 0.9);
    patch(fg, `M${x + 32},-8 h10 v796 h-10Z`, K.woodDk, 0.6);
  }
  [0, 1, 2].forEach(k => {
    const x0 = -30 + k * 362, piece = el('g', { style: `transform-origin:${x0 + 181}px -10px` }, fg);
    let d = `M${x0},-12 H${x0 + 362} V20`;
    for (let i = 0; i < 14; i++) d += ` l-12.93,${14 + (i % 3) * 4} l-12.93,${-(14 + (i % 3) * 4)}`;
    P(piece, d + 'Z', K.sand);
    Ln(piece, `M${x0 + 30},-6 v22 M${x0 + 92},-6 v26 M${x0 + 150},-6 v20 M${x0 + 214},-6 v26 M${x0 + 270},-6 v22 M${x0 + 330},-6 v24`, K.sandDk, 2.2);
    loop(piece, [{ transform: 'skewX(-3deg)' }, { transform: 'skewX(3deg)' }], 1700 + k * 230);
  });
  R(fg, -30, -14, 1084, 18, K.woodDk);

  // the rail, its posts and the deck boards
  el('rect', { x: -30, y: 742, width: 1084, height: 40, fill: K.woodDk }, fg);
  for (const x of [112, 310, 598, 806]) { R(fg, x - 11, 656, 22, 130, K.wood); patch(fg, `M${x - 8},664 h5 v120 h-5Z`, K.woodLt, 0.9); }
  Ln(fg, [40, 180, 246, 376, 512, 670, 738, 880, 950].map(x => `M${x},664 V708`).join(' '), INK, 7);
  Ln(fg, [40, 180, 246, 376, 512, 670, 738, 880, 950].map(x => `M${x},664 V708`).join(' '), K.woodLt, 3.4);
  R(fg, -30, 706, 1084, 14, K.wood, { rx: 4 });
  R(fg, -30, 646, 1084, 19, K.wood, { rx: 6 });
  patch(fg, 'M-28,649 h1080 v5 h-1080Z', K.woodLt);
  patch(fg, 'M-28,659 h1080 v4.5 h-1080Z', K.woodDk, 0.55);
  Ln(fg, 'M150,655 h34 M420,657 h26 M700,655 h40 M900,657 h22', K.woodDk, 2);

  // a pennant flapping on the rail, and a ladybird out for a walk along it
  Ln(fg, 'M112,650 V590', INK, 6); Ln(fg, 'M112,650 V590', K.woodLt, 2.6);
  const pennant = el('g', { style: 'transform-origin:112px 603px' }, fg);
  P(pennant, 'M113,592 L146,603 L113,614Z', K.yellow);
  loop(pennant, [{ transform: 'skewY(-9deg) scaleX(1)' }, { transform: 'skewY(8deg) scaleX(0.86)' }], 380);
  const bug = el('g', { class: 'swim', style: '--sx:130px;--sy:0px;--t:17s' }, fg);
  C(bug, 709, 642, 4, INK, NO);
  E(bug, 700, 641, 8.5, 6.5, K.red, { 'stroke-width': 2.2 });
  el('path', { d: 'M700,634.5 V647.5 ' + rounds([[696, 639, 1.5], [704, 639, 1.5], [697, 644, 1.3], [703.5, 644, 1.3]]), fill: INK, stroke: INK, 'stroke-width': 1.2 }, bug);

  // the binoculars on their stand
  const bino = G(fg, 452, 644);
  R(bino, -8, -4, 16, 150, K.metal, { rx: 3 });
  patch(bino, 'M-5,0 h4 v140 h-4Z', K.metalLt);
  const binoHead = el('g', { style: 'transform-origin:0px -4px' }, bino);
  P(binoHead, 'M-11,-2 L-15,-24 H15 L11,-2Z', K.metal);
  R(binoHead, -46, -68, 92, 50, K.blue, { rx: 18 });
  patch(binoHead, 'M-34,-64 h68 q8,0 10,7 h-88 q2,-7 10,-7Z', lighten(K.blue, 0.4));
  patch(binoHead, 'M-44,-36 q2,14 16,16 h56 q14,-2 16,-16 q-6,8 -16,8 h-56 q-10,0 -16,-8Z', K.blueDk, 0.8);
  for (const x of [-22, 22]) { C(binoHead, x, -43, 16, K.yellow); C(binoHead, x, -43, 10.5, INK, NO); }
  el('path', { d: 'M-29,-46 l6,-6 l2,7Z M15,-46 l6,-6 l2,7Z', fill: '#ffffff', opacity: 0.75 }, binoHead);
  R(bino, -13, -8, 26, 11, K.metalLt, { rx: 4 });
  parts.binoculars = binoHead;

  windLeaves(fg, 6, 150, 560);

  // the ending: bunting under the roof and balloons tied to the rail
  const party = el('g', { style: 'display:none' }, fg);
  bunting(party, 14, 92, 1010, 92, 16, 46);
  const bunch = el('g', { class: 'grass', style: 'animation-duration:3.2s' }, party);
  Ln(bunch, 'M204,648 C196,600 176,570 168,546 M204,648 C206,596 204,552 206,512 M204,648 C214,604 236,580 242,552', INK, 2);
  [[168, 518, ZOO.flags[0]], [206, 484, ZOO.flags[1]], [242, 524, ZOO.flags[3]]].forEach(([x, y, c]) => {
    P(bunch, `M${x},${y + 30} C${x - 30},${y + 18} ${x - 30},${y - 30} ${x},${y - 30} C${x + 30},${y - 30} ${x + 30},${y + 18} ${x},${y + 30} l-5,7 h10Z`, c);
    patch(bunch, `M${x - 16},${y - 8} C${x - 14},${y - 20} ${x - 6},${y - 24} ${x},${y - 24} C${x - 8},${y - 20} ${x - 13},${y - 15} ${x - 16},${y - 8}Z`, '#ffffff', 0.6);
  });

  // ------------------------------------------------------------------ animation
  const swing = (node, deg, ms) => once(node, rot(0, deg, -deg * 0.7, deg * 0.45, -deg * 0.2, 0), ms);
  const leafFall = (x, y, i) => {
    const l = el('path', { d: 'M-8,0 C-4,-7 4,-7 9,0 C4,6 -4,6 -8,0Z', fill: i % 2 ? K.leafLt : K.leaf, stroke: INK, 'stroke-width': 1.6 }, fx);
    tween(l, [
      { transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${x - 26 + i * 12}px,${y + 150}px) rotate(${200 + i * 40}deg)`, opacity: 1, offset: 0.8 },
      { transform: `translate(${x - 32 + i * 14}px,${y + 190}px) rotate(${260 + i * 40}deg)`, opacity: 0 },
    ], { duration: 900 + i * 110, easing: 'ease-in' }).then(() => l.remove());
  };
  const rustle = () => {
    once(canopy, [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-5px,3px)' }, { transform: 'translate(4px,-2px)' }, { transform: 'translate(-2px,1px)' }, { transform: 'translate(0px,0px)' }], 420);
    [0, 1, 2, 3].forEach(i => leafFall(640 + i * 46, 214 + (i % 2) * 10, i));
  };
  const ropeLen = { a: n => BASKET.y(n) - 56 - PULLEY_Y, b: n => HANDLE.y(n) - 23 - PULLEY_Y };
  // one pull: the handle comes down, the ropes run over the pulleys and the basket goes up
  const lift = async (from, to) => {
    const dy = BASKET.y(from) - BASKET.y(to), o = { easing: 'cubic-bezier(.3,1.3,.5,1)' }, ms = 440;
    once(basketTw, [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0px)' }], ms, o);
    once(ropeA.tw, [{ transform: `scaleY(${ropeLen.a(from) / ropeLen.a(to)})` }, { transform: 'scaleY(1)' }], ms, o);
    once(handleTw, [{ transform: `translateY(${-dy}px)` }, { transform: 'translateY(0px)' }], ms, o);
    once(ropeB.tw, [{ transform: `scaleY(${ropeLen.b(from) / ropeLen.b(to)})` }, { transform: 'scaleY(1)' }], ms, o);
    wheels.forEach(w => once(w, rot(0, 540), ms, o));
    await wait(ms - 60);
    swing(basket, 7, 700);
  };
  const tug = async () => {
    once(handleTw, [{ transform: 'translateY(0px)' }, { transform: 'translateY(14px)' }, { transform: 'translateY(0px)' }], 300);
    once(ropeB.tw, [{ transform: 'scaleY(1)' }, { transform: `scaleY(${1 + 14 / ropeLen.b(drawn)})` }, { transform: 'scaleY(1)' }], 300);
    once(basketTw, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-7px)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0px)' }], 320);
    swing(basket, 4, 600);
    await wait(300);
  };
  let drawn = null;       // the basket height on screen
  let pending = null;     // a lift that sync has shown but the rope has not yet animated

  return {
    parts,
    destroy() { loops.forEach(a => a.cancel()); held.forEach(a => a.cancel()); },
    sync(s) {
      const n = level(s), down = !!s.flags.cardDown, got = s.notebook.includes('song-a');
      if (n !== drawn) { pending = drawn == null ? null : { from: drawn, at: performance.now() }; drawn = n; }
      basketPos.setAttribute('transform', `translate(${BASKET.x} ${BASKET.y(n)})`);
      ropeA.st.setAttribute('transform', `scale(1 ${ropeLen.a(n) / 100})`);
      handlePos.setAttribute('transform', `translate(${HANDLE.x} ${HANDLE.y(n)})`);
      ropeB.st.setAttribute('transform', `scale(1 ${ropeLen.b(n) / 100})`);
      // the giraffe: by the fence on the left, or at the tree with her head in the leaves
      held.splice(0).forEach(a => a.cancel());
      girPos.setAttribute('transform', `translate(${down ? GIRAFFE.tree : GIRAFFE.left} ${GIRAFFE.ground})`);
      neckPose.setAttribute('transform', `rotate(${down ? NECK.tree : NECK.left} 58 -172)`);
      headPose.setAttribute('transform', down ? `rotate(${HEAD_TILT} 0 8)` : '');
      chew.classList.toggle('nod', down);
      munch.style.display = down ? '' : 'none';
      // the card: in the tree, on the grass, or in the Notebook
      cardHigh.style.display = !down && !got ? '' : 'none';
      cardLow.style.display = down && !got ? '' : 'none';
      party.style.display = s.ended ? '' : 'none';
    },
    react: {
      // the bird hops and flutters
      bird: async () => {
        once(birdHop, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-34px)' }, { transform: 'translateY(0px)' }, { transform: 'translateY(-15px)' }, { transform: 'translateY(0px)' }], 720);
        once(wing, rot(0, -70, 10, -70, 10, -60, 0), 720);
        await wait(460);
      },
      // the binoculars swivel one way, then the other
      binoculars: async () => {
        once(binoHead, rot(0, -16, 14, -6, 0), 800);
        await wait(480);
      },
      // the meerkat pops right up, looks about and drops back
      meerkat: async () => {
        once(mkPop, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-52px)', offset: 0.12 }, { transform: 'translateY(-46px)', offset: 0.18 }, { transform: 'translateY(-46px)', offset: 0.86 }, { transform: 'translateY(0px)' }], 1500);
        once(mkHead, [{ transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(0deg)', offset: 0.2 }, { transform: 'rotate(-14deg)', offset: 0.34 }, { transform: 'rotate(-14deg)', offset: 0.46 }, { transform: 'rotate(14deg)', offset: 0.62 }, { transform: 'rotate(14deg)', offset: 0.74 }, { transform: 'rotate(0deg)', offset: 0.84 }, { transform: 'rotate(0deg)', offset: 1 }], 1500);
        await wait(520);
      },
      // the giraffe wiggles her ears and bends her neck down a little
      giraffe: async () => {
        ears.forEach((e, i) => once(e, rot(0, i ? 24 : -24, i ? -10 : 10, i ? 20 : -20, i ? -8 : 8, 0), 620));
        once(neckTw, rot(0, 9, 9, 0), 760);
        once(headTw, rot(0, 7, 0), 760);
        await wait(520);
      },
      basket: async () => {
        swing(basket, 11, 900);
        await wait(460);
      },
      rope: async () => {
        const p = pending;
        pending = null;
        if (p && performance.now() - p.at < 600) await lift(p.from, drawn); else await tug();
      },
      // about 1.2 s: she strides across to the tree, stretches up and bumps the branch
      'giraffe-walk': async () => {
        const ms = 900, step = 300;
        // these keep their last frame; the next sync puts her at the tree and cancels them
        const hold = (node, frames) => { if (node.animate) held.push(node.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'forwards' })); };
        legs.forEach((l, i) => once(l, rot(0, i % 3 ? 16 : -16, 0, i % 3 ? -16 : 16, 0), step, { iterations: 3, easing: 'linear' }));
        once(girHop, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-7px)' }, { transform: 'translateY(0px)' }], step / 2, { iterations: 6 });
        hold(girWalk, [{ transform: 'translateX(0px)' }, { transform: `translateX(${GIRAFFE.tree - GIRAFFE.left}px)` }]);
        hold(neckTw, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(9deg)', offset: 0.2 }, { transform: 'rotate(9deg)', offset: 0.8 }, { transform: `rotate(${NECK.tree - NECK.left}deg)` }]);
        hold(headTw, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: 0.7 }, { transform: `rotate(${HEAD_TILT}deg)` }]);
        await wait(ms);
        once(neckUp, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-20px)', offset: 0.4 }, { transform: 'translateY(0px)' }], 280, { easing: 'ease-out' });
        await wait(110);
        rustle();
        swing(basket, 6, 700);
        once(cardFlap, rot(0, -16, 12, -10, 0), 300);
        await wait(170);
      },
      // about 0.8 s: the card flutters down in zigzags and lands on the grass
      'card-fall': async () => {
        const e = 'ease-in-out';
        await once(cardFly, [
          { transform: 'translate(19px,-458px) rotate(-20deg)', easing: e },
          { transform: 'translate(-36px,-366px) rotate(-30deg)', easing: e },
          { transform: 'translate(34px,-268px) rotate(26deg)', easing: e },
          { transform: 'translate(-30px,-166px) rotate(-24deg)', easing: e },
          { transform: 'translate(22px,-72px) rotate(18deg)', easing: e },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ], 820, { easing: 'linear' });
        once(cardFly, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0px)' }], 200);
      },
      // too high to reach: it flaps on its branch
      'card-high': async () => {
        once(cardFlap, rot(0, -18, 14, -12, 8, 0), 620);
        leafFall(736, 196, 1);
        await wait(460);
      },
    },
  };
}
