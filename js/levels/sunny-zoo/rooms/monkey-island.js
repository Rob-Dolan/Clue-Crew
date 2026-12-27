// Monkey Island: a monkey holds the second half of the Song Card and wants a banana.
// Shake the banana tree, take the banana, give it to the monkey.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, shadow, mix, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { stickerTap, takeCard, takeItem } from '../common.js';
import { ZOO, sky, hills, tree, bush, bunting, windLeaves, tufts, flower, signpost } from '../scenery.js';

const ID = 'monkey-island';
const H = T.hints[ID];

// The shape of the picture, shared by the art and by the test for open water:
// the near bank's edge (left to right) and the island's oval.
const EDGE = [[-30, 476], [90, 490], [210, 518], [330, 546], [440, 563], [540, 570], [620, 582], [740, 606], [880, 646], [1054, 682]];
const bankY = x => {
  for (let i = 1; i < EDGE.length; i++) {
    if (x <= EDGE[i][0]) { const [x0, y0] = EDGE[i - 1], [x1, y1] = EDGE[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  }
  return 700;
};
/** True where the moat's water is drawn (pad keeps a margin from the banks and the island). */
const onWater = (pt, pad = 0) => pt.y > 296 + pad * 0.3 && pt.y < bankY(pt.x) - 12 - pad * 0.4
  && ((pt.x - 566) / (298 + pad)) ** 2 + ((pt.y - 416) / (82 + pad * 0.5)) ** 2 > 1;

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#3fb8a0',
  wind: 0.5,

  objects: [
    { id: 'ducks', label: 'ducks', box: [668, 498, 176, 92], fun: true, sound: 'splash', tap: g => g.react('ducks') },
    { id: 'boat', label: 'little boat', box: [856, 394, 136, 120], fun: true, sound: 'boing', tap: g => g.react('boat') },
    {
      id: 'swinger', label: 'monkey on\nthe swing', box: [654, 172, 138, 214], fun: true, sound: 'chatter',
      tap: stickerTap('sticker-monkey', 'swinger'),
    },
    {
      id: 'tree', label: 'banana tree', box: [44, 120, 262, 484],
      // three shakes: a leaf, a coconut, then a banana
      tap: async g => {
        const n = g.flags.shakes || 0;
        if (n >= 3) { g.sfx.fun('flutter'); return g.react('tree'); }
        g.sfx.fun(['flutter', 'thud', 'boing'][n]);
        g.flags.shakes = n + 1;
        if (n === 2) g.flags.bananaDown = true;
        g.commit();
        await g.react(['tree-leaf', 'tree-coconut', 'tree-banana'][n]);
      },
    },
    {
      id: 'banana', label: 'banana', box: [248, 566, 104, 80],
      show: s => !!s.flags.bananaDown && !s.flags.bananaTaken,
      tap: takeItem('banana', 'banana', 'bananaTaken'),
    },
    {
      id: 'monkey', box: [440, 240, 160, 196], mouth: [520, 262],
      label: s => s.flags.monkeyFed ? 'happy monkey\n(banana)' : 'monkey\n(has half a card)',
      tap: async g => {
        g.sfx.fun('chatter');
        if (g.flags.monkeyFed) return g.react('monkey', 'wobble', 700);
        g.think('monkey', b => { g.icon(b, 'banana', -22, 4, 0.8); g.icon(b, 'heart', 36, -8, 0.6); });
        await g.react('monkey');
      },
      use: {
        // The monkey takes the banana and throws the card over the water.
        banana: async g => {
          g.spend('banana');
          g.sfx.fun('chatter');
          g.set('monkeyFed');
          await g.react('monkey-throw');
        },
      },
    },
    {
      id: 'card', label: 'half of the\nSong Card', box: [410, 572, 120, 80],
      show: s => !!s.flags.monkeyFed && !s.notebook.includes('song-b'),
      tap: takeCard('song-b', 'card'),
    },
  ],

  bgSound: 'splash',
  bgTap: (g, pt) => { if (onWater(pt)) g.rings(pt); },

  hint(s) {
    if (s.notebook.includes('song-b')) return null;
    if (s.flags.monkeyFed) return { id: 'take', nudge: H.take, sparkle: 'card' };
    if (s.bag.banana) return { id: 'give', nudge: H.give[0], clear: H.give[1], sparkle: ['item:banana', 'monkey'] };
    if (s.flags.bananaDown) return { id: 'banana', nudge: H.banana, sparkle: 'banana' };
    return { id: 'tree', nudge: H.tree[0], clear: H.tree[1], sparkle: 'tree' };
  },

  art,
};

// ============================================================================
// Art. A bright, windy morning. One-point perspective, vanishing point (512, 250):
// the mown stripes of the near bank run to it, and ripples, trees and the far
// fence shrink and pale towards it.
// ============================================================================

const K = {
  w1: '#c9eef6', w2: '#9fe0ef', w3: '#74cfe9', w4: '#4fb9e2', w5: '#369fd6', wDeep: '#2580bd',
  sand: '#f2cd72', sandLt: '#f9eab2', sandDk: '#cc9f4e',
  rock: '#9aa5c0',
  fur: '#a5673a', furLt: '#c4844f', furDk: '#7f4a26', face: '#f3d2a4',
  banana: '#ffd23f', bananaDk: '#f0a31e', nut: '#8a5a3c', leafOld: '#b2d456',
  paper: '#fffdf2', red: '#e9483f', white: '#ffffff',
  tyre: '#3a3566', tyreLt: '#6a67a0', rope: '#f3e2b0',
  beak: '#ff9a3c', duckling: '#ffd95a', lily: '#ff8ac8',
};

const VP = { x: 512, y: 250 };
const f = v => v.toFixed(1);
/** A smooth curve through points (Catmull-Rom, as cubic Béziers). */
const smooth = pts => {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]},${p2[1]}`;
  }
  return d;
};

function art(game, layer) {
  // five depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const bank = game.depth('far-bank', 4);
  const mid = game.depth('middle-stage', 7);
  const near = game.depth('near-bank', 9.5);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, near);
  const parts = {};
  const loops = [];
  const loop = (node, frames, ms, delay = 0) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, delay, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' })); };
  const show = (n, on) => { n.style.display = on ? '' : 'none'; };
  const rot = (...a) => a.map(d => ({ transform: `rotate(${d}deg)` }));
  const THIN = { 'stroke-width': 2 };

  // ------------------------------------------------------- far: sky and hills
  sky(far, 256, { sun: [946, 150], clouds: [[150, 150, 0.9], [352, 112, 0.6], [690, 122, 0.75]] });
  hills(far, 236, ZOO.hillFar, 46, 1);
  hills(far, 250, ZOO.hillMid, 30, 2);

  // ----------------------------------------- the far bank, across the water
  hills(bank, 266, ZOO.hillNear, 20, 3);
  el('rect', { x: -30, y: 266, width: 1084, height: 40, fill: mix(ZOO.grass, ZOO.hillNear, 0.5) }, bank);
  el('rect', { x: -30, y: 266, width: 1084, height: 5, fill: ZOO.grassLt, opacity: 0.55 }, bank);
  const pale = { far: true, leaf: distant(ZOO.leaf, 0.22), leafLt: distant(ZOO.leafLt, 0.18), leafDk: distant(ZOO.leafDk, 0.22) };
  [[356, 276, 0.5], [694, 274, 0.46], [876, 280, 0.62], [1018, 274, 0.5]].forEach(([x, y, s]) => tree(bank, x, y, s, pale));
  [[244, 288, 0.5], [470, 286, 0.44], [584, 288, 0.5], [786, 288, 0.46]].forEach(([x, y, s]) => bush(bank, x, y, s, pale));
  signpost(game, bank, 950, 292, 'room:monkey-island', 0.52);
  // a low visitors' fence along the far shore
  let rail = 'M-30,276 H1054 M-30,285 H1054';
  for (let x = -18; x < 1054; x += 46) rail += `M${x},292 V270`;
  Ln(bank, rail, INK, 5, { opacity: 0.55 }); Ln(bank, rail, distant(ZOO.woodLt, 0.15), 2.5);

  // ------------------------------------------------------------ the moat
  // stepped blue bands, pale far away and deeper close to
  const band = (y, step, amp, fill) => {
    let d = `M-30,${y}`;
    for (let x = -30; x < 1054; x += step) d += `q${step / 4},${-amp} ${step / 2},0t${step / 2},0`;
    el('path', { d: d + 'V730H-30Z', fill }, mid);
  };
  el('rect', { x: -30, y: 288, width: 1084, height: 30, fill: K.w1 }, mid);
  band(306, 24, 2, K.w2); band(332, 32, 3, K.w3); band(382, 44, 4, K.w4); band(462, 60, 5, K.w5);
  // the far shore's shadow, and reeds along it
  el('rect', { x: -30, y: 288, width: 1084, height: 5, fill: K.wDeep, opacity: 0.35 }, mid);
  Ln(el('g', { class: 'grass' }, mid), 'M22,292 v-13 M30,292 v-18 M38,292 v-11 M214,292 v-12 M222,292 v-17 M628,292 v-12 M636,292 v-16 M644,292 v-10 M842,292 v-14 M850,292 v-10', ZOO.leafDk, 3);
  // ripples: short and close together far away, long and wide apart near the bank
  const rip = ['', '', ''];
  [[312, 0], [326, 1], [346, 2], [372, 0], [404, 1], [444, 2], [492, 0], [530, 1], [566, 2], [604, 0], [640, 1]].forEach(([y, k], r) => {
    const s = (y - VP.y) / 300, w = 14 + 40 * s;
    for (let i = 0; i < 6; i++) {
      const x = -20 + ((i * 197 + r * 131) % 1060);
      if (!onWater({ x: x + w / 2, y }, 26)) continue;
      rip[(k + i) % 3] += `M${f(x)},${y}q${f(w / 4)},${f(-2 - 4 * s)} ${f(w / 2)},0t${f(w / 2)},0`;
    }
  });
  rip.forEach((d, i) => Ln(mid, d, K.white, 3, { class: 'ln shimmer', style: `--dl:${-i * 1.1}s` }));
  // lily pads drifting on the quiet side
  const pads = el('g', { class: 'swim', style: '--sx:10px;--sy:2px;--t:9s' }, mid);
  [[60, 420, 27], [104, 456, 17], [246, 452, 21]].forEach(([x, y, r]) => {
    el('path', { d: `M${x + r * 0.2},${y} L${f(x + r * 0.94)},${f(y - r * 0.15)} A${r},${f(r * 0.42)} 0 1,0 ${f(x + r * 0.94)},${f(y + r * 0.15)}Z`, fill: ZOO.leaf, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, pads);
    el('path', { d: `M${x - r * 0.7},${y - r * 0.1} q${r * 0.3},${-r * 0.2} ${r * 0.7},${-r * 0.2}`, stroke: ZOO.leafLt, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }, pads);
  });
  P(pads, 'M40,418 C32,408 36,400 42,402 C44,396 54,396 56,402 C62,400 66,408 58,418Z', K.lily, THIN);
  const frog = el('g', { class: 'breathe' }, pads);
  P(frog, 'M233,450 C231,440 238,434 245,435 C252,434 259,440 257,450 C252,454 238,454 233,450Z', ZOO.grassLt, THIN);
  C(frog, 239, 435, 4.2, ZOO.grassLt, THIN); C(frog, 251, 435, 4.2, ZOO.grassLt, THIN);
  Ln(frog, 'M239,435 h0.1 M251,435 h0.1', INK, 3.4); Ln(frog, 'M241,445 Q245,448 249,445', INK, 2);
  const fish = el('g', { opacity: 0 }, mid);
  P(fish, 'M-13,0 C-7,-9 6,-8 12,-1 L21,-8 V8 L12,1 C6,8 -7,9 -13,0Z', '#ff9a3c', THIN);
  C(fish, -7, -2, 1.8, INK, NO);
  if (fish.animate) loops.push(fish.animate([
    { transform: 'translate(118px,388px) rotate(50deg)', opacity: 0, offset: 0 },
    { transform: 'translate(118px,388px) rotate(50deg)', opacity: 0, offset: 0.855 },
    { transform: 'translate(118px,388px) rotate(50deg)', opacity: 1, offset: 0.86, easing: 'ease-out' },
    { transform: 'translate(90px,346px) rotate(0deg)', opacity: 1, offset: 0.93, easing: 'ease-in' },
    { transform: 'translate(60px,390px) rotate(-55deg)', opacity: 1, offset: 0.995 },
    { transform: 'translate(60px,390px) rotate(-55deg)', opacity: 0, offset: 1 },
  ], { duration: 6400, iterations: Infinity, delay: 1500 }));

  // ---------------------------------------------------------- the island
  el('ellipse', { cx: 566, cy: 486, rx: 304, ry: 26, fill: K.wDeep, opacity: 0.42 }, mid);
  P(mid, 'M274,424 C270,372 410,338 566,338 C722,338 862,372 858,424 C854,468 722,494 566,494 C410,494 278,468 274,424Z', K.sand);
  patch(mid, 'M276,438 C300,470 420,484 566,484 C712,484 832,470 856,438 C846,474 722,494 566,494 C410,494 286,474 276,438Z', K.sandDk, 0.85);
  patch(mid, 'M284,410 C300,372 420,346 566,346 C420,356 320,384 284,410Z', K.sandLt);
  Ln(mid, 'M282,456 C330,484 440,497 566,497 C692,497 802,484 850,456', K.white, 3, { class: 'ln shimmer', style: 'animation-duration:2.4s' });
  // the grass on top
  P(mid, 'M300,404 C304,364 424,346 566,346 C708,346 832,364 832,404 C832,436 716,458 566,458 C416,458 300,436 300,404Z', ZOO.grass, { stroke: ZOO.grassDeep });
  patch(mid, 'M332,382 C384,358 470,351 566,351 C662,351 748,358 800,382 C740,368 660,362 566,362 C472,362 392,368 332,382Z', ZOO.grassLt);
  patch(mid, 'M304,416 C330,440 440,453 566,453 C692,453 802,440 828,416 C822,442 708,456 566,456 C424,456 310,442 304,416Z', ZOO.grassDk, 0.7);
  // rocks on the sand
  [[330, 462, 1], [768, 474, 0.8], [806, 462, 1.1]].forEach(([x, y, s]) => {
    const r = G(mid, x, y, s);
    P(r, 'M-17,4 C-19,-8 -8,-13 2,-12 C12,-12 19,-5 17,5 C13,11 -12,12 -17,4Z', K.rock, THIN);
    patch(r, 'M-11,-3 C-8,-9 0,-10 6,-9 C0,-8 -6,-5 -9,0Z', mix(K.rock, K.white, 0.5));
  });
  bush(mid, 338, 416, 0.56, { flowers: K.lily });
  tufts(mid, [[376, 438, 0.9], [640, 446, 0.9], [770, 418, 0.8]]);
  el('ellipse', { cx: 668, cy: 449, rx: 14, ry: 4, fill: '#141038', opacity: 0.22 }, mid);
  C(mid, 668, 436, 12, K.red, THIN);
  patch(mid, 'M668,424 C676,430 676,442 668,448 C661,442 661,430 668,424Z', K.paper);
  // the peel he drops once he has eaten (never there before: nothing banana-like lies about)
  const peel = P(mid, 'M0,-2 C-10,-8 -16,-2 -18,5 C-10,2 -6,4 -2,4 C-2,10 2,14 8,14 C6,8 6,4 4,2 C10,2 16,-2 16,-8 C10,-6 4,-6 0,-2Z', K.banana, { ...THIN, transform: 'translate(452 444)' });

  // ---- the climbing frame ----------------------------------------------------
  const frame = el('g', null, mid);
  shadow(frame, 530, 404, 150, 12);
  // back posts and rail
  R(frame, 448, 172, 10, 208, ZOO.woodDk, THIN); R(frame, 606, 172, 10, 208, ZOO.woodDk, THIN);
  Ln(frame, 'M452,186 H612', INK, 7); Ln(frame, 'M452,186 H612', ZOO.wood, 3.5);
  // the ladder up the left side
  const ladder = 'M386,406 L420,216 M408,408 L442,218 M391,378 H413 M396,350 H418 M401,322 H423 M406,294 H428 M411,266 H433 M416,238 H438';
  Ln(frame, ladder, INK, 8); Ln(frame, ladder, ZOO.woodLt, 4);
  // the platform
  P(frame, 'M410,214 L440,202 H622 L650,214Z', ZOO.woodLt);
  // the beam that carries the tyre swing, on its own post
  R(frame, 800, 166, 14, 246, ZOO.wood, { rx: 3 });
  patch(frame, 'M803,170 h4 v238 h-4Z', ZOO.woodLt);
  Ln(frame, 'M800,216 L772,182', INK, 9); Ln(frame, 'M800,216 L772,182', ZOO.wood, 5);
  R(frame, 640, 170, 182, 13, ZOO.wood, { rx: 4 });
  patch(frame, 'M644,172 h174 v4 h-174Z', ZOO.woodLt);
  // front posts
  [424, 636].forEach(x => {
    R(frame, x - 8, 160, 16, 244, ZOO.wood, { rx: 3 });
    patch(frame, `M${x - 5},164 h4 v236 h-4Z`, ZOO.woodLt);
    patch(frame, `M${x + 3},164 h4 v236 h-4Z`, ZOO.woodDk, 0.6);
  });
  R(frame, 404, 214, 252, 16, ZOO.wood, { rx: 4 });
  patch(frame, 'M408,216 h244 v4 h-244Z', ZOO.woodLt);
  Ln(frame, 'M466,216 v12 M530,216 v12 M594,216 v12', ZOO.woodDk, 2);
  // a striped roof with a flag that flaps in the wind
  P(frame, 'M390,168 L530,112 L670,168Z', K.red);
  patch(frame, 'M430,152 L470,136 V168 H430Z M510,120 L530,112 L550,120 V168 H510Z M590,136 L630,152 V168 H590Z', K.paper);
  Ln(frame, 'M390,168 L530,112 L670,168Z', INK, 3);
  Ln(frame, 'M530,112 V92', INK, 3.5);
  const flag = el('g', { style: 'transform-origin:530px 100px' }, frame);
  P(flag, 'M530,93 L560,100 L530,108Z', K.banana, THIN);
  loop(flag, [{ transform: 'scaleX(1) skewY(-6deg)' }, { transform: 'scaleX(0.72) skewY(8deg)' }], 420);
  // a climbing rope with a ring, swaying under the platform
  const ring = el('g', { class: 'sway', style: 'animation-duration:3.2s' }, frame);
  Ln(ring, 'M600,230 V300', INK, 6); Ln(ring, 'M600,230 V300', K.rope, 3);
  C(ring, 600, 314, 13, 'none', { stroke: INK, 'stroke-width': 8, class: 'ln' }); C(ring, 600, 314, 13, 'none', { stroke: K.banana, 'stroke-width': 3.5, class: 'ln' });

  // ---- monkeys ---------------------------------------------------------------
  // a toy monkey's head around (0, -10): round ears, a pale face, dot eyes, rosy cheeks
  const monkeyHead = g => {
    for (const sx of [-1, 1]) { C(g, sx * 29, -10, 11, K.fur); C(g, sx * 29, -10, 5.5, K.face, NO); }
    C(g, 0, -10, 27, K.fur);
    patch(g, 'M-20,-24 C-12,-35 6,-36 14,-31 C2,-32 -10,-30 -20,-24Z', K.furLt);
    P(g, 'M-20,-12 C-20,-24 -6,-26 0,-18 C6,-26 20,-24 20,-12 C22,6 12,14 0,14 C-12,14 -22,6 -20,-12Z', K.face, THIN);
    for (const sx of [-1, 1]) E(g, sx * 15, 2, 6.5, 4.5, '#ff8f85', { stroke: 'none', opacity: 0.65 });
    const eyes = el('g', { class: 'blink' }, g);
    for (const x of [-9, 9]) { E(eyes, x, -10, 4.2, 6, INK, NO); C(eyes, x + 1.3, -12.5, 1.7, K.white, NO); }
    const happy = Ln(g, 'M-14,-8 Q-9,-15 -4,-8 M4,-8 Q9,-15 14,-8', INK, 2.8);
    Ln(g, 'M-2.5,-1 h0.1 M2.5,-1 h0.1', INK, 3);
    const smile = Ln(g, 'M-7,4 Q0,11 7,4', INK, 2.8);
    const open = E(g, 0, 7, 5.5, 4.5, '#8a2f45', { ...THIN, style: 'transform-box:fill-box;transform-origin:center' });
    Ln(g, 'M-3,-36 Q0,-44 3,-36', INK, 2.6);
    show(happy, false); show(open, false);
    return { eyes, happy, smile, open };
  };
  // half of the torn Song Card, around (0, 0): cream paper, ragged left edge, three coloured notes
  const songCard = g => {
    P(g, 'M-22,-20 H26 Q30,-20 30,-16 V16 Q30,20 26,20 H-24 L-30,13 L-23,7 L-31,0 L-23,-7 L-29,-14Z', K.paper);
    Ln(g, 'M-17,-8 H24 M-17,0 H24 M-17,8 H24', '#d9d2bb', 1.5);
    [['#49b86b', -9], ['#e9483f', 5], ['#a86cf0', 19]].forEach(([c, x]) => C(g, x, 0, 5.6, c, THIN));
    return g;
  };

  // the cheeky monkey with the card
  shadow(mid, 520, 424, 36, 8);
  const monkey = G(mid, 520, 364, 1.3);
  const hop = el('g', null, monkey);
  const tail = 'M14,38 C42,44 50,18 36,10 C27,6 22,17 30,21';
  Ln(hop, tail, INK, 9); Ln(hop, tail, K.fur, 5);
  E(hop, -11, 46, 10, 6.5, K.furDk); E(hop, 11, 46, 10, 6.5, K.furDk);
  E(hop, 0, 30, 19, 18, K.fur); E(hop, 0, 33, 11, 12, K.face, NO);
  const headG = el('g', null, hop);
  const face = monkeyHead(headG);
  // arms up, holding the card high
  const hold = el('g', { style: 'transform-origin:0px 20px' }, hop);
  const armsUp = 'M-15,21 C-44,18 -52,-22 -31,-57 M15,21 C44,18 52,-22 31,-57';
  Ln(hold, armsUp, INK, 10); Ln(hold, armsUp, K.fur, 5.6);
  songCard(el('g', { class: 'grass', style: 'animation-duration:1.6s' }, G(hold, 0, -66)));
  C(hold, -30, -58, 6.5, K.face, THIN); C(hold, 30, -58, 6.5, K.face, THIN);
  // sitting happily with the banana
  const eat = el('g', null, hop);
  E(eat, -14, 47, 9.5, 6.5, K.face, THIN); E(eat, 14, 47, 9.5, 6.5, K.face, THIN);
  const armsEat = 'M-15,21 C-32,24 -34,38 -23,42 M15,21 C30,18 37,25 28,31';
  Ln(eat, armsEat, INK, 10); Ln(eat, armsEat, K.fur, 5.6);
  C(eat, -22, 42, 6.5, K.face, THIN);
  const munch = el('g', { style: 'transform-origin:26px 30px' }, eat);
  P(munch, 'M20,13 C27,8 35,10 38,17 C32,15 27,17 23,20Z', K.banana, THIN);
  P(munch, 'M12,23 C7,28 8,36 14,40 C13,34 15,30 18,27Z', K.banana, THIN);
  P(munch, 'M3,5 C6,2 9,3 10,5 L21,15 L12,24 L2,12 C1,10 1,7 3,5Z', '#fff3c4', THIN);
  P(munch, 'M20.6,14.4 L31,26 C33,30 28,35 24,33.5 L11.4,23.6Z', K.banana, THIN);
  C(munch, 26, 30, 6.5, K.face, THIN);
  loop(munch, rot(-4, 5), 380);
  parts.monkey = hop;

  // the monkey in the tyre swing
  const swing = el('g', { style: 'transform-origin:722px 176px' }, mid);
  const kick = el('g', { style: 'transform-origin:722px 176px' }, swing);
  Ln(kick, 'M722,180 V280', INK, 7); Ln(kick, 'M722,180 V280', K.rope, 3.5);
  const sw = G(kick, 722, 322);
  const swTail = 'M8,40 C4,62 26,66 24,50';
  Ln(sw, swTail, INK, 9); Ln(sw, swTail, K.fur, 5);
  E(sw, 0, 30, 17, 19, K.fur);
  E(sw, -13, 53, 8, 6, K.furDk); E(sw, 13, 53, 8, 6, K.furDk);
  C(sw, 0, 0, 37, 'none', { stroke: INK, 'stroke-width': 23, class: 'ln' });
  C(sw, 0, 0, 37, 'none', { stroke: K.tyre, 'stroke-width': 17, class: 'ln' });
  Ln(sw, 'M-33,-18 A37,37 0 0,1 -10,-36', K.tyreLt, 5);
  Ln(sw, 'M-37,0 h-8 M37,0 h8 M0,37 v8 M-26,26 l-6,6 M26,26 l6,6', K.tyreLt, 3);
  const swFace = monkeyHead(el('g', null, G(sw, 0, 4, 0.84)));
  C(sw, -27, 22, 6, K.face, THIN); C(sw, 27, 22, 6, K.face, THIN);
  loop(swing, rot(-4, 4), 1700);
  parts.swinger = kick;

  // ---- the ducks ----------------------------------------------------------------
  const duckAt = (x, y, s, body, shade) => {
    const dive = el('g', null, G(mid, x, y, s));
    const d = el('g', { class: 'bob', style: `animation-duration:${2 + (x % 5) * 0.2}s;animation-delay:${-(x % 7) * 0.3}s` }, dive);
    P(d, 'M-20,0 C-20,-10 -6,-12 4,-8 L23,-15 C23,-4 20,8 6,10 C-8,12 -20,10 -20,0Z', body);
    patch(d, 'M-5,-1 C1,-7 12,-6 15,-1 C9,4 1,4 -5,-1Z', shade);
    C(d, -14, -14, 11, body);
    P(d, 'M-23,-17 L-35,-12 L-23,-8Z', K.beak, THIN);
    C(d, -17, -16, 2.4, INK, NO);
    E(d, -11, -10, 3.4, 2.4, '#ff8f85', { stroke: 'none', opacity: 0.7 });
    Ln(G(mid, x, y, s), 'M-28,10 q6,-4 12,0 t12,0 t12,0 t12,0', K.white, 2.5, { class: 'ln shimmer' });
    return dive;
  };
  const ducks = [duckAt(718, 546, 1.15, K.white, '#dceefa'), duckAt(778, 568, 0.82, K.duckling, K.bananaDk), duckAt(828, 540, 0.82, K.duckling, K.bananaDk)];

  // ---- the little boat, tied to its post --------------------------------------------
  R(mid, 984, 446, 14, 78, ZOO.wood, { rx: 4 });
  patch(mid, 'M987,462 h8 v12 h-8Z M987,490 h8 v12 h-8Z', K.red);
  Ln(mid, 'M978,524 q6,-4 13,0 t13,0', K.white, 2.5);
  Ln(mid, 'M986,458 Q980,486 974,474', INK, 5); Ln(mid, 'M986,458 Q980,486 974,474', K.rope, 2.5);
  el('ellipse', { cx: 920, cy: 504, rx: 60, ry: 7, fill: K.wDeep, opacity: 0.45 }, mid);
  const boat = el('g', null, G(mid, 920, 480));
  Ln(boat, 'M-4,-6 V-82', INK, 6); Ln(boat, 'M-4,-6 V-82', ZOO.woodLt, 3);
  const sail = el('g', { style: 'transform-origin:0px -40px' }, boat);
  P(sail, 'M2,-78 C22,-62 38,-40 44,-16 H2Z', K.paper);
  patch(sail, 'M2,-52 C14,-50 26,-44 34,-38 C37,-32 39,-28 41,-24 C28,-32 14,-36 2,-37Z', K.red);
  loop(sail, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.88)' }], 900);
  const pennant = el('g', { style: 'transform-origin:-4px -80px' }, boat);
  P(pennant, 'M-4,-86 L-26,-80 L-4,-74Z', K.banana, THIN);
  loop(pennant, [{ transform: 'scaleX(1) skewY(6deg)' }, { transform: 'scaleX(0.7) skewY(-8deg)' }], 380);
  P(boat, 'M-56,-8 H56 C52,12 38,22 22,22 H-26 C-42,22 -52,10 -56,-8Z', K.red);
  patch(boat, 'M-55,-6 H55 C54,-2 53,1 52,3 H-52 C-53,1 -54,-2 -55,-6Z', K.paper);
  patch(boat, 'M-48,8 C-40,18 -30,20 -24,20 H22 C36,20 48,12 52,3 C44,10 34,13 22,13 H-26 C-36,13 -44,11 -48,8Z', '#b02a3a', 0.7);
  Ln(G(mid, 920, 480), 'M-62,22 q8,-5 16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0', K.white, 2.5, { class: 'ln shimmer', style: '--dl:-1s' });
  parts.boat = boat;
  const midParty = el('g', null, mid);

  // --------------------------------------------------------------- the near bank
  const edge = smooth(EDGE);
  el('path', { d: edge + 'V800H-30Z' }, el('clipPath', { id: 'mi-bank' }, defs));
  el('path', { d: edge + 'V800H-30Z', fill: K.wDeep, opacity: 0.4, transform: 'translate(0 -16)' }, near);
  el('path', { d: edge + 'V800H-30Z', fill: K.sand, transform: 'translate(0 -9)' }, near);
  Ln(near, edge, K.white, 3, { transform: 'translate(0 -10)', class: 'ln shimmer', style: 'animation-duration:2.8s' });
  el('path', { d: edge + 'V800H-30Z', fill: ZOO.grass, stroke: ZOO.grassDeep, 'stroke-width': 3 }, near);
  // mown stripes that run to the vanishing point
  let stripes = '';
  for (let i = -7; i <= 7; i++) stripes += `M${VP.x},${VP.y}L${VP.x + i * 180 - 46},800L${VP.x + i * 180 + 46},800Z`;
  el('path', { d: stripes, fill: ZOO.grassLt, opacity: 0.5, 'clip-path': 'url(#mi-bank)' }, near);
  tufts(near, [[44, 540, 1], [352, 600, 0.9], [568, 622, 1], [662, 644, 1.1], [396, 652, 1.1]]);
  flower(near, 382, 600, K.lily, 0.9); flower(near, 728, 656, K.white, 1); flower(near, 556, 606, '#ffc93c', 0.9);
  const fly = el('g', null, near);
  const wings = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, fly);
  P(wings, 'M0,0 C-12,-14 -22,-6 -16,2 C-22,8 -10,14 0,2 C10,14 22,8 16,2 C22,-6 12,-14 0,0Z', '#a86cf0', THIN);
  Ln(fly, 'M0,-4 V6', INK, 3);
  loop(wings, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.25)' }], 160);
  loop(fly, [{ transform: 'translate(640px,612px)' }, { transform: 'translate(700px,590px)', offset: 0.3 }, { transform: 'translate(760px,628px)', offset: 0.6 }, { transform: 'translate(820px,640px)' }], 5200);
  const nearParty = el('g', null, near);

  // ---- the banana tree ---------------------------------------------------------
  const TOP = [182, 238];
  const treeG = el('g', { style: 'transform-origin:156px 598px' }, near);
  shadow(treeG, 158, 600, 62, 11);
  P(treeG, 'M130,602 C138,586 142,520 146,440 C150,360 158,290 170,238 H196 C186,292 180,360 178,440 C176,520 178,586 186,602Z', ZOO.trunk);
  patch(treeG, 'M136,596 C142,580 147,520 151,440 C155,360 162,292 174,240 H180 C169,292 162,360 158,440 C154,520 150,580 146,598Z', ZOO.trunkLt);
  patch(treeG, 'M176,598 C170,584 168,520 170,440 C172,360 178,292 189,240 H196 C186,292 180,360 178,440 C176,520 178,586 185,600Z', ZOO.trunkDk, 0.7);
  let rings = '';
  [562, 514, 466, 418, 370, 324, 280].forEach(y => {
    const xl = y > 440 ? 146 - (y - 440) * 0.05 : 146 + (440 - y) * 0.118, xr = y > 440 ? 178 + (y - 440) * 0.02 : 178 + ((440 - y) / 202) ** 1.5 * 18;
    rings += `M${f(xl + 4)},${y}q${f((xr - xl) / 2 - 4)},8 ${f(xr - xl - 8)},0`;
  });
  Ln(treeG, rings, ZOO.trunkDk, 2.5);
  tufts(treeG, [[128, 604, 1], [182, 606, 0.9]]);
  const crown = el('g', { style: `transform-origin:${TOP[0]}px ${TOP[1]}px` }, treeG);
  const crownShake = el('g', { style: `transform-origin:${TOP[0]}px ${TOP[1]}px` }, crown);
  loop(crown, rot(-2, 2.4), 1900);
  // one broad banana leaf, from its stalk at (0, 0) out along +x, drooping at the tip
  const leafShape = (g, len, w, fill, rib) => {
    P(g, `M0,0 C${f(len * 0.28)},${-w} ${f(len * 0.74)},${f(-w * 0.7)} ${len},${f(w * 0.5)} C${f(len * 0.72)},${f(w * 1.0)} ${f(len * 0.3)},${f(w * 0.8)} 0,0Z`, fill);
    Ln(g, `M6,1 Q${f(len * 0.52)},${f(-w * 0.1)} ${f(len * 0.95)},${f(w * 0.46)} M${f(len * 0.36)},${f(-w * 0.62)} l7,9 M${f(len * 0.6)},${f(-w * 0.5)} l6,10 M${f(len * 0.48)},${f(w * 0.7)} l5,-9 M${f(len * 0.74)},${f(w * 0.66)} l3,-9`, rib, 2.2);
  };
  const frond = (ang, len, w, fill, rib, flip) => {
    const n = el('g', { transform: `translate(${TOP[0]} ${TOP[1]}) rotate(${ang})${flip ? ' scale(1 -1)' : ''}` }, crownShake);
    leafShape(n, len, w, fill, rib);
    return n;
  };
  const RIB = '#1f6a3a';
  frond(-140, 132, 27, ZOO.leafDk, RIB); frond(-64, 132, 27, ZOO.leafDk, RIB); frond(12, 130, 26, ZOO.leafDk, RIB);
  // the loose leaf that the first shake brings down
  const looseLeaf = frond(140, 106, 24, K.leafOld, '#8fa02c', true);
  // the bunch of bananas and the coconuts
  Ln(crownShake, 'M186,250 Q204,262 214,284', INK, 7); Ln(crownShake, 'M186,250 Q204,262 214,284', ZOO.leaf, 3.5);
  const BAN = 'M-5,0 C-13,12 -11,28 2,37 C5,38 8,35 6,32 C-1,24 -2,12 4,2 C3,-2 -3,-3 -5,0Z';
  [-46, 44, -24, 24].forEach(a => P(crownShake, BAN, K.banana, { transform: `translate(214 284) rotate(${a})`, ...THIN }));
  const banUp = P(crownShake, BAN, K.banana, { transform: 'translate(215 290) rotate(2) scale(1.1)', ...THIN });
  C(crownShake, 168, 254, 13, K.nut); patch(crownShake, 'M160,248 q4,-6 11,-6 q-5,3 -7,9Z', ZOO.trunkLt);
  const nutUp = el('g', null, crownShake);
  C(nutUp, 193, 260, 13.5, K.nut); patch(nutUp, 'M185,254 q4,-6 11,-6 q-5,3 -7,9Z', ZOO.trunkLt);
  frond(-176, 140, 28, ZOO.leaf, ZOO.leafDk, true); frond(-104, 124, 27, ZOO.leafLt, ZOO.leaf); frond(-30, 140, 28, ZOO.leaf, ZOO.leafDk);
  C(crownShake, TOP[0], TOP[1] + 2, 9, ZOO.trunkDk, THIN);
  parts.tree = treeG;

  // ---- what the shakes bring down, and the card the monkey throws -----------------
  const leafDown = el('g', { transform: 'translate(62 636) rotate(-10)' }, near);
  el('ellipse', { cx: 52, cy: 16, rx: 54, ry: 8, fill: '#141038', opacity: 0.18 }, leafDown);
  leafShape(leafDown, 106, 24, K.leafOld, '#8fa02c');
  const nutDown = el('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' }, near);
  shadow(nutDown, 226, 646, 18, 5);
  C(nutDown, 226, 634, 13.5, K.nut); patch(nutDown, 'M218,628 q4,-6 11,-6 q-5,3 -7,9Z', ZOO.trunkLt);
  const banDown = el('g', null, near);
  shadow(banDown, 302, 622, 38, 7);
  const banBob = el('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' }, banDown);
  game.icon(banBob, 'banana', 300, 602, 0.95);
  parts.banana = banBob;
  const cardDown = el('g', null, near);
  shadow(cardDown, 470, 634, 42, 7);
  const cardBob = el('g', { class: 'bob', style: 'animation-duration:1.9s' }, cardDown);
  songCard(el('g', { transform: 'translate(470 610) rotate(-8) scale(1.3)' }, cardBob));
  parts.card = cardBob;
  const fx = el('g', null, near);

  // ----------------------------------------------------------------- foreground
  // reeds overlap the edges, and leaves blow across on the wind
  const reed = (x, y, h, lean, dl, fill = ZOO.leaf) => {
    const g = el('g', { class: 'grass', style: `animation-duration:${3 + (h % 3) * 0.4}s;animation-delay:${dl}s` }, G(fg, x, y));
    P(g, `M0,0 C-15,${f(-h * 0.3)} ${f(lean * 0.5 - 15)},${f(-h * 0.75)} ${lean},${-h} C${f(lean * 0.5 + 14)},${f(-h * 0.7)} 15,${f(-h * 0.3)} 0,0Z`, fill);
    Ln(g, `M0,-8 Q${f(lean * 0.3)},${f(-h * 0.55)} ${f(lean * 0.94)},${f(-h * 0.93)}`, ZOO.leafDk, 2);
    return g;
  };
  const cat = reed(-2, 736, 262, 16, 0);
  Ln(cat, 'M4,0 C10,-90 22,-150 34,-196', INK, 4); R(cat, 28, -240, 14, 46, ZOO.trunk, { rx: 7, transform: 'rotate(14 35 -217)' });
  reed(6, 740, 196, 52, -2.2, ZOO.leafLt);
  reed(-8, 740, 150, 74, -1.3, ZOO.leafDk);
  reed(1036, 740, 206, -30, -0.6); reed(1044, 740, 150, -52, -1.9, ZOO.leafLt);
  windLeaves(fg, 6, 130, 540);
  let fgParty = null;

  // ---- states and small animations ------------------------------------------------
  let last = game.state, dropping = null, throwing = false;
  const sync = s => {
    last = s;
    const fl = s.flags, n = fl.shakes || 0;
    show(looseLeaf, n < 1); show(leafDown, n >= 1 && dropping !== 'leaf');
    show(nutUp, n < 2); show(nutDown, n >= 2 && dropping !== 'coconut');
    show(banUp, n < 3); show(banDown, !!fl.bananaDown && !fl.bananaTaken && dropping !== 'banana');
    const fed = !!fl.monkeyFed && !throwing;
    show(hold, !fed); show(eat, fed); show(peel, fed);
    show(face.eyes, !fed); show(face.happy, fed); show(face.smile, !fed); show(face.open, fed);
    show(cardDown, !!fl.monkeyFed && !throwing && !s.notebook.includes('song-b'));
    // the ending: bunting, balloons and a picnic
    if (s.ended && !fgParty) {
      fgParty = bunting(fg, -30, 100, 1054, 100, 14, 30);
      [[962, 372, K.red, 0], [986, 346, K.banana, -0.8], [1004, 380, '#4f8fe8', -1.6]].forEach(([x, y, c, dl]) => {
        const b = el('g', { class: 'sway', style: `transform-origin:50% 100%;animation-duration:${2.6 - dl * 0.3}s;animation-delay:${dl}s` }, midParty);
        Ln(b, `M990,446 Q${(x + 990) / 2 + 6},${(y + 470) / 2} ${x},${y + 22}`, INK, 2);
        E(b, x, y, 17, 21, c); patch(b, `M${x - 10},${y - 8} q3,-9 11,-10 q-6,4 -7,12Z`, K.white, 0.6);
      });
      P(nearParty, 'M560,628 L650,618 L684,646 L588,658Z', K.red);
      patch(nearParty, 'M582,625.6 L604,623.2 L634,652.4 L611,655.2Z M627,620.6 L650,618 L684,646 L660,649Z', K.paper);
      Ln(nearParty, 'M560,628 L650,618 L684,646 L588,658Z', INK, 3);
      Ln(nearParty, 'M606,628 C606,606 640,604 642,626', INK, 4);
      P(nearParty, 'M600,626 H648 L642,646 H606Z', ZOO.woodLt);
      Ln(nearParty, 'M603,634 H645 M612,627 V645 M624,627 V645 M636,627 V645', ZOO.woodDk, 2);
    }
    if (fgParty) for (const g of [fgParty, midParty, nearParty]) show(g, !!s.ended);
  };

  const shake = () => {
    tween(treeG, rot(0, -2.4, 2.4, -1.8, 1.2, 0), { duration: 480, fill: 'none' });
    return tween(crownShake, rot(0, 7, -7, 5, -3, 0), { duration: 520, fill: 'none' });
  };
  // Something falls out of the tree. steps: [[x, y, turn, scale], offset, easing]
  const drop = async (what, draw, steps, ms) => {
    dropping = what; sync(last);
    const n = el('g', null, fx);
    draw(n);
    shake();
    const at = ([x, y, r = 0, k = 1]) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${k})`;
    await tween(n, steps.map(([p, offset, easing = 'linear']) => ({ transform: at(p), offset, easing })), { duration: ms, easing: 'linear' });
    n.remove();
    dropping = null; sync(last);
  };
  const squash = n => tween(n, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.18,0.8)' }, { transform: 'scale(0.94,1.1)' }, { transform: 'scale(1,1)' }], { duration: 300, fill: 'none' });
  // a monkey chatters: its mouth opens and shuts
  const chatter = (fc, ms, after) => {
    show(fc.open, true); show(fc.smile, false);
    tween(fc.open, [1, 0.3, 1, 0.3, 1, 0.3, 1].map(k => ({ transform: `scaleY(${k})` })), { duration: ms, fill: 'none' }).then(after);
  };

  return {
    parts,
    sync,
    destroy() { loops.forEach(a => a.cancel()); },
    react: {
      // the ducks bob and the last one dives
      ducks: async () => {
        ducks.slice(0, 2).forEach((d, i) => tween(d, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(0px)' }], { duration: 420, delay: i * 90, fill: 'none' }));
        game.rings({ x: 826, y: 548 });
        tween(ducks[2], [
          { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1, easing: 'ease-in' },
          { transform: 'translate(-8px,16px) rotate(-80deg)', opacity: 0, offset: 0.25 },
          { transform: 'translate(-8px,16px) rotate(-80deg)', opacity: 0, offset: 0.62, easing: 'ease-out' },
          { transform: 'translate(0px,-12px) rotate(0deg)', opacity: 1, offset: 0.84 },
          { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 },
        ], { duration: 1300, fill: 'none', easing: 'linear' });
        await wait(480);
      },
      // the boat rocks
      boat: async () => {
        tween(boat, rot(0, -9, 8, -6, 4, -2, 0), { duration: 1100, fill: 'none' });
        await wait(450);
      },
      // he swings high and chatters
      swinger: async () => {
        tween(kick, rot(0, 17, -15, 11, -7, 3, 0), { duration: 1500, fill: 'none' });
        chatter(swFace, 700, () => { show(swFace.open, false); show(swFace.smile, true); });
        await wait(500);
      },
      tree: () => shake(),
      // a big leaf drifts down
      'tree-leaf': () => drop('leaf', n => leafShape(n, 106, 24, K.leafOld, '#8fa02c'), [
        [[170, 250, 150], 0, 'ease-in-out'], [[96, 352, 60], 0.28, 'ease-in-out'], [[150, 452, 96], 0.55, 'ease-in-out'], [[54, 556, 20], 0.8, 'ease-in-out'], [[62, 636, -10], 1],
      ], 760),
      // a coconut drops and bounces
      'tree-coconut': () => drop('coconut', n => { C(n, 0, 0, 13.5, K.nut); patch(n, 'M-8,-6 q4,-6 11,-6 q-5,3 -7,9Z', ZOO.trunkLt); }, [
        [[193, 260], 0, 'ease-in'], [[214, 634, 120], 0.5, 'ease-out'], [[221, 588, 240], 0.7, 'ease-in'], [[224, 634, 330], 0.86, 'ease-out'], [[225, 624, 350], 0.93, 'ease-in'], [[226, 634, 360], 1],
      ], 640).then(() => { squash(nutDown); }),
      // a banana drops and bounces
      'tree-banana': () => drop('banana', n => game.icon(n, 'banana', 0, 0, 1), [
        [[216, 306, -80, 0.5], 0, 'ease-in'], [[272, 604, 30, 0.95], 0.5, 'ease-out'], [[288, 556, -14, 0.95], 0.72, 'ease-in'], [[300, 602, 0, 0.95], 1],
      ], 640).then(() => { squash(banBob); }),
      // he jumps up and down waving the card (or, once fed, wriggles happily)
      monkey: async () => {
        tween(hop, [0, -22, 0, -15, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 640, fill: 'none', easing: 'ease-out' });
        if (game.flags.monkeyFed) tween(headG, rot(0, -9, 8, -6, 4, 0), { duration: 640, fill: 'none' });
        else { tween(hold, rot(0, -10, 10, -8, 6, 0), { duration: 640, fill: 'none' }); chatter(face, 640, () => sync(last)); }
        await wait(560);
      },
      // he grabs the banana and flings the card in an arc across the water to the near bank
      'monkey-throw': async () => {
        throwing = true; sync(last);
        const b = el('g', null, fx);
        game.icon(b, 'banana', 0, 0, 0.8);
        await tween(b, [{ transform: 'translate(520px,640px) rotate(0deg)' }, { transform: 'translate(548px,372px) rotate(-200deg)' }], { duration: 250, easing: 'ease-out' });
        b.remove();
        show(hold, false); show(eat, true);
        show(face.eyes, false); show(face.happy, true); show(face.smile, false); show(face.open, true);
        tween(hop, [0, -20, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 340, fill: 'none', easing: 'ease-out' });
        const c = el('g', null, fx);
        songCard(c);
        await tween(c, [
          { transform: 'translate(520px,278px) rotate(0deg) scale(1.3)', easing: 'ease-out' },
          { transform: 'translate(504px,186px) rotate(-170deg) scale(1.3)', offset: 0.3, easing: 'ease-in' },
          { transform: 'translate(484px,420px) rotate(-470deg) scale(1.3)', offset: 0.72, easing: 'linear' },
          { transform: 'translate(470px,610px) rotate(-728deg) scale(1.3)' },
        ], { duration: 640, easing: 'linear' });
        c.remove();
        throwing = false; sync(last);
        tween(cardBob, [0, -14, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 260, fill: 'none', easing: 'ease-out' });
        await wait(120);
      },
    },
  };
}
