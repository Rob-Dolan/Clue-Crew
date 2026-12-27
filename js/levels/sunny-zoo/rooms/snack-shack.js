// Snack Shack: Pop and the popcorn machine. Turn the handle three times.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, shadow, lighten, darken, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { stickerTap, takeItem } from '../common.js';
import { ZOO, sky, hills, tree, bush, fence, bunting, windLeaves } from '../scenery.js';
import { pop as drawPop } from '../cast.js';

const ID = 'snack-shack';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#ee7fa8',
  wind: 0.5,

  objects: [
    { id: 'sign', label: 'ice cream\nsign', box: [58, 118, 124, 336], fun: true, sound: 'twinkle', tap: g => g.react('sign', 'wobble', 900) },
    { id: 'parasol', label: 'parasol', box: [814, 240, 200, 100], fun: true, sound: 'gust', tap: g => g.react('parasol', 'wobble', 900) },
    { id: 'cups', label: 'cups', box: [240, 378, 78, 88], fun: true, sound: 'boing', tap: g => g.react('cups') },
    {
      id: 'squirrel', label: 'squirrel', box: [822, 452, 104, 110], fun: true, sound: 'squeak',
      tap: stickerTap('sticker-squirrel', 'squirrel'),
    },
    {
      id: 'pop', label: 'Pop', box: [326, 268, 132, 196], mouth: [392, 272],
      tap: async g => {
        await g.say('pop', T.pop);
        if (!g.flags.metPop) g.set('metPop');
      },
    },
    { id: 'machine', label: 'popcorn\nmachine', box: [546, 264, 116, 200], fun: true, sound: 'pop', tap: g => g.react('machine') },
    {
      id: 'handle', box: [662, 344, 106, 110],
      label: s => `handle\n(${Math.min(3, s.flags.turns || 0)} of 3 turns)`,
      tap: async g => {
        const n = g.flags.turns || 0;
        g.sfx.ratchet();
        if (n >= 3) return g.react('handle');
        g.sfx.pop();
        g.flags.turns = n + 1;
        if (n + 1 >= 3) g.flags.popped = true;
        g.commit();
        await g.react('handle-turn', 'pop', 350);
      },
    },
    {
      id: 'popcorn', label: 'popcorn', box: [458, 366, 84, 108],
      show: s => !!s.flags.popped && !s.flags.popcornTaken,
      tap: takeItem('popcorn', 'popcorn', 'popcornTaken'),
    },
  ],

  hint(s) {
    if (s.flags.popcornTaken) return null;
    if (s.flags.popped) return { id: 'take', nudge: H.take, sparkle: 'popcorn' };
    return { id: 'handle-' + (s.flags.turns || 0), nudge: H.handle[0], clear: H.handle[1], sparkle: 'handle' };
  },

  art,
};

// ============================================================================
// Art. A bright, windy morning at the snack kiosk, seen from the front. One-point
// perspective, vanishing point (512, 400): the paving of the little plaza runs
// back to it, and the counter top is seen from just above. Pop stands behind the
// counter under the striped awning, beside the big glass popcorn machine.
// ============================================================================

const K = {
  red: '#e9483f', redDk: '#b8323a',
  white: '#ffffff', cream: '#fff3d6', creamDk: '#ecd9a8',
  pink: '#ee7fa8', pinkDk: '#cf5a88',
  teal: '#2caba4', tealDk: '#1f807b',
  gold: '#ffc93c', goldDk: '#e09a1f',
  plum: '#54478a', plumDk: '#3f3470', plumLt: '#6658a6',
  steel: '#8d96b3', steelLt: '#d5dbea', navy: '#3a2f4a',
  glass: '#d3f0fb',
  corn: '#fff3c4', cornDk: '#e6c46c', butter: '#ffd23f',
  cone: '#e9a857', coneDk: '#c47f36', mint: '#8fe0c0',
  fur: '#c8682c', furLt: '#e99a5c', belly: '#fff0d4', blush: '#ff8f85',
};
const SHADE = '#141038';   // the kit's shadow tint, for flat shade patches
const HAZE = '#5d7fc4';    // the kit's distance tint

const VP = { x: 512, y: 400 };
const HUB = [712, 398];    // the axle of the crank
const KETTLE = [622, 322]; // where the corn pops
const PILE_TOP = [446, 420, 392, 362];   // the top of the popcorn in the glass after 0 to 3 turns

const f1 = n => n.toFixed(1);
/** Many small circles as one path. pts: [x, y, r?]. */
const dots = (pts, r) => pts.map(([x, y, q = r]) => `M${f1(x - q)},${f1(y)}a${q},${q} 0 1,0 ${q * 2},0a${q},${q} 0 1,0 ${-q * 2},0`).join('');
/** One piece of popped corn, about 18 across, around (x, y). */
const cornAt = (x, y) => `M${f1(x - 6)},${f1(y + 2)}c-5,-3 -2,-11 4,-9c3,-6 12,-2 10,4c5,4 0,12 -6,10c-4,4 -11,1 -8,-5Z`;

function art(game, layer) {
  // five depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const back = game.depth('lawn', 4);
  const mid = game.depth('kiosk', 7);
  const near = game.depth('tables', 9.5);
  const fg = game.depth('foreground', 12);
  const parts = {};
  const loops = [];
  const loop = (node, frames, ms, opts) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts })); };
  const show = (n, on) => { n.style.display = on ? '' : 'none'; };
  const rot = (...a) => a.map(d => ({ transform: `rotate(${d}deg)` }));
  const pivot = (parent, at = '50% 100%') => el('g', { style: `transform-box:fill-box;transform-origin:${at}` }, parent);
  const THIN = { 'stroke-width': 2 };
  /** A line with the dark outline round it: rods, straws, poles. */
  const bar = (g, d, col, w = 4, x) => { Ln(g, d, INK, w + 4, x); return Ln(g, d, col, w, { class: 'ln ln2', ...x }); };
  /** A little flower that bends in the wind. (x, y) is where it meets the ground. */
  const posy = (g, x, y, col, s = 1) => {
    const t = el('g', { class: 'grass', style: `animation-duration:${2.6 + (x % 4) * 0.3}s` }, G(g, x, y, s));
    Ln(t, 'M0,0 Q-2,-12 0,-20', ZOO.leafDk, 3);
    el('path', { d: dots([[6, -24], [1.9, -18.3], [-4.9, -20.5], [-4.9, -27.5], [1.9, -29.7]], 5), fill: col, stroke: INK, 'stroke-width': 1.6 }, t);
    C(t, 0, -24, 3.4, col === K.gold ? K.red : K.gold, NO);
  };

  // ------------------------------------------------------- far: sky and hills
  sky(far, 400, { sun: [880, 150], clouds: [[160, 128, 0.8], [338, 204, 0.5], [712, 118, 0.6]] });
  hills(far, 352, ZOO.hillFar, 46, 1);
  hills(far, 378, ZOO.hillMid, 30, 2);
  const birds = el('g', { class: 'swim', style: '--sx:110px;--sy:-12px;--t:17s' }, far);
  Ln(birds, 'M250,136 q7,-8 13,0 q6,-8 13,0 M298,112 q5,-6 10,0 q5,-6 10,0 M664,170 q5,-6 10,0 q5,-6 10,0', INK, 2.5, { opacity: 0.55 });

  // ---------------------------------------- back: a lawn, trees and a fence
  el('rect', { x: -30, y: 396, width: 1084, height: 70, fill: ZOO.grass }, back);
  el('rect', { x: -30, y: 396, width: 1084, height: 16, fill: HAZE, opacity: 0.14 }, back);
  el('rect', { x: -30, y: 428, width: 1084, height: 38, fill: ZOO.grassLt, opacity: 0.5 }, back);
  const pale = (d, o) => ({ far: true, leaf: distant(ZOO.leaf, d), leafLt: distant(ZOO.leafLt, d), leafDk: distant(ZOO.leafDk, d), ...o });
  tree(back, 204, 420, 0.5, pale(0.3, { fruit: K.red }));
  tree(back, 842, 420, 0.48, pale(0.3));
  tree(back, 2, 444, 0.92, pale(0.1));
  tree(back, 1020, 446, 0.9, pale(0.1, { fruit: K.gold }));
  bush(back, 196, 440, 0.5, pale(0.1, { flowers: K.pink }));
  bush(back, 836, 442, 0.5, pale(0.1, { flowers: K.gold }));
  el('path', { d: dots([[60, 432], [84, 420], [150, 428], [820, 426], [900, 420], [960, 432], [990, 418], [30, 414]], 2.6), fill: K.white }, back);
  fence(back, -30, 1054, 452, 40, { far: true });

  // ------------------------------------------------ middle: the plaza and the kiosk
  // sandy paving in a checker that runs back to the vanishing point
  const TOP = 446;
  el('rect', { x: -30, y: TOP, width: 1084, height: 340, fill: ZOO.path }, mid);
  const zs = [];
  for (let k = 0; k <= 12; k++) zs.push(0.65 + 0.4 * k);
  const fy = z => f1(VP.y + 250 / z), fx = (i, z) => f1(VP.x + i * 140 / z);
  let tiles = '', seams = '';
  for (let k = 0; k < zs.length - 1; k++) {
    const z0 = zs[k], z1 = zs[k + 1];
    seams += `M-30,${fy(z1)}H1054`;
    for (let i = -24; i < 24; i++) {
      if ((i + k) & 1) continue;
      if (VP.x + (i + 1) * 140 / z0 < -40 && VP.x + (i + 1) * 140 / z1 < -40) continue;
      if (VP.x + i * 140 / z0 > 1064 && VP.x + i * 140 / z1 > 1064) continue;
      tiles += `M${fx(i, z0)},${fy(z0)}L${fx(i + 1, z0)},${fy(z0)}L${fx(i + 1, z1)},${fy(z1)}L${fx(i, z1)},${fy(z1)}Z`;
    }
  }
  for (let i = -22; i <= 22; i++) seams += `M${fx(i, 5.45)},${TOP}L${fx(i, 0.65)},${fy(0.65)}`;
  el('path', { d: tiles, fill: ZOO.pathLt }, mid);
  el('path', { d: seams, stroke: ZOO.pathDk, 'stroke-width': 1.6, fill: 'none', opacity: 0.55 }, mid);
  el('rect', { x: -30, y: TOP, width: 1084, height: 26, fill: HAZE, opacity: 0.14 }, mid);
  // leaves the wind has left on the paving
  el('path', { d: 'M318,628 q10,-10 22,-4 q-8,12 -22,4Z M748,650 q12,-6 20,4 q-12,8 -20,-4Z M40,560 q10,-8 20,0 q-10,8 -20,0Z', fill: '#f0a31e', stroke: INK, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, mid);
  el('path', { d: 'M468,662 q12,-8 22,0 q-10,10 -22,0Z M184,520 q8,-6 14,0 q-6,6 -14,0Z M990,500 q8,-6 14,0 q-6,6 -14,0Z', fill: ZOO.leafLt, stroke: INK, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, mid);

  // ---- the kiosk: two teal walls, a plum inside, a wooden counter -------------------
  el('ellipse', { cx: 505, cy: 610, rx: 322, ry: 13, fill: SHADE, opacity: 0.2 }, mid);
  for (const x of [210, 770]) {
    R(mid, x, 160, 30, 446, K.teal);
    patch(mid, `M${x + 1.5},161.5 h7 v443 h-7Z`, lighten(K.teal, 0.4));
    patch(mid, `M${x + 21},161.5 h7.5 v443 h-7.5Z`, K.tealDk, 0.8);
  }
  // the inside: in the shade of the awning at the top, boards along the bottom
  el('rect', { x: 240, y: 226, width: 530, height: 234, fill: K.plum }, mid);
  el('rect', { x: 240, y: 226, width: 530, height: 62, fill: K.plumDk }, mid);
  el('rect', { x: 240, y: 408, width: 530, height: 52, fill: K.plumLt }, mid);
  let d = 'M240,408 H770';
  for (let x = 262; x < 770; x += 36) d += `M${x},410 V458`;
  Ln(mid, d, K.plum, 2.5);
  // a shelf of sweets and drinks
  R(mid, 244, 332, 524, 10, ZOO.woodLt, { rx: 3 });
  patch(mid, 'M246,338 h520 v2.5 h-520Z', ZOO.woodDk, 0.6);
  const jar = (x, col, col2) => {
    R(mid, x, 302, 25, 30, K.glass, { rx: 6, 'stroke-width': 2.4 });
    el('path', { d: dots([[x + 7, 325], [x + 17, 326], [x + 12, 318], [x + 6, 312], [x + 18, 311]], 4.2), fill: col }, mid);
    el('path', { d: dots([[x + 12, 326], [x + 18, 319], [x + 7, 318]], 3.6), fill: col2 }, mid);
    R(mid, x + 2, 295, 21, 8, K.gold, { rx: 3, 'stroke-width': 2.4 });
  };
  jar(250, K.red, K.gold); jar(280, K.teal, K.pink); jar(308, K.pink, K.white); jar(730, K.gold, K.red);
  const bottle = (x, col) => {
    P(mid, `M${x},332 V312 C${x},304 ${x + 5},303 ${x + 5},296 V288 H${x + 13} V296 C${x + 13},303 ${x + 18},304 ${x + 18},312 V332Z`, col, { 'stroke-width': 2.4 });
    patch(mid, `M${x + 2},314 h14 v9 h-14Z`, K.white, 0.9);
  };
  bottle(464, '#f5923e'); bottle(488, K.pink); bottle(512, K.teal);

  // ---- Pop, behind his counter ---------------------------------------------------
  const popG = el('g', null, G(mid, 392, 383, 0.92));
  drawPop(popG, 'serve');
  parts.pop = popG;

  // the counter: a wooden top seen from just above, a striped front
  P(mid, 'M240,454 H770 L792,474 H218Z', ZOO.woodLt);
  patch(mid, 'M241,455.5 H769 L774,460 H236Z', lighten(ZOO.woodLt, 0.45));
  R(mid, 216, 474, 578, 15, ZOO.wood, { rx: 5 });
  patch(mid, 'M220,483 h570 v4.5 h-570Z', ZOO.woodDk, 0.7);
  R(mid, 230, 489, 550, 108, K.cream);
  d = '';
  for (let x = 252; x < 770; x += 44) d += `M${x},490.5 h22 v105 h-22Z`;
  patch(mid, d, K.pink);
  patch(mid, 'M231.5,490.5 h547 v10 h-547Z', SHADE, 0.16);
  R(mid, 222, 594, 566, 14, K.teal, { rx: 4 });
  patch(mid, 'M226,596.5 h558 v3.5 h-558Z', lighten(K.teal, 0.4));
  // a picture on the front: a cold drink with a straw
  C(mid, 505, 543, 40, K.white);
  C(mid, 505, 543, 33, 'none', { stroke: K.teal, 'stroke-width': 3, class: 'ln' });
  bar(mid, 'M510,528 L520,508', K.red, 3.5);
  P(mid, 'M489,532 H521 L516,566 H494Z', K.gold, { 'stroke-width': 2.4 });
  patch(mid, 'M492,542 h26 l-1.5,10 h-23Z', K.red);
  R(mid, 486, 526, 38, 8, K.white, { rx: 4, 'stroke-width': 2.4 });

  // ---- on the counter: the cups, a tray, the popcorn machine ---------------------------
  // a stack of paper cups, upside down
  el('ellipse', { cx: 281, cy: 465, rx: 30, ry: 5, fill: SHADE, opacity: 0.22 }, mid);
  const cups = pivot(mid);
  const cup = (g, y, top) => {
    P(g, `M257,${y} L262,${y - 40} H296 L301,${y}Z`, K.white, { 'stroke-width': 2.4 });
    patch(g, `M259.8,${y - 9} L260.7,${y - 16} H297.3 L298.2,${y - 9}Z`, K.pink);
    if (top) patch(g, `M290,${y - 38.5} H294.8 L297.6,${y - 16} H292.6Z`, K.creamDk, 0.8);
    R(g, 254, y - 6, 50, 8, K.white, { rx: 4, 'stroke-width': 2.4 });
  };
  cup(cups, 464); cup(cups, 446); cup(cups, 428);
  const cupTop = pivot(cups);
  cup(cupTop, 410, true);
  parts.cups = cups;

  // the tray where the popcorn is served
  E(mid, 500, 467, 44, 7, K.gold, { 'stroke-width': 2.4 });
  el('ellipse', { cx: 500, cy: 466, rx: 34, ry: 4.4, fill: lighten(K.gold, 0.5) }, mid);

  // the popcorn machine: a glass cabinet with a red top, a kettle inside, a crank on its side
  el('ellipse', { cx: 628, cy: 467, rx: 86, ry: 6, fill: SHADE, opacity: 0.22 }, mid);
  const mach = el('g', null, mid);
  R(mach, 684, 370, 34, 56, K.steel, { rx: 8 });
  patch(mach, 'M692,373 h9 v50 h-9Z', K.steelLt, 0.8);
  R(mach, 546, 446, 152, 20, K.red, { rx: 6 });
  patch(mach, 'M549,458 h146 v6.5 h-146Z', K.redDk, 0.8);
  el('path', { d: dots([[566, 456], [678, 456]], 3.4), fill: K.gold, stroke: INK, 'stroke-width': 1.6 }, mach);
  R(mach, 554, 288, 136, 160, K.glass, { rx: 4 });
  patch(mach, 'M564,290 h116 v20 h-116Z', lighten(K.glass, 0.55));
  // a few seeds on the floor of the cabinet
  el('path', { d: dots([[574, 442], [590, 443], [612, 442], [640, 443], [660, 442], [672, 443], [628, 443]], 2.6), fill: K.butter, stroke: K.goldDk, 'stroke-width': 1 }, mach);
  // the popcorn: three heaps, one in front of the other, shown one by one
  const heap = (top, drop) => {
    let p = `M565,447 V${f1(top + drop)}`;
    for (let i = 0; i < 8; i++) {
      const y0 = top + drop * ((i - 4) / 4) ** 2, y1 = top + drop * ((i - 3) / 4) ** 2;
      p += ` Q${f1(572.1 + i * 14.25)},${f1(Math.min(y0, y1) - 13)} ${f1(565 + (i + 1) * 14.25)},${f1(y1)}`;
    }
    return p + ' V447Z';
  };
  const piles = [];
  for (const k of [3, 2, 1]) {
    const top = PILE_TOP[k], drop = k === 1 ? 10 : 14;
    const g = pivot(mach);
    P(g, heap(top, drop), K.corn, { 'stroke-width': 2.4 });
    let marks = '';
    const pips = [];
    for (let j = 0; j < 6; j++) {
      const x = 575 + j * 18.5 + (k * 5) % 7, y = top + 13 + drop * ((x - 622) / 57) ** 2 + (j % 2) * 9;
      marks += `M${f1(x - 5)},${f1(y)} q5,-7 10,0`;
      pips.push([x + 7, y + 5]);
    }
    Ln(g, marks, K.cornDk, 2.2);
    el('path', { d: dots(pips, 2.4), fill: K.butter }, g);
    piles[k] = g;
  }
  // the kettle hangs from the roof of the cabinet
  const kettle = el('g', { style: 'transform-origin:622px 292px' }, mach);
  bar(kettle, 'M622,290 V306', K.steel, 4);
  const spill = el('path', { d: cornAt(604, 308) + cornAt(622, 303) + cornAt(640, 308), fill: K.corn, stroke: INK, 'stroke-width': 2 }, kettle);
  P(kettle, 'M598,310 H646 L640,340 C630,347 614,347 604,340Z', K.steelLt);
  patch(kettle, 'M634,311.5 H644 L638.8,339 C636,341 633,342.6 630,343.6Z', K.steel, 0.9);
  patch(kettle, 'M603,314 h8 l3,22 h-7Z', K.white, 0.8);
  R(kettle, 594, 306, 56, 8, K.steel, { rx: 4, 'stroke-width': 2.4 });
  C(kettle, 622, 328, 5.5, K.red, THIN);
  const popFx = el('g', { 'pointer-events': 'none' }, mach);
  // the glass shines
  patch(mach, 'M572,296 h17 l-24,66 v-42Z M600,296 h8 l-43,116 v-24Z M679,372 v44 l-10,26 v-44Z', K.white, 0.5);
  for (const x of [554, 681]) { R(mach, x, 288, 9, 160, K.red); patch(mach, `M${x + 1.5},289.5 h3 v157 h-3Z`, lighten(K.red, 0.4)); }
  // the red top
  P(mach, 'M544,294 V284 C544,270 556,265 566,265 H678 C688,265 700,270 700,284 V294Z', K.red);
  patch(mach, 'M550,278 C552,270 558,267 566,266.5 H678 C686,267 692,270 694,278 C690,273 684,272 678,272 H566 C560,272 554,273 550,278Z', lighten(K.red, 0.4));
  el('path', { d: cornAt(622, 280), fill: K.corn, stroke: INK, 'stroke-width': 1.8 }, mach);
  R(mach, 546, 288, 152, 8, K.gold, { rx: 4, 'stroke-width': 2.4 });
  parts.machine = mach;

  // the crank: a fat arm with a big red knob, turning on a gold hub
  const crank = el('g', { style: `transform-origin:${HUB[0]}px ${HUB[1]}px` }, mid);
  Ln(crank, 'M712,398 L741,363', INK, 21);
  Ln(crank, 'M712,398 L741,363', K.steelLt, 15, { class: 'ln ln2' });
  Ln(crank, 'M716,402 L744,368', K.steel, 4.5, { class: 'ln ln2' });
  C(crank, 712, 398, 15, K.gold);
  patch(crank, 'M701,394 C703,388 708,385 713,385 C708,388 705,392 705,397Z', K.white, 0.7);
  C(crank, 712, 398, 5.5, K.navy, NO);
  C(crank, 743, 361, 19, K.red);
  patch(crank, 'M731,355 C733,347 741,343 749,345 C741,348 737,353 736,360Z', K.white, 0.75);
  patch(crank, 'M759,369 C754,377 745,379 738,377 C747,375 753,370 757,362Z', K.redDk, 0.8);
  loop(crank, rot(-8, 8), 850);
  parts.handle = crank;

  // the full box of popcorn, on its tray
  const boxG = G(mid, 500, 423, 1.38);
  const boxIn = pivot(boxG);
  game.icon(boxIn, 'popcorn', 0, 0, 1);
  parts.popcorn = boxIn;

  // ---- the roof: a board of lights, a picture sign, two pennants -----------------------
  for (const [x, col, dl] of [[236, K.pink, 0], [774, K.gold, -200]]) {
    Ln(mid, `M${x},150 V98`, INK, 3.5);
    C(mid, x, 96, 4.5, K.gold, THIN);
    const pen = el('g', { style: `transform-origin:${x}px 112px` }, mid);
    P(pen, `M${x},101 L${x + 38},111 L${x},122Z`, col, THIN);
    loop(pen, [{ transform: 'scaleX(1) skewY(-6deg)' }, { transform: 'scaleX(0.7) skewY(8deg)' }], 420, { delay: dl });
  }
  P(mid, 'M396,152 C396,84 610,84 610,152Z', K.cream);
  patch(mid, 'M410,150.5 C410,100 596,100 596,150.5Z', K.pink);
  game.icon(mid, 'popcorn', 503, 130, 0.56);
  R(mid, 202, 148, 606, 24, K.cream, { rx: 7 });
  patch(mid, 'M206,164 h598 v6 h-598Z', K.creamDk, 0.8);
  const bulbsA = [], bulbsB = [];
  for (let i = 0; i < 15; i++) (i & 1 ? bulbsB : bulbsA).push([225 + i * 40, 159.5]);
  const lampA = el('path', { d: dots(bulbsA, 5), fill: K.gold, stroke: INK, 'stroke-width': 1.8 }, mid);
  const lampB = el('path', { d: dots(bulbsB, 5), fill: K.red, stroke: INK, 'stroke-width': 1.8 }, mid);
  loop(lampA, [{ opacity: 1 }, { opacity: 0.45 }], 700);
  loop(lampB, [{ opacity: 0.45 }, { opacity: 1 }], 700);

  // ---- the awning: red and white stripes, and a valance that flaps in the wind -----------
  const N = 13, tx = i => 214 + i * 582 / N, bx = i => 194 + i * 622 / N;
  P(mid, 'M214,170 H796 L816,234 H194Z', K.white);
  d = '';
  for (let i = 0; i < N; i += 2) d += `M${f1(tx(i))},171.5 H${f1(tx(i + 1))} L${f1(bx(i + 1))},232.5 H${f1(bx(i))}Z`;
  patch(mid, d, K.red);
  patch(mid, 'M213.6,171.5 H796.4 L799.5,181 H210.5Z', K.white, 0.3);
  patch(mid, 'M198.6,220 H811.4 L815.3,232.5 H194.7Z', SHADE, 0.14);
  Ln(mid, 'M214,170 H796 L816,234 H194Z', INK, 3);
  const flaps = [];
  for (let i = 0; i < N; i++) {
    const x0 = f1(bx(i)), x1 = f1(bx(i + 1));
    const flap = el('g', { class: 'grass', style: `transform-origin:50% 0%;animation-duration:${1 + (i % 3) * 0.3}s;animation-delay:${-(i % 4) * 0.23}s` }, mid);
    P(flap, `M${x0},233 H${x1} V248 C${x1},266 ${x0},266 ${x0},248Z`, i & 1 ? K.white : K.red, { 'stroke-width': 2.4 });
    flaps.push(flap);
  }
  const fx2 = el('g', { 'pointer-events': 'none' }, mid);

  // ------------------------------------------------------- near: the sign, the table, the birds
  // ---- the ice-cream sign: a giant cone on a candy-striped post --------------------------
  shadow(near, 120, 612, 44, 8);
  R(near, 113, 440, 14, 162, K.white, { rx: 4 });
  d = '';
  for (let y = 470; y < 596; y += 28) d += `M114.5,${y} l11,-7 v12 l-11,7Z`;
  patch(near, d, K.pink);
  R(near, 92, 596, 56, 16, K.teal, { rx: 6 });
  patch(near, 'M96,598.5 h48 v4 h-48Z', lighten(K.teal, 0.4));
  const cone = el('g', { style: 'transform-origin:120px 446px' }, near);
  P(cone, 'M70,306 L120,452 L170,306Z', K.cone);
  patch(cone, 'M168,307.5 H146 L119,444 L120,449Z', K.coneDk, 0.55);
  Ln(cone, 'M90,306 L80,335 M110,306 L90,364 M130,306 L100,394 M150,306 L110,423 M150,306 L160,335 M130,306 L150,364 M110,306 L140,394 M90,306 L130,423', K.coneDk, 2.4);
  Ln(cone, 'M70,306 L120,452 L170,306', INK, 3);
  R(cone, 63, 296, 114, 17, lighten(K.cone, 0.3), { rx: 8.5 });
  // strawberry below, mint on top, cream and a cherry
  P(cone, 'M70,268 C70,198 170,198 170,268 C170,300 158,310 150,298 C144,313 128,315 120,300 C114,315 98,314 92,298 C82,310 70,300 70,268Z', K.pink);
  patch(cone, 'M82,256 C84,234 98,224 112,222 C100,230 91,242 89,258Z', K.white, 0.5);
  patch(cone, 'M168.5,268 C168.5,297 158,306 151,295 C158,282 161,262 155,240 C164,248 168.5,258 168.5,268Z', K.pinkDk, 0.5);
  Ln(cone, 'M100,274 l6,5 M132,262 l7,-3 M118,284 l2,7 M146,280 l6,4', K.gold, 4);
  Ln(cone, 'M112,258 l-7,3 M134,286 l6,-4 M92,286 l5,-5', K.white, 4);
  P(cone, 'M80,226 C80,148 160,148 160,226 C160,250 150,256 144,246 C138,258 126,258 120,248 C114,258 102,258 96,246 C90,256 80,250 80,226Z', K.mint);
  patch(cone, 'M90,210 C92,190 103,181 115,179 C104,187 98,198 96,212Z', K.white, 0.6);
  patch(cone, 'M158.5,226 C158.5,247 150,253 145,244 C151,232 152,214 146,196 C154,204 158.5,214 158.5,226Z', darken(K.mint, 0.25), 0.6);
  el('path', { d: dots([[112, 214, 3.6], [132, 200, 3], [124, 230, 3.2], [142, 224, 2.6], [104, 236, 2.6]]), fill: K.navy }, cone);
  P(cone, 'M98,180 C92,168 106,160 113,166 C114,154 128,154 129,166 C138,160 150,170 142,180Z', K.white);
  const cherry = pivot(cone);
  Ln(cherry, 'M121,146 C122,134 130,127 139,125', INK, 3);
  C(cherry, 120, 160, 15, K.red);
  patch(cherry, 'M110,156 C111,150 116,147 121,147 C116,150 114,154 114,159Z', K.white, 0.75);
  E(near, 120, 436, 15, 6, K.gold);
  loop(cone, rot(-1.6, 1.8), 1900);
  parts.sign = cone;

  // a bush of flowers beside the sign
  bush(near, 180, 636, 0.62, { flowers: K.gold });

  // ---- the cafe table, its parasol and the squirrel ---------------------------------------
  shadow(near, 914, 648, 62, 9);
  P(near, 'M882,648 C884,634 944,634 946,648Z', K.tealDk);
  R(near, 907, 566, 14, 76, K.teal, { rx: 4 });
  patch(near, 'M915,568 h4.5 v72 h-4.5Z', K.tealDk, 0.8);
  E(near, 914, 562, 86, 16, K.creamDk);
  E(near, 914, 554, 86, 16, K.white);
  el('ellipse', { cx: 914, cy: 554, rx: 70, ry: 11.5, fill: 'none', stroke: K.pink, 'stroke-width': 3, 'stroke-dasharray': '9 7' }, near);
  // a stool
  shadow(near, 806, 648, 26, 5);
  bar(near, 'M794,616 L790,646 M818,616 L822,646', K.tealDk, 4);
  E(near, 806, 612, 25, 8, K.gold);
  // a strawberry shake somebody left
  bar(near, 'M968,514 L978,488', K.red, 3.5);
  P(near, 'M954,518 H982 L978,550 H958Z', K.pink, { 'stroke-width': 2.4 });
  patch(near, 'M974,519.5 H980.3 L976.8,548.5 H971.5Z', K.pinkDk, 0.6);
  R(near, 951, 511, 34, 8, K.white, { rx: 4, 'stroke-width': 2.4 });
  // the pole and the canopy, straining in the wind
  R(near, 909, 262, 10, 292, K.white, { rx: 4 });
  patch(near, 'M914.5,264 h3 v288 h-3Z', K.steelLt);
  const canopy = el('g', { style: 'transform-origin:914px 262px' }, near);
  const jx = k => 810 + k * 41.6, rib = k => `Q${f1(jx(k) + (914 - jx(k)) * 0.22)},282 `;
  let scal = '';
  for (let k = 5; k > 0; k--) scal += `Q${f1(jx(k) - 20.8)},352 ${f1(jx(k - 1))},334 `;
  P(canopy, `M810,334 C820,236 1008,236 1018,334 ${scal}Z`, K.gold);
  d = '';
  for (const k of [1, 3]) d += `M914,261 ${rib(k)}${f1(jx(k))},334 Q${f1(jx(k) + 20.8)},352 ${f1(jx(k + 1))},334 Q${f1(jx(k + 1) + (914 - jx(k + 1)) * 0.22)},282 914,261Z`;
  patch(canopy, d, K.white);
  patch(canopy, 'M826,318 C834,280 866,262 900,261 C870,270 846,290 838,326Z', K.white, 0.4);
  d = '';
  for (let k = 1; k < 5; k++) d += `M914,261 ${rib(k)}${f1(jx(k))},334`;
  Ln(canopy, d, INK, 2.2);
  Ln(canopy, `M810,334 C820,236 1008,236 1018,334 ${scal}`, INK, 3);
  C(canopy, 914, 257, 7.5, K.red);
  loop(canopy, rot(-3, 4.5), 1150);
  parts.parasol = canopy;

  // the squirrel sits on the table, nibbling an acorn
  el('ellipse', { cx: 868, cy: 556, rx: 34, ry: 5, fill: SHADE, opacity: 0.2 }, near);
  const sq = pivot(G(near, 868, 508, 1.05));
  const sqTail = el('g', { style: 'transform-origin:12px 38px' }, sq);
  P(sqTail, 'M10,40 C40,44 52,14 40,-12 C34,-26 18,-26 14,-12 C10,2 24,8 22,22 C21,30 16,34 10,40Z', K.fur);
  patch(sqTail, 'M22,-10 C28,-18 36,-10 38,2 C38,18 32,28 24,34 C32,22 30,6 22,-10Z', K.furLt);
  E(sq, -8, 30, 17, 16, K.fur);
  E(sq, -10, 33, 9, 10, K.belly, NO);
  const sqHead = el('g', { class: 'nod', style: 'animation-duration:0.5s' }, sq);
  P(sqHead, 'M-28,-26 L-26,-44 L-14,-32Z', K.fur); P(sqHead, 'M4,-30 L10,-46 L16,-28Z', K.fur);
  C(sqHead, -8, -10, 25, K.fur);
  patch(sqHead, 'M-26,-2 C-24,10 -14,15 -8,15 C-2,15 6,12 10,4 C2,8 -18,8 -26,-2Z', K.belly);
  for (const x of [-25, 8]) E(sqHead, x, -2, 6.5, 4.5, K.blush, { stroke: 'none', opacity: 0.65 });
  const sqEyes = el('g', { class: 'blink' }, sqHead);
  for (const x of [-18, 0]) { E(sqEyes, x, -12, 4.2, 6, INK, NO); C(sqEyes, x + 1.3, -14.5, 1.7, K.white, NO); }
  P(sqHead, 'M-12,-3 H-6 L-9,1Z', '#4a2c22', THIN);
  const acorn = el('g', { class: 'nod', style: 'animation-duration:0.5s;animation-delay:-0.25s' }, sq);
  C(acorn, -12, 26, 7, ZOO.trunk); P(acorn, 'M-18,22 Q-12,14 -6,22Z', ZOO.trunkDk, THIN);
  loop(sqTail, rot(-5, 6), 800);
  parts.squirrel = sq;
  el('path', { d: dots([[836, 552], [848, 558], [900, 560]], 2.2), fill: ZOO.trunk }, near);

  // a picture board on the paving: ice lollies here
  shadow(near, 296, 660, 40, 6);
  bar(near, 'M270,652 V660 M322,652 V660', ZOO.woodDk, 4);
  P(near, 'M266,654 L274,566 H318 L326,654Z', ZOO.woodLt);
  P(near, 'M273,646 L279,573 H313 L319,646Z', K.navy, { 'stroke-width': 2.4 });
  bar(near, 'M296,622 V636', K.cream, 3.5);
  P(near, 'M284,600 C284,584 308,584 308,600 V620 Q308,624 304,624 H288 Q284,624 284,620Z', K.pink, { 'stroke-width': 2.4 });
  patch(near, 'M288,600 C288,592 293,589 297,589 C293,592 292,596 292,604Z', K.white, 0.7);
  el('path', { d: dots([[282, 580], [311, 632], [280, 634]], 2.4), fill: K.gold }, near);

  // a butterfly by the flowers
  const fly = el('g', { class: 'swim', style: '--sx:26px;--sy:-18px;--t:5s' }, G(near, 212, 588));
  const wings = pivot(fly, '50% 50%');
  P(wings, 'M0,0 C-10,-12 -18,-6 -12,2 C-16,8 -6,12 0,2 C6,12 16,8 12,2 C18,-6 10,-12 0,0Z', K.pink, { 'stroke-width': 1.8 });
  Ln(fly, 'M0,-3 V6', INK, 2.4);
  loop(wings, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.3)' }], 170);

  // two sparrows peck at the popcorn somebody dropped
  el('path', { d: cornAt(590, 644) + cornAt(634, 654) + cornAt(690, 640) + cornAt(402, 648), fill: K.corn, stroke: INK, 'stroke-width': 1.8 }, near);
  const sparrow = (x, y, s, dl) => {
    const b = pivot(G(near, x, y, s), '55% 100%');
    Ln(b, 'M-2,0 V-5 M4,0 V-5', INK, 2);
    P(b, 'M10,-12 L25,-19 L21,-8Z', K.fur, THIN);
    E(b, 0, -12, 14, 10, K.fur, THIN);
    patch(b, 'M-11,-8 C-6,-3 4,-3 10,-7 C4,-10 -4,-10 -11,-8Z', K.belly);
    C(b, -11, -20, 8, K.furLt, THIN);
    P(b, 'M-18,-22 L-26,-19 L-18,-16Z', K.gold, { 'stroke-width': 1.6 });
    C(b, -13, -22, 1.8, INK, NO);
    loop(b, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: 0.5 }, { transform: 'rotate(-26deg)', offset: 0.62 }, { transform: 'rotate(0deg)', offset: 0.74 }, { transform: 'rotate(-26deg)', offset: 0.86 }, { transform: 'rotate(0deg)' }], 1900, { direction: 'normal', delay: dl });
  };
  sparrow(618, 652, 1, 0);
  sparrow(672, 660, 1.05, -900);

  // ----------------------------------------------------------------- foreground
  bush(fg, 26, 704, 1.1, { flowers: K.pink });
  posy(fg, 150, 676, K.white, 1.1); posy(fg, 356, 678, K.gold, 1);
  windLeaves(fg, 5, 130, 600);

  // the ending: flags from the roof and balloons. Built the first time the level is finished.
  let festive = null, flagsG = null;
  const balloon = (x, y, col, tx2, ty2, i) => {
    const b = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:${tx2}px ${ty2}px;animation-duration:${2.2 + (i % 3) * 0.5}s;animation-delay:${-i * 0.7}s` }, festive);
    Ln(b, `M${tx2},${ty2} Q${(x + tx2) / 2 + 8},${(y + ty2) / 2 + 12} ${x},${y + 24}`, K.white, 2, { opacity: 0.9 });
    P(b, `M${x - 5},${y + 27} L${x},${y + 19} L${x + 5},${y + 27}Z`, col, THIN);
    E(b, x, y, 18, 22, col);
    el('ellipse', { cx: x - 7, cy: y - 8, rx: 4, ry: 7, fill: K.white, opacity: 0.5 }, b);
  };
  const buildFestive = () => {
    flagsG = el('g', { 'pointer-events': 'none' }, mid);
    bunting(flagsG, -30, 100, 204, 150, 5, 26);
    bunting(flagsG, 806, 150, 1054, 108, 5, 26);
    festive = el('g', { 'pointer-events': 'none' }, near);
    [[40, 392, ZOO.flags[3]], [18, 424, K.gold], [52, 440, K.red]].forEach(([x, y, c], i) => balloon(x, y, c, 116, 520, i));
    [[1000, 416, ZOO.flags[4]], [978, 444, ZOO.flags[2]]].forEach(([x, y, c], i) => balloon(x, y, c, 996, 556, i + 1));
  };

  // ---- states and small animations ---------------------------------------------------
  const sync = s => {
    const n = Math.min(3, s.flags.turns || 0);
    for (const k of [1, 2, 3]) show(piles[k], n >= k);
    show(spill, n >= 1);
    show(boxG, !!s.flags.popped && !s.flags.popcornTaken);
    if (s.ended && !festive) buildFestive();
    if (festive) { show(festive, !!s.ended); show(flagsG, !!s.ended); }
  };

  /** The crank goes once round. */
  const turn = () => tween(crank, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 520, fill: 'none', easing: 'ease-in-out' });
  const rattle = (big = 1) => tween(kettle, rot(0, -9 * big, 8 * big, -6 * big, 5 * big, -3 * big, 0), { duration: 520, fill: 'none' });
  /** n pieces of corn pop out of the kettle and drop inside the glass, down to height `land`. */
  const burst = (n, land, delay = 0) => {
    for (let i = 0; i < n; i++) {
      const side = i & 1 ? 1 : -1, dx = side * (10 + ((i * 37) % 40)), up = 8 + ((i * 53) % 22);
      const piece = el('path', { d: cornAt(0, 0), fill: K.corn, stroke: INK, 'stroke-width': 1.8, opacity: 0 }, popFx);
      const x0 = KETTLE[0] + side * 14, y0 = KETTLE[1] - 14, ly = Math.min(land - 6, 436) - ((i * 7) % 10);
      tween(piece, [
        { transform: `translate(${x0}px,${y0}px) scale(0.4) rotate(0deg)`, opacity: 1, easing: 'ease-out' },
        { transform: `translate(${x0 + dx * 0.55}px,${y0 - up}px) scale(1.1) rotate(${side * 120}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
        { transform: `translate(${x0 + dx}px,${ly}px) scale(1) rotate(${side * 260}deg)`, opacity: 1, offset: 0.92 },
        { transform: `translate(${x0 + dx}px,${ly}px) scale(1) rotate(${side * 260}deg)`, opacity: 0 },
      ], { duration: 520 + ((i * 29) % 160), delay: delay + i * 28, easing: 'linear' }).then(() => piece.remove());
    }
  };
  /** A little star flashes at (x, y). */
  const spark = (x, y, delay = 0) => {
    const s = el('g', { transform: `translate(${x} ${y})` }, fx2);
    const in1 = el('g', { opacity: 0 }, s);
    P(in1, 'M0,-17 L5,-5 L17,0 L5,5 L0,17 L-5,5 L-17,0 L-5,-5Z', K.gold, THIN);
    tween(in1, [{ transform: 'scale(0.2) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.3) rotate(40deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(0.6) rotate(80deg)', opacity: 0 }], { duration: 440, delay }).then(() => s.remove());
  };

  return {
    parts,
    sync,
    destroy() { loops.forEach(a => a.cancel()); },
    react: {
      // the cone wobbles on its post and the cherry bounces
      sign: async () => {
        tween(cone, rot(0, -6, 7, -5, 4, -2, 0), { duration: 900, fill: 'none' });
        tween(cherry, [0, -22, 0, -12, 0, -5, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 900, fill: 'none', easing: 'ease-out' });
        await wait(480);
      },
      // a gust: the parasol flips inside out, shudders and snaps back
      parasol: async () => {
        tween(canopy, [
          { transform: 'rotate(0deg) scaleY(1)' },
          { transform: 'rotate(10deg) scaleY(0.2)', offset: 0.16 },
          { transform: 'rotate(5deg) scaleY(-0.95)', offset: 0.3 },
          { transform: 'rotate(-4deg) scaleY(-0.8)', offset: 0.42 },
          { transform: 'rotate(4deg) scaleY(-0.92)', offset: 0.56 },
          { transform: 'rotate(-2deg) scaleY(-0.85)', offset: 0.68 },
          { transform: 'rotate(3deg) scaleY(0.2)', offset: 0.82 },
          { transform: 'rotate(-3deg) scaleY(1.12)', offset: 0.92 },
          { transform: 'rotate(0deg) scaleY(1)' },
        ], { duration: 1200, fill: 'none', easing: 'ease-in-out' });
        flaps.forEach((fl, i) => tween(fl, rot(0, 26, -20, 14, -8, 0), { duration: 800, delay: i * 30, fill: 'none' }));
        await wait(520);
      },
      // the stack wobbles and the top cup hops
      cups: async () => {
        tween(cups, rot(0, -6, 5, -4, 2, 0), { duration: 620, fill: 'none' });
        tween(cupTop, [{ transform: 'translateY(0px) rotate(0deg)' }, { transform: 'translateY(-38px) rotate(-16deg)', offset: 0.4 }, { transform: 'translateY(0px) rotate(0deg)', offset: 0.75 }, { transform: 'translateY(-8px) rotate(4deg)', offset: 0.87 }, { transform: 'translateY(0px) rotate(0deg)' }], { duration: 640, fill: 'none', easing: 'ease-out' });
        await wait(460);
      },
      // he sits up tall and twitches his tail
      squirrel: async () => {
        tween(sq, [{ transform: 'translateY(0px) scale(1,1)' }, { transform: 'translateY(-10px) scale(0.96,1.14)', offset: 0.25 }, { transform: 'translateY(-10px) scale(0.96,1.14)', offset: 0.75 }, { transform: 'translateY(0px) scale(1,1)' }], { duration: 900, fill: 'none' });
        tween(sqTail, rot(0, 20, -14, 20, -14, 16, -8, 0), { duration: 900, fill: 'none' });
        await wait(480);
      },
      // a few kernels pop inside the glass
      machine: async () => {
        rattle(0.7);
        burst(4, PILE_TOP[Math.min(3, game.flags.turns || 0)]);
        await wait(440);
      },
      // nothing more to pop: the crank just goes round
      handle: async () => {
        turn();
        rattle(0.5);
        await wait(480);
      },
      // the crank goes round, the kettle rattles and popcorn bursts up inside the glass
      'handle-turn': async () => {
        const n = Math.min(3, game.flags.turns || 0);
        turn();
        rattle(1.2);
        burst(10, PILE_TOP[n], 120);
        tween(piles[n], [{ transform: 'scaleY(0.25)' }, { transform: 'scaleY(0.25)', offset: 0.3 }, { transform: 'scaleY(1.14)', offset: 0.72 }, { transform: 'scaleY(1)' }], { duration: 560, fill: 'none', easing: 'ease-out' });
        if (n >= 3) {
          // the box of popcorn pops up on its tray
          tween(boxIn, [{ transform: 'scale(0.1)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: 0.6 }, { transform: 'scale(0.94)', opacity: 1, offset: 0.8 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: 300, fill: 'backwards', easing: 'ease-out' });
          spark(470, 380, 520); spark(534, 392, 600);
          await wait(640);
        } else await wait(520);
      },
    },
  };
}
