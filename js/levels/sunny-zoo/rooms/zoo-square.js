// Zoo Square: Zara the zookeeper, the song bells, and Kiki up on the clock (puzzle 1).
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, shadow, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { hasSong, BELLS, SONG } from '../puzzles.js';
import { stickerTap } from '../common.js';
import { ZOO, sky, hills, tree, bush, bunting, windLeaves, tufts, yard, signpost } from '../scenery.js';
import { zara as drawZara, dee as drawDee, gus as drawGus, pop as drawPop } from '../cast.js';
import { shape } from '../icons.js';

const ID = 'zoo-square';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#f2a541',
  wind: 0.5,

  objects: [
    { id: 'flags', label: 'flags', box: [584, 112, 330, 140], fun: true, sound: 'gust', tap: g => g.react('flags', 'wobble', 900) },
    { id: 'booth', label: 'ticket\nbooth', box: [14, 164, 160, 300], fun: true, sound: 'knock', tap: g => g.react('booth') },
    {
      id: 'clock', box: [444, 100, 136, 338], fun: true, sound: 'squawk',
      label: s => s.rescued.includes('kiki') ? 'clock tower' : 'clock tower\nKiki is on top',
      // Kiki looks down and thinks of music
      tap: async g => {
        if (!g.isHome('kiki')) g.think({ x: 512, y: 150 }, b => { g.icon(b, 'note:leaf', -30, 0, 0.6); g.icon(b, 'qmark', 30, 0, 0.6); });
        await g.react('clock');
      },
    },
    {
      id: 'perch', box: [350, 312, 94, 236], fun: true, sound: 'squawk',
      label: s => s.rescued.includes('kiki') ? 'perch\nKiki is home' : 'Kiki’s perch\n(empty)',
      tap: g => g.react('perch'),
    },
    {
      id: 'flamingo', label: 'fountain\nflamingo', box: [446, 462, 196, 194], fun: true, sound: 'splash',
      tap: stickerTap('sticker-flamingo', 'flamingo'),
    },
    {
      id: 'zara', label: 'Zara', box: [176, 300, 150, 250], mouth: [306, 350],
      tap: async g => {
        await g.say('zara', T.zara.song);
        if (!g.flags.heardSong) g.set('heardSong');
      },
    },
    {
      id: 'bells', label: 'song bells', box: [628, 268, 290, 292],
      show: s => !s.rescued.includes('kiki'),
      tap: async g => {
        await g.react('bells', 'pop', 250);
        g.openCloseup('bells');
      },
    },
    {
      id: 'bells-done', label: 'song bells', box: [628, 268, 290, 292], fun: true, sound: 'twinkle',
      show: s => s.rescued.includes('kiki'),
      tap: g => g.react('bells'),
    },
  ],

  async enter(g) {
    if (g.flags.metZara || g.state.ended) return;
    await wait(500);
    await g.say('zara', T.zara.hello);
    g.hud.pulseBadges();
    g.set('metZara');
  },

  hint(s) {
    if (s.rescued.includes('kiki')) return null;
    const a = s.notebook.includes('song-a'), b = s.notebook.includes('song-b');
    if (!s.flags.heardSong && !a && !b) return { id: 'talk', nudge: H.talk[0], clear: H.talk[1], sparkle: 'zara' };
    if (!hasSong(s)) return { id: 'halves', nudge: H.halvesNudge, clear: [!a && H.halfA, !b && H.halfB].filter(Boolean), sparkle: 'map' };
    return { id: 'play', nudge: H.play[0], clear: H.play[1], sparkle: 'bells', inCloseup: { id: 'bells' } };
  },

  // Kiki sings the song back and flies down from the clock to her perch.
  async rescueAnim(g) {
    await g.react('rescue');
  },

  art,
};

// ============================================================================
// Art. A bright, windy morning, seen from just inside the zoo gate.
// One-point perspective, vanishing point (512, 336): the paving of the square and
// the path between the lawns both run back to it.
// ============================================================================

const K = {
  cream: '#fff3d6', creamDk: '#ecd9a8',
  red: '#e9483f', teal: '#2caba4', tealDk: '#1f807b',
  gold: '#ffc93c', goldDk: '#e09a1f',
  stone: '#b9c1d6', stoneLt: '#e3e8f3', stoneDk: '#8d96b3',
  water: '#6fd3f2', waterDk: '#42aad4',
  pink: '#ff8fb4', pinkLt: '#ffb8d0', dark: '#3a2f4a', paper: '#fffdf2',
  grass: ZOO.grass, grassLt: ZOO.grassLt, grassDk: ZOO.grassDk,
  path: ZOO.path, pathLt: ZOO.pathLt, pathDk: ZOO.pathDk,
  wood: ZOO.wood, woodLt: ZOO.woodLt, woodDk: ZOO.woodDk,
};
const SHADE = '#141038';   // the kit's shadow tint, for flat shade patches
const HAZE = '#5d7fc4';    // the kit's distance tint
const [RED, YELLOW, GREEN, BLUE, PURPLE, ROSE] = ZOO.flags;   // balloon and flag colours

const VP = { x: 512, y: 336 };
const KIKI_CLOCK = [516, 139, 0.75];
const KIKI_PERCH = [406, 356, 0.8];
const BELL_D = 'M-18,34 H18 C22,74 52,110 58,186 C60,204 46,212 0,212 C-46,212 -60,204 -58,186 C-52,110 -22,74 -18,34Z';
const BELL_X = [682, 733, 782, 829, 874];

const f1 = n => n.toFixed(1);
/** Many small circles as one path. pts: [x, y, r?]. */
const dots = (pts, r) => pts.map(([x, y, q = r]) => `M${f1(x - q)},${f1(y)}a${q},${q} 0 1,0 ${q * 2},0a${q},${q} 0 1,0 ${-q * 2},0`).join('');

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const back = game.depth('lawns', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const parts = {};
  const timers = [];
  const loops = [];
  const loop = (node, frames, ms, opts) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts })); };
  const pivot = (parent, at = '50% 100%') => el('g', { style: `transform-box:fill-box;transform-origin:${at}` }, parent);
  const cheer = !!game.celebrating;
  const THIN = { 'stroke-width': 2 };

  /** A balloon on a string tied at (tx, ty): it tugs at its string in the wind. */
  const balloon = (parent, x, y, col, tx, ty, s = 1, i = 0) => {
    const b = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:${tx}px ${ty}px;animation-duration:${2.2 + (i % 3) * 0.5}s;animation-delay:${-i * 0.7}s` }, parent);
    Ln(b, `M${tx},${ty} Q${(x + tx) / 2 + 8 * s},${(y + ty) / 2 + 12 * s} ${x},${y + 24 * s}`, '#ffffff', 2, { opacity: 0.9 });
    P(b, `M${x - 5 * s},${y + 27 * s} L${x},${y + 19 * s} L${x + 5 * s},${y + 27 * s}Z`, col, THIN);
    E(b, x, y, 18 * s, 22 * s, col);
    el('ellipse', { cx: x - 7 * s, cy: y - 8 * s, rx: 4 * s, ry: 7 * s, fill: '#ffffff', opacity: 0.5 }, b);
    return b;
  };
  /** A balloon that has got away and rises for ever. */
  const riser = (parent, x, y, col, s, rise, t, dl) => {
    const b = el('g', null, parent);
    loop(b, [{ transform: 'translate(0px,0px)' }, { transform: `translate(${14 * s}px,${-rise / 2}px)` }, { transform: `translate(${-8 * s}px,${-rise}px)` }], t * 1000, { direction: 'normal', easing: 'linear', delay: -dl * 1000 });
    Ln(b, `M${x},${y + 22 * s} q${8 * s},${20 * s} ${-4 * s},${42 * s}`, '#ffffff', 2, { opacity: 0.85 });
    E(b, x, y, 18 * s, 22 * s, col, s < 0.8 ? THIN : null);
    el('ellipse', { cx: x - 7 * s, cy: y - 8 * s, rx: 4 * s, ry: 7 * s, fill: '#ffffff', opacity: 0.5 }, b);
  };
  /** Two little legs and boots under a cast figure whose hem is at (x, y). */
  const legs = (parent, x, y, s, col) => {
    const d = `M${x - 15 * s},${y - 6} V${y + 28 * s} M${x + 15 * s},${y - 6} V${y + 28 * s}`;
    Ln(parent, d, INK, 16 * s); Ln(parent, d, col, 10 * s, { class: 'ln ln2' });
    for (const sx of [-1, 1]) E(parent, x + sx * 17 * s, y + 33 * s, 13 * s, 7.5 * s, '#6a4028');
  };

  // ---------------------------------------------------------- far: sky and hills
  sky(far, 350, { sun: [300, 132], clouds: [[706, 180, 0.8], [960, 252, 0.5], [128, 226, 0.5], [436, 264, 0.42]] });
  hills(far, 306, ZOO.hillFar, 46, 1);
  const birds = el('g', { class: 'swim', style: '--sx:110px;--sy:-12px;--t:17s' }, far);
  Ln(birds, 'M640,126 q7,-8 13,0 q6,-8 13,0 M688,104 q5,-6 10,0 q5,-6 10,0 M142,150 q5,-6 10,0 q5,-6 10,0', INK, 2.5, { opacity: 0.55 });

  // ------------------------------------------------ back: lawns, path and trees
  hills(back, 328, ZOO.hillMid, 30, 2);
  // mown lawns: stripes that run back to the vanishing point
  yard(back, VP.y, VP.x, { base: K.grass, lt: K.grassLt, dk: K.grassDk, stripes: 9 });
  el('rect', { x: -30, y: 350, width: 1084, height: 26, fill: HAZE, opacity: 0.12 }, back);
  // the path up to the hills
  el('path', { d: 'M509,338 L515,338 L678,444 L346,444Z', fill: K.path }, back);
  el('path', { d: 'M511,338 L513,338 L568,444 L456,444Z', fill: K.pathLt, opacity: 0.75 }, back);
  Ln(back, 'M509,338 L346,444 M515,338 L678,444', K.pathDk, 3);
  // far trees and bushes: thin outlines, paler with distance
  const farTree = (x, y, s, d, o) => tree(back, x, y, s, { far: true, leaf: distant(ZOO.leaf, d), leafLt: distant(ZOO.leafLt, d), leafDk: distant(ZOO.leafDk, d), ...o });
  farTree(430, 354, 0.26, 0.5); farTree(604, 356, 0.28, 0.5);
  farTree(350, 370, 0.4, 0.3, { fruit: K.red });
  farTree(204, 388, 0.62, 0.15);
  farTree(968, 402, 0.78, 0.1, { fruit: K.gold });
  bush(back, 300, 392, 0.5, { far: true });
  bush(back, 636, 372, 0.34, { far: true, leaf: distant(ZOO.leaf, 0.3) });
  // daisies in the grass
  el('path', { d: dots([[312, 416], [330, 404], [296, 428], [700, 410], [930, 420], [948, 436], [1000, 424], [906, 414], [216, 420], [388, 398], [622, 396]], 2.6), fill: '#ffffff' }, back);

  // ------------------------------------------------------------- middle stage
  // the square: sandy paving in a checker that runs back to the vanishing point
  const TOP = 436;
  el('rect', { x: -30, y: TOP, width: 1084, height: 360, fill: K.path }, mid);
  const zs = [];
  for (let k = 0; k <= 12; k++) zs.push(0.9 + 0.3 * k);
  const fy = z => f1(VP.y + 450 / z), fx = (i, z) => f1(VP.x + i * 150 / z);
  let tiles = '', seams = '';
  for (let k = 0; k < zs.length - 1; k++) {
    const z0 = zs[k], z1 = zs[k + 1];
    seams += `M-30,${fy(z1)}H1054`;
    for (let i = -20; i < 20; i++) {
      if ((i + k) & 1) continue;
      if (VP.x + (i + 1) * 150 / z0 < -40 && VP.x + (i + 1) * 150 / z1 < -40) continue;
      if (VP.x + i * 150 / z0 > 1064 && VP.x + i * 150 / z1 > 1064) continue;
      tiles += `M${fx(i, z0)},${fy(z0)}L${fx(i + 1, z0)},${fy(z0)}L${fx(i + 1, z1)},${fy(z1)}L${fx(i, z1)},${fy(z1)}Z`;
    }
  }
  for (let i = -18; i <= 18; i++) seams += `M${fx(i, 4.5)},${TOP}L${fx(i, 0.9)},${fy(0.9)}`;
  el('path', { d: tiles, fill: K.pathLt }, mid);
  el('path', { d: seams, stroke: K.pathDk, 'stroke-width': 1.6, fill: 'none', opacity: 0.55 }, mid);
  // further back is bluer and paler, in two flat steps
  el('rect', { x: -30, y: TOP, width: 1084, height: 30, fill: HAZE, opacity: 0.16 }, mid);
  el('rect', { x: -30, y: TOP + 30, width: 1084, height: 38, fill: HAZE, opacity: 0.07 }, mid);
  // leaves the wind has left on the paving
  el('path', { d: 'M330,612 q10,-10 22,-4 q-8,12 -22,4Z M706,600 q12,-6 20,4 q-12,8 -20,-4Z M250,664 q8,-10 20,-6 q-6,12 -20,6Z M860,612 q10,-8 20,0 q-10,8 -20,0Z', fill: '#f0a31e', stroke: INK, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, mid);
  el('path', { d: 'M596,668 q12,-8 22,0 q-10,10 -22,0Z M352,470 q8,-6 14,0 q-6,6 -14,0Z M934,486 q8,-6 14,0 q-6,6 -14,0Z', fill: ZOO.leafLt, stroke: INK, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, mid);

  // clipped hedges along the back of the square, either side of the path
  const hedge = (x1, x2) => {
    let d = `M${x1},442 V422`, top = '';
    for (let x = x1; x < x2; x += 30) { d += ' q15,-15 30,0'; top += `M${x + 7},417 q8,-7 16,0`; }
    P(mid, d + ' V442Z', ZOO.leaf, THIN);
    Ln(mid, top, ZOO.leafLt, 3);
  };
  hedge(-34, 356); hedge(668, 1058);
  el('path', { d: dots([[196, 428], [222, 422], [300, 430], [334, 424], [690, 426], [922, 424], [950, 430], [1004, 424]], 4), fill: ROSE, stroke: INK, 'stroke-width': 1.5 }, mid);
  tufts(mid, [[344, 450, 0.8], [676, 452, 0.8], [936, 456, 0.9]]);

  // the flag pole that holds up the bunting
  shadow(mid, 914, 478, 18, 4);
  R(mid, 910, 124, 8, 354, K.stoneLt, { rx: 3 });
  patch(mid, 'M914.5,126 h2 v350 h-2Z', K.stoneDk, 0.6);
  C(mid, 914, 120, 7, K.gold);
  const pennant = pivot(mid, '0% 50%');
  P(pennant, 'M918,132 L952,142 L918,154Z', K.red, THIN);
  loop(pennant, [{ transform: 'scaleX(1) skewY(-5deg)' }, { transform: 'scaleX(0.8) skewY(7deg)' }], 420);

  // ------------------------------------------------ the clock tower
  const tower = el('g', null, mid);
  shadow(tower, 512, 444, 86, 12);
  R(tower, 454, 412, 116, 30, K.stone, { rx: 4 });
  patch(tower, 'M457,415 h110 v7 h-110Z', K.stoneLt);
  patch(tower, 'M540,423 h27 v17 h-27Z', K.stoneDk, 0.6);
  // the shaft, in candy bands
  P(tower, 'M466,412 V300 H558 V412Z', K.cream);
  patch(tower, 'M467.5,318 h89 v18 h-89Z M467.5,354 h89 v18 h-89Z M467.5,390 h89 v18 h-89Z', K.red);
  patch(tower, 'M535,301.5 h21.5 v109 h-21.5Z', SHADE, 0.16);
  patch(tower, 'M467.5,301.5 h9 v109 h-9Z', '#ffffff', 0.4);
  // door and little round window
  P(tower, 'M495,412 V386 C495,366 529,366 529,386 V412Z', K.tealDk);
  patch(tower, 'M499,410 V386 C499,374 510,372 510,372 V410Z', K.teal);
  C(tower, 522, 394, 2.6, K.gold, { 'stroke-width': 1.5 });
  C(tower, 512, 344, 9, K.water, { 'stroke-width': 2.5 });
  Ln(tower, 'M512,335 V353 M503,344 H521', INK, 2);
  // the clock house and its face
  R(tower, 448, 292, 128, 13, K.gold, { rx: 4 });
  P(tower, 'M456,292 V228 H568 V292Z', K.cream);
  patch(tower, 'M545,229.5 h21.5 v61 h-21.5Z', SHADE, 0.16);
  el('path', { d: dots([[466, 238], [558, 238], [466, 282], [558, 282]], 3.4), fill: K.red }, tower);
  C(tower, 512, 260, 31, K.gold);
  C(tower, 512, 260, 24.5, K.paper, THIN);
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r0 = i % 3 ? 20 : 17;
    ticks += `M${f1(512 + Math.sin(a) * r0)},${f1(260 - Math.cos(a) * r0)}L${f1(512 + Math.sin(a) * 22)},${f1(260 - Math.cos(a) * 22)}`;
  }
  Ln(tower, ticks, INK, 2);
  const hands = el('g', { style: 'transform-origin:0px 0px' }, G(tower, 512, 260));
  Ln(hands, 'M0,0 L-10,6', INK, 4.5);
  const minute = el('g', { style: 'transform-origin:0px 0px' }, hands);
  Ln(minute, 'M0,0 V-18', INK, 3);
  C(hands, 0, 0, 3, K.red, { 'stroke-width': 1.5 });
  loop(minute, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 40000, { direction: 'normal', easing: 'linear' });
  // the roof, where Kiki sits
  P(tower, 'M442,230 L512,178 L582,230Z', K.teal);
  patch(tower, 'M451,227 L510,183 L494,227Z', '#ffffff', 0.25);
  patch(tower, 'M514,181.5 L577,228 H536Z', SHADE, 0.2);
  R(tower, 438, 225, 148, 10, K.gold, { rx: 5 });
  C(tower, 512, 178, 6.5, K.gold);
  // the wind that ruffles her up there
  const gust = el('g', null, tower);
  Ln(gust, 'M552,120 q14,-7 28,0 M560,140 q10,-5 22,0 M444,150 q10,-5 20,0', '#ffffff', 3, { class: 'ln shimmer', style: 'animation-duration:1.3s' });
  parts.clock = tower;

  // a small picture sign by the path: this way to Monkey Island
  signpost(game, mid, 620, 452, 'room:monkey-island', 0.6);
  P(mid, 'M613,420 l7,-10 l7,10 h-4 v9 h-6 v-9Z', K.red, THIN);

  // the ending: Dee and Gus come to cheer behind the fountain
  const guest = (draw, x, y, s, col) => {
    shadow(mid, x, y + 136 * s, 54 * s, 9 * s);
    legs(mid, x, y + 98 * s, s, col);
    draw(G(mid, x, y, s), 'cheer');
  };
  if (cheer) { guest(drawDee, 448, 458, 0.58, '#2caba4'); guest(drawGus, 610, 462, 0.58, '#2c5296'); }

  // ------------------------------------------------ the song bells
  const stall = el('g', null, mid);
  shadow(stall, 770, 560, 156, 13);
  P(stall, 'M634,542 H906 L916,560 H624Z', K.wood);
  patch(stall, 'M635,543.5 H905 l3,5 H632Z', K.woodLt);
  R(stall, 640, 304, 15, 240, K.wood, { rx: 3 });
  R(stall, 885, 304, 15, 240, K.wood, { rx: 3 });
  patch(stall, 'M649,306 h4.5 v236 h-4.5Z M894,306 h4.5 v236 h-4.5Z', K.woodDk, 0.7);
  // a cream back board, so the five colours read clearly
  P(stall, 'M655,316 H885 V428 q-14.4,13 -28.75,0 t-28.75,0 t-28.75,0 t-28.75,0 t-28.75,0 t-28.75,0 t-28.75,0 t-28.75,0Z', K.cream);
  patch(stall, 'M656.5,320 h227 v12 h-227Z', K.creamDk);
  // the mallet on its string
  Ln(stall, 'M660,440 q-4,30 6,50', INK, 2);
  Ln(stall, 'M666,490 L682,516', INK, 7); Ln(stall, 'M666,490 L682,516', K.woodLt, 3.5, { class: 'ln ln2' });
  C(stall, 685, 520, 8, K.red, THIN);
  // the bells, low note to high: largest on the left
  const swings = [];
  BELLS.forEach((b, i) => {
    const idle = el('g', { class: 'sway-s', style: `animation-duration:${2.4 + i * 0.35}s;animation-delay:${-i * 0.45}s` }, G(stall, BELL_X[i], 316, 0.4 - i * 0.017));
    const sw = pivot(idle, '50% 0%');
    Ln(sw, 'M0,0 V36', INK, 9);
    C(sw, 0, 224, 15, b.dark, { 'stroke-width': 6.5 });
    P(sw, BELL_D, b.color, { 'stroke-width': 7 });
    patch(sw, 'M-12,44 C-20,84 -40,120 -46,180 C-30,130 -12,96 -4,44Z', '#ffffff', 0.32);
    patch(sw, 'M30,100 C44,136 52,170 54,192 C54,200 42,206 20,208 C40,196 40,150 30,100Z', b.dark, 0.55);
    shape(G(sw, 0, 144), b.id, 1.9);
    swings.push(sw);
  });
  // the beam and a little red roof
  R(stall, 630, 298, 280, 20, K.woodLt, { rx: 6 });
  patch(stall, 'M634,310 h272 v6 h-272Z', K.wood, 0.9);
  P(stall, 'M620,300 L652,270 H888 L920,300Z', K.red);
  patch(stall, 'M632,297 L656,274 H700 L676,297Z', '#ffffff', 0.25);
  patch(stall, 'M840,271.5 H887 L916,298.5 H868Z', SHADE, 0.16);
  parts.bells = stall;
  parts['bells-done'] = stall;

  // the string of flags from the tower to the pole
  const flags = bunting(mid, 583, 232, 912, 130, 9, 36);
  parts.flags = flags;

  // ------------------------------------------------ the ticket booth
  const booth = el('g', null, mid);
  shadow(booth, 104, 484, 100, 12);
  const hut = pivot(booth);
  P(hut, 'M30,480 V268 H178 V480Z', K.cream);
  patch(hut, [0, 2, 4, 6].map(k => `M${31.5 + k * 18.4},269.5 h18.4 v209 h-18.4Z`).join(' '), K.teal);
  patch(hut, 'M159,269.5 h17.5 v209 h-17.5Z', SHADE, 0.16);
  R(hut, 25, 462, 158, 20, K.tealDk, { rx: 4 });
  patch(hut, 'M28,465 h152 v5 h-152Z', K.teal);
  // the window: a roll of tickets inside, behind a shutter
  R(hut, 52, 300, 104, 78, K.dark, { rx: 4 });
  C(hut, 82, 354, 15, K.gold, THIN); C(hut, 82, 354, 5, K.dark, { 'stroke-width': 1.5 });
  P(hut, 'M94,342 h42 v-12 h-42Z', K.paper, THIN);
  Ln(hut, 'M108,330 v12 M122,330 v12', K.stoneDk, 1.5, { 'stroke-dasharray': '2 2' });
  const shutter = pivot(hut, '50% 0%');
  R(shutter, 52, 300, 104, 78, K.stoneLt, { rx: 4 });
  Ln(shutter, 'M57,314 H151 M57,328 H151 M57,342 H151 M57,356 H151', K.stoneDk, 2);
  R(shutter, 94, 363, 20, 7, K.gold, { rx: 3, 'stroke-width': 2 });
  el('path', { d: 'M45,293 H163 V385 H45Z M54,302 V376 H154 V302Z', fill: K.gold, 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, hut);
  R(hut, 38, 382, 132, 13, K.gold, { rx: 4 });
  patch(hut, 'M41,390 h126 v3.5 h-126Z', K.goldDk);
  // picture sign: a ticket with a star
  const ticket = G(hut, 104, 430);
  P(ticket, 'M-32,-19 H32 V-6 A6,6 0 0 0 32,6 V19 H-32 V6 A6,6 0 0 0 -32,-6Z', K.paper);
  Ln(ticket, 'M-12,-19 V19', K.stoneDk, 2.5, { 'stroke-dasharray': '4 4' });
  P(ticket, 'M9,-10 l3.4,6.8 7.4,1 -5.4,5.2 1.3,7.4 -6.7,-3.5 -6.7,3.5 1.3,-7.4 -5.4,-5.2 7.4,-1Z', K.gold, THIN);
  // the red roof, its scalloped edge and a flag on top
  P(hut, 'M8,270 L104,204 L200,270Z', K.red);
  patch(hut, 'M22,267 L101,212 L78,267Z', '#ffffff', 0.25);
  patch(hut, 'M106,207.5 L194,268.5 H146Z', SHADE, 0.16);
  P(hut, 'M12,266 H196 V276 q-11.5,13 -23,0 t-23,0 t-23,0 t-23,0 t-23,0 t-23,0 t-23,0 t-23,0Z', K.cream);
  Ln(hut, 'M104,204 V166', INK, 4.5);
  const boothFlag = pivot(hut, '0% 50%');
  P(boothFlag, 'M106,168 L138,177 L106,187Z', K.gold, THIN);
  loop(boothFlag, [{ transform: 'scaleX(1) skewY(-5deg)' }, { transform: 'scaleX(0.78) skewY(8deg)' }], 380);
  parts.booth = booth;

  // ------------------------------------------------ Kiki's perch
  const perch = el('g', null, mid);
  shadow(perch, 398, 542, 32, 7);
  const stand = pivot(perch);
  P(stand, 'M374,542 q0,-12 24,-12 q24,0 24,12Z', K.woodDk);
  R(stand, 393, 402, 10, 132, K.wood, { rx: 4 });
  patch(stand, 'M399,404 h2.5 v128 h-2.5Z', K.woodDk, 0.7);
  R(stand, 358, 394, 82, 11, K.woodLt, { rx: 5.5 });
  // seed cup at one end, a little toy bell at the other
  el('path', { d: dots([[362, 378], [368, 375], [373, 378]], 2.6), fill: K.gold, stroke: INK, 'stroke-width': 1.2 }, stand);
  P(stand, 'M356,379 h22 l-3,16 h-16Z', K.red, THIN);
  Ln(stand, 'M433,405 V417', INK, 2);
  C(stand, 433, 423, 6, K.gold, THIN);
  // her name plate: a red feather
  R(stand, 384, 446, 28, 34, K.paper, { rx: 6, 'stroke-width': 2 });
  P(stand, 'M391,474 C388,462 394,452 405,450 C407,462 402,470 391,474Z', K.red, { 'stroke-width': 1.5 });
  Ln(stand, 'M391,474 L402,455', INK, 1.3);
  parts.perch = perch;

  // ------------------------------------------------ Zara the zookeeper
  const zaraG = el('g', null, mid);
  shadow(zaraG, 250, 550, 52, 9);
  legs(zaraG, 250, 514, 0.9, '#c9a45e');
  drawZara(G(zaraG, 250, 426, 0.9), cheer ? 'cheer' : 'wave');
  parts.zara = zaraG;

  // Kiki herself: one parrot, on the clock or on her perch (sync moves her)
  const kikiPos = el('g', null, mid);
  const kikiFly = el('g', null, kikiPos);
  const kikiHop = pivot(kikiFly);
  const kikiIdle = pivot(kikiHop, '45% 100%');
  game.icon(kikiIdle, 'kiki', 0, 0, 1);
  const wing = el('g', { style: 'transform-origin:3px 9px;display:none' }, kikiIdle);
  P(wing, 'M2,8 C22,10 25,30 12,42 C5,36 0,24 2,8Z', '#ffd23f');
  patch(wing, 'M9,22 C19,24 19,35 12,42 C8,36 8,30 9,22Z', '#2f7fe0');
  loop(kikiIdle, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(6deg)', offset: 0.3 }, { transform: 'rotate(0deg)', offset: 0.55 }, { transform: 'rotate(8deg)', offset: 0.8 }, { transform: 'rotate(-3deg)' }], 2300, { direction: 'normal' });
  const fxG = el('g', { 'pointer-events': 'none' }, mid);       // notes and feathers

  // ------------------------------------------------ the fountain and its flamingo
  const fountain = el('g', null, mid);
  shadow(fountain, 524, 644, 152, 17);
  P(fountain, 'M404,590 V618 C404,664 644,664 644,618 V590Z', K.stone);
  patch(fountain, 'M405.5,628 C420,664 628,664 642.5,628 V618 C628,654 420,654 405.5,618Z', K.stoneDk, 0.75);
  Ln(fountain, 'M432,622 v19 M476,632 v19 M524,635 v19 M572,632 v19 M616,622 v19', K.stoneDk, 2);
  E(fountain, 524, 590, 120, 34, K.stoneLt);
  E(fountain, 524, 592, 103, 26, K.water, { 'stroke-width': 2.5 });
  patch(fountain, 'M424,588 C448,564 600,564 624,588 C596,574 452,574 424,588Z', K.waterDk, 0.8);
  [[470, 604, 34], [560, 608, 44], [520, 598, 26], [598, 596, 22]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-5 ${w / 2},0 t${w / 2},0`, stroke: '#ffffff', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.8}s;animation-duration:2.2s` }, fountain);
  });
  // a stone frog on the rim spouts water into the pool
  Ln(fountain, 'M614,580 Q590,552 572,594', '#ffffff', 4.5, { opacity: 0.9 });
  Ln(fountain, 'M614,580 Q590,552 572,594', K.water, 2.5, { 'stroke-dasharray': '7 6', class: 'ln flicker', style: 'animation-duration:.5s' });
  P(fountain, 'M612,592 C608,574 620,566 632,568 C646,566 658,578 654,594Z', '#7ccf6a', THIN);
  el('path', { d: dots([[622, 567], [640, 567]], 5.5), fill: K.paper, stroke: INK, 'stroke-width': 2 }, fountain);
  el('path', { d: dots([[621, 567], [639, 567]], 2.2), fill: INK }, fountain);
  Ln(fountain, 'M618,582 q6,4 12,0', INK, 2);
  // the flamingo, standing in the water on one leg
  const fl = G(fountain, 538, 524, 1.45);
  el('ellipse', { cx: -2, cy: 51, rx: 15, ry: 4, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.8, class: 'shimmer' }, fl);
  Ln(fl, 'M3,24 V51 M-8,24 L-15,36 L-4,44', INK, 5.5); Ln(fl, 'M3,24 V51 M-8,24 L-15,36 L-4,44', '#ff9ab8', 2.6, { class: 'ln ln2' });
  const neck = el('g', { style: 'transform-origin:-8px 10px' }, fl);
  Ln(neck, 'M-12,8 C-34,4 -36,-22 -18,-30', INK, 12); Ln(neck, 'M-12,8 C-34,4 -36,-22 -18,-30', K.pink, 7.5, { class: 'ln ln2' });
  P(neck, 'M-25,-39 L-42,-32 C-45,-24 -37,-20 -33,-27 L-25,-29Z', '#fff6de', THIN);
  patch(neck, 'M-42,-32 C-45,-24 -37,-20 -33,-27 L-37,-33Z', K.dark);
  C(neck, -15, -34, 13, K.pink, { 'stroke-width': 2.2 });
  patch(neck, 'M-24,-39 C-21,-46 -11,-47 -6,-43 C-13,-44 -19,-43 -24,-39Z', K.pinkLt);
  E(neck, -19, -37, 2.9, 4.1, INK, NO); C(neck, -18, -38.8, 1.2, '#fff', NO);
  el('ellipse', { cx: -11, cy: -29, rx: 4.4, ry: 3, fill: '#ff5d7a', opacity: 0.55 }, neck);
  const flBody = el('g', { class: 'breathe' }, fl);
  P(flBody, 'M26,4 L44,-4 L40,10 L46,16 L30,18Z', K.pink, { 'stroke-width': 2.2 });
  E(flBody, 6, 12, 26, 17, K.pink, { 'stroke-width': 2.2 });
  P(flBody, 'M-2,8 C10,-2 30,2 36,14 C24,12 12,14 -2,8Z', K.pinkLt, { 'stroke-width': 2.2 });
  loop(neck, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(5deg)' }], 2100);
  const splashG = el('g', { 'pointer-events': 'none' }, fountain);
  parts.flamingo = fountain;

  // the ending: flags on this side too, bunches of balloons, and a few that got away.
  // Built the first time the state says the level is finished (sync shows and hides it).
  let festive = null, festiveBack = null;
  const buildFestive = () => {
    festive = el('g', null, mid);
    bunting(festive, 110, 210, 442, 232, 9, 40);
    [[26, 170, BLUE], [58, 190, YELLOW], [2, 204, RED]].forEach(([x, y, c], i) => balloon(festive, x, y, c, 30, 264, 1, i));
    [[930, 212, PURPLE], [966, 236, GREEN], [946, 262, ROSE]].forEach(([x, y, c], i) => balloon(festive, x, y, c, 914, 300, 0.9, i + 1));
    festiveBack = el('g', null);
    back.insertBefore(festiveBack, back.firstChild);
    const up = [[352, RED, 0.55], [640, BLUE, 0.5], [938, YELLOW, 0.6]];
    if (cheer) up.push([228, PURPLE, 0.8], [760, ROSE, 0.85], [470, GREEN, 0.7]);
    up.forEach(([x, c, sc], i) => riser(festiveBack, x, 376, c, sc, 470, 8 + (i * 3) % 5, i * 2.3));
  };
  // a bench with a zoo map left on it, and a tub of tulips
  shadow(mid, 318, 650, 74, 8);
  Ln(mid, 'M272,640 V648 M364,640 V648 M280,586 V614 M356,586 V614', INK, 8); Ln(mid, 'M272,640 V648 M364,640 V648 M280,586 V614 M356,586 V614', K.tealDk, 4, { class: 'ln ln2' });
  R(mid, 266, 580, 104, 11, K.woodLt, { rx: 4 }); R(mid, 266, 595, 104, 11, K.woodLt, { rx: 4 });
  P(mid, 'M262,614 H374 L380,628 V640 H256 V628Z', K.wood);
  patch(mid, 'M263.5,615.5 H373 L377,626 H259Z', K.woodLt);
  P(mid, 'M300,606 l16,-5 l14,5 l14,-5 v14 l-14,5 l-14,-5 l-16,5Z', K.paper, THIN);
  patch(mid, 'M316,602.5 l14,5 v12 l-14,-5Z', '#bfe7fa');
  el('path', { d: dots([[308, 612], [337, 613]], 3), fill: K.grass }, mid);
  const tub = G(mid, 46, 0);
  shadow(tub, 800, 652, 44, 7);
  const tulips = el('g', { class: 'grass', style: 'animation-duration:2.8s' }, tub);
  Ln(tulips, 'M786,616 Q782,596 778,582 M800,616 V574 M814,616 Q818,598 824,586', ZOO.leafDk, 3.5);
  el('path', { d: 'M770,584 q8,-14 16,0 q-2,12 -8,12 q-6,0 -8,-12Z M792,576 q8,-14 16,0 q-2,12 -8,12 q-6,0 -8,-12Z M816,588 q8,-14 16,0 q-2,12 -8,12 q-6,0 -8,-12Z', fill: K.red, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, tulips);
  el('path', { d: 'M790,616 q-16,-4 -18,-18 q14,2 18,18Z M810,616 q16,-4 18,-18 q-14,2 -18,18Z', fill: ZOO.leafLt, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, tulips);
  P(tub, 'M766,614 H834 L828,650 H772Z', K.wood);
  patch(tub, 'M768,616 h10 l4,33 h-8Z', K.woodLt);
  Ln(tub, 'M768,624 H832 M771,641 H829', K.stoneDk, 3.5);

  if (cheer) {
    guest(drawPop, 778, 498, 0.62, '#3a2f4a');
    shadow(mid, 318, 574, 40, 7); shadow(mid, 696, 574, 40, 7);
    game.icon(el('g', { class: 'bob' }, mid), 'peanut', 318, 532, 0.95);
    game.icon(el('g', { class: 'bob', style: 'animation-delay:-1.1s' }, mid), 'bao', 696, 532, 0.95);
  }


  // ----------------------------------------------------------------- foreground
  // picture signs at the edges point the way out; a flowering bush; leaves on the wind
  const way = (x, y, icon, dir) => {
    const n = signpost(game, fg, x, y, icon, 1);
    P(n, `M${-dir * 20},-44 h${dir * 24} v-8 l${dir * 16},13 l${-dir * 16},13 v-8 h${-dir * 24}Z`, K.red, THIN);
  };
  way(46, 668, 'room:elephant-splash', -1);
  way(966, 662, 'room:train-stop', 1);
  bush(fg, 142, 690, 1.1, { flowers: ROSE });
  tufts(fg, [[222, 676, 1.2], [742, 654, 1.1]]);
  windLeaves(fg, 7, 130, 610);

  // -------------------------------------------------------------- animations
  const swing = (node, deg, ms) => tween(node, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${-deg * 0.7}deg)` }, { transform: `rotate(${deg * 0.4}deg)` }, { transform: 'rotate(0deg)' }], { duration: ms, fill: 'none' });
  const hop = (node, up, ms = 320) => tween(node, [{ transform: 'translateY(0px)' }, { transform: `translateY(${-up}px)` }, { transform: 'translateY(0px)' }], { duration: ms, fill: 'none', easing: 'ease-out' });
  /** Kiki beats her wing. */
  const flap = async (times = 3, ms = 170) => {
    wing.style.display = '';
    await tween(wing, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-110deg)' }, { transform: 'rotate(0deg)' }], { duration: ms, iterations: times, fill: 'none' });
    wing.style.display = 'none';
  };
  /** A coloured note floats up from (x, y) and fades. */
  const floatNote = (n, x, y, s = 0.42, rise = 90, dx = 0) => {
    const at = G(fxG, x, y, s);
    const note = el('g', null, at);
    game.icon(note, 'note:' + BELLS[n].id, 0, 0, 1);
    return tween(note, [
      { transform: 'translate(0px,0px) scale(0.4)', opacity: 0 },
      { transform: `translate(${dx * 0.25 / s}px,${-rise * 0.3 / s}px) scale(1)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${dx * 0.8 / s}px,${-rise * 0.85 / s}px) scale(1)`, opacity: 1, offset: 0.75 },
      { transform: `translate(${dx / s}px,${-rise / s}px) scale(1)`, opacity: 0 },
    ], { duration: 1000, easing: 'ease-out' }).then(() => at.remove());
  };
  const bellWave = (deg = 16) => swings.map((sw, i) => tween(sw, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${-deg * 0.75}deg)` }, { transform: `rotate(${deg * 0.45}deg)` }, { transform: 'rotate(0deg)' }], { duration: 800, delay: i * 90, fill: 'none' }));
  const kikiAt = ([x, y, s]) => kikiPos.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);

  return {
    parts,
    destroy() { timers.forEach(clearTimeout); loops.forEach(a => a.cancel()); },
    sync(s) {
      const home = s.rescued.includes('kiki');
      kikiFly.getAnimations?.().forEach(a => a.cancel());
      kikiAt(home ? KIKI_PERCH : KIKI_CLOCK);
      wing.style.display = 'none';
      gust.style.display = home ? 'none' : '';
      if (s.ended && !festive) buildFestive();
      if (festive) festive.style.display = festiveBack.style.display = s.ended ? '' : 'none';
    },
    react: {
      // a gust: the flags flap hard and a few leaves race by
      flags: async () => {
        flags.querySelectorAll('g.grass').forEach((flap1, i) => tween(flap1, [
          { transform: 'rotate(0deg)' }, { transform: 'rotate(42deg)' }, { transform: 'rotate(-34deg)' }, { transform: 'rotate(34deg)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(0deg)' },
        ], { duration: 1000, delay: i * 45, fill: 'none' }));
        tween(pennant, [{ transform: 'scaleX(1) skewY(0deg)' }, { transform: 'scaleX(0.6) skewY(16deg)' }, { transform: 'scaleX(1.1) skewY(-12deg)' }, { transform: 'scaleX(0.7) skewY(12deg)' }, { transform: 'scaleX(1) skewY(0deg)' }], { duration: 900, fill: 'none' });
        for (let i = 0; i < 4; i++) {
          const lf = el('path', { d: 'M-10,0 C-5,-9 6,-9 11,0 C6,8 -5,8 -10,0Z', fill: ['#f0a31e', '#7ccf6a', '#ffc93c', '#49a84e'][i], stroke: INK, 'stroke-width': 1.6 }, fxG);
          tween(lf, [
            { transform: `translate(${540 + i * 20}px,${150 + i * 28}px) rotate(0deg)` },
            { transform: `translate(${760 + i * 30}px,${118 + i * 34}px) rotate(300deg)`, offset: 0.5 },
            { transform: `translate(${1080}px,${170 + i * 22}px) rotate(680deg)` },
          ], { duration: 900 + i * 110, easing: 'ease-in' }).then(() => lf.remove());
        }
        await wait(520);
      },
      // the shutter pops open (a roll of tickets inside) and drops shut again
      booth: async () => {
        tween(hut, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.03,0.97)' }, { transform: 'scale(0.99,1.02)' }, { transform: 'scale(1,1)' }], { duration: 360, fill: 'none' });
        tween(shutter, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.1)', offset: 0.2 }, { transform: 'scaleY(0.1)', offset: 0.72 }, { transform: 'scaleY(1.04)', offset: 0.94 }, { transform: 'scaleY(1)' }], { duration: 1050, fill: 'none', easing: 'ease-out' });
        await wait(560);
      },
      // the hands whirl round and Kiki flaps on top
      clock: async () => {
        tween(hands, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(720deg)' }], { duration: 1000, fill: 'none' });
        if (!game.isHome('kiki')) { flap(4); hop(kikiHop, 12, 300); }
        await wait(560);
      },
      // the perch swings; Kiki bobs if she is home
      perch: async () => {
        swing(stand, 7, 800);
        if (game.isHome('kiki')) { hop(kikiHop, 16, 360); flap(3); floatNote(2, 388, 320, 0.3, 50, -16); }
        await wait(500);
      },
      // the flamingo dips its head in the water with a splash
      flamingo: async () => {
        tween(neck, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-104deg)', offset: 0.3 }, { transform: 'rotate(-98deg)', offset: 0.5 }, { transform: 'rotate(-104deg)', offset: 0.66 }, { transform: 'rotate(0deg)' }], { duration: 1150, fill: 'none' });
        timers.push(setTimeout(() => {
          for (let i = 0; i < 7; i++) {
            const d = el('circle', { cx: 474 + (i % 3) * 5, cy: 590, r: 3 + (i % 3), fill: '#d6f4ff', stroke: K.waterDk, 'stroke-width': 1.5 }, splashG);
            const a = (-150 + i * 20) * Math.PI / 180, r = 26 + (i % 3) * 12;
            tween(d, [{ transform: 'translate(0px,0px)', opacity: 1 }, { transform: `translate(${f1(Math.cos(a) * r)}px,${f1(Math.sin(a) * r - 12)}px)`, opacity: 1, offset: 0.55 }, { transform: `translate(${f1(Math.cos(a) * r * 1.3)}px,8px)`, opacity: 0 }], { duration: 560, easing: 'ease-out' }).then(() => d.remove());
          }
          const ring = el('ellipse', { cx: 476, cy: 594, rx: 26, ry: 7, fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5, style: 'transform-box:fill-box;transform-origin:center' }, splashG);
          tween(ring, [{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 620, easing: 'ease-out' }).then(() => ring.remove());
        }, 330));
        await wait(560);
      },
      // the bells swing in a wave, low to high
      bells: async () => {
        bellWave();
        await wait(250);
      },
      // The bells ring, Kiki sings the song back, flies in an arc down to her perch, lands and flaps.
      rescue: async () => {
        const [cx, cy, cs] = KIKI_CLOCK, [px, py, ps] = KIKI_PERCH;
        kikiAt(KIKI_CLOCK);
        gust.style.display = 'none';
        bellWave(20);
        BELLS.forEach((b, i) => floatNote(i, BELL_X[i], 300, 0.42, 110, (i - 2) * 10));
        await wait(350);
        // she sings the six notes back
        for (let i = 0; i < SONG.length; i++) {
          game.sfx.note(SONG[i]);
          floatNote(SONG[i], cx - 46, cy - 4, 0.42, 34 - (i % 2) * 40, -64 - (i % 3) * 30);
          hop(kikiHop, 9, 200);
          await wait(215);
        }
        // and flies down in a wide arc
        game.sfx.squawk();
        game.sfx.swoosh();
        const ex = (px - cx) / cs, ey = (py - cy) / cs, k = ps / cs;
        const frames = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12, u = 1 - t;
          const x = 2 * u * t * -330 + t * t * ex, y = 2 * u * t * -70 + t * t * ey;
          frames.push({ transform: `translate(${f1(x)}px,${f1(y)}px) scale(${(1 + (k - 1) * t + 0.25 * Math.sin(t * Math.PI)).toFixed(3)})` });
        }
        flap(8, 150);
        await tween(kikiFly, frames, { duration: 1200, easing: 'ease-in-out', fill: 'forwards' });
        // she lands, flaps and chirps
        game.sfx.twinkle();
        game.burst({ x: px, y: py });
        hop(kikiHop, 14, 300);
        floatNote(4, px - 30, py - 30, 0.34, 60, -24);
        await flap(4, 150);
        await wait(150);
      },
    },
  };
}
