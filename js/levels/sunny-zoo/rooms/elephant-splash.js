// Elephant Splash: Peanut the baby elephant is so muddy his mum does not know him (puzzle 2).
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, shadow, mix, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { bathReady, hasTool, nextTool } from '../puzzles.js';
import { stickerTap } from '../common.js';
import { ZOO, sky, hills, tree, bush, bunting, windLeaves, tufts, flower, signpost } from '../scenery.js';

const ID = 'elephant-splash';
const H = T.hints[ID];

const openBath = async g => {
  await g.react('peanut', 'pop', 250);
  g.openCloseup('bath');
};

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#5aa9e6',
  wind: 0.4,

  objects: [
    { id: 'shower', label: 'shower tree', box: [766, 128, 204, 350], fun: true, sound: 'spray', tap: g => g.react('shower') },
    { id: 'bucket', label: 'bucket', box: [800, 546, 94, 96], fun: true, sound: 'splash', tap: g => g.react('bucket') },
    { id: 'duck', label: 'rubber duck', box: [182, 568, 96, 82], fun: true, sound: 'squeak', tap: g => g.react('duck', 'pop') },
    {
      id: 'mum', label: 'mum elephant', box: [44, 208, 440, 250], mouth: [330, 262], fun: true, sound: 'toot',
      // first tap: her sticker. After that she trumpets and thinks of a clean Peanut.
      tap: stickerTap('sticker-elephant', 'mum', async g => {
        await g.say('mum', T.elephant);
        if (g.isHome('peanut')) g.think('mum', b => { g.icon(b, 'peanut', -22, 4, 0.7); g.icon(b, 'heart', 40, -8, 0.6); });
        else g.think('mum', b => { g.icon(b, 'peanut', -22, 4, 0.7); g.icon(b, 'qmark', 40, -2, 0.6); });
        await g.react('mum');
      }),
    },
    {
      id: 'peanut', label: 'Peanut\n(all muddy)', box: [446, 440, 212, 168],
      show: s => !s.rescued.includes('peanut'),
      tap: openBath,
      use: { soap: openBath, brush: openBath },
    },
    {
      id: 'peanut-home', label: 'Peanut\n(clean, with mum)', box: [438, 366, 132, 118], fun: true, sound: 'toot',
      show: s => s.rescued.includes('peanut'),
      tap: g => g.react('peanut-home', 'pop'),
    },
  ],

  hint(s) {
    if (s.rescued.includes('peanut')) return null;
    if (!bathReady(s)) {
      return { id: 'tools', nudge: H.toolsNudge, clear: [!hasTool(s, 'soap') && H.soap, !hasTool(s, 'brush') && H.brush].filter(Boolean), sparkle: 'map' };
    }
    const b = s.puzzles.bath;
    if (!b.soap || !b.brush) return { id: 'open', nudge: H.open[0], clear: H.open[1], sparkle: 'peanut' };   // tools still in the bag
    const step = { 0: H.wet, 1: H.soapUp, 2: H.scrub, 3: H.rinse }[b.stage] || H.open;   // (a finished bath left unclosed: tapping Peanut ends it)
    return { id: 'bath-' + b.stage + (b.tool === nextTool(s) ? '-go' : ''), nudge: step[0], clear: step[1], sparkle: 'peanut', inCloseup: { id: 'bath' } };
  },

  // Mum knows him at last: a trumpet, and Peanut trots over to her side.
  async rescueAnim(g) {
    await g.react('rescue');
  },

  art,
};

// ============================================================================
// Art. A bright, windy morning in the elephants' yard. One-point perspective,
// vanishing point (512, 276): the mown stripes of the paddock and the raked
// stripes of the sandy yard run to it; the trees, the elephant house and the
// hay shrink and pale towards it.
// ============================================================================

const K = {
  ele: '#8fa3c4', eleLt: '#b9c8e0', eleDk: '#71869f', ear: '#f4a9b8', tusk: '#fff6de',
  mud: '#8a6242', mudLt: '#a57c58', mudDk: '#6c4a30',
  w2: '#9fe0ef', w3: '#6fd3f2',
  blue: '#4f8fe8', blueDk: '#3568c0',
  red: '#e9483f', yellow: '#ffd23f', yellowDk: '#f0a31e', orange: '#ff9a3c',
  hose: '#49b86b', metal: '#b9c1d6',
  white: '#ffffff', wall: '#f7dfa8', dark: '#4a3f6a', hay: '#f3d27a', rosy: '#ff8f85',
};
const SHADE = '#141038';   // the kit's shadow tint, for flat shade patches

const VP = { x: 512, y: 276 };
const MUM = [330, 326];             // the middle of mum's head
const MUD = [552, 522, 1.7];        // muddy Peanut, sitting in the wallow
const HOME = [504, 424, 1.25];       // clean Peanut, at his mum's side in the open gate
const f = v => +v.toFixed(1);
/** Many small ovals as one path. pts: [x, y, r]; k squashes them flat. */
const ovals = (pts, k = 1) => pts.map(([x, y, r]) => `M${f(x - r)},${y}a${r},${f(r * k)} 0 1,0 ${r * 2},0a${r},${f(r * k)} 0 1,0 ${-r * 2},0`).join('');
/** A water drop with its point up, around (x, y). */
const drop = (x, y, r) => `M${x},${f(y - r * 1.6)}C${f(x + r * 1.1)},${f(y - r * 0.2)} ${f(x + r)},${f(y + r)} ${x},${f(y + r)}C${f(x - r)},${f(y + r)} ${f(x - r * 1.1)},${f(y - r * 0.2)} ${x},${f(y - r * 1.6)}Z`;
/** A four-pointed sparkle around (x, y). */
const star = (x, y, r) => `M${x},${y - r}Q${f(x + r * 0.16)},${f(y - r * 0.16)} ${x + r},${y}Q${f(x + r * 0.16)},${f(y + r * 0.16)} ${x},${y + r}Q${f(x - r * 0.16)},${f(y + r * 0.16)} ${x - r},${y}Q${f(x - r * 0.16)},${f(y - r * 0.16)} ${x},${y - r}Z`;

function art(game, layer) {
  // five depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const back = game.depth('paddock', 4);
  const mid = game.depth('middle-stage', 7);
  const near = game.depth('wash-place', 9.5);
  const fg = game.depth('foreground', 12);
  const parts = {};
  const loops = [];
  const loop = (node, frames, ms, delay = 0, opts) => {
    if (!node.animate) return null;
    const a = node.animate(frames, { duration: ms, delay, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts });
    loops.push(a);
    return a;
  };
  const show = (n, on) => { n.style.display = on ? '' : 'none'; };
  const rot = (...a) => a.map(d => ({ transform: `rotate(${d}deg)` }));
  const up = (...a) => a.map(y => ({ transform: `translateY(${y}px)` }));
  const THIN = { 'stroke-width': 2 };
  const [MX, MY] = MUM;
  /** x on the line from the vanishing point to (xb, 800), at height y. */
  const ray = (xb, y) => f(VP.x + (xb - VP.x) * (y - VP.y) / (800 - VP.y));

  // ------------------------------------------------------- far: sky and hills
  sky(far, 262, { sun: [676, 138], clouds: [[150, 138, 0.85], [452, 128, 0.55], [960, 232, 0.6]] });
  Ln(far, 'M250,196 q7,-7 13,0 q7,-7 13,0 M300,172 q5,-5 10,0 q5,-5 10,0 M760,104 q6,-6 12,0 q6,-6 12,0', INK, 2, { opacity: 0.55 });
  hills(far, 232, ZOO.hillFar, 46, 1);
  hills(far, 250, ZOO.hillMid, 30, 2);

  // ------------------------------ the paddock behind the fence, back to the hills
  hills(back, 268, ZOO.hillNear, 18, 3);
  el('rect', { x: -30, y: 276, width: 1084, height: 214, fill: ZOO.grass }, back);
  el('rect', { x: -30, y: 276, width: 1084, height: 6, fill: ZOO.grassLt, opacity: 0.6 }, back);
  let stripes = '';
  for (let i = -7; i <= 7; i++) stripes += `M${VP.x},${VP.y}L${ray(VP.x + i * 180 - 46, 490)},490L${ray(VP.x + i * 180 + 46, 490)},490Z`;
  el('path', { d: stripes, fill: ZOO.grassLt, opacity: 0.5 }, back);
  // a far fence along the top of the paddock
  let rail = 'M-30,283 H1054 M-30,291 H1054';
  for (let x = -18; x < 1054; x += 46) rail += `M${x},297 V278`;
  Ln(back, rail, INK, 5, { opacity: 0.5 }); Ln(back, rail, distant(ZOO.woodLt, 0.15), 2.5);
  const pale = { far: true, leaf: distant(ZOO.leaf, 0.2), leafLt: distant(ZOO.leafLt, 0.16), leafDk: distant(ZOO.leafDk, 0.2) };
  [[92, 312, 0.68], [492, 300, 0.48], [826, 304, 0.56], [1006, 314, 0.74]].forEach(([x, y, s]) => tree(back, x, y, s, pale));
  [[18, 326, 0.6], [790, 326, 0.44], [938, 330, 0.5]].forEach(([x, y, s]) => bush(back, x, y, s, pale));
  // the elephant house: a barn with a striped roof and a big round door
  const house = el('g', null, back);
  P(house, 'M580,308 V226 H730 V308Z', K.wall, THIN);
  patch(house, 'M700,227 H729 V307 H700Z', SHADE, 0.14);
  P(house, 'M616,308 V264 C616,228 694,228 694,264 V308Z', K.dark, THIN);
  patch(house, 'M626,308 C634,290 658,284 684,308Z', K.hay);
  C(house, 598, 262, 8, K.w2, THIN); C(house, 712, 262, 8, K.w2, THIN);
  P(house, 'M566,232 L602,182 H708 L744,232Z', K.red, THIN);
  let bands = '';
  for (const k of [1, 3, 5]) bands += `M${f(602 + k * 15.14)},182 H${f(602 + (k + 1) * 15.14)} L${f(566 + (k + 1) * 25.43)},232 H${f(566 + k * 25.43)}Z`;
  patch(house, bands, K.white);
  Ln(house, 'M566,232 L602,182 H708 L744,232Z M655,182 V158', INK, 2);
  const houseFlag = el('g', { style: 'transform-origin:655px 165px' }, house);
  P(houseFlag, 'M655,158 L682,165 L655,172Z', K.yellow, THIN);
  loop(houseFlag, [{ transform: 'scaleX(1) skewY(-6deg)' }, { transform: 'scaleX(0.7) skewY(8deg)' }], 400);
  signpost(game, back, 548, 340, 'room:elephant-splash', 0.52);
  // hay and a ball to play with
  const hayG = G(back, 84, 0);
  P(hayG, 'M622,376 C628,350 648,340 668,342 C690,340 708,354 712,376Z', K.hay, THIN);
  Ln(hayG, 'M640,372 l6,-14 M660,372 l-2,-18 M680,372 l8,-12 M650,352 l8,6 M676,350 l-6,8', K.yellowDk, 2);
  const toyBall = G(back, -146, 4);
  C(toyBall, 752, 364, 15, K.blue, THIN);
  patch(toyBall, 'M741,356 C745,349 757,347 763,354 C756,353 747,354 741,356Z M740,369 C748,374 758,374 766,368 C760,378 746,378 740,369Z', K.white, 0.85);
  tufts(back, [[596, 380, 0.7], [860, 388, 0.8], [950, 372, 0.7]]);

  // ---- mum elephant: her big body, behind the fence -------------------------------
  const mumG = G(mid, MX, MY);
  el('ellipse', { cx: -112, cy: 124, rx: 196, ry: 14, fill: SHADE, opacity: 0.2 }, mumG);
  const body = el('g', { class: 'breathe' }, mumG);
  const tail = el('g', { style: 'transform-origin:-284px -6px' }, body);
  Ln(tail, 'M-284,-6 C-306,6 -312,36 -302,60', INK, 10); Ln(tail, 'M-284,-6 C-306,6 -312,36 -302,60', K.ele, 5);
  P(tail, 'M-309,56 L-294,58 L-298,80 L-306,76Z', K.eleDk, THIN);
  loop(tail, rot(-7, 9), 1300);
  R(body, -216, 60, 48, 72, K.eleDk, { rx: 16 }); R(body, -14, 60, 48, 72, K.eleDk, { rx: 16 });
  P(body, 'M-10,-80 C-90,-124 -250,-112 -284,-28 C-304,24 -296,80 -268,102 H56 C86,102 100,50 84,6Z', K.ele);
  patch(body, 'M-266,-44 C-236,-94 -150,-108 -84,-100 C-150,-96 -214,-78 -250,-28Z', K.eleLt);
  patch(body, 'M-293,30 C-292,70 -280,94 -266,100 H56 C70,98 82,84 87,62 C40,82 -200,84 -293,30Z', K.eleDk, 0.5);
  Ln(body, 'M-246,24 q10,10 8,26 M-222,36 q8,8 6,20 M-176,-66 q14,-6 28,-4', K.eleDk, 3);
  R(body, -272, 60, 52, 72, K.ele, { rx: 17 }); R(body, -66, 60, 52, 72, K.ele, { rx: 17 });

  // ------------------------------------------------------ the sandy splash yard
  el('rect', { x: -30, y: 456, width: 1084, height: 330, fill: ZOO.path }, mid);
  let rake = '';
  for (let i = -6; i <= 6; i++) { const a = VP.x + i * 190 - 50, b = a + 100; rake += `M${ray(a, 456)},456 H${ray(b, 456)} L${b},800 H${a}Z`; }
  el('path', { d: rake, fill: ZOO.pathLt, opacity: 0.55 }, mid);
  el('rect', { x: -30, y: 456, width: 1084, height: 16, fill: ZOO.pathDk, opacity: 0.6 }, mid);
  el('rect', { x: -30, y: 700, width: 1084, height: 86, fill: ZOO.pathDk, opacity: 0.35 }, mid);
  // pebbles, and Peanut's muddy footprints from the gate to the wallow
  el('path', { d: ovals([[96, 520, 7], [112, 526, 4], [448, 640, 6], [690, 648, 7], [704, 642, 4], [944, 560, 6], [180, 648, 5]], 0.6), fill: ZOO.pathDeep, opacity: 0.6 }, mid);
  el('path', { d: ovals([[488, 482, 6], [508, 490, 6.5], [492, 503, 7], [514, 512, 7.5], [498, 526, 8], [522, 534, 8.5]], 0.55), fill: K.mud, opacity: 0.6 }, mid);

  // ---- the low log fence, with the gate standing open ---------------------------
  const fenceG = el('g', null, mid);
  for (const [x1, x2] of [[-30, 424], [574, 1054]]) for (const y of [412, 438]) R(fenceG, x1, y, x2 - x1, 16, ZOO.wood, { rx: 8 });
  patch(fenceG, 'M-26,415 H420 v4 H-26Z M578,415 H1050 v4 H578Z M-26,441 H420 v4 H-26Z M578,441 H1050 v4 H578Z', ZOO.woodLt);
  Ln(fenceG, 'M70,424 h14 M170,450 h12 M262,423 h16 M632,424 h14 M726,450 h14 M828,423 h12 M924,450 h14', ZOO.woodDk, 2);
  const postD = (x, top, hw) => `M${x - hw},468 V${top + hw} C${x - hw},${top} ${x + hw},${top} ${x + hw},${top + hw} V468Z`;
  const POSTS = [24, 124, 224, 674, 774, 974];
  P(fenceG, POSTS.map(x => postD(x, 400, 11)).join(''), ZOO.wood);
  patch(fenceG, POSTS.map(x => `M${x - 8},464 V412 q0,-6 5,-8 V464Z`).join(''), ZOO.woodLt);
  patch(fenceG, POSTS.map(x => `M${x + 4},466 V404 q5,2 5,8 V466Z`).join(''), ZOO.woodDk, 0.6);
  for (const x of [424, 574]) {
    P(fenceG, postD(x, 384, 14), ZOO.wood);
    patch(fenceG, `M${x - 10},464 V398 q0,-8 6,-10 V464Z`, ZOO.woodLt);
    patch(fenceG, `M${x + 6},466 V388 q6,3 6,10 V466Z`, ZOO.woodDk, 0.6);
    C(fenceG, x, 380, 11, K.red);
    patch(fenceG, `M${x - 7},376 q3,-6 9,-6 q-4,3 -5,8Z`, K.white, 0.6);
  }
  tufts(mid, [[60, 470, 0.9], [196, 472, 0.8], [404, 472, 0.9], [596, 472, 0.8], [706, 470, 0.9]]);
  // a little bird on a post, ruffled by the wind
  const bird = el('g', { class: 'bob', style: 'animation-duration:1.5s' }, G(mid, 674, 400));
  P(bird, 'M9,-10 L24,-17 L20,-6Z', K.blueDk, THIN);
  E(bird, 0, -12, 13, 11, K.blue, THIN);
  patch(bird, 'M-4,-8 C0,-14 8,-13 10,-8 C6,-4 0,-4 -4,-8Z', K.blueDk);
  P(bird, 'M-12,-15 L-20,-12 L-12,-9Z', K.orange, THIN);
  C(bird, -6, -15, 1.8, INK, NO);
  const party = el('g', null, mid);

  // ---- the paddling pool and the shower tree ---------------------------------------
  el('ellipse', { cx: 898, cy: 508, rx: 128, ry: 36, fill: SHADE, opacity: 0.2 }, mid);
  E(mid, 898, 502, 118, 34, K.blueDk);
  E(mid, 898, 492, 118, 34, K.blue);
  Ln(mid, 'M786,484 C804,466 860,459 904,459', K.white, 3, { opacity: 0.6 });
  E(mid, 898, 493, 103, 26, K.w3, THIN);
  patch(mid, 'M804,488 C824,472 914,466 980,478 C914,474 844,478 804,488Z', K.w2);
  Ln(mid, 'M826,502 q9,-5 18,0 t18,0 M940,486 q8,-4 16,0 t16,0 M876,510 q8,-4 16,0 t16,0', K.white, 2.5, { class: 'ln shimmer' });
  const showerG = el('g', null, mid);
  el('ellipse', { cx: 910, cy: 492, rx: 22, ry: 7, fill: 'none', stroke: K.white, 'stroke-width': 2.5, class: 'shimmer' }, showerG);
  R(showerG, 901, 204, 18, 288, K.blue, { rx: 6 });
  patch(showerG, 'M904,210 h4 v278 h-4Z', K.w2, 0.8);
  patch(showerG, 'M913,208 h5 v282 h-5Z', K.blueDk, 0.75);
  R(showerG, 897, 300, 26, 10, K.metal, { rx: 4 }); R(showerG, 897, 410, 26, 10, K.metal, { rx: 4 });
  // big leaves at the top make it a tree
  const leafAt = (d, rib, c, ms, dl) => {
    const n = el('g', { style: 'transform-origin:910px 206px' }, showerG);
    P(n, d, c); Ln(n, rib, ZOO.leafDk, 2);
    loop(n, rot(-3, 4), ms, dl);
  };
  leafAt('M910,206 C896,172 906,134 932,116 C944,150 938,186 910,206Z', 'M912,196 Q916,158 930,126', ZOO.leafDk, 1900, -900);
  leafAt('M912,204 C916,170 946,142 984,138 C982,172 954,198 912,204Z', 'M920,198 Q948,170 976,146', ZOO.leaf, 1700, 0);
  leafAt('M914,208 C938,190 980,190 1004,208 C978,224 940,224 914,208Z', 'M922,208 Q960,202 996,208', ZOO.leafLt, 1400, -500);
  // the water that sprays down (hidden until the chain is pulled), behind the shower head
  const spray = el('g', { opacity: 0 }, showerG);
  const sprayIn = el('g', null, spray);
  Ln(sprayIn, 'M788,180 L778,484 M805,180 L800,488 M822,180 V490 M839,180 L844,488 M856,180 L866,484', K.w3, 7, { 'stroke-dasharray': '22 18' });
  Ln(sprayIn, 'M796,190 L789,486 M814,190 L811,488 M830,190 L833,488 M848,190 L855,486', K.white, 3, { 'stroke-dasharray': '12 28' });
  const drip = el('path', { d: drop(822, 226, 5), fill: K.w3, stroke: INK, 'stroke-width': 1.6, opacity: 0 }, showerG);
  if (drip.animate) loops.push(drip.animate([
    { transform: 'translateY(0px)', opacity: 0, offset: 0 }, { transform: 'translateY(0px)', opacity: 1, offset: 0.1, easing: 'ease-in' },
    { transform: 'translateY(250px)', opacity: 1, offset: 0.34 }, { transform: 'translateY(258px)', opacity: 0, offset: 0.36 }, { transform: 'translateY(258px)', opacity: 0, offset: 1 },
  ], { duration: 2600, iterations: Infinity }));
  // the curved arm and the shower head
  const headS = el('g', { style: 'transform-origin:910px 204px' }, showerG);
  Ln(headS, 'M910,210 C910,140 822,134 822,178', INK, 22); Ln(headS, 'M910,210 C910,140 822,134 822,178', K.blue, 16);
  Ln(headS, 'M904,196 C902,150 836,146 828,170', K.w2, 3, { opacity: 0.8 });
  P(headS, 'M808,172 H836 L868,204 H776Z', K.yellow);
  patch(headS, 'M836,174 L865,203 H842 L826,174Z', K.yellowDk, 0.8);
  R(headS, 772, 202, 100, 13, K.metal, { rx: 6.5 });
  Ln(headS, 'M786,215 h0.1 M804,215 h0.1 M822,215 h0.1 M840,215 h0.1 M858,215 h0.1', INK, 5);
  // the pull chain
  Ln(showerG, 'M912,244 H952', INK, 10); Ln(showerG, 'M912,244 H952', K.blue, 5);
  const chain = el('g', { style: 'transform-origin:952px 246px' }, showerG);
  const chainPull = el('g', null, chain);
  Ln(chainPull, 'M952,250 V326', INK, 5.5, { 'stroke-dasharray': '0.1 9.4' });
  C(chainPull, 952, 342, 12, 'none', { stroke: INK, 'stroke-width': 10, class: 'ln' });
  C(chainPull, 952, 342, 12, 'none', { stroke: K.red, 'stroke-width': 5, class: 'ln' });
  loop(chain, rot(-4, 5), 1500);
  parts.shower = showerG;
  const splash = el('g', { opacity: 0 }, mid);
  el('path', { d: [[800, 484, 5], [822, 478, 6], [846, 484, 5], [814, 494, 4], [836, 496, 4]].map(a => drop(...a)).join(''), fill: K.w2, stroke: INK, 'stroke-width': 1.6 }, splash);

  // ---- the mud wallow -----------------------------------------------------------------
  el('ellipse', { cx: 552, cy: 589, rx: 160, ry: 53, fill: ZOO.pathDk, opacity: 0.85 }, mid);
  E(mid, 552, 584, 142, 44, K.mud);
  el('ellipse', { cx: 552, cy: 589, rx: 122, ry: 33, fill: K.mudDk }, mid);
  patch(mid, 'M424,574 C442,552 506,542 558,542 C506,549 456,559 424,574Z', K.mudLt);
  el('path', { d: ovals([[398, 622, 8], [384, 612, 4], [716, 606, 7], [708, 622, 4], [470, 642, 6], [640, 642, 7], [656, 636, 3.5]], 0.6), fill: K.mud, stroke: INK, 'stroke-width': 1.6 }, mid);
  [[452, 584, 6, 0], [656, 588, 7, -0.6], [610, 566, 4.5, -0.3]].forEach(([x, y, r, dl]) => {
    C(el('g', { class: 'pulse-loop', style: `animation-delay:${dl}s` }, mid), x, y, r, K.mudLt, THIN);
  });

  // ---- clean Peanut, standing at his mum's side (he faces her) -----------------------
  const home = el('g', null, mid);
  shadow(home, HOME[0], HOME[1] + 56, 52, 9);
  const homeHop = el('g', null, el('g', { transform: `translate(${HOME[0]} ${HOME[1]}) scale(${-HOME[2]} ${HOME[2]})` }, home));
  const homeIcon = game.icon(el('g', { class: 'breathe' }, homeHop), 'peanut');
  // his trunk goes into a group of its own, so that he can lift it
  const ownTrunk = icon => {
    const bits = [...icon.querySelectorAll('path')].filter(p => /^M0,2 C0,18|^M-4,10 H4/.test(p.getAttribute('d')));
    if (bits.length < 2) return null;
    const t = el('g', { style: 'transform-origin:0px 4px' });
    icon.insertBefore(t, bits[0]);
    bits.forEach(b => t.appendChild(b));
    return t;
  };
  const homeTrunk = ownTrunk(homeIcon);
  parts['peanut-home'] = homeHop;

  // ---- mum's head, leaning over the fence ----------------------------------------------
  const headG = G(mid, MX, MY);
  const headBob = el('g', null, headG);
  const headTilt = el('g', { style: 'transform-origin:0px 50px' }, headBob);
  loop(headBob, up(0, 3), 1700);
  const ears = [-1, 1].map(sx => {
    const e = el('g', { style: `transform-origin:${sx * 52}px -30px` }, headTilt);
    P(e, `M${sx * 48},-78 C${sx * 102},-144 ${sx * 168},-102 ${sx * 150},-18 C${sx * 138},42 ${sx * 84},48 ${sx * 54},18Z`, K.ele);
    patch(e, `M${sx * 69},-66 C${sx * 102},-108 ${sx * 138},-84 ${sx * 129},-24 C${sx * 120},18 ${sx * 90},24 ${sx * 72},6Z`, K.ear);
    loop(e, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.9)' }], 1300, sx > 0 ? -400 : 0);
    return e;
  });
  P(headTilt, 'M-78,-30 C-78,-132 78,-132 78,-30 C78,30 42,60 0,60 C-42,60 -78,30 -78,-30Z', K.ele);
  patch(headTilt, 'M-54,-78 C-30,-108 18,-111 42,-96 C6,-99 -30,-93 -54,-78Z', K.eleLt);
  P(headTilt, 'M-48,30 C-66,54 -66,78 -42,84 C-42,66 -36,48 -30,36Z', K.tusk); P(headTilt, 'M48,30 C66,54 66,78 42,84 C42,66 36,48 30,36Z', K.tusk);
  for (const sx of [-1, 1]) E(headTilt, sx * 60, 0, 19, 13, K.rosy, { stroke: 'none', opacity: 0.65 });
  const look = el('g', null, headTilt);
  const eyes = el('g', { class: 'blink' }, look);
  for (const x of [-36, 36]) { E(eyes, x, -30, 12.6, 18, INK, NO); C(eyes, x + 3.8, -37.5, 5, K.white, NO); }
  Ln(look, 'M-49,-40 l-8,-5 M-50,-31 l-9,-1 M49,-40 l8,-5 M50,-31 l9,-1', INK, 2.8);
  const brows = Ln(headTilt, 'M-64,-58 L-30,-68 M64,-58 L30,-68', INK, 4.5);
  const happy = Ln(headTilt, 'M-50,-24 Q-36,-46 -22,-24 M22,-24 Q36,-46 50,-24', INK, 5.5);
  show(happy, false);
  const glance = loop(look, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(-6px)', offset: 0.3 }, { transform: 'translateX(6px)', offset: 0.7 }, { transform: 'translateX(6px)' }], 2200);
  // her mouth, seen only when the trunk is up
  P(headTilt, 'M-13,30 Q0,56 13,30Z', '#8a2f45', THIN);
  // the trunk: two parts that bend, drawn once in outline and once in colour
  const mkTrunk = (c, w, lines) => {
    const a = el('g', { style: 'transform-origin:0px 8px' }, headTilt);
    Ln(a, 'M0,8 C-2,36 -2,60 0,86', c, w);
    const b = el('g', { style: 'transform-origin:0px 86px' }, a);
    Ln(b, 'M0,86 C2,110 2,130 22,138 C42,144 54,128 44,114', c, w);
    if (lines) { Ln(a, 'M-11,34 H11 M-11,56 H11', K.eleDk, 3); Ln(b, 'M-10,100 H11', K.eleDk, 3); }
    loop(b, rot(-3, 5), 2400);
    return [a, b];
  };
  const trunks = [mkTrunk(INK, 42, false), mkTrunk(K.ele, 36, true)];
  /** Keyframes that hold poses at the given offsets, easing between them. */
  const poses = (list, at) => list.map((transform, i) => ({ transform, offset: at[i], easing: 'ease-in-out' }));
  /** Bend the trunk through poses: A turns the top part, B the tip (degrees), at the given offsets. */
  const trunkMove = (A, B, at, ms) => {
    const o = { duration: ms, fill: 'none', easing: 'linear' };
    for (const [a, b] of trunks) {
      tween(a, poses(A.map(d => `rotate(${d}deg)`), at), o);
      tween(b, poses(B.map(d => `rotate(${d}deg)`), at), o);
    }
  };
  const flapEars = (ms = 700) => ears.forEach((e, i) => tween(e, [1, 0.7, 1.05, 0.74, 1].map(k => ({ transform: `scaleX(${k})` })), { duration: ms, delay: i * 60, fill: 'none' }));
  // "toot": short lines that burst from the tip of the lifted trunk
  const tootG = el('g', { opacity: 0, style: 'transform-box:fill-box;transform-origin:0% 100%' }, headG);
  Ln(tootG, 'M152,-54 l18,-12 M158,-34 l22,-2 M140,-68 l8,-19', INK, 7); Ln(tootG, 'M152,-54 l18,-12 M158,-34 l22,-2 M140,-68 l8,-19', K.yellow, 3.5);
  parts.mum = headTilt;

  // ---- muddy Peanut, sitting in the wallow --------------------------------------------
  const muddy = el('g', null, mid);
  const mudIn = el('g', { style: 'transform-origin:552px 590px' }, muddy);
  game.icon(el('g', { class: 'breathe' }, mudIn), 'peanut-muddy', MUD[0], MUD[1], MUD[2]);
  // a tear, because he is sad
  const tear = el('path', { d: drop(532, 527, 4.2), fill: K.w3, stroke: INK, 'stroke-width': 1.5, opacity: 0 }, mudIn);
  if (tear.animate) loops.push(tear.animate([
    { transform: 'translateY(0px)', opacity: 0, offset: 0 }, { transform: 'translateY(0px)', opacity: 1, offset: 0.15 }, { transform: 'translateY(4px)', opacity: 1, offset: 0.5, easing: 'ease-in' },
    { transform: 'translateY(30px)', opacity: 0, offset: 0.72 }, { transform: 'translateY(30px)', opacity: 0, offset: 1 },
  ], { duration: 3400, iterations: Infinity }));
  // the mud he sits in comes up over his feet
  patch(muddy, 'M466,598 C488,582 524,591 552,589 C580,587 616,582 638,598 C648,612 616,622 552,622 C488,622 456,612 466,598Z', K.mud);
  Ln(muddy, 'M466,598 C488,582 524,591 552,589 C580,587 616,582 638,598', INK, 3);
  Ln(muddy, 'M482,604 q10,-5 20,0 M596,606 q11,-5 22,0 M534,611 q10,-4 20,0', K.mudLt, 3);
  // a fly buzzes round him
  const fly = el('g', null, muddy);
  const wings = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, fly);
  el('path', { d: ovals([[-4, -4, 4.5], [4, -4, 4.5]], 0.7), fill: K.white, stroke: INK, 'stroke-width': 1.2 }, wings);
  C(fly, 0, 0, 3, INK, NO);
  loop(wings, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.4)' }], 90);
  loop(fly, [{ transform: 'translate(650px,452px)' }, { transform: 'translate(676px,476px)', offset: 0.25 }, { transform: 'translate(656px,500px)', offset: 0.5 }, { transform: 'translate(636px,470px)', offset: 0.75 }, { transform: 'translate(664px,446px)' }], 3000);
  parts.peanut = mudIn;
  const fx = el('g', { 'pointer-events': 'none' }, mid);

  // --------------------------------------------- the wash place, beside the wallow
  // a wooden wash tub full of suds
  shadow(near, 350, 628, 66, 10);
  P(near, 'M294,562 L304,620 C306,634 394,634 396,620 L406,562Z', ZOO.wood);
  patch(near, 'M298,566 L307,619 C308,625 315,628 324,629 L316,566Z', ZOO.woodLt);
  patch(near, 'M384,566 L377,629 C388,628 393,625 394,619 L402,566Z', ZOO.woodDk, 0.6);
  Ln(near, 'M336,576 L339,629 M364,576 L362,629', ZOO.woodDk, 2);
  Ln(near, 'M298,584 C320,595 380,595 402,584 M302,608 C324,619 376,619 398,608', INK, 7); Ln(near, 'M298,584 C320,595 380,595 402,584 M302,608 C324,619 376,619 398,608', K.metal, 3.5);
  E(near, 350, 562, 56, 13, K.w3);
  el('path', { d: ovals([[322, 557, 9], [339, 550, 12], [359, 555, 9], [376, 559, 8], [330, 546, 6]]), fill: K.white, stroke: INK, 'stroke-width': 2 }, near);
  [[328, 0], [350, -1.7], [370, -3.1]].forEach(([x, dl]) => {
    C(el('g', { class: 'rise', style: `--rise:-96px;--t:4.6s;--dl:${dl}s` }, near), x, 540, 5, K.white, { 'fill-opacity': 0.5, 'stroke-width': 1.6 });
  });
  // the hose stand: a coiled green hose on its hook, and a little shelf for the wash things
  shadow(near, 748, 598, 54, 8);
  R(near, 708, 444, 12, 154, ZOO.wood, { rx: 4 }); R(near, 776, 444, 12, 154, ZOO.wood, { rx: 4 });
  patch(near, 'M711,448 h3 v146 h-3Z M779,448 h3 v146 h-3Z', ZOO.woodLt);
  R(near, 700, 438, 96, 13, ZOO.woodLt, { rx: 5 });
  R(near, 704, 550, 88, 10, ZOO.woodLt, { rx: 4 });
  patch(near, 'M706,557 h84 v2 h-84Z', ZOO.woodDk, 0.6);
  const HOSE = 'M719,492 a29,29 0 1,0 58,0 a29,29 0 1,0 -58,0 M733,492 a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0 M724,508 C704,518 694,544 696,572';
  Ln(near, HOSE, INK, 13); Ln(near, HOSE, K.hose, 8);
  Ln(near, 'M748,451 V466', INK, 9); Ln(near, 'M748,451 V466', K.metal, 4.5);
  R(near, 690, 570, 12, 15, K.yellow, { rx: 2, ...THIN }); R(near, 691.5, 585, 9, 7, K.metal, { rx: 2, ...THIN });
  const hoseDrip = el('path', { d: drop(696, 600, 3.6), fill: K.w3, stroke: INK, 'stroke-width': 1.4, opacity: 0 }, near);
  if (hoseDrip.animate) loops.push(hoseDrip.animate([
    { transform: 'translateY(0px)', opacity: 0, offset: 0 }, { transform: 'translateY(0px)', opacity: 1, offset: 0.2, easing: 'ease-in' },
    { transform: 'translateY(22px)', opacity: 1, offset: 0.5 }, { transform: 'translateY(24px)', opacity: 0, offset: 0.55 }, { transform: 'translateY(24px)', opacity: 0, offset: 1 },
  ], { duration: 1900, iterations: Infinity }));
  // the soap dish and the brush hook: empty until the soap and the brush are brought here
  P(near, 'M722,543 H750 C748,551 724,551 722,543Z', K.white, THIN);
  Ln(near, 'M770,522 q7,0 7,7', INK, 3);
  const soapOn = game.icon(near, 'soap', 736, 538, 0.34);
  const brushOn = game.icon(near, 'brush', 0, 0, 1, { transform: 'translate(766 536) rotate(-78) scale(0.38)' });
  // the red bucket
  shadow(near, 846, 634, 42, 8);
  const bucket = el('g', { style: 'transform-origin:822px 632px' }, G(near, 8, 0));
  const slop = el('path', { d: 'M-14,2 C-10,-10 8,-12 14,0 C10,8 -8,10 -14,2Z', fill: K.w3, stroke: INK, 'stroke-width': 2, opacity: 0 }, near);
  Ln(bucket, 'M808,576 C808,538 868,538 868,576', INK, 6.5); Ln(bucket, 'M808,576 C808,538 868,538 868,576', K.metal, 3);
  P(bucket, 'M806,574 H870 L862,626 C862,635 814,635 814,626Z', K.red);
  patch(bucket, 'M811,580 h9 l6,50 c-5,0 -8,-2 -9,-5Z', mix(K.red, K.white, 0.4));
  patch(bucket, 'M857,580 h9 l-7,45 c0,3 -3,5 -9,6Z', SHADE, 0.3);
  E(bucket, 838, 574, 32, 8, K.w3);
  Ln(bucket, 'M822,575 q6,-3 12,0 t12,0', K.white, 2.5, { class: 'ln shimmer' });
  parts.bucket = bucket;
  // the rubber duck, in a puddle of its own
  E(near, 230, 634, 46, 10, K.w3, THIN);
  Ln(near, 'M200,636 q7,-4 14,0 t14,0', K.white, 2.5, { class: 'ln shimmer' });
  const duck = el('g', { style: 'transform-origin:0px 16px' }, G(near, 232, 618));
  const duckRock = el('g', { style: 'transform-origin:0px 14px' }, duck);
  P(duckRock, 'M-30,2 C-32,-14 -14,-18 0,-14 L26,-24 C28,-8 26,10 8,14 C-10,18 -28,14 -30,2Z', K.yellow);
  patch(duckRock, 'M-6,-2 C2,-10 16,-8 18,0 C12,6 0,6 -6,-2Z', K.yellowDk);
  C(duckRock, -18, -24, 17, K.yellow);
  patch(duckRock, 'M-30,-30 C-26,-38 -16,-40 -10,-38 C-18,-37 -25,-34 -30,-30Z', K.white, 0.7);
  P(duckRock, 'M-33,-29 L-51,-22 L-34,-15Z', K.orange, THIN);
  E(duckRock, -23, -27, 2.8, 3.8, INK, NO); C(duckRock, -22.2, -28.6, 1.1, K.white, NO);
  E(duckRock, -14, -18, 4.6, 3.2, K.rosy, { stroke: 'none', opacity: 0.7 });
  loop(duckRock, rot(-4, 4), 1500);
  const squeak = Ln(G(near, 232, 618), 'M-58,-30 l-12,-6 M-60,-20 h-14 M-56,-10 l-12,7', INK, 3.5, { opacity: 0 });
  parts.duck = duck;
  // a beach ball that rocks in the wind, grass and flowers
  shadow(near, 112, 600, 30, 7);
  const ball = el('g', { style: 'transform-origin:142px 570px' }, G(near, -30, 4));
  C(ball, 142, 570, 27, K.white);
  patch(ball, 'M142,543 C128,552 122,570 126,594 C118,588 114,578 115,568 C116,556 126,546 142,543Z', K.red);
  patch(ball, 'M142,543 C156,552 162,570 158,594 C166,588 170,578 169,568 C168,556 158,546 142,543Z', K.blue);
  patch(ball, 'M142,543 C136,556 135,580 139,597 H145 C149,580 148,556 142,543Z', K.yellow);
  loop(ball, rot(-9, 9), 2100);
  // a sand castle with a flag
  P(near, 'M196,532 V508 h7 v-6 h7 v6 h8 v-18 h-3 v-7 h7 v5 h8 v-5 h7 v7 h-3 v18 h8 v-6 h7 v6 h7 v24Z', ZOO.pathDk);
  patch(near, 'M199,529 V511 h4 v18Z M221,529 V487 h4 v42Z', ZOO.pathLt, 0.8);
  P(near, 'M224,532 v-10 q6,-8 12,0 v10Z', ZOO.pathDeep, THIN);
  Ln(near, 'M233,480 V462', INK, 2.5);
  const sandFlag = el('g', { style: 'transform-origin:233px 468px' }, near);
  P(sandFlag, 'M233,462 L250,467 L233,473Z', K.red, THIN);
  loop(sandFlag, [{ transform: 'scaleX(1) skewY(-6deg)' }, { transform: 'scaleX(0.7) skewY(8deg)' }], 430);
  tufts(near, [[52, 566, 1.1], [286, 512, 0.9], [470, 652, 1], [628, 656, 1.1], [906, 574, 1], [964, 610, 1.1]]);
  flower(near, 78, 560, '#ff8ac8', 0.95); flower(near, 932, 584, K.white, 0.95); flower(near, 582, 654, '#ffc93c', 0.9);

  // a butterfly over the flowers
  const fly2 = el('g', null, near);
  const flaps = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, fly2);
  P(flaps, 'M0,0 C-12,-14 -22,-6 -16,2 C-22,8 -10,14 0,2 C10,14 22,8 16,2 C22,-6 12,-14 0,0Z', '#a86cf0', THIN);
  Ln(fly2, 'M0,-4 V6', INK, 3);
  loop(flaps, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.25)' }], 160);
  loop(fly2, [{ transform: 'translate(70px,520px)' }, { transform: 'translate(128px,498px)', offset: 0.3 }, { transform: 'translate(176px,530px)', offset: 0.6 }, { transform: 'translate(150px,486px)' }], 5200);

  // ----------------------------------------------------------------- foreground
  // tall grass overlaps the edges, and leaves blow across on the wind
  const blade = (x, y, h, lean, dl, fill = ZOO.leaf) => {
    const g = el('g', { class: 'grass', style: `animation-duration:${3 + (h % 3) * 0.4}s;animation-delay:${dl}s` }, G(fg, x, y));
    P(g, `M0,0 C-15,${f(-h * 0.3)} ${f(lean * 0.5 - 15)},${f(-h * 0.75)} ${lean},${-h} C${f(lean * 0.5 + 14)},${f(-h * 0.7)} 15,${f(-h * 0.3)} 0,0Z`, fill);
    Ln(g, `M0,-8 Q${f(lean * 0.3)},${f(-h * 0.55)} ${f(lean * 0.94)},${f(-h * 0.93)}`, ZOO.leafDk, 2);
  };
  blade(-4, 740, 236, 22, 0); blade(8, 742, 176, 58, -2.2, ZOO.leafLt); blade(-10, 742, 132, 82, -1.3, ZOO.leafDk);
  blade(1036, 740, 196, -28, -0.6); blade(1046, 740, 146, -54, -1.9, ZOO.leafLt);
  windLeaves(fg, 6, 130, 540);
  let fgParty = null;

  // ---- states and small animations ------------------------------------------------
  let last = game.state, rescuing = false;
  const sync = s => {
    last = s;
    const bath = s.puzzles?.bath || {};
    show(soapOn, !!bath.soap); show(brushOn, !!bath.brush);
    if (!rescuing) {
      const h = s.rescued.includes('peanut');
      show(muddy, !h); show(home, h); show(brows, !h);
      if (glance) { if (h) glance.cancel(); else if (glance.playState !== 'running') glance.play(); }
      look.setAttribute('transform', h ? 'translate(5 4)' : '');
    }
    // the ending: bunting across the yard and balloons on the gate
    if (s.ended && !fgParty) {
      fgParty = bunting(fg, -30, 100, 1054, 100, 14, 30);
      [[592, 296, K.red, 0], [622, 270, K.yellow, -0.8], [648, 302, K.blue, -1.6]].forEach(([x, y, c, dl]) => {
        const b = el('g', { class: 'sway', style: `transform-origin:50% 100%;animation-duration:${2.6 - dl * 0.3}s;animation-delay:${dl}s` }, party);
        Ln(b, `M574,372 Q${(x + 574) / 2 + 6},${(y + 392) / 2} ${x},${y + 22}`, INK, 2);
        E(b, x, y, 17, 21, c); patch(b, `M${x - 10},${y - 8} q3,-9 11,-10 q-6,4 -7,12Z`, K.white, 0.6);
      });
    }
    if (fgParty) { show(fgParty, !!s.ended); show(party, !!s.ended); }
  };

  /** Mum trumpets: her trunk goes up, her ears flap, and "toot" lines burst out. */
  const trumpet = (ms = 1200) => {
    trunkMove([0, -78, -74, 0], [0, -22, -30, 0], [0, 0.3, 0.72, 1], ms);
    tween(headTilt, poses(['rotate(0deg)', 'rotate(-4deg)', 'rotate(-4deg)', 'rotate(0deg)'], [0, 0.3, 0.72, 1]), { duration: ms, fill: 'none', easing: 'linear' });
    flapEars(Math.min(900, ms));
    tween(tootG, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 0, transform: 'scale(0.4)', offset: 0.22 }, { opacity: 1, transform: 'scale(1.1)', offset: 0.36 }, { opacity: 1, transform: 'scale(1)', offset: 0.68 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: ms, fill: 'none', easing: 'linear' });
  };
  /** Small things fly out from (x, y) and fall: [dx, dy] is where each one lands. */
  const scatter = (parent, pts, d, fill, ms = 520) => pts.forEach(([x, y, dx, dy, r = 4], i) => {
    const n = el('path', { d: d(0, 0, r), fill, stroke: INK, 'stroke-width': 1.5 }, parent);
    tween(n, [
      { transform: `translate(${x}px,${y}px)`, opacity: 1, easing: 'ease-out' },
      { transform: `translate(${x + dx * 0.55}px,${y + Math.min(dy, 0) - 16}px)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
      { transform: `translate(${x + dx}px,${y + dy}px)`, opacity: 0 },
    ], { duration: ms, delay: i * 40, fill: 'both' }).then(() => n.remove());
  });

  return {
    parts,
    sync,
    destroy() { loops.forEach(a => a.cancel()); },
    react: {
      // the chain is pulled and water sprays down into the pool
      shower: async () => {
        tween(chainPull, up(0, 20, 0, 8, 0), { duration: 520, fill: 'none' });
        tween(headS, rot(0, -2, 1.5, -1, 0), { duration: 620, fill: 'none' });
        tween(spray, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1100, fill: 'none' });
        tween(sprayIn, up(0, 40), { duration: 220, iterations: 5, easing: 'linear', fill: 'none' });
        tween(splash, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(-10px)', offset: 0.3 }, { opacity: 1, transform: 'translateY(-4px)', offset: 0.8 }, { opacity: 0, transform: 'translateY(4px)' }], { duration: 1000, delay: 120, fill: 'none' });
        await wait(520);
      },
      // the bucket tips and slops
      bucket: async () => {
        tween(bucket, rot(0, -26, -22, 6, -3, 0), { duration: 760, fill: 'none' });
        tween(slop, [
          { transform: 'translate(820px,572px) scale(0.5)', opacity: 0 }, { transform: 'translate(808px,566px) scale(1)', opacity: 1, offset: 0.2, easing: 'ease-out' },
          { transform: 'translate(784px,560px) scale(1.1) rotate(-30deg)', opacity: 1, offset: 0.5, easing: 'ease-in' }, { transform: 'translate(768px,628px) scale(1.2,0.5)', opacity: 0 },
        ], { duration: 640, fill: 'none' });
        scatter(near, [[800, 580, -34, 50, 4], [808, 574, -20, 58, 3.4], [796, 586, -46, 44, 3]], drop, K.w3, 560);
        await wait(460);
      },
      // the duck squeaks and hops
      duck: async () => {
        tween(duck, [
          { transform: 'translateY(0px) scale(1,1)' }, { transform: 'translateY(0px) scale(1.16,0.74)', offset: 0.18, easing: 'ease-out' },
          { transform: 'translateY(-32px) scale(0.94,1.1) rotate(-8deg)', offset: 0.5, easing: 'ease-in' }, { transform: 'translateY(0px) scale(1.12,0.82)', offset: 0.8 }, { transform: 'translateY(0px) scale(1,1)' },
        ], { duration: 560, fill: 'none' });
        tween(squeak, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 520, fill: 'none' });
        await wait(480);
      },
      // she lifts her trunk and flaps her ears
      mum: async () => {
        const glad = !rescuing && last.rescued.includes('peanut');
        if (glad) { show(eyes, false); show(happy, true); }
        trumpet(1200);
        wait(1100).then(() => { if (glad && !rescuing) { show(eyes, true); show(happy, false); } });
        await wait(560);
      },
      // he wriggles and mud drips off him
      peanut: async () => {
        tween(mudIn, rot(0, -5, 5, -4, 3, 0), { duration: 420, fill: 'none' });
        scatter(fx, [[490, 520, -10, 52, 6], [606, 512, 12, 60, 5.5], [552, 566, 2, 30, 4.5], [632, 536, 16, 46, 4.5], [470, 536, -14, 40, 4]], drop, K.mud, 560);
        await wait(250);
      },
      // he lifts his trunk and sprays a little water
      'peanut-home': async () => {
        tween(homeHop, [
          { transform: 'translateY(0px) rotate(0deg)' }, { transform: 'translateY(-12px) rotate(8deg)', offset: 0.3 }, { transform: 'translateY(0px) rotate(8deg)', offset: 0.55 }, { transform: 'translateY(0px) rotate(0deg)' },
        ], { duration: 760, fill: 'none' });
        if (homeTrunk) tween(homeTrunk, rot(0, -36, -36, 0), { duration: 760, fill: 'none' });
        wait(180).then(() => scatter(fx, [[478, 430, -34, -40, 6.5], [476, 426, -14, -62, 6], [480, 428, -56, -20, 5.5], [474, 424, 4, -70, 5], [478, 430, -70, 8, 5], [476, 428, -44, -58, 4.5]], drop, K.w3, 700));
        await wait(480);
      },
      // Mum knows him: she trumpets, clean Peanut trots to her side, and they touch trunks.
      rescue: async () => {
        rescuing = true;
        show(muddy, false); show(home, false); show(brows, false); show(eyes, false); show(happy, true);
        if (glance) glance.cancel();
        const total = 3200;
        trunkMove([0, -78, -74, -44, -44, 0], [0, -22, -30, 24, 24, 0], [0, 0.11, 0.42, 0.6, 0.9, 1], total);
        const AT = [0, 0.11, 0.42, 0.6, 0.9, 1];
        tween(headTilt, poses(['translate(0px,0px) rotate(0deg)', 'translate(0px,0px) rotate(-4deg)', 'translate(0px,0px) rotate(-4deg)', 'translate(4px,6px) rotate(4deg)', 'translate(4px,6px) rotate(4deg)', 'translate(0px,0px) rotate(0deg)'], AT), { duration: total, fill: 'none', easing: 'linear' });
        flapEars(900);
        tween(tootG, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.3 }, { opacity: 1, transform: 'scale(1)', offset: 0.8 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 1100, delay: 250, fill: 'none', easing: 'linear' });
        // clean Peanut pops up out of the mud, sparkling
        const run = el('g', null, fx);
        const hop = el('g', null, run);
        game.icon(hop, 'peanut', 0, 0, 1, { transform: 'scale(-1 1)' });
        [[-58, -40, 9], [54, -46, 11], [62, 14, 8], [-60, 22, 10], [0, -62, 8]].forEach(([x, y, r], i) => {
          el('path', { d: star(x, y, r), fill: '#fff7b0', stroke: INK, 'stroke-width': 1.2, class: 'twinkle', style: `animation-delay:${i * 0.13}s` }, run);
        });
        const at = ([x, y, k]) => `translate(${x}px,${y}px) scale(${k})`;
        await tween(run, [{ transform: at([MUD[0], MUD[1] + 20, 1.1]) }, { transform: at([MUD[0], MUD[1] - 26, 1.6]), offset: 0.55 }, { transform: at(MUD) }], { duration: 420, easing: 'ease-out' });
        await wait(160);
        // he trots to the gate with little hops
        tween(hop, up(0, -15, 0), { duration: 250, iterations: 5, easing: 'ease-out', fill: 'none' });
        await tween(run, [{ transform: at(MUD) }, { transform: at(HOME) }], { duration: 1250, easing: 'ease-in-out' });
        run.remove();
        show(home, true);
        // trunks touch, and a heart pops up
        if (homeTrunk) tween(homeTrunk, rot(0, -36, -36, 0).map((k, i) => ({ ...k, offset: [0, 0.25, 0.8, 1][i] })), { duration: 1150, fill: 'none' });
        tween(homeHop, [{ transform: 'translate(0px,0px)' }, { transform: 'translate(4px,-8px)', offset: 0.25 }, { transform: 'translate(4px,0px)', offset: 0.5 }, { transform: 'translate(4px,0px)', offset: 0.8 }, { transform: 'translate(0px,0px)' }], { duration: 1150, fill: 'none' });
        const heart = el('g', null, fx);
        game.icon(heart, 'heart', 0, 0, 0.9);
        tween(heart, [
          { transform: 'translate(466px,378px) scale(0)', opacity: 1, easing: 'ease-out' }, { transform: 'translate(466px,350px) scale(1.25)', opacity: 1, offset: 0.25 },
          { transform: 'translate(466px,344px) scale(1)', opacity: 1, offset: 0.4 }, { transform: 'translate(466px,322px) scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translate(466px,306px) scale(1)', opacity: 0 },
        ], { duration: 1300 }).then(() => heart.remove());
        await wait(1250);
        rescuing = false;
        show(eyes, true); show(happy, false);
        sync(last);
      },
    },
  };
}
