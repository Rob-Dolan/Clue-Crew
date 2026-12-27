// Little Farm: three stable doors. The brush hangs by the pony.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, Far, patch, pattern, shadow, lighten, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { stickerTap, takeItem } from '../common.js';
import { ZOO, sky, hills, tree, bush, fence, bunting, windLeaves, tufts, signpost } from '../scenery.js';

const ID = 'little-farm';
const H = T.hints[ID];

// x is the left edge of the door's tappable area; its opening starts 8 units further in.
const DOORS = [
  { n: 1, who: 'cow', sound: 'moo', x: 152 },
  { n: 2, who: 'sheep', sound: 'baa', x: 352 },
  { n: 3, who: 'pony', sound: 'neigh', x: 552 },
];

const door = d => ({
  id: 'door-' + d.n,
  box: [d.x, 274, 166, 208],
  label: s => s.flags['door' + d.n] ? `${d.who}\n(door open)` : 'stable door',
  tap: async g => {
    g.sfx.fun(d.sound);
    if (!g.flags['door' + d.n]) {
      g.set('door' + d.n);
      return g.react('door-open-' + d.n, 'pop');
    }
    return g.react(d.who);
  },
});

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#a9744a',
  wind: 0.6,

  objects: [
    { id: 'vane', label: 'weather\nvane', box: [383, 98, 104, 104], fun: true, sound: 'twinkle', tap: g => g.react('vane', 'wobble', 900) },
    { id: 'barrow', label: 'wheelbarrow', box: [70, 484, 222, 150], fun: true, sound: 'boing', tap: g => g.react('barrow') },
    { id: 'hens', label: 'hens', box: [290, 540, 204, 108], fun: true, sound: 'squeak', tap: g => g.react('hens', 'pop') },
    {
      // the bubble sits above her horns, so it never hides her face
      id: 'goat', label: 'goat', box: [794, 300, 182, 264], mouth: [857, 300], fun: true, sound: 'maa',
      tap: stickerTap('sticker-goat', 'goat', async g => {
        await g.say('goat', T.goat);
        await g.react('goat');
      }),
    },
    ...DOORS.map(door),
    {
      id: 'brush', label: 'brush', box: [634, 290, 72, 86],
      show: s => !!s.flags.door3 && !s.flags.brushTaken,
      tap: takeItem('brush', 'brush', 'brushTaken'),
    },
  ],

  hint(s) {
    if (s.flags.brushTaken) return null;
    if (s.flags.door3) return { id: 'take', nudge: H.take, sparkle: 'brush' };
    return { id: 'doors', nudge: H.doors[0], clear: H.doors[1], sparkle: DOORS.filter(d => !s.flags['door' + d.n]).map(d => 'door-' + d.n) };
  },

  art,
};

// ============================================================================
// Art. A bright, windy morning in the farmyard. One-point perspective, vanishing
// point (460, 330), behind the middle of the stable: the mown stripes of the
// grass and the worn tracks of the yard run to it, and the fields, trees and
// windmill shrink and pale towards the horizon.
// ============================================================================

const K = {
  red: '#e9483f', redLt: '#ff7a66', redDk: '#b8323a',
  white: '#fffdf2', cream: '#fff6de', creamDk: '#e2d2ac',
  roof: '#5f73b0', roofLt: '#8ea0d4', roofDk: '#42528a',
  dark: '#3a2f4a', stall: '#4d3556',
  hay: '#f6cf58', hayLt: '#ffe796', hayDk: '#d9a12e',
  teal: '#2caba4', tealDk: '#1f807b',
  pink: '#ffb8c8', blush: '#ff8f85',
  tan: '#c98a4c', tanLt: '#f3d2a4', horn: '#d9c9a0',
  grey: '#4a4f6a', metal: '#b9c1d6', metalLt: '#e3e8f3',
  gold: '#ffc93c', orange: '#f08a2c',
};
const SHADE = '#141038';   // the kit's shadow tint, for flat shade patches

const VP = { x: 460, y: 330 };
const f = v => +v.toFixed(1);
/** Sub-paths, so that many small shapes can share one element. */
const ell = (x, y, rx, ry = rx) => `M${f(x - rx)},${f(y)}a${rx},${ry} 0 1,0 ${rx * 2},0a${rx},${ry} 0 1,0 ${-rx * 2},0`;
const rect = (x, y, w, h) => `M${x},${y}h${w}v${h}h${-w}Z`;

function art(game, layer) {
  // five depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const back = game.depth('fields', 4);
  const mid = game.depth('middle-stage', 7);
  const near = game.depth('farmyard', 9.5);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  const parts = {};
  const loops = [];
  const loop = (node, frames, ms, opts) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts })); };
  const show = (n, on) => { n.style.display = on ? '' : 'none'; };
  const rot = (...a) => a.map(d => ({ transform: `rotate(${d}deg)` }));
  const pivot = (parent, at = '50% 100%') => el('g', { style: `transform-box:fill-box;transform-origin:${at}` }, parent);
  const THIN = { 'stroke-width': 2 };
  const LN2 = { class: 'ln ln2' };
  /** An outlined stroke: the ink line with a coloured line on top. */
  const rope = (g, d, color, w) => { Ln(g, d, INK, w + 4.5); return Ln(g, d, color, w, LN2); };

  // ------------------------------------------------------- far: sky and hills
  sky(far, 340, { sun: [196, 152], clouds: [[330, 110, 0.6], [642, 142, 0.7], [906, 216, 0.8]] });
  hills(far, 304, ZOO.hillFar, 44, 1);
  const birds = el('g', { class: 'swim', style: '--sx:120px;--sy:-10px;--t:19s' }, far);
  Ln(birds, 'M560,120 q7,-8 13,0 q6,-8 13,0 M606,100 q5,-6 10,0 q5,-6 10,0 M860,150 q5,-6 10,0 q5,-6 10,0', INK, 2.5, { opacity: 0.5 });
  // a windmill on the far hill, its sails turning in the wind
  const mill = G(far, 46, 310);
  Far(mill, 'M-11,0 L-7,-44 H7 L11,0Z', distant(K.cream, 0.12));
  Far(mill, 'M-9,-44 L0,-56 L9,-44Z', distant(K.red, 0.25));
  el('path', { d: 'M-3,0 v-9 h6 v9Z M-2,-30 h4 v6 h-4Z', fill: distant(K.dark, 0.4) }, mill);
  const sails = el('g', { class: 'crank', style: 'animation-duration:6s' }, G(far, 46, 264));
  Far(sails, 'M-2,-5 h9 v-25 h-9Z M5,-2 v9 h25 v-9Z M2,5 h-9 v25 h9Z M-5,2 v-9 h-25 v9Z', K.white);
  Ln(sails, 'M0,-30 V30 M-30,0 H30', INK, 1.8, { opacity: 0.6 });

  // ---------------------------------------- back: the fields, to the horizon
  hills(back, 328, ZOO.hillMid, 22, 2);
  el('rect', { x: -30, y: 336, width: 1084, height: 450, fill: ZOO.grass }, back);
  let mown = '';
  for (let i = -8; i <= 8; i++) mown += `M${VP.x},${VP.y + 6}L${VP.x + i * 190 - 48},800L${VP.x + i * 190 + 48},800Z`;
  el('path', { d: mown, fill: ZOO.grassLt, opacity: 0.5 }, back);
  // a wheat field with haystacks, pale with distance
  el('path', { d: 'M800,340 H1054 V374 H786Z M-30,342 H90 L98,368 H-30Z', fill: distant(K.hay, 0.16) }, back);
  Ln(back, 'M804,348 H1054 M797,357 H1054 M791,366 H1054 M-30,350 H93 M-30,359 H96', distant(K.hayDk, 0.2), 1.5, { opacity: 0.7 });
  Far(back, 'M866,370 C866,350 896,350 896,370Z M916,364 C916,351 936,351 936,364Z', distant(K.hay, 0.05));
  el('rect', { x: -30, y: 336, width: 1084, height: 12, fill: '#5d7fc4', opacity: 0.12 }, back);
  const pale = { far: true, leaf: distant(ZOO.leaf, 0.28), leafLt: distant(ZOO.leafLt, 0.24), leafDk: distant(ZOO.leafDk, 0.28) };
  bush(back, 20, 350, 0.42, pale);

  // ------------------------------------------------------------- middle stage
  // behind the paddock fences: an apple tree and a flowering bush
  tree(mid, 1004, 450, 0.8, { fruit: K.red });
  bush(mid, 34, 452, 0.7, { flowers: '#ff8ac8' });
  fence(mid, -30, 100, 456, 56);
  fence(mid, 772, 1054, 456, 56);

  // the worn earth of the yard, with tracks that run to the vanishing point
  const YARD = 'M132,474 H742 C772,520 816,600 852,790 H-6 C2,700 42,600 132,474Z';
  el('path', { d: YARD }, el('clipPath', { id: 'lf-yard' }, defs));
  el('path', { d: YARD, fill: ZOO.path, stroke: ZOO.pathDeep, 'stroke-width': 3, 'stroke-opacity': 0.55 }, mid);
  let tracks = '';
  for (let i = -3; i <= 3; i++) tracks += `M${VP.x},${VP.y}L${VP.x + i * 175 - 42},800L${VP.x + i * 175 + 42},800Z`;
  el('path', { d: tracks, fill: ZOO.pathLt, opacity: 0.65, 'clip-path': 'url(#lf-yard)' }, mid);
  el('path', { d: [[214, 522, 4], [300, 508, 3], [522, 516, 4], [640, 536, 3], [706, 574, 4], [250, 668, 5], [560, 660, 5], [118, 560, 3], [470, 540, 3], [700, 640, 4]].map(([x, y, r]) => ell(x, y, r, r * 0.6)).join(''), fill: ZOO.pathDk }, mid);
  el('path', { d: 'M88,480 H782 L802,500 H70Z', fill: SHADE, opacity: 0.16 }, mid);

  // ---- the stable -------------------------------------------------------------
  const boards = pattern(defs, 'lf-boards', 24, 48, p => {
    el('rect', { width: 24, height: 48, fill: K.red }, p);
    el('path', { d: 'M0.8,0 V48', stroke: K.redDk, 'stroke-width': 1.6, fill: 'none' }, p);
    el('path', { d: 'M9,8 q2,6 0,11 M17,29 q-2,5 0,10', stroke: K.redDk, 'stroke-width': 1.2, fill: 'none', opacity: 0.6 }, p);
  });
  R(mid, 100, 262, 670, 218, boards);
  patch(mid, 'M102,266 H768 V290 H102Z', SHADE, 0.2);         // the shadow of the eaves
  P(mid, rect(94, 262, 18, 218) + rect(758, 262, 18, 218), K.white);   // corner posts
  patch(mid, rect(104, 268, 6, 210) + rect(768, 268, 6, 210), K.creamDk);
  // the roof: slate shingles, light along the ridge and shaded above the eaves
  P(mid, 'M74,264 L134,200 H736 L796,264Z', K.roof);
  patch(mid, 'M135,202 H735 L743,211 H127Z', K.roofLt);
  patch(mid, 'M88,250 H782 L794,263 H76Z', K.roofDk, 0.7);
  let shingles = 'M116,220 H754 M98,240 H772';
  for (let x = 146; x < 736; x += 38) shingles += `M${x},203 V220`;
  for (let x = 128; x < 754; x += 38) shingles += `M${x},220 V240`;
  for (let x = 110; x < 772; x += 38) shingles += `M${x},240 V258`;
  Ln(mid, shingles, K.roofDk, 2);
  R(mid, 74, 257, 722, 12, K.white, { rx: 4 });
  // the hay loft: a gable over the middle door, with hay poking out of its round window
  P(mid, 'M354,266 L435,190 L516,266Z', K.red);
  patch(mid, 'M435,192 L516,266 H476Z', K.redDk, 0.5);
  P(mid, 'M338,270 L435,178 L532,270 H512 L435,198 L358,270Z', K.white);
  C(mid, 435, 240, 20, K.white); C(mid, 435, 240, 14, K.stall, THIN);
  const loft = pivot(mid);
  P(loft, 'M421,246 C418,236 426,234 429,238 C430,228 440,228 441,237 C446,232 454,238 449,246 C447,254 423,254 421,246Z', K.hay, THIN);
  loop(loft, rot(-5, 5), 900);
  // a lantern and a bucket by the wall, milk churns at the corner
  el('path', { d: ell(74, 490, 30, 5) + ell(131, 481, 19, 4), fill: SHADE, opacity: 0.2 }, mid);
  rope(mid, 'M750,312 H738 V320', K.dark, 1.5);
  P(mid, 'M731,322 h14 l3,5 v16 l-3,4 h-14 l-3,-4 v-16Z', K.gold, THIN);
  patch(mid, 'M733,327 h4 v16 h-4Z', K.hayLt);
  P(mid, 'M116,454 H144 L140,480 H120Z', K.metal, THIN);
  Ln(mid, 'M117,456 C118,438 142,438 143,456 M119,464 H141', INK, 2);
  rope(mid, 'M327,318 C325,340 345,340 343,318 M527,318 C525,340 545,340 543,318', K.gold, 3.5);   // lucky horseshoes
  tufts(mid, [[784, 486, 0.9]]);
  // a tub of tulips by the corner
  const tulips = el('g', { class: 'grass', style: 'animation-duration:2.1s' }, mid);
  Ln(tulips, 'M62,466 Q60,452 56,440 M74,466 V434 M86,466 Q88,452 92,442', ZOO.leafDk, 3);
  P(tulips, 'M50,440 C48,430 52,426 56,432 C60,426 64,430 62,440 C60,446 52,446 50,440Z M86,442 C84,432 88,428 92,434 C96,428 100,432 98,442 C96,448 88,448 86,442Z', K.red, THIN);
  P(tulips, 'M68,434 C66,424 70,420 74,426 C78,420 82,424 80,434 C78,440 70,440 68,434Z', K.gold, THIN);
  P(mid, 'M50,464 H98 L93,490 H55Z', ZOO.wood);
  Ln(mid, 'M52,472 H96 M54,482 H94', ZOO.woodDk, 2.5);

  // ---- the three half doors -----------------------------------------------------
  const OX = DOORS.map(d => d.x + 8);
  const each = fn => OX.map(fn).join('');
  P(mid, each(x => rect(x - 9, 275, 168, 205)), K.white);                 // frames
  P(mid, each(x => rect(x, 284, 150, 194)), K.stall);                     // the dark stalls
  Ln(mid, each(x => `M${x + 24},300 V380 M${x + 52},300 V380 M${x + 80},300 V380 M${x + 108},300 V380`), K.dark, 2.5);
  patch(mid, each(x => rect(x + 2, 286, 146, 14)), SHADE, 0.35);          // shade under the lintel
  P(mid, each(x => rect(x + 138, 284, 12, 96)), ZOO.woodDk, THIN);        // the post inside each door
  P(mid, each(x => rect(x + 118, 299, 26, 7)), ZOO.woodLt, THIN);         // and its peg

  // the grooming brush, hanging from the peg by the pony
  const brush = el('g', null, mid);
  const swing = el('g', { class: 'sway', style: 'animation-duration:2.4s' }, brush);
  Ln(swing, 'M684,305 L672,318 M684,305 L664,320', INK, 2.5);
  game.icon(swing, 'brush', 668, 340, 0.76);
  parts.brush = swing;

  // the lower doors, with a cross brace and a ledge on top
  P(mid, each(x => rect(x, 380, 150, 98)), K.red);
  patch(mid, each(x => rect(x + 2, 458, 146, 18)), K.redDk, 0.6);
  const cross = each(x => `M${x + 10},401 L${x + 140},468 M${x + 140},401 L${x + 10},468 M${x + 9},469 H${x + 141}`);
  Ln(mid, cross, INK, 10); Ln(mid, cross, K.white, 5.5, LN2);
  P(mid, each(x => rect(x - 3, 378, 156, 11)), K.white);

  // ---- who lives behind the doors: toy heads that lean out over the ledge --------
  const eyes = (g, x, y, i = 0) => {
    const e = el('g', { class: 'blink', style: `animation-delay:${-i * 1.3}s` }, g);
    el('path', { d: ell(-x, y, 4.2, 6) + ell(x, y, 4.2, 6), fill: INK }, e);
    el('path', { d: ell(-x + 1.3, y - 2.5, 1.7) + ell(x + 1.3, y - 2.5, 1.7), fill: '#ffffff' }, e);
  };
  const cheeks = (g, x, y, o = 0.65) => el('path', { d: ell(-x, y, 6.5, 4.5) + ell(x, y, 6.5, 4.5), fill: K.blush, opacity: o }, g);
  const ears = (g, dl, dr, cl, cr = cl) => {
    const l = pivot(g, '100% 60%'), r = pivot(g, '0% 60%');
    P(l, dl, cl); P(r, dr, cr);
    return [l, r];
  };
  const HEADS = {
    cow(g) {
      const horns = 'M-18,-30 C-26,-36 -30,-44 -24,-48 M18,-30 C26,-36 30,-44 24,-48';
      Ln(g, horns, INK, 8); Ln(g, horns, K.cream, 4, LN2);
      const e = ears(g, 'M-22,-18 L-46,-22 L-30,-6Z', 'M22,-18 L46,-22 L30,-6Z', K.white, K.dark);
      P(g, 'M-24,-16 C-24,-40 24,-40 24,-16 C24,4 18,24 0,24 C-18,24 -24,4 -24,-16Z', K.white);
      patch(g, 'M3,-35 C15,-36 23,-28 23.5,-17 C15,-15 6,-21 3,-35Z', K.dark);
      Ln(g, 'M-6,-33 Q-3,-41 0,-34 Q3,-41 6,-33', INK, 2.4);
      E(g, 0, 12, 18, 12, K.pink);
      el('path', { d: ell(-7, 11, 2.6) + ell(7, 11, 2.6), fill: '#b05a78' }, g);
      eyes(g, 11, -8, 0); cheeks(g, 19, 0, 0.5);
      return e;
    },
    sheep(g) {
      P(g, 'M-34,12 C-43,8 -43,-6 -34,-10 C-41,-24 -28,-37 -16,-32 C-14,-46 4,-48 10,-39 C24,-48 41,-34 34,-20 C43,-14 43,4 34,10 C30,17 22,15 20,10 H-20 C-22,15 -30,17 -34,12Z', K.white);
      const e = ears(g, 'M-18,-8 L-34,-4 L-22,6Z', 'M18,-8 L34,-4 L22,6Z', K.grey);
      P(g, 'M-18,-8 C-18,-26 18,-26 18,-8 C18,10 12,26 0,26 C-12,26 -18,10 -18,-8Z', K.grey);
      P(g, 'M-17,-20 C-19,-30 -9,-34 -5,-31 C-3,-39 5,-39 6,-31 C12,-34 19,-28 17,-20 C17,-14 9,-12 5,-15 C2,-11 -3,-11 -5,-15 C-9,-12 -17,-14 -17,-20Z', K.white);
      const b = el('g', { class: 'blink', style: 'animation-delay:-1.3s' }, g);
      el('path', { d: ell(-8, -2, 4.6, 6.4) + ell(8, -2, 4.6, 6.4), fill: '#ffffff' }, b);
      el('path', { d: ell(-8, -1, 2.6) + ell(8, -1, 2.6), fill: INK }, b);
      cheeks(g, 12, 8, 0.5);
      Ln(g, 'M-4,14 Q0,17 4,14', '#ffffff', 2.4);
      return e;
    },
    pony(g) {
      const e = ears(g, 'M-20,-24 L-26,-44 L-8,-34Z', 'M20,-24 L26,-44 L8,-34Z', K.tan);
      P(g, 'M-22,-20 C-22,-42 22,-42 22,-20 C22,0 18,22 0,22 C-18,22 -22,0 -22,-20Z', K.tan);
      // her forelock, tossed by the wind
      const mane = el('g', { class: 'grass', style: 'transform-origin:50% 0%;animation-duration:1.7s' }, g);
      P(mane, 'M-8,-40 C-2,-28 -14,-20 -6,-10 C2,-18 10,-26 8,-40Z', '#fff0c4');
      E(g, 0, 10, 16, 12, K.tanLt);
      el('path', { d: ell(-6, 9, 2.4) + ell(6, 9, 2.4), fill: '#6a4a2c' }, g);
      Ln(g, 'M-4,15 Q0,18 4,15', '#6a4a2c', 2.2);
      eyes(g, 11, -8, 2); cheeks(g, 17, 0);
      return e;
    },
  };
  const CENTRE = [[235, 352, 1.25], [435, 350, 1.25], [603, 353, 1.2]];
  const beasts = DOORS.map((d, i) => {
    const at = G(mid, ...CENTRE[i]);
    const head = el('g', { style: 'transform-origin:0px 26px' }, at);
    const idle = el('g', { class: 'nod', style: `animation-duration:${1.9 + i * 0.4}s` }, head);
    return { at, head, ears: HEADS[d.who](idle) };
  });

  // the upper doors: shut (they rattle now and then), or swung open against the wall
  const leaves = OX.map((x, i) => {
    const at = `transform-origin:${x}px 332px`;
    const shut = el('g', { style: at }, mid);
    R(shut, x, 284, 150, 96, K.red);
    patch(shut, rect(x + 2, 286, 146, 7), K.redLt, 0.8);
    const z = `M${x + 10},294 H${x + 140} V370 H${x + 10}Z M${x + 10},370 L${x + 140},294`;
    Ln(shut, z, INK, 10); Ln(shut, z, K.white, 5.5, LN2);
    C(shut, x + 120, 344, 7.5, K.gold);
    el('path', { d: rect(x - 5, 299, 20, 7) + rect(x - 5, 358, 20, 7), fill: INK }, shut);
    if (shut.animate) loops.push(shut.animate([
      { transform: 'translate(0px,0px)', offset: 0 }, { transform: 'translate(0px,0px)', offset: 0.88 },
      { transform: 'translate(1.5px,-2px)', offset: 0.91 }, { transform: 'translate(0px,0px)', offset: 0.94 },
      { transform: 'translate(1.5px,-1.5px)', offset: 0.97 }, { transform: 'translate(0px,0px)', offset: 1 },
    ], { duration: 4200 + i * 900, delay: -i * 1500, iterations: Infinity }));
    const open = el('g', { style: at }, mid);
    P(open, `M${x},284 L${x - 42},272 V392 L${x},380Z`, K.redDk);
    const zo = `M${x - 7},292 L${x - 35},284 V380 L${x - 7},372Z M${x - 7},372 L${x - 35},284`;
    Ln(open, zo, INK, 7.5); Ln(open, zo, K.white, 3.6, LN2);
    return { shut, open };
  });

  // ---- the weather vane: a golden rooster that swings round in the wind -----------
  Ln(mid, 'M435,180 V122 M413,166 H457', INK, 4.5);
  P(mid, ell(411, 166, 4.5) + ell(459, 166, 4.5) + ell(435, 178, 6.5), K.gold, THIN);
  const vane = el('g', { style: 'transform-origin:435px 150px' }, mid);
  P(vane, 'M386,148 L404,137 V144 H466 L474,135 H486 L477,148 L486,161 H474 L466,152 H404 V159Z', K.gold);
  const cock = G(vane, 437, 144, 1.2);
  P(cock, 'M8,-16 C14,-34 30,-40 34,-28 C28,-30 26,-24 30,-16 C24,-8 14,-8 8,-12Z', K.orange, THIN);
  Ln(cock, 'M-3,-4 V0 M5,-4 V0', INK, 2.6);
  E(cock, 1, -14, 15, 11.5, K.gold);
  C(cock, -12, -27, 8.5, K.gold);
  P(cock, 'M-17,-34 C-20,-41 -14,-43 -12,-38 C-10,-44 -4,-41 -7,-34Z', K.red, THIN);
  P(cock, 'M-20,-28 L-29,-25 L-20,-22Z', K.orange, THIN);
  C(cock, -17, -19, 3.2, K.red, THIN);
  el('path', { d: ell(-14, -28, 1.9), fill: INK }, cock);
  patch(cock, 'M-4,-16 C2,-21 12,-19 13,-13 C8,-8 0,-9 -4,-16Z', K.orange, 0.8);
  loop(vane, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(1)', offset: 0.3 }, { transform: 'scaleX(-1)', offset: 0.7 }, { transform: 'scaleX(-1)' }], 1900);
  parts.vane = vane;
  // two little birds on the ridge
  [[598, 199, 1, 0], [627, 199, -1, -0.5]].forEach(([x, y, sx, dl]) => {
    const b = el('g', { class: 'bob', style: `animation-duration:1.1s;animation-delay:${dl}s` }, el('g', { transform: `translate(${x} ${y}) scale(${sx} 1)` }, mid));
    P(b, 'M-11,-9 C-11,-19 1,-19 2,-11 L13,-14 C12,-5 8,0 -1,0 C-8,0 -11,-4 -11,-9Z', '#4f8fe8', THIN);
    P(b, 'M-11,-11 L-17,-9 L-11,-7Z', K.gold, { 'stroke-width': 1.5 });
    el('path', { d: ell(-6, -11, 1.6), fill: INK }, b);
  });
  const midParty = el('g', null, mid);

  // --------------------------------------------------------------- the farmyard
  // milk churns at the corner of the stable
  const churn = (x, y) => `M${x - 12},${y} V${y - 26} C${x - 12},${y - 33} ${x - 7},${y - 34} ${x - 7},${y - 40} H${x + 7} C${x + 7},${y - 34} ${x + 12},${y - 33} ${x + 12},${y - 26} V${y}Z M${x - 9},${y - 40} v-5 h18 v5`;
  el('path', { d: ell(752, 492, 34, 6), fill: SHADE, opacity: 0.2 }, near);
  P(near, churn(738, 490) + churn(768, 494), K.metal);
  patch(near, 'M730,466 h5 v20 h-5Z M760,470 h5 v20 h-5Z', K.metalLt);
  tufts(near, [[58, 506, 0.9], [20, 590, 1.1], [790, 520, 0.9], [984, 584, 1], [842, 644, 1.1], [1004, 498, 0.8]]);
  // daisies in the grass
  const DAISY = [[24, 520], [70, 540], [36, 612], [826, 584], [900, 626], [990, 540], [1016, 606], [800, 548], [958, 600]];
  el('path', { d: DAISY.map(([x, y]) => ell(x - 4, y, 3) + ell(x + 4, y, 3) + ell(x, y - 4, 3) + ell(x, y + 4, 3)).join(''), fill: '#ffffff', stroke: INK, 'stroke-width': 1 }, near);
  el('path', { d: DAISY.map(([x, y]) => ell(x, y, 2.6)).join(''), fill: K.gold }, near);

  // pumpkins by the sign, and wisps of hay blown about the yard
  el('path', { d: ell(879, 630, 25, 5) + ell(921, 634, 16, 4), fill: SHADE, opacity: 0.2 }, near);
  P(near, 'M858,624 C850,606 866,596 878,600 C890,596 906,606 898,624 C892,632 864,632 858,624Z M908,630 C903,618 913,612 920,614 C928,612 937,618 932,630 C928,635 912,635 908,630Z', K.orange);
  Ln(near, 'M878,600 C872,608 872,620 876,629 M878,600 C884,608 884,620 880,629 M920,614 C917,620 917,626 919,633', '#c96a1c', 2);
  rope(near, 'M878,600 q2,-8 8,-9 M920,614 q1,-6 6,-7', ZOO.leaf, 2.5);
  Ln(near, 'M300,520 q7,-5 15,-1 M308,524 q6,2 12,-2 M520,560 q8,-5 16,0 M600,604 q6,-6 14,-3 M606,608 q6,1 10,-3 M150,652 q8,-5 17,-1 M660,522 q6,-5 13,-1 M540,644 q7,-4 14,0', K.hayDk, 2);

  // ---- the goat on her hay bale (the sticker animal) ------------------------------
  shadow(near, 884, 566, 98, 12);
  P(near, 'M800,486 L816,466 H950 L966,486Z', K.hayLt);
  P(near, 'M800,486 H966 V560 Q966,566 960,566 H806 Q800,566 800,560Z', K.hay);
  patch(near, 'M802,542 H964 V560 Q964,564 960,564 H806 Q802,564 802,560Z', K.hayDk, 0.55);
  Ln(near, 'M812,500 h26 M860,510 h30 M930,502 h22 M818,528 h20 M876,536 h28 M936,528 h18 M826,476 h24 M890,474 h30', K.hayDk, 2);
  Ln(near, 'M846,468 V566 M920,468 V566', K.redDk, 4);
  Ln(near, 'M800,512 l-9,-4 M800,540 l-10,3 M966,520 l9,-5 M966,548 l10,2', K.hayDk, 2.5);
  const goat = el('g', { style: 'transform-origin:20px 0px' }, G(near, 884, 474, 1.12));
  const wag = pivot(goat, '0% 100%');
  P(wag, 'M60,-72 C62,-92 80,-92 75,-76 C72,-67 64,-66 60,-72Z', K.cream);
  loop(wag, rot(-8, 16), 280);
  const legs = 'M2,-40 V-10 M36,-40 V-10 M54,-42 V-10';
  const hoof = x => `M${x - 6.5},-11 h13 v8 q0,3 -3,3 h-7 q-3,0 -3,-3Z`;
  Ln(goat, legs, INK, 13); Ln(goat, legs, K.cream, 8, LN2);
  P(goat, hoof(2) + hoof(36) + hoof(54), K.dark, THIN);
  const stamp = el('g', null, goat);
  Ln(stamp, 'M-14,-42 V-10', INK, 13); Ln(stamp, 'M-14,-42 V-10', K.cream, 8, LN2);
  P(stamp, hoof(-14), K.dark, THIN);
  P(goat, 'M-42,-96 C-42,-74 -35,-56 -25,-48 C-17,-38 2,-30 22,-30 C52,-30 70,-36 70,-58 C72,-90 26,-92 -2,-85 L-4,-100Z', K.cream);
  patch(goat, 'M14,-84 C34,-91 60,-85 67,-66 C50,-60 28,-64 14,-84Z', K.tan);
  patch(goat, 'M-18,-43 C0,-34 44,-31 65,-45 C55,-33 38,-31.5 22,-31.5 C6,-31.5 -9,-35 -18,-43Z', K.creamDk);
  const goatHead = el('g', { style: 'transform-origin:0px 20px' }, G(goat, -24, -100));
  const gh = el('g', { class: 'nod', style: 'animation-duration:2.3s' }, goatHead);
  const gHorns = 'M-12,-30 C-18,-46 -30,-46 -34,-36 M12,-30 C18,-46 30,-46 34,-36';
  Ln(gh, gHorns, INK, 9); Ln(gh, gHorns, K.horn, 5, LN2);
  const goatEars = ears(gh, 'M-22,-18 L-44,-20 L-28,-6Z', 'M22,-18 L44,-20 L28,-6Z', K.cream);
  const beard = el('g', { class: 'grass', style: 'transform-origin:50% 0%;animation-duration:1.1s' }, gh);
  P(beard, 'M-6,22 L0,44 L6,22Z', K.cream);
  P(gh, 'M-24,-14 C-24,-38 24,-38 24,-14 C24,6 16,24 0,24 C-16,24 -24,6 -24,-14Z', K.cream);
  patch(gh, 'M-22,-18 C-22,-34 0,-36 0,-36 C-8,-28 -12,-18 -12,-6 C-18,-8 -22,-12 -22,-18Z', K.tan);
  E(gh, 0, 10, 13, 10, '#ffd0c8', THIN);
  el('path', { d: ell(-4, 8, 2) + ell(4, 8, 2), fill: INK }, gh);
  Ln(gh, 'M-4,13 Q0,17 4,13', INK, 2.6);
  eyes(gh, 11, -10, 1); cheeks(gh, 19, 2, 0.5);
  parts.goat = goat;

  // ---- the wheelbarrow of hay ---------------------------------------------------
  shadow(near, 178, 628, 112, 11);
  const barrow = el('g', { style: 'transform-origin:104px 626px' }, near);
  rope(barrow, 'M204,514 L244,426', ZOO.woodLt, 3.5);                       // a pitchfork stuck in the hay
  P(barrow, 'M92,550 C90,522 116,500 148,506 C166,486 212,490 222,514 C246,516 256,536 248,550Z', K.hay);
  patch(barrow, 'M112,524 C122,510 138,508 150,512 C136,514 124,518 112,524Z M168,500 C182,494 200,496 210,504 C196,502 182,500 168,500Z', K.hayLt);
  const wisps = el('g', { class: 'grass', style: 'animation-duration:1.3s' }, barrow);
  Ln(wisps, 'M120,508 q-8,-12 0,-22 M160,494 q0,-12 10,-18 M216,502 q8,-10 20,-8 M240,524 q12,-6 18,0 M132,532 h22 M178,522 h26 M206,538 h20', K.hayDk, 2.5);
  rope(barrow, 'M112,598 L262,566 L288,551 M214,590 L226,626 M210,626 H240', ZOO.wood, 4.5);
  Ln(barrow, 'M272,560 L288,551', K.red, 6);
  P(barrow, 'M80,548 H256 L230,598 H120Z', K.teal);
  patch(barrow, 'M87,551 H249 L245,559 H93Z', lighten(K.teal, 0.4));
  patch(barrow, 'M114,586 H236 L231,596 H121Z', K.tealDk, 0.8);
  C(barrow, 104, 602, 24, K.dark);
  C(barrow, 104, 602, 13, K.metalLt, THIN);
  Ln(barrow, 'M104,590 V614 M92,602 H116', K.metal, 3);
  parts.barrow = barrow;

  // ---- three hens pecking at the corn, and two chicks -----------------------------
  el('path', { d: [[310, 622], [322, 634], [352, 628], [372, 612], [386, 640], [428, 624], [474, 620], [488, 610], [300, 606]].map(([x, y]) => ell(x, y, 2.4, 1.8)).join(''), fill: K.hayDk }, near);
  const hen = (x, y, s, body, wing, flip, i) => {
    const at = el('g', { transform: `translate(${x} ${y}) scale(${flip ? -s : s} ${s})` }, near);
    el('ellipse', { cx: 3, cy: 1, rx: 24, ry: 5, fill: SHADE, opacity: 0.22 }, at);
    const hop = el('g', null, at);
    Ln(hop, 'M-3,-12 V0 M-9,0 H1 M9,-12 V0 M3,0 H13', K.orange, 3.4);
    const peck = el('g', { style: 'transform-origin:4px -4px' }, hop);
    P(peck, 'M16,-28 C24,-46 38,-42 33,-27 C31,-20 22,-18 18,-20Z', wing);
    P(peck, 'M-24,-40 C-24,-52 -6,-54 -5,-40 C8,-42 26,-34 26,-22 C26,-10 14,-6 2,-6 C-12,-6 -20,-14 -20,-24 C-20,-30 -24,-34 -24,-40Z', body);
    P(peck, 'M-20,-49 C-23,-57 -16,-58 -15,-52 C-13,-59 -6,-56 -9,-49Z', K.red, THIN);
    P(peck, 'M-24,-43 L-34,-39.5 L-24,-36Z', K.gold, THIN);
    C(peck, -21, -32, 3.4, K.red, THIN);
    el('path', { d: ell(-16, -42, 2.5), fill: INK }, peck);
    el('ellipse', { cx: -10, cy: -36, rx: 4.5, ry: 3, fill: K.blush, opacity: 0.7 }, peck);
    const flap = P(peck, 'M-2,-27 C6,-34 19,-29 19,-20 C12,-13 2,-16 -2,-27Z', wing, { ...THIN, style: 'transform-box:fill-box;transform-origin:30% 30%' });
    if (peck.animate) loops.push(peck.animate([
      { transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(0deg)', offset: 0.46 },
      { transform: 'rotate(-34deg)', offset: 0.54 }, { transform: 'rotate(-6deg)', offset: 0.62 },
      { transform: 'rotate(-34deg)', offset: 0.7 }, { transform: 'rotate(0deg)', offset: 0.8 }, { transform: 'rotate(0deg)', offset: 1 },
    ], { duration: 2300 + i * 450, delay: -i * 800, iterations: Infinity, easing: 'ease-in-out' }));
    return { hop, flap };
  };
  const hens = [
    hen(334, 604, 1, '#ffffff', '#dfe6f2', false, 0),
    hen(456, 600, 0.95, '#e2944e', '#b9652c', true, 1),
    hen(398, 630, 1.06, K.grey, '#7479a0', false, 2),
  ];
  const chick = (x, y, flip, dl) => {
    const c = el('g', { class: 'bob', style: `animation-duration:0.7s;animation-delay:${dl}s` }, el('g', { transform: `translate(${x} ${y}) scale(${flip ? -1 : 1} 1)` }, near));
    Ln(c, 'M-2,-3 V2 M3,-3 V2', K.orange, 2.4);
    P(c, 'M-10,-14 C-10,-22 0,-22 1,-15 C8,-15 11,-10 9,-6 C6,-2 -6,-2 -8,-7 C-9,-9 -10,-11 -10,-14Z', '#ffe15a', THIN);
    P(c, 'M-10,-15 L-15,-13 L-10,-11Z', K.orange, { 'stroke-width': 1.5 });
    el('path', { d: ell(-6, -15, 1.5), fill: INK }, c);
    return c;
  };
  const chicks = [chick(362, 642, false, 0), chick(438, 640, true, -0.3)];
  // a butterfly over the daisies
  const fly = el('g', null, near);
  const wings = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, fly);
  P(wings, 'M0,0 C-12,-14 -22,-6 -16,2 C-22,8 -10,14 0,2 C10,14 22,8 16,2 C22,-6 12,-14 0,0Z', '#a86cf0', THIN);
  Ln(fly, 'M0,-4 V6', INK, 3);
  loop(wings, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.25)' }], 160);
  loop(fly, [{ transform: 'translate(560px,600px)' }, { transform: 'translate(640px,570px)', offset: 0.3 }, { transform: 'translate(720px,612px)', offset: 0.6 }, { transform: 'translate(790px,584px)' }], 5600);
  const fx = el('g', null, near);
  const nearParty = el('g', null, near);

  // ----------------------------------------------------------------- foreground
  // sunflowers nod at the edge, the room's picture sign, and leaves blow across
  signpost(game, fg, 990, 600, 'room:little-farm', 0.62);
  const petals = (r1, r2, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? r1 : r2; d += (i ? 'L' : 'M') + f(Math.cos(a) * r) + ',' + f(Math.sin(a) * r); } return d + 'Z'; };
  const sunflower = (x, y, h, lean, s, dl) => {
    const g = el('g', { class: 'grass', style: `animation-duration:${3 + (h % 3) * 0.5}s;animation-delay:${dl}s` }, G(fg, x, y, s));
    rope(g, `M0,0 Q${-lean * 0.4},${-h * 0.5} ${lean},${-h}`, ZOO.leaf, 5);
    P(g, `M${f(lean * 0.1)},${f(-h * 0.36)} C${f(lean * 0.1 - 26)},${f(-h * 0.36 - 22)} ${f(lean * 0.1 - 46)},${f(-h * 0.36 - 8)} ${f(lean * 0.1 - 50)},${f(-h * 0.36 + 8)} C${f(lean * 0.1 - 30)},${f(-h * 0.36 + 10)} ${f(lean * 0.1 - 12)},${f(-h * 0.36 + 8)} ${f(lean * 0.1)},${f(-h * 0.36)}Z M${f(lean * 0.3)},${f(-h * 0.58)} C${f(lean * 0.3 + 22)},${f(-h * 0.58 - 22)} ${f(lean * 0.3 + 42)},${f(-h * 0.58 - 10)} ${f(lean * 0.3 + 46)},${f(-h * 0.58 + 4)} C${f(lean * 0.3 + 28)},${f(-h * 0.58 + 8)} ${f(lean * 0.3 + 10)},${f(-h * 0.58 + 6)} ${f(lean * 0.3)},${f(-h * 0.58)}Z`, ZOO.leaf);
    const top = G(g, lean, -h);
    P(top, petals(21, 33, 13), K.gold);
    C(top, 0, 0, 16, '#8a5a3c');
    el('path', { d: ell(-5, -4, 2) + ell(5, -4, 2) + ell(0, 5, 2) + ell(-8, 5, 1.6) + ell(8, 5, 1.6), fill: '#6a4028' }, top);
    return g;
  };
  sunflower(8, 770, 196, 22, 1, 0);
  sunflower(52, 776, 132, 12, 0.86, -1.4);
  tufts(fg, [[86, 676, 1.3], [-8, 668, 1.4]]);
  windLeaves(fg, 6, 130, 560);

  // ---- states and small animations ------------------------------------------------
  let last = game.state;
  const busy = [false, false, false];
  let party = null;
  const buildParty = () => {
    // the ending: bunting from the roof, balloons on the bale and a picnic by the hens
    bunting(midParty, -30, 112, 430, 186, 6, 34);
    bunting(midParty, 440, 186, 1054, 116, 7, 40);
    [[994, 380, K.red, 0], [1010, 414, K.gold, -0.8], [984, 436, '#4f8fe8', -1.6]].forEach(([x, y, c, dl]) => {
      const b = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:966px 494px;animation-duration:${2.4 - dl * 0.3}s;animation-delay:${dl}s` }, nearParty);
      Ln(b, `M966,494 Q${(x + 966) / 2 + 8},${(y + 494) / 2 + 10} ${x},${y + 22}`, '#ffffff', 2);
      E(b, x, y, 17, 21, c); patch(b, `M${x - 10},${y - 8} q3,-9 11,-10 q-6,4 -7,12Z`, '#ffffff', 0.6);
    });
    P(nearParty, 'M582,612 L676,600 L716,634 L614,648Z', K.red);
    patch(nearParty, 'M605.5,609 L629,606 L665.5,641 L640,644.5Z M652.5,603 L676,600 L716,634 L691,637.5Z', K.white);
    Ln(nearParty, 'M582,612 L676,600 L716,634 L614,648Z', INK, 3);
    Ln(nearParty, 'M630,612 C630,588 668,586 670,610', INK, 4);
    P(nearParty, 'M624,610 H676 L669,632 H631Z', ZOO.woodLt);
    Ln(nearParty, 'M627,619 H673 M638,611 V631 M650,611 V631 M662,611 V631', ZOO.woodDk, 2);
    party = [midParty, nearParty];
  };
  const sync = s => {
    last = s;
    const fl = s.flags;
    leaves.forEach((d, i) => {
      if (busy[i]) return;
      const on = !!fl['door' + (i + 1)];
      show(d.shut, !on); show(d.open, on); show(beasts[i].at, on);
    });
    show(brush, !!fl.door3 && !fl.brushTaken);
    if (s.ended && !party) buildParty();
    if (party) party.forEach(g => show(g, !!s.ended));
  };

  const flick = (b, ms = 520) => b.ears.forEach((e, k) => tween(e, rot(0, k ? 28 : -28, 0, k ? 18 : -18, 0), { duration: ms, fill: 'none' }));
  // the top door swings open and whoever lives there pops its head out
  const openDoor = i => async () => {
    const d = leaves[i], b = beasts[i];
    busy[i] = true;
    show(d.shut, true); show(d.open, false); show(b.at, false);
    await tween(d.shut, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.04)' }], { duration: 170, easing: 'ease-in', fill: 'none' });
    show(d.shut, false); show(d.open, true); show(b.at, true);
    tween(d.open, [{ transform: 'scaleX(0.04)' }, { transform: 'scaleX(1.25)', offset: 0.6 }, { transform: 'scaleX(1)' }], { duration: 260, easing: 'ease-out', fill: 'none' });
    await tween(b.head, [{ transform: 'scale(0.3)', opacity: 0 }, { transform: 'scale(1.16)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 340, easing: 'ease-out', fill: 'none' });
    busy[i] = false; sync(last);
    flick(b);
  };
  // the animal nods and its ears flick
  const nod = i => async () => {
    const b = beasts[i];
    tween(b.head, [0, 13, -4, 8, 0].map((y, k) => ({ transform: `translateY(${y}px) rotate(${[0, 5, -3, 3, 0][k]}deg)` })), { duration: 620, fill: 'none' });
    flick(b);
    await wait(520);
  };
  /** A wisp of hay or a feather that flies up from (x, y) and drifts down. */
  const toss = (x, y, dx, color, i = 0) => {
    const n = el('path', { d: 'M-8,0 Q0,-6 9,-1', fill: 'none', stroke: color, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, fx);
    tween(n, [
      { transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1, easing: 'ease-out' },
      { transform: `translate(${x + dx * 0.6}px,${y - 46 - i * 8}px) rotate(${dx * 4}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
      { transform: `translate(${x + dx}px,${y + 26}px) rotate(${dx * 9}deg)`, opacity: 0 },
    ], { duration: 760 + i * 90 }).then(() => n.remove());
  };

  return {
    parts,
    sync,
    destroy() { loops.forEach(a => a.cancel()); },
    react: {
      // a gust: the rooster spins round and round
      vane: async () => {
        tween(vane, [1, -1, 1, -1, 1, -1, 1].map(k => ({ transform: `scaleX(${k})` })), { duration: 1000, fill: 'none', easing: 'ease-out' });
        await wait(520);
      },
      // the barrow tips up on its wheel and rocks back; hay flies
      barrow: async () => {
        tween(barrow, rot(0, -13, 3, -7, 2, 0), { duration: 900, fill: 'none' });
        [[150, 500, -34], [196, 492, 26], [228, 512, 44]].forEach(([x, y, dx], i) => toss(x, y, dx, i % 2 ? K.hayDk : K.hay, i));
        await wait(460);
      },
      // the hens flap and scatter, then come back
      hens: async () => {
        hens.forEach((h, i) => {
          const run = [-74, -70, -16][i], up = [-34, -30, -62][i];
          tween(h.hop, [
            { transform: 'translate(0px,0px)', easing: 'ease-out' },
            { transform: `translate(${run * 0.5}px,${up}px)`, offset: 0.2, easing: 'ease-in' },
            { transform: `translate(${run}px,0px)`, offset: 0.4 },
            { transform: `translate(${run}px,0px)`, offset: 0.62, easing: 'ease-in-out' },
            { transform: 'translate(0px,0px)' },
          ], { duration: 1250, delay: i * 60, fill: 'none' });
          tween(h.flap, [1, -1.5, 1, -1.5, 1, -1.5, 1].map(k => ({ transform: `scaleY(${k})` })), { duration: 520, delay: i * 60, fill: 'none' });
        });
        chicks.forEach((c, i) => tween(c, [0, -20, 0, -12, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 560, delay: 80 + i * 110, fill: 'none', easing: 'ease-out' }));
        [[330, 566, -20], [452, 560, 22], [398, 580, 8]].forEach(([x, y, dx], i) => toss(x, y, dx, '#ffffff', i));
        await wait(540);
      },
      // she stamps her hoof and wags her beard
      goat: async () => {
        tween(stamp, [0, -13, 0, -11, 0, -8, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 640, fill: 'none', easing: 'ease-out' });
        tween(goat, [0, -4, 0, -3, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: 640, fill: 'none' });
        tween(beard, rot(0, 26, -26, 20, -20, 10, 0), { duration: 760, fill: 'none' });
        tween(goatHead, rot(0, -7, 6, -4, 0), { duration: 640, fill: 'none' });
        goatEars.forEach((e, k) => tween(e, rot(0, k ? 24 : -24, 0, k ? 16 : -16, 0), { duration: 560, fill: 'none' }));
        toss(858, 476, -24, K.hay, 0); toss(876, 478, 18, K.hayDk, 1);
        await wait(580);
      },
      'door-open-1': openDoor(0), 'door-open-2': openDoor(1), 'door-open-3': openDoor(2),
      cow: nod(0), sheep: nod(1), pony: nod(2),
    },
  };
}
