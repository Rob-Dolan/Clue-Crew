// Jelly Glow Room: four glowing tubes. The sea nettle matches the middle shadow on the card.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween, label } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, bandsH, shadow, glints, water, bubbles, dither, rivets, mix, lighten } from '../../../engine/art/kit.js';
import { T } from '../text.js';

const ID = 'jelly-glow';
const H = T.hints[ID];

// jelly id, glow colour, plate number
const TUBES = [
  ['moon', 'blue', 2],
  ['spotted', 'pink', 4],
  ['nettle', 'gold', 9],
  ['comb', 'green', 7],
];
const GLOW = { blue: '#4fa3ff', pink: '#ff7fc0', gold: '#ffc23c', green: '#5fe08a' };

// Where each tube stands: centre x, width, top and bottom of the glass, and its floor plate.
// The four stand in an arc: the outer two are nearer (bigger, lower), the middle two further back.
const GEO = {
  moon: { cx: 158, w: 148, top: 162, bot: 518, px: 186, py: 612, prx: 60, pry: 30, box: [78, 134, 172, 512] },
  spotted: { cx: 380, w: 120, top: 188, bot: 476, px: 392, py: 558, prx: 52, pry: 27, box: [316, 166, 130, 420] },
  nettle: { cx: 644, w: 120, top: 188, bot: 476, px: 632, py: 558, prx: 52, pry: 27, box: [578, 166, 130, 420] },
  comb: { cx: 866, w: 148, top: 162, bot: 518, px: 838, py: 612, prx: 60, pry: 30, box: [774, 134, 172, 512] },
};
const TANK = { x: 512, y: 290 };   // the baby jelly's round wall tank

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#241a4d',
  music: 'dreamy',

  // the darkest room: lit only by the jellyfish
  lights: s => [
    ...TUBES.flatMap(([id]) => {
      const q = GEO[id], lit = !!s.flags['lit-' + id];
      const tube = { x: q.cx, y: (q.top + q.bot) / 2 + 8, rx: q.w / 2 + 44, ry: (q.bot - q.top) / 2 + 62, a: lit ? 0.95 : 0.68 };
      return lit ? [tube, { x: q.px, y: q.py, rx: q.prx + 30, ry: q.pry + 22, a: 0.85 }] : [tube];   // the lit floor plate
    }),
    { x: TANK.x, y: TANK.y, r: 78, a: 0.6 },          // the baby jelly's wall tank
    { x: 512, y: 124, rx: 340, ry: 62, a: 0.32 },     // the ceiling stars
    { x: 512, y: 634, rx: 230, ry: 48, a: 0.35 },     // the glow mirrored in the floor
  ],

  objects: [
    ...TUBES.map(([id, colour, num]) => ({
      id: 'tube-' + id, box: GEO[id].box, num, colour: GLOW[colour],
      label: s => `${colour} tube\n${s.flags['lit-' + id] ? T.names[id] : '?'}\n\nplate: ${s.flags['lit-' + id] ? num : '-'}`,
      // The jellies pulse brighter and the number on the floor plate lights up.
      tap: async g => {
        if (!g.flags['lit-' + id]) g.set('lit-' + id);
        await g.react('tube-' + id, 'pop', 450);
        await g.sticker('sticker-' + id);
      },
    })),
    { id: 'stars', label: 'ceiling stars', box: [262, 100, 500, 64], fun: true, sound: 'twinkle', tap: g => g.react('stars', 'shake') },
    { id: 'floor', label: 'shiny floor', box: [318, 600, 388, 64], fun: true, sound: 'splash', tap: g => g.react('floor', 'pop') },
    { id: 'baby-jelly', label: 'baby\njelly', box: [462, 240, 100, 100], fun: true, sound: 'boing', tap: g => g.react('baby-jelly', 'spin', 900) },
  ],

  hint(s) {
    const has = id => s.notebook.includes(id);
    if (s.rescued.includes('tuck')) return null;
    if (!has('shadow-card')) return { id: 'noCard', nudge: H.noCard[0], clear: H.noCard[1], sparkle: 'map' };
    if (!has('sticker-nettle')) return { id: 'find', nudge: H.find[0], clear: H.find[1], sparkle: 'notebook' };
    return null;
  },

  art,
};

// ============================================================================
// Art. Drawn "fully lit", which here is still deep indigo and black: the only
// light in the room comes from the jellies. The engine lays the power-cut dark
// over it. A small round room in one-point perspective, vanishing point (512, 300).
// ============================================================================

const K = {
  night: '#06051a', floor: '#0a0924', floorLt: '#16153f', seam: '#232160',
  wall: '#1d1a5c', wallLt: '#292578', wallDk: '#151246', wallDeep: '#0d0b2e',
  dome: '#080720', domeMid: '#0d0b30', domeLt: '#141242',
  metal: '#3b4079', metalLt: '#6068a8', metalDk: '#23264f',
  trim: '#4a3a9c', trimLt: '#7462d0',
  star: '#fff4c2', starBlue: '#bcd8ff',
  curtain: '#150d33', curtainLt: '#241852',
  baby: '#b79bff', babyDk: '#8a6ce0', babyLt: '#e0d4ff',
  paperLt: '#5852a8',
};

const VP = { x: 512, y: 300 };
const PIV = 'transform-box:fill-box;transform-origin:center';
// the far rim of the round ceiling and of the round floor, as seen from the door
const rimY = x => { const t = (x + 40) / 1104; return 97 + 2 * t * (1 - t) * 150; };
const CEIL = 'M-40,97 Q512,247 1064,97';
const FLOOR = 'M-40,562 Q512,398 1064,562';

function art(game, layer) {
  const far = game.depth('far-background', 1.5);
  const wall = game.depth('back-wall', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  const wdefs = el('defs', null, wall);
  const parts = {};
  const anims = [];
  const loop = (node, frames, opts) => { if (node.animate) anims.push(node.animate(frames, { iterations: Infinity, easing: 'ease-in-out', ...opts })); };
  const rnd = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

  // ------------------------------------------------------- far: the ceiling dome
  el('rect', { x: -40, y: -20, width: 1104, height: 830, fill: K.dome }, far);
  patch(far, 'M-40,40 Q512,190 1064,40 V-20 H-40Z', K.domeMid);
  patch(far, `${CEIL} V40 Q512,190 -40,40Z`, K.domeLt);
  Ln(far, 'M512,-90 L20,116 M512,-90 L262,164 M512,-90 L512,176 M512,-90 L762,164 M512,-90 L1004,116', K.wallDk, 3, { opacity: 0.8 });

  // tiny ceiling lights like stars, in columns so they can twinkle in a wave
  const starCols = [];
  const sparkle = (x, y, r) => `M${x},${y - r}Q${x},${y} ${x + r},${y}Q${x},${y} ${x},${y + r}Q${x},${y} ${x - r},${y}Q${x},${y} ${x},${y - r}Z`;
  const dotAt = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;
  for (let i = 0; i < 13; i++) {
    let d = '', f = '';
    for (let k = 0; k < 5; k++) {
      const x = Math.round(-30 + i * 88 + rnd(i * 7 + k) * 76);
      const lim = rimY(x) - 16;
      const y = Math.round(8 + (k + 0.15 + rnd(i * 13 + k + 50) * 0.7) / 5 * (lim - 8));
      const r = 3 + rnd(i * 3 + k * 11) * 3.5;
      d += (k + i) % 2 ? dotAt(x, y, r * 0.5) : sparkle(x, y, r * 1.5);
      f += sparkle(x, y, r * 3.2);
    }
    const col = el('g', null, far);
    el('path', { d, fill: i % 3 === 1 ? K.starBlue : K.star }, col);
    const flare = el('path', { d: f, fill: '#ffffff', opacity: 0 }, far);
    loop(col, [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 2300 + (i * 470) % 1900, delay: -i * 330 });
    starCols.push(flare);
  }

  // the baby jelly's round wall tank (seen through a hole in the back wall)
  water(far, TANK.x - 58, TANK.y - 58, 116, 116, '#5a48c4', '#1f1766', 4);
  patch(far, `M${TANK.x - 58},${TANK.y + 58} v-22 q22,-12 42,-3 q22,-12 44,0 q16,-7 30,3 v22Z`, '#150f44');
  const weed = el('g', { class: 'grass' }, far);
  patch(weed, `M${TANK.x - 30},${TANK.y + 38} q-9,-16 1,-30 q9,14 5,30Z`, '#2c8f86');
  const weed2 = el('g', { class: 'grass', style: 'animation-delay:-2s' }, far);
  patch(weed2, `M${TANK.x + 24},${TANK.y + 38} q8,-12 0,-24 q-8,12 -5,24Z`, '#37a894');
  bubbles(far, TANK.x - 30, TANK.y + 34, 60, 70, 2, 4);
  const babyBob = el('g', { class: 'bob', style: 'animation-duration:3.4s' }, far);
  const babyFlip = el('g', { style: PIV }, babyBob);
  const baby = G(babyFlip, TANK.x, TANK.y - 4, 1.1);
  Ln(baby, 'M-10,5 q-5,8 0,16 M0,6 q5,9 0,19 M10,5 q5,8 0,16', K.babyDk, 4.5);
  P(baby, 'M-20,6 C-23,-27 23,-27 20,6 Q10,11 0,6 Q-10,11 -20,6Z', K.baby);
  patch(baby, 'M-14,-8 Q-9,-20 3,-21 Q-7,-15 -9,-5Z', K.babyLt);
  el('ellipse', { cx: -12, cy: 0, rx: 4.2, ry: 2.8, fill: '#ff8f85', opacity: 0.7 }, baby);
  el('ellipse', { cx: 12, cy: 0, rx: 4.2, ry: 2.8, fill: '#ff8f85', opacity: 0.7 }, baby);
  const babyEyes = el('g', { class: 'blink' }, baby);
  E(babyEyes, -7, -6, 2.8, 4, INK, NO); E(babyEyes, 7, -6, 2.8, 4, INK, NO);
  C(babyEyes, -6.1, -7.7, 1.1, '#fff', NO); C(babyEyes, 7.9, -7.7, 1.1, '#fff', NO);
  Ln(baby, 'M-3,0 Q0,3.5 3,0', INK, 2);
  parts['baby-jelly'] = babyBob;

  // ------------------------------------------------------------------ back wall
  // curved wall in stepped tones, lighter at the centre and darker round the sides
  el('path', { d: `${CEIL} V640 H-40Z M${TANK.x - 44},${TANK.y} a44,44 0 1 0 88,0 a44,44 0 1 0 -88,0Z`, 'clip-rule': 'evenodd' }, el('clipPath', { id: 'jg-wall' }, wdefs));
  const bands = el('g', { 'clip-path': 'url(#jg-wall)' }, wall);
  bandsH(bands, -40, 60, 1104, 560, [K.wallDeep, K.wallDk, K.wall, K.wallLt, K.wall, K.wallDk, K.wallDeep], [1.1, 1.2, 1.6, 2, 1.6, 1.2, 1.1]);
  const dA = dither(wdefs, 'jg-dither-a', K.wallDeep, K.wallDk, 4), dB = dither(wdefs, 'jg-dither-b', K.wallDk, K.wall, 4), dC = dither(wdefs, 'jg-dither-c', K.wall, K.wallLt, 4);
  [[83.9, dA], [219.1, dB], [399.3, dC], [624.7, dC], [804.9, dB], [940.1, dA]].forEach(([x, fill]) => el('rect', { x: x - 6, y: 60, width: 12, height: 560, fill }, bands));
  // padded wall panels: seams, and a soft violet glow round the wall tank
  Ln(bands, 'M28,120 V560 M266,150 V520 M458,170 V490 M566,170 V490 M758,150 V520 M996,120 V560', K.wallDeep, 2.5, { opacity: 0.7 });
  el('circle', { cx: TANK.x, cy: TANK.y, r: 92, fill: K.baby, opacity: 0.07 }, bands);
  el('circle', { cx: TANK.x, cy: TANK.y, r: 68, fill: K.baby, opacity: 0.1 }, bands);
  // skirting, riveted, following the curve of the floor
  el('path', { d: `M-40,532 Q512,368 1064,532 V566 Q512,402 -40,566Z`, fill: rivets(wdefs, 'jg-rivet', K.wallDeep, K.metal, 16) }, wall);
  Ln(wall, 'M-40,532 Q512,368 1064,532', INK, 7);
  Ln(wall, 'M-40,532 Q512,368 1064,532', K.trim, 3);
  // ceiling rim and a pipe running round under it
  Ln(wall, 'M-40,127 Q512,277 1064,127', INK, 9); Ln(wall, 'M-40,127 Q512,277 1064,127', K.metal, 4.5);
  Ln(wall, 'M96,146 v12 M300,187 v12 M512,197 v12 M724,187 v12 M928,146 v12', K.metalLt, 6, { 'stroke-linecap': 'butt' });
  Ln(wall, CEIL, INK, 10); Ln(wall, CEIL, K.trim, 6);
  Ln(wall, 'M-40,93 Q512,243 1064,93', K.trimLt, 2);

  // round frame of the wall tank
  C(wall, TANK.x, TANK.y, 50, 'none', { 'stroke-width': 16, class: 'ln' });
  C(wall, TANK.x, TANK.y, 50, 'none', { stroke: K.metal, 'stroke-width': 10, class: 'ln' });
  Ln(wall, `M${TANK.x - 46},${TANK.y - 26} A53,53 0 0 1 ${TANK.x + 12},${TANK.y - 51.6}`, K.metalLt, 3);
  el('path', { d: [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + 0.5; return dotAt(+(TANK.x + Math.cos(a) * 50).toFixed(1), +(TANK.y + Math.sin(a) * 50).toFixed(1), 2.2); }).join(''), fill: K.metalDk }, wall);
  patch(wall, `M${TANK.x - 22},${TANK.y - 30} l13,0 l-17,32 l-10,0Z`, '#ffffff', 0.16);

  // control box under the tank, with cables off to the tubes
  Ln(wall, 'M476,398 C452,398 456,446 428,452 M548,398 C572,398 568,446 596,452', INK, 6);
  Ln(wall, 'M476,398 C452,398 456,446 428,452 M548,398 C572,398 568,446 596,452', K.trim, 2.5);
  const boxG = G(wall, 474, 372);
  R(boxG, 0, 0, 76, 52, K.metal, { rx: 6 });
  patch(boxG, 'M3,3 h70 v9 h-70Z', K.metalLt);
  patch(boxG, 'M3,40 h70 v9 h-70Z', K.metalDk, 0.8);
  ['blue', 'pink', 'gold', 'green'].forEach((c, i) => C(boxG, 14 + i * 16, 23, 4.5, mix(GLOW[c], K.night, 0.25), { 'stroke-width': 2 }));
  Ln(boxG, 'M12,38 H46', INK, 5); Ln(boxG, 'M12,38 H46', K.metalDk, 2);
  C(boxG, 60, 38, 5, '#e9603c', { 'stroke-width': 2 });

  // picture signs: a jelly poster, a thermometer, how a jelly grows, a dial
  const poster = G(wall, 246, 236);
  R(poster, 0, 0, 62, 80, K.paperLt, { rx: 4 });
  el('rect', { x: 6, y: 6, width: 50, height: 52, fill: K.wallDeep }, poster);
  game.icon(poster, 'room:jelly-glow', 31, 34, 0.42);
  Ln(poster, 'M12,66 H50 M20,73 H42', K.wall, 3.5);
  const thermo = G(wall, 276, 372);
  R(thermo, -8, -34, 16, 58, K.paperLt, { rx: 8 });
  Ln(thermo, 'M0,-24 V12', '#e9603c', 4); C(thermo, 0, 14, 6, '#e9603c', { 'stroke-width': 2 });
  Ln(thermo, 'M-8,-20 h5 M-8,-10 h5 M-8,0 h5', INK, 2);
  const grow = G(wall, 716, 240);
  R(grow, 0, 0, 62, 80, K.paperLt, { rx: 4 });
  el('rect', { x: 6, y: 6, width: 50, height: 68, fill: K.wallDeep }, grow);
  C(grow, 18, 18, 4, '#ff8ac8', { 'stroke-width': 1.5 });
  P(grow, 'M30,22 C30,13 44,13 44,22 Q37,25 30,22Z', '#ff8ac8', { 'stroke-width': 1.5 });
  game.icon(grow, 'jelly', 30, 52, 0.36);
  Ln(grow, 'M22,22 q4,4 6,0 M42,28 q4,8 -2,12', K.starBlue, 2);
  const dial = G(wall, 746, 380);
  C(dial, 0, 0, 20, K.paperLt); C(dial, 0, 0, 13, K.wallDeep, { 'stroke-width': 2 });
  const needle = el('g', { style: 'transform-box:view-box;transform-origin:0px 0px' }, dial);
  Ln(needle, 'M0,0 L7,-8', '#e9603c', 3);
  loop(needle, [{ transform: 'rotate(-14deg)' }, { transform: 'rotate(16deg)' }], { duration: 2600, direction: 'alternate' });
  C(dial, 0, 0, 2.5, K.metalLt, NO);

  // ------------------------------------------------------------ middle stage
  // glossy black floor: seams converging on the vanishing point, rings round the room
  el('path', { d: `${FLOOR} V830 H-40Z` }, el('clipPath', { id: 'jg-floor' }, defs));
  const floor = el('g', { 'clip-path': 'url(#jg-floor)' }, mid);
  el('rect', { x: -40, y: 390, width: 1104, height: 440, fill: K.night }, floor);
  patch(floor, `${FLOOR} V618 Q512,454 -40,618Z`, K.floor);
  patch(floor, `${FLOOR} V580 Q512,416 -40,580Z`, K.floorLt, 0.75);
  let seams = '';
  for (let k = -9; k <= 9; k++) seams += `M${VP.x + k * 34},${VP.y + 96}L${VP.x + k * 190},830`;
  seams += 'M-40,640 Q512,476 1064,640 M-40,742 Q512,578 1064,742 M-40,900 Q512,736 1064,900';
  el('path', { d: seams, stroke: K.seam, 'stroke-width': 2, fill: 'none', opacity: 0.8 }, floor);
  Ln(floor, 'M250,690 l34,-5 M700,668 l40,5 M450,540 l22,-2 M570,720 l44,-3', K.metalLt, 3, { opacity: 0.25 });

  // each tube's glow mirrored in the floor, built from flat bands
  const reflHost = el('g', null, mid);
  const allBands = [];
  const reflect = (cx, y0, w, c, n, i) => {
    const rg = el('g', null, reflHost);
    const slide = el('g', null, rg);
    let y = y0;
    for (let k = 0; k < n; k++) {
      const bh = 9 + k * 2.6, bw = w * (0.86 - k * 0.04);
      allBands.push([el('rect', { x: cx - bw / 2 + (k % 2 ? 6 : -6), y, width: bw, height: bh, rx: 3, fill: c, opacity: [0.62, 0.54, 0.46, 0.38, 0.3, 0.23, 0.16][k] }, slide), k]);
      y += bh + 5;
    }
    loop(slide, [{ transform: 'translateX(-2.5px)' }, { transform: 'translateX(2.5px)' }], { duration: 4200 + i * 700, direction: 'alternate' });
    return rg;
  };
  // the wall tank and the stars are mirrored in the middle of the floor
  reflect(TANK.x, 600, 84, K.baby, 4, 5);
  const starRefl = el('g', { class: 'shimmer' }, reflHost);
  el('path', { d: [[352, 628, 3], [420, 650, 2.4], [468, 616, 2], [560, 622, 2.6], [606, 648, 2.2], [668, 626, 3], [300, 664, 2.4], [730, 660, 2.4], [396, 610, 2], [636, 606, 2], [512, 668, 2.6]].map(([x, y, r]) => sparkle(x, y, r * 2)).join(''), fill: K.star }, starRefl);
  const sheen = el('g', { class: 'shimmer', style: '--dl:-1.6s' }, reflHost);
  Ln(sheen, 'M436,640 q18,-5 36,0 t36,0 M540,662 q20,-5 40,0 t40,0 M398,676 q16,-4 32,0', '#7d74e8', 3);
  const fx = el('g', null, mid);

  // a step stool, so that small visitors can look into the wall tank
  const stool = el('g', null, mid);
  shadow(stool, 512, 520, 44, 7);
  Ln(stool, 'M486,496 L480,518 M538,496 L544,518', INK, 8); Ln(stool, 'M486,496 L480,518 M538,496 L544,518', K.metalLt, 3.5);
  R(stool, 474, 484, 76, 13, K.trim, { rx: 4 });
  patch(stool, 'M477,486 h70 v4 h-70Z', K.trimLt);
  R(stool, 488, 502, 48, 9, K.trim, { rx: 3 });

  // a keeper's bucket and net, and a pouf to sit on
  const bucket = el('g', null, mid);
  shadow(bucket, 284, 548, 27, 5);
  Ln(bucket, 'M276,516 L262,464', INK, 7); Ln(bucket, 'M276,516 L262,464', K.trimLt, 3);
  C(bucket, 259, 453, 11, K.wallDeep, { stroke: INK, 'stroke-width': 5 });
  C(bucket, 259, 453, 11, 'none', { stroke: K.metalLt, 'stroke-width': 2, class: 'ln' });
  P(bucket, 'M265,514 H303 L298,546 H270Z', K.metal);
  patch(bucket, 'M269,517 h8 l3,27 h-7Z', K.metalLt);
  E(bucket, 284, 514, 19, 5, K.metalDk);
  const pouf = el('g', null, mid);
  shadow(pouf, 743, 550, 30, 5);
  P(pouf, 'M720,526 C720,512 766,512 766,526 V540 C766,552 720,552 720,540Z', '#6a4fb0');
  patch(pouf, 'M723,525 C725,515 761,515 763,525 C751,531 735,531 723,525Z', K.trimLt);
  Ln(pouf, 'M743,531 V549', INK, 2);

  // the four tubes
  const tubes = [];
  const drawTube = ([id, colour, num], i) => {
    const c = GLOW[colour], q = GEO[id];
    const { cx, w, top, bot } = q, x0 = cx - w / 2, x1 = cx + w / 2, h = bot - top, big = w > 130;
    const deep = t => mix(c, '#080624', t);
    const t = { id, c, lit: undefined, justLit: 0, flares: [], auras: [] };
    t.refl = reflect(cx, bot + 44, w, c, 7, i);
    const g = el('g', null, mid);
    shadow(g, cx, bot + 30, w * 0.66, 13);
    // the glow it throws on the wall behind
    t.halo = el('g', null, g);
    const haloIn = el('g', { class: 'flicker', style: `animation-duration:${3 + i * 0.5}s` }, t.halo);
    el('rect', { x: x0 - 34, y: top - 34, width: w + 68, height: h + 78, rx: 46, fill: c, opacity: 0.07 }, haloIn);
    el('rect', { x: x0 - 15, y: top - 18, width: w + 30, height: h + 42, rx: 28, fill: c, opacity: 0.12 }, haloIn);
    // water: stepped bands across the cylinder
    bandsH(g, x0, top - 8, w, h + 12, [deep(0.82), deep(0.69), deep(0.55), deep(0.69), deep(0.82)], [1, 1.5, 3, 1.5, 1]);
    t.glow = el('g', null, g);
    el('rect', { x: x0 + w * 0.13, y: top - 8, width: w * 0.74, height: h + 12, fill: c, opacity: 0.26 }, t.glow);
    el('rect', { x: x0 + w * 0.3, y: top - 8, width: w * 0.4, height: h + 12, fill: lighten(c, 0.3), opacity: 0.2 }, t.glow);
    bubbles(g, x0 + 16, bot - 6, w - 32, h - 40, 3, i * 2 + 1);
    // two or three jellies, drifting and pulsing (the same drawings as the stickers)
    const spots = big ? [[-16, 0.27, 1], [26, 0.6, 0.7], [-26, 0.86, 0.5]] : [[-10, 0.28, 0.85], [20, 0.63, 0.6], [-20, 0.87, 0.45]];
    spots.forEach(([dx, fy, s], k) => {
      const swim = el('g', { class: 'swim', style: `--sx:${(k % 2 ? -1 : 1) * (9 + k * 3)}px;--sy:${-12 - k * 3}px;--t:${7 + k * 2.3 + i * 0.6}s;--dl:${-k * 2.1 - i}s` }, g);
      t.auras.push(el('circle', { cx: cx + dx, cy: top + h * fy, r: 46 * s, fill: lighten(c, 0.35), opacity: 0.2 }, swim));   // its own glow, once lit
      const flare = el('g', { style: PIV }, swim);
      const pulse = el('g', { style: PIV }, flare);
      loop(pulse, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.07,0.92)' }, { transform: 'scale(0.96,1.05)' }, { transform: 'scale(1,1)' }], { duration: 2300 + k * 500, delay: -k * 700 - i * 300 });
      game.icon(pulse, id, cx + dx, top + h * fy, s, k === 2 ? { opacity: 0.85 } : null);
      t.flares.push(flare);
    });
    t.veil = el('rect', { x: x0, y: top - 8, width: w, height: h + 12, fill: K.night, opacity: 0.24 }, g);
    t.flash = el('rect', { x: x0, y: top - 8, width: w, height: h + 12, fill: lighten(c, 0.6), opacity: 0 }, g);
    // the glass
    el('rect', { x: x0, y: top - 8, width: 11, height: h + 12, fill: K.night, opacity: 0.45 }, g);
    el('rect', { x: x1 - 11, y: top - 8, width: 11, height: h + 12, fill: K.night, opacity: 0.45 }, g);
    glints(g, x0 + 8, top + 14, w - 16, h - 70, 2, 0.14);
    Ln(g, `M${x0},${top - 8} V${bot} M${x1},${top - 8} V${bot}`, INK, 3);
    // top collar and base plinth, each with a strip of the tube's light
    P(g, `M${x0 - 9},${top - 28} H${x1 + 9} V${top + 8} Q${cx},${top - 8} ${x0 - 9},${top + 8}Z`, K.metalDk);
    patch(g, `M${x0 - 6},${top - 25} H${x1 + 6} V${top - 17} H${x0 - 6}Z`, K.metal);
    P(g, `M${x0 - 11},${bot - 6} Q${cx},${bot + 10} ${x1 + 11},${bot - 6} V${bot + 22} Q${cx},${bot + 40} ${x0 - 11},${bot + 22}Z`, K.metalDk);
    patch(g, `M${x0 - 8},${bot - 1} Q${cx},${bot + 15} ${x1 + 8},${bot - 1} V${bot + 5} Q${cx},${bot + 21} ${x0 - 8},${bot + 5}Z`, K.metal);
    t.strips = [
      Ln(g, `M${x0 - 4},${top + 1} Q${cx},${top - 14} ${x1 + 4},${top + 1}`, c, 4),
      Ln(g, `M${x0 - 6},${bot + 14} Q${cx},${bot + 31} ${x1 + 6},${bot + 14}`, c, 4),
    ];
    // the round floor plate in front: dark until the tube has been tapped
    const pg = G(mid, q.px, q.py);
    t.plateGlow = el('ellipse', { cx: 0, cy: 2, rx: q.prx + 18, ry: q.pry + 12, fill: c, opacity: 0.2 }, pg);
    E(pg, 0, 5, q.prx, q.pry, K.metalDk);
    E(pg, 0, 0, q.prx, q.pry, K.metal);
    Ln(pg, `M${-q.prx + 9},-7 Q${-q.prx * 0.55},${-q.pry + 3} -6,${-q.pry + 3}`, K.metalLt, 2.5);
    el('ellipse', { cx: 0, cy: 0, rx: q.prx - 8, ry: q.pry - 5, fill: K.night, stroke: INK, 'stroke-width': 2 }, pg);
    t.plateLit = el('g', null, pg);
    el('ellipse', { cx: 0, cy: 0, rx: q.prx - 8, ry: q.pry - 5, fill: deep(0.66), stroke: c, 'stroke-width': 3 }, t.plateLit);
    t.digit = el('g', { style: PIV }, t.plateLit);
    label(t.digit, String(num), 0, 18, 52, { fill: c, stroke: c, strokeW: 9 }).setAttribute('opacity', 0.3);
    label(t.digit, String(num), 0, 18, 52, { fill: lighten(c, 0.45), stroke: deep(0.86), strokeW: 4 });
    parts['tube-' + id] = g;
    tubes.push(t);
  };
  [1, 2, 0, 3].forEach(i => drawTube(TUBES[i], i));   // the far pair first

  // ----------------------------------------------------------------- foreground
  // blackout curtains at the doorway and a picture-sign post overlap the edges
  const curtain = (flip, dl) => {
    const g0 = el('g', flip ? { transform: 'translate(1024 0) scale(-1 1)' } : null, fg);
    const g1 = el('g', { class: 'breathe', style: `animation-delay:${dl}s;animation-duration:6s` }, g0);
    P(g1, 'M-50,-20 H46 Q30,150 40,300 Q28,340 20,372 Q44,470 34,620 Q30,720 44,810 H-50Z', K.curtain);
    patch(g1, 'M-8,-18 Q-16,170 -6,320 Q-14,360 -18,380 Q0,560 -10,808 H6 Q14,560 0,380 Q8,340 12,310 Q0,160 10,-18Z', K.curtainLt);
    patch(g1, 'M-40,-18 Q-46,200 -36,340 Q-44,560 -40,808 H-32 Q-34,560 -26,340 Q-36,180 -30,-18Z', K.curtainLt, 0.7);
    P(g1, 'M-50,340 Q-10,356 28,336 L24,366 Q-10,384 -50,372Z', '#6a4fb0');
    P(g1, 'M18,366 q10,22 2,44 q-12,-4 -14,-40Z', '#6a4fb0');
  };
  curtain(false, 0);
  curtain(true, -3);
  const post = el('g', null, fg);
  shadow(post, 966, 664, 30, 6);
  R(post, 960, 470, 12, 190, K.metal, { rx: 4 });
  patch(post, 'M963,474 h3.5 v182 h-3.5Z', K.metalLt);
  P(post, 'M944,656 H988 L994,670 H938Z', K.metalDk);
  C(post, 966, 440, 34, K.paperLt);
  C(post, 966, 440, 26, K.wallDeep, { 'stroke-width': 2 });
  // no flash photos: a little camera, crossed out
  R(post, 950, 432, 32, 20, K.starBlue, { rx: 4, 'stroke-width': 2 });
  C(post, 966, 442, 6, K.wallDk, { 'stroke-width': 2 });
  R(post, 955, 427, 9, 6, K.starBlue, { rx: 2, 'stroke-width': 2 });
  Ln(post, 'M948,458 L984,422', INK, 8); Ln(post, 'M948,458 L984,422', '#e9483f', 4.5);

  // ------------------------------------------------------------------ reactions
  const ring = (i) => {
    const e = el('ellipse', { cx: 512, cy: 634, rx: 74, ry: 17, fill: 'none', stroke: '#c9c0ff', 'stroke-width': 4, opacity: 0, style: PIV }, fx);
    tween(e, [{ transform: 'scale(0.15)', opacity: 0.95 }, { transform: 'scale(2.3)', opacity: 0 }], { duration: 950, delay: i * 190, easing: 'ease-out' }).then(() => e.remove());
  };
  let flipping = false;
  const react = {
    // the ceiling stars twinkle in a wave
    stars: async () => {
      starCols.forEach((f, i) => tween(f, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 460, delay: i * 60, fill: 'none' }));
      await wait(520);
    },
    // the reflection ripples
    floor: async () => {
      allBands.forEach(([node, k]) => tween(node, [{ transform: 'translateX(0px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0px)' }], { duration: 1000, delay: k * 70, fill: 'none' }));
      for (let i = 0; i < 3; i++) ring(i);
      await wait(480);
    },
    // the baby jelly does a slow flip
    'baby-jelly': async () => {
      if (!flipping) {
        flipping = true;
        tween(babyFlip, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1500, fill: 'none' }).then(() => { flipping = false; });
      }
      await wait(560);
    },
  };
  tubes.forEach(t => {
    // the jellies pulse brighter, then the plate lights
    react['tube-' + t.id] = async () => {
      const first = t.justLit && performance.now() - t.justLit < 400;
      t.justLit = 0;
      t.flares.forEach((n, k) => tween(n, [{ transform: 'scale(1)' }, { transform: 'scale(1.32)' }, { transform: 'scale(1)' }], { duration: 480, delay: k * 50, fill: 'none' }));
      tween(t.flash, [{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0.12 }, { opacity: 0.36 }, { opacity: 0 }], { duration: 560, fill: 'none', easing: 'linear' });
      if (first) {
        const late = [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.62 }, { opacity: 1 }];
        tween(t.halo, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 320, fill: 'none' });
        tween(t.refl, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 320, fill: 'none' });
        tween(t.plateLit, late, { duration: 560, fill: 'none', easing: 'linear' });
        tween(t.plateGlow, late, { duration: 560, fill: 'none', easing: 'linear' });
      }
      tween(t.digit, [{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: 0.5 }, { transform: 'scale(1.3)', offset: 0.76 }, { transform: 'scale(1)' }], { duration: 560, fill: 'none' });
      await wait(560);
    };
  });
  parts.stars = starCols[6];
  parts.floor = reflHost;

  return {
    parts,
    react,
    destroy() { anims.forEach(a => a.cancel()); },
    sync(s) {
      for (const t of tubes) {
        const lit = !!s.flags['lit-' + t.id];
        if (t.lit === lit) continue;
        t.justLit = t.lit === false && lit ? performance.now() : 0;
        t.lit = lit;
        t.halo.setAttribute('opacity', lit ? 1 : 0.4);
        t.refl.setAttribute('opacity', lit ? 1 : 0.4);
        t.glow.style.display = t.plateLit.style.display = t.plateGlow.style.display = lit ? '' : 'none';
        t.veil.style.display = lit ? 'none' : '';
        t.auras.forEach(n => { n.style.display = lit ? '' : 'none'; });
        t.strips.forEach(n => n.setAttribute('stroke', lit ? lighten(t.c, 0.3) : mix(t.c, K.night, 0.4)));
      }
    },
  };
}
