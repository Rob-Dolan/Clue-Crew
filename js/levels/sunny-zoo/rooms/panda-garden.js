// Panda Garden: Bao the red panda is lost in the bamboo maze (puzzle 3).
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, Far, patch, shadow, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { mazeBlock } from '../puzzles.js';
import { stickerTap } from '../common.js';
import { ZOO, sky, hills, tree, bush, bunting, windLeaves, tufts, flower, yard, signpost } from '../scenery.js';

const ID = 'panda-garden';
const H = T.hints[ID];

const openMaze = async g => {
  await g.react('maze', 'pop', 250);
  if (!g.flags.sawMaze) g.set('sawMaze');
  g.openCloseup('maze');
  g.react('maze-open');   // the garden holds still behind the puzzle
};

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#5fb86a',
  wind: 0.6,

  objects: [
    { id: 'bamboo', label: 'bamboo', box: [52, 104, 186, 408], fun: true, sound: 'knock', tap: g => g.react('bamboo') },
    { id: 'chimes', label: 'wind chimes', box: [361, 174, 76, 126], fun: true, sound: 'twinkle', tap: g => g.react('chimes', 'wobble', 900) },
    { id: 'lantern', label: 'stone\nlantern', box: [654, 488, 100, 152], fun: true, sound: 'knock', tap: g => g.react('lantern') },
    {
      id: 'koi', label: 'koi pond', box: [48, 524, 256, 124], fun: true, sound: 'splash',
      tap: stickerTap('sticker-koi', 'koi'),
    },
    {
      id: 'tree-house', box: [764, 142, 198, 432], fun: true, sound: 'squeak',
      label: s => s.rescued.includes('bao') ? 'tree house\nBao is home' : 'Bao’s tree house\n(empty)',
      tap: g => g.react('tree-house'),
    },
    {
      id: 'maze', label: 'bamboo maze', box: [306, 290, 388, 258],
      show: s => !s.rescued.includes('bao'),
      tap: openMaze,
      use: { plank: openMaze, popcorn: openMaze },
    },
    {
      id: 'maze-done', label: 'bamboo maze', box: [306, 290, 388, 258], fun: true, sound: 'knock',
      show: s => s.rescued.includes('bao'),
      tap: g => g.react('maze'),
    },
    {
      id: 'bao-ears', label: 'Bao’s ears', box: [578, 250, 84, 72], mouth: [620, 274], fun: true, sound: 'squeak',
      show: s => !s.rescued.includes('bao'),
      // he peeps over the hedge and thinks of his tree house
      tap: async g => {
        g.think('bao-ears', b => { g.icon(b, 'tree-house', -22, 2, 0.74); g.icon(b, 'heart', 40, -8, 0.5); });
        await g.react('bao-ears', 'pop');
      },
    },
  ],

  hint(s) {
    if (s.rescued.includes('bao')) return null;
    const m = s.puzzles.maze;
    if (!s.flags.sawMaze) return { id: 'look', nudge: H.look[0], clear: H.look[1], sparkle: 'maze' };
    const needPlank = !m.plank && !s.bag.plank, needCorn = !m.fed && !s.bag.popcorn;
    if (needPlank || needCorn) {
      return { id: 'items', nudge: H.itemsNudge, clear: [needPlank && H.plank, needCorn && H.popcorn].filter(Boolean), sparkle: 'map' };
    }
    const block = mazeBlock(m);
    const step = block === 'puddle' ? H.puddle : block === 'peacock' ? H.peacock : H.walk;
    return { id: 'maze-' + (block || 'walk'), nudge: step[0], clear: step[1], sparkle: 'maze', inCloseup: { id: 'maze' } };
  },

  // Bao scampers out of the maze and up into his tree house.
  async rescueAnim(g) {
    await g.react('rescue');
  },

  art,
};

// ============================================================================
// Art. A calm bamboo garden on the bright, windy morning.
// One-point perspective, vanishing point (512, 350): the mown stripes of the lawn
// and the sandy path to the maze arch run back to it. The eye is at child height,
// so the tall hedge of the maze stands above the horizon.
// ============================================================================

const K = {
  hedge: '#43a052', hedgeLt: '#6cc070', hedgeDk: '#2f8046', hedgeDeep: '#1c5638',
  cane: '#9ed24f', caneLt: '#cdea86', caneDk: '#62a53d',
  red: '#e9483f', cream: '#fff3d6', gold: '#ffc93c', blue: '#4f8fe8', violet: '#a86cf0',
  stone: '#b9bfd6', stoneLt: '#e3e7f3', stoneDk: '#8a91b2',
  water: '#6fd3f2', waterLt: '#c4effb', waterDk: '#3fa6d2',
  pink: '#ffb0cc', pinkLt: '#ffd6e4', pinkDk: '#f083ad',
  koi: '#ff7a2c',
};
// Bao's own colours, as in his icon
const BAO = { fur: '#e2733a', furLt: '#f39a5c', furDk: '#d9652b', dark: '#4a2c22', white: '#fff6de' };
const SHADE = '#141038';   // the kit's shadow tint, for flat shade patches
const HAZE = '#5d7fc4';    // the kit's distance tint

const VP = { x: 512, y: 350 };
const PEEP = [620, 316, 1.15];   // Bao peeping over the hedge
const HOME = [862, 301, 0.82];   // Bao at home in his doorway
const POND = [176, 588];
// the puffy crown of the kit's toy tree, used again for the two big trees here
const CROWN = 'M-80,-96 C-94,-128 -70,-154 -46,-148 C-52,-186 -16,-206 10,-192 C38,-206 68,-178 54,-148 C82,-150 96,-114 78,-92 C66,-64 22,-60 0,-70 C-22,-60 -68,-64 -80,-96Z';
const CROWN_LT = 'M-36,-176 C-22,-194 6,-196 22,-186 C4,-188 -18,-184 -36,-176Z M-72,-116 C-72,-132 -58,-142 -46,-140 C-58,-134 -66,-126 -72,-116Z';
const CROWN_DK = 'M78,-94 C68,-68 24,-62 0,-72 C-20,-62 -58,-66 -72,-84 C-48,-76 -18,-78 0,-86 C22,-78 58,-80 78,-94Z';
const HEDGE = 'M306,548 V326 Q306,312 320,312 H430 Q442,312 447,303 Q455,290 471,290 H553 Q569,290 577,303 Q582,312 594,312 H680 Q694,312 694,326 V548Z';

const f1 = n => n.toFixed(1);
/** Many small circles as one path. pts: [x, y, r?]. */
const dots = (pts, r) => pts.map(([x, y, q = r]) => `M${f1(x - q)},${f1(y)}a${q},${q} 0 1,0 ${q * 2},0a${q},${q} 0 1,0 ${-q * 2},0`).join('');
/** Many ovals as one path. pts: [x, y, rx, ry]. */
const ovals = pts => pts.map(([x, y, a, b]) => `M${f1(x - a)},${f1(y)}a${a},${b} 0 1,0 ${a * 2},0a${a},${b} 0 1,0 ${-a * 2},0`).join('');
/** One pointed leaf from (x, y), pointing a degrees round, len long. */
const leaf = (x, y, a, len, fat = 0.2) => {
  const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const mx = x + c * len * 0.45, my = y + s * len * 0.45, nx = -s * len * fat, ny = c * len * fat;
  return `M${f1(x)},${f1(y)}Q${f1(mx + nx)},${f1(my + ny)} ${f1(x + c * len)},${f1(y + s * len)}Q${f1(mx - nx)},${f1(my - ny)} ${f1(x)},${f1(y)}Z`;
};
/** A koi seen from above, nose to the left, about 62 long. */
function drawKoi(g, body, spot, fin) {
  const T2 = { 'stroke-width': 2.4 };
  P(g, 'M16,0 C24,-10 32,-13 35,-8 C32,-3 32,3 35,8 C32,13 24,10 16,0Z M-6,-9 C-2,-19 8,-18 6,-9Z M-6,9 C-2,19 8,18 6,9Z', fin, T2);
  P(g, 'M-28,0 C-22,-13 4,-14 20,0 C4,14 -22,13 -28,0Z', body, T2);
  patch(g, 'M-15,-8 C-8,-12 0,-10 4,-5 C-2,-1 -9,-3 -15,-8Z M4,5 C9,2 14,2 16,3 C12,8 8,9 4,5Z M-27,-1 C-25,-6 -22,-8 -19,-7 C-19,-2 -22,1 -27,-1Z', spot);
  el('path', { d: dots([[-21.5, -4.6], [-21.5, 4.6]], 1.9), fill: INK }, g);
}

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const back = game.depth('hills-and-groves', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const parts = {};
  const timers = [];
  const loops = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const loop = (node, frames, ms, opts) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts })); };
  const pivot = (parent, at = '50% 100%') => el('g', { style: `transform-box:fill-box;transform-origin:${at}` }, parent);
  const THIN = { 'stroke-width': 2 };
  let rescuing = false;

  // ---------------------------------------------------------- far: sky and hills
  sky(far, 366, { sun: [684, 176], clouds: [[300, 62, 0.5], [472, 150, 0.62]] });
  hills(far, 322, ZOO.hillFar, 46, 1);
  // the wind, high up
  Ln(far, 'M536,120 q16,-8 32,0 q12,6 24,0 M560,138 q12,-6 26,0 M724,96 q14,-7 28,0', '#ffffff', 3, { class: 'ln shimmer', style: 'animation-duration:1.4s' });
  const birds = el('g', { class: 'swim', style: '--sx:110px;--sy:-12px;--t:17s' }, far);
  Ln(birds, 'M520,214 q7,-8 13,0 q6,-8 13,0 M560,196 q5,-6 10,0 q5,-6 10,0 M440,226 q5,-6 10,0 q5,-6 10,0', INK, 2.5, { opacity: 0.55 });

  // --------------------------------- back: nearer hills, bamboo groves, far fence
  hills(back, 346, ZOO.hillMid, 26, 2);
  // groves of bamboo close the garden in at both sides: pale and thin with distance
  const grove = (x1, x2) => {
    let d = `M${x1},356 V296`, stalks = '';
    for (let x = x1, i = 0; x < x2; x += 36, i++) d += ` q9,-${20 + ((i * 7) % 3) * 10} 18,-3 q9,-${12 + ((i * 3) % 4) * 6} 18,3`;
    for (let x = x1 + 10, i = 0; x < x2; x += 21, i++) stalks += `M${x},356 V${306 + ((i * 5) % 4) * 7}`;
    Far(back, d + ' V356Z', distant(K.cane, 0.36));
    Ln(back, stalks, distant(K.caneDk, 0.3), 3, { opacity: 0.75 });
  };
  grove(-34, 262); grove(736, 1058);
  const farTree = (x, y, s, d) => tree(back, x, y, s, { far: true, leaf: distant(ZOO.leaf, d), leafLt: distant(ZOO.leafLt, d), leafDk: distant(ZOO.leafDk, d) });
  farTree(730, 362, 0.46, 0.3);
  // the garden fence along the far edge of the lawn
  const rail = (x1, x2) => {
    let d = `M${x1},337 H${x2} M${x1},345 H${x2}`;
    for (let x = x1 + 8; x < x2; x += 26) d += ` M${x},331 V351`;
    Ln(back, d, distant(ZOO.woodDk, 0.25), 4.5);
    Ln(back, d, distant(ZOO.woodLt, 0.2), 2);
  };
  rail(-34, 318); rail(684, 1058);

  // ------------------------------------------------------------- middle stage
  // the lawn: mown stripes that run back to the vanishing point
  yard(mid, VP.y, VP.x, { base: ZOO.grass, lt: ZOO.grassLt, dk: ZOO.grassDk, stripes: 9 });
  el('rect', { x: -30, y: 350, width: 1084, height: 30, fill: HAZE, opacity: 0.15 }, mid);
  el('rect', { x: -30, y: 380, width: 1084, height: 40, fill: HAZE, opacity: 0.07 }, mid);
  // the sandy path from the garden gate to the arch of the maze
  el('path', { d: 'M472,546 H552 L604,778 H420Z', fill: ZOO.path }, mid);
  el('path', { d: 'M497,546 H527 L548,778 H476Z', fill: ZOO.pathLt, opacity: 0.75 }, mid);
  Ln(mid, 'M472,546 L420,778 M552,546 L604,778', ZOO.pathDk, 3);
  // stepping stones: up the path, across to the tree house, and over to the pond
  const STONES = [[512, 574, 28, 8], [507, 608, 36, 10], [517, 650, 44, 12], [606, 584, 21, 6.5], [662, 576, 19, 6], [722, 574, 18, 5.5], [776, 578, 19, 6], [420, 600, 21, 6.5], [362, 612, 20, 6.5]];
  el('path', { d: ovals(STONES), fill: K.stoneLt, stroke: INK, 'stroke-width': 2, 'stroke-opacity': 0.7 }, mid);
  el('path', { d: STONES.map(([x, y, a, b]) => `M${f1(x - a * 0.7)},${f1(y + b * 0.35)}q${f1(a * 0.7)},${f1(b * 0.9)} ${f1(a * 1.4)},0`).join(''), stroke: K.stoneDk, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, mid);
  // daisies and fallen petals in the grass
  el('path', { d: dots([[250, 430], [236, 446], [330, 590], [344, 640], [436, 646], [640, 640], [596, 612], [770, 420], [748, 440], [800, 612], [846, 624], [300, 664], [716, 400], [44, 470]], 2.8), fill: '#ffffff' }, mid);
  el('path', { d: 'M226,478 q8,-7 16,-1 q-7,8 -16,1Z M300,500 q7,-6 13,0 q-6,6 -13,0Z M330,470 q8,-5 14,1 q-8,6 -14,-1Z M388,628 q8,-7 16,-1 q-7,8 -16,1Z M286,440 q6,-5 12,0 q-6,5 -12,0Z', fill: K.pink, stroke: INK, 'stroke-width': 1.4, 'stroke-opacity': 0.6 }, mid);

  // a clipped bush between the maze and the tree
  bush(mid, 738, 470, 0.72, { flowers: '#ffffff' });
  // picture signs: this way to Monkey Island, that way to the Train Stop
  const way = (x, y, icon, s, arrow) => { const n = signpost(game, mid, x, y, icon, s); P(n, arrow, K.red, THIN); };
  way(28, 492, 'room:monkey-island', 0.66, 'M20,-44 h-24 v-8 l-16,13 l16,13 v-8 h24Z');
  way(974, 614, 'room:train-stop', 0.72, 'M-6,-58 h12 v13 h9 l-15,15 l-15,-15 h9Z');

  // ------------------------------------------------ the blossom tree and the wind chimes
  const blossom = el('g', null, mid);
  shadow(blossom, 268, 474, 40, 7);
  P(blossom, 'M252,474 C260,430 254,380 257,330 C258,300 254,270 250,250 H284 C280,270 277,300 277,330 C277,380 280,430 288,474 C276,469 264,469 252,474Z', ZOO.trunk);
  patch(blossom, 'M270,469 C268,420 267,370 268,330 C268,296 271,270 274,252 H282 C278,270 275.5,300 275.5,330 C275.5,380 278.5,430 286,471Z', ZOO.trunkDk, 0.6);
  // the branch that holds the chimes
  const BRANCH = 'M276,306 C326,286 370,240 406,172';
  Ln(blossom, BRANCH, INK, 10); Ln(blossom, BRANCH, ZOO.trunk, 5, { class: 'ln ln2' });
  const crownB = el('g', { class: 'sway-s', style: 'animation-duration:6s;transform-origin:50% 100%' }, blossom);
  const cb = G(crownB, 274, 324, 1.15);
  P(cb, CROWN, K.pink, { 'stroke-width': 2.6 });
  patch(cb, CROWN_LT, K.pinkLt);
  patch(cb, CROWN_DK, K.pinkDk, 0.7);
  el('path', { d: dots([[-52, -120], [-20, -160], [14, -128], [44, -150], [-34, -96], [60, -106], [-4, -182], [26, -86]], 4.4), fill: '#ffffff', stroke: K.pinkDk, 'stroke-width': 1.5 }, cb);
  el('path', { d: dots([[395, 189, 4.5], [406, 171, 5.5], [383, 206, 4]]), fill: K.pink, stroke: INK, 'stroke-width': 2 }, blossom);

  const chimesAt = G(mid, 399, 185);
  const chimes = el('g', { class: 'sway', style: 'animation-duration:3.1s' }, chimesAt);
  const chimeSwing = pivot(chimes, '50% 0%');
  const TUBES = [[-16, 34], [-8, 44], [0, 52], [8, 40], [16, 30]];
  Ln(chimeSwing, 'M0,0 V12 ' + TUBES.map(([x]) => `M${x},24 V32`).join(' ') + ' M0,84 V92', INK, 2);
  P(chimeSwing, 'M-23,25 Q-14,8 0,6 Q14,8 23,25 Q0,31 -23,25Z', K.red);
  patch(chimeSwing, 'M-17,22 Q-11,11 -2,9 Q-8,14 -11,23Z', '#ffffff', 0.35);
  P(chimeSwing, TUBES.map(([x, l]) => `M${x - 3},32 h6 v${l} h-6Z`).join(' '), K.gold, THIN);
  patch(chimeSwing, TUBES.map(([x, l]) => `M${x - 2},33.5 h1.7 v${l - 3} h-1.7Z`).join(' '), '#ffffff', 0.6);
  // the paper tag that catches the wind
  const tag = el('g', { class: 'grass', style: 'transform-origin:50% 0%;animation-duration:.55s' }, chimeSwing);
  P(tag, 'M-7,92 H7 V106 L0,113 L-7,106Z', K.cream, THIN);
  el('path', { d: leaf(0, 106, -90, 11, 0.3), fill: K.hedgeLt }, tag);
  parts.chimes = chimesAt;

  // ------------------------------------------------ Bao, peeping over the hedge
  const peepAt = G(mid, ...PEEP);
  const peep = el('g', null, peepAt);                 // pops up and ducks
  const peepBob = el('g', { class: 'bob', style: 'animation-duration:2.1s' }, peep);   // he bobs up and down, looking for the way out
  const S2 = { 'stroke-width': 2.6 };
  E(peepBob, 0, 32, 21, 22, BAO.fur, S2);
  el('ellipse', { cx: 0, cy: 36, rx: 12, ry: 14, fill: BAO.dark }, peepBob);
  P(peepBob, 'M-26,-22 L-30,-44 L-8,-34Z M26,-22 L30,-44 L8,-34Z', BAO.white, S2);
  patch(peepBob, 'M-23,-27 L-25,-38 L-14,-33Z M23,-27 L25,-38 L14,-33Z', BAO.furDk);
  E(peepBob, 0, -10, 29, 25, BAO.fur, S2);
  patch(peepBob, 'M-20,-25 C-12,-35 6,-36 14,-31 C2,-32 -10,-30 -20,-25Z', BAO.furLt);
  patch(peepBob, 'M-28,-6 C-28,6 -20,14 -8,14 C-12,6 -16,-2 -28,-6Z M28,-6 C28,6 20,14 8,14 C12,6 16,-2 28,-6Z', BAO.white);
  el('path', { d: ovals([[-11, -21, 4, 3], [11, -21, 4, 3], [0, 3, 11, 9]]), fill: BAO.white }, peepBob);
  const eyes = el('g', { class: 'blink' }, peepBob);
  el('path', { d: ovals([[-11, -10, 4.2, 6], [11, -10, 4.2, 6]]), fill: INK }, eyes);
  el('path', { d: dots([[-9.7, -12.5], [12.3, -12.5]], 1.7), fill: '#ffffff' }, eyes);
  P(peepBob, 'M-4,-1 H4 L0,4Z', BAO.dark, THIN);
  Ln(peepBob, 'M0,4 V7 M-4,9 Q0,11 4,9', INK, 2.2);
  el('path', { d: ovals([[-20, 3, 6.5, 4.5], [20, 3, 6.5, 4.5]]), fill: '#ff8f85', opacity: 0.65 }, peepBob);

  // ------------------------------------------------ the bamboo maze
  const hedge = el('g', null, mid);
  shadow(hedge, 500, 550, 216, 12);
  P(hedge, HEDGE, K.hedge);
  // sunlit along the clipped top, shaded at the foot and down the far end
  Ln(hedge, 'M314,336 V328 Q314,320 323,320 H432 Q446,320 453,309 Q459,298 472,298 H552 Q565,298 571,309 Q578,320 592,320 H677 Q686,320 686,328 V336', K.hedgeLt, 7);
  patch(hedge, 'M307.5,520 H692.5 V546.5 H307.5Z', K.hedgeDk, 0.6);
  patch(hedge, 'M666,317 H680 Q692.5,317 692.5,328 V546.5 H666Z', SHADE, 0.13);
  let ticksLt = '', ticksDk = '';
  for (let iy = 0; iy < 8; iy++) for (let ix = 0; ix < 13; ix++) {
    const x = 320 + ix * 29 + ((ix * 7 + iy * 13) % 11) - 5 + (iy % 2) * 12, y = 346 + iy * 25 + ((ix * 5 + iy * 3) % 9) - 4;
    if (x > 674 || (Math.abs(x + 5 - 512) < 76 && y > 376) || Math.abs(x + 5 - 512) < 40) continue;
    if ((ix + iy) % 2) ticksLt += `M${x},${y}q5,-6 10,0`; else ticksDk += `M${x},${y}q5,5 10,0`;
  }
  Ln(hedge, ticksLt, K.hedgeLt, 2.5);
  Ln(hedge, ticksDk, K.hedgeDk, 2.5);
  // through the arch: the path goes in and turns away between dark hedges
  P(hedge, 'M468,548 V456 A44,44 0 0 1 556,456 V548Z', K.hedgeDeep);
  patch(hedge, 'M486,516 V422 A44,44 0 0 1 538,422 V516Z', K.hedgeDk);
  patch(hedge, 'M486,516 V422 Q494,416 506,413.5 V516Z', K.hedgeDeep, 0.9);
  patch(hedge, 'M469.5,546.5 H554.5 L538,516 H486Z', ZOO.pathDk);
  patch(hedge, 'M498,546.5 H526 L520,516 H504Z', ZOO.path, 0.8);
  patch(hedge, 'M486,516 H538 L543,526 H481Z', SHADE, 0.3);
  // the leafy rim of the arch
  const rim = pivot(hedge);
  const rimPts = [];
  for (let i = 0; i <= 5; i++) rimPts.push([452, 548 - i * 18.4]);
  for (let i = 1; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; rimPts.push([512 + Math.cos(a) * 60, 456 + Math.sin(a) * 60]); }
  for (let i = 1; i <= 5; i++) rimPts.push([572, 456 + i * 18.4]);
  let rimD = `M${rimPts[0][0]},${rimPts[0][1]}`, rimTicks = '';
  for (let i = 1; i < rimPts.length; i++) {
    const [x0, y0] = rimPts[i - 1], [x1, y1] = rimPts[i], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = dy / len, ny = -dx / len;
    rimD += `Q${f1(mx + nx * 9)},${f1(my + ny * 9)} ${f1(x1)},${f1(y1)}`;
    if (i % 2) rimTicks += `M${f1(mx - nx * 9 - dx * 0.2)},${f1(my - ny * 9 - dy * 0.2)}q${f1(dx * 0.2 + nx * 4)},${f1(dy * 0.2 + ny * 4)} ${f1(dx * 0.4)},${f1(dy * 0.4)}`;
  }
  P(rim, rimD + ' H556 V456 A44,44 0 0 0 468,456 V548Z', K.hedgeLt);
  Ln(rim, rimTicks, K.hedge, 2.5);
  // the picture sign over the arch: Bao's paw print
  C(hedge, 512, 344, 24, ZOO.woodLt);
  C(hedge, 512, 344, 18.5, 'none', { stroke: ZOO.woodDk, 'stroke-width': 2.5, class: 'ln' });
  el('path', { d: ovals([[512, 349.5, 8, 6.5], [502, 339.5, 3.3, 4], [512, 335.5, 3.3, 4], [522, 339.5, 3.3, 4]]), fill: BAO.dark }, hedge);
  // little flowers along the foot of the hedge
  el('path', { d: dots([[322, 548], [346, 552], [388, 550], [424, 553], [600, 552], [636, 549], [668, 553]], 4.2), fill: K.pink, stroke: INK, 'stroke-width': 1.5 }, hedge);
  el('path', { d: dots([[334, 554], [406, 554], [618, 555], [684, 550]], 3.6), fill: '#ffffff', stroke: INK, 'stroke-width': 1.5 }, hedge);
  tufts(hedge, [[440, 552, 0.8], [584, 552, 0.8]]);
  // the gardener's watering can, left at the corner
  shadow(mid, 338, 598, 24, 5);
  Ln(mid, 'M352,584 L368,566 M324,572 q-13,8 -3,22', INK, 7.5); Ln(mid, 'M352,584 L368,566 M324,572 q-13,8 -3,22', K.blue, 3.5, { class: 'ln ln2' });
  P(mid, 'M362,560 l12,5 l-6,9Z', K.gold, THIN);
  P(mid, 'M322,568 h28 l3,29 h-34Z', K.blue);
  patch(mid, 'M324.5,570 h7 l-1,25.5 h-8Z', '#ffffff', 0.35);
  parts.maze = hedge;
  parts['maze-done'] = hedge;
  // his two paws, holding on to the top of the hedge
  const paws = el('path', { d: ovals([[PEEP[0] - 24, 312.5, 8.5, 6], [PEEP[0] + 24, 312.5, 8.5, 6]]), fill: BAO.dark, stroke: INK, 'stroke-width': 2.6 }, mid);
  parts['bao-ears'] = peepAt;
  // the ending: garlands of flags on the hedge, balloons, a picnic (built when the level is finished)
  const festiveHost = el('g', null, mid);

  // ------------------------------------------------ the stand of tall bamboo
  const bamboo = el('g', null, mid);
  shadow(bamboo, 146, 512, 98, 12);
  const canes = [];
  // the canes sway in the wind in two sets, a little out of step
  const sets = [0, 1].map(i => el('g', { class: 'sway-s', style: `transform-origin:50% 100%;animation-duration:${3.6 + i * 1.1}s;animation-delay:${-i * 1.3}s` }, bamboo));
  [[208, 190, 11, 502, 1], [84, 160, 13, 502, 0], [186, 134, 14, 506, 1], [108, 110, 16, 508, 0], [160, 100, 17, 510, 1], [134, 146, 14, 512, 0]].forEach(([x, top, w, by, alt], i) => {
    const sw = pivot(sets[i % 2]);   // each cane rocks about its foot when the stand is tapped
    const h = w / 2;
    P(sw, `M${x - h},${by} V${top + 4} q0,-4 ${h},-4 q${h},0 ${h},4 V${by}Z`, K.cane);
    patch(sw, `M${x - h + 1.5},${by - 2} V${top + 5} h${f1(w * 0.26)} V${by - 2}Z`, K.caneLt);
    patch(sw, `M${x + h - 1.5},${by - 2} V${top + 5} h${f1(-w * 0.3)} V${by - 2}Z`, K.caneDk, 0.7);
    let nodes = '', lv = '';
    for (let y = by - 38 - (i % 3) * 10, k = 0; y > top + 14; y -= 44 + (i % 2) * 7, k++) {
      nodes += `M${x - h - 1.5},${y} H${x + h + 1.5}`;
      if (y < top + 210 && (k + i) % 2 === 0) {
        const side = (k + i) % 4 ? 1 : -1;
        lv += leaf(x + side * h, y, side > 0 ? -30 : 210, 42) + leaf(x + side * h, y, side > 0 ? 6 : 174, 34);
      }
    }
    lv += leaf(x, top + 5, -100, 36) + leaf(x + 2, top + 8, -38, 42) + leaf(x - 2, top + 8, 216, 40);
    Ln(sw, nodes, INK, 2.5);
    P(sw, lv, alt ? ZOO.leafLt : ZOO.leaf, THIN);
    canes.push(sw);
  });
  // the grassy tuffet at its foot, with two new shoots coming up
  P(bamboo, 'M96,516 q5,-22 11,-26 q7,6 9,26Z M192,518 q4,-17 9,-20 q6,5 7,20Z', '#e9cf8e', THIN);
  P(bamboo, 'M58,520 C60,502 92,500 116,506 C146,498 198,498 216,506 C234,510 240,518 232,522 H64Z', ZOO.grassDk, THIN);
  patch(bamboo, 'M70,512 C84,504 104,506 118,510 C146,502 190,502 210,508 C184,506 150,508 120,514 C102,510 86,510 70,512Z', ZOO.grass);
  tufts(bamboo, [[74, 522, 1], [228, 524, 0.9]]);
  parts.bamboo = bamboo;

  // ------------------------------------------------ the koi pond
  const pond = el('g', null, mid);
  const [PX, PY] = POND;
  E(pond, PX, PY, 124, 52, K.stone);
  patch(pond, 'M54,584 C62,542 290,542 298,584 C276,556 76,556 54,584Z', K.stoneLt);
  let joints = '';
  for (let a = 8; a < 360; a += 30) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); joints += `M${f1(PX + c * 108)},${f1(PY + s * 43)}L${f1(PX + c * 122)},${f1(PY + s * 51)}`; }
  Ln(pond, joints, K.stoneDk, 2);
  E(pond, PX, PY + 1, 106, 41, K.water, { 'stroke-width': 2.5 });
  patch(pond, 'M72,585 C90,550 262,550 280,585 C256,564 96,564 72,585Z', K.waterDk, 0.75);
  [[128, 612, 30], [204, 618, 38], [236, 596, 24]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-4 ${w / 2},0 t${w / 2},0`, stroke: '#ffffff', 'stroke-width': 2.5, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.9}s;animation-duration:2.4s` }, pond);
  });
  // two koi, round and round
  const circle = (node, rx, ry, ms, phase) => {
    const frames = [];
    let prev = null;
    for (let i = 0; i <= 16; i++) {
      const t = phase + i / 16 * Math.PI * 2;
      let a = Math.atan2(ry * Math.cos(t), -rx * Math.sin(t)) * 180 / Math.PI - 180;   // unturned, the koi faces left
      if (prev != null) { while (a - prev > 180) a -= 360; while (a - prev < -180) a += 360; }
      prev = a;
      frames.push({ transform: `translate(${f1(rx * Math.cos(t))}px,${f1(ry * Math.sin(t))}px) rotate(${f1(a)}deg)` });
    }
    loop(node, frames, ms, { direction: 'normal', easing: 'linear' });
  };
  const swimmers = el('g', null, G(pond, PX, PY + 4));
  const koiA = el('g', { style: 'transform-origin:0px 0px' }, swimmers), koiB = el('g', { style: 'transform-origin:0px 0px' }, swimmers);
  drawKoi(G(koiA, 0, 0, 0.86), '#fffaf0', K.koi, K.koi);
  drawKoi(G(koiB, 0, 0, 0.8), K.gold, '#fffaf0', K.koi);
  circle(koiA, 54, 15, 9000, 0);
  circle(koiB, 54, 15, 9000, Math.PI);
  // lily pads, and one flower
  E(pond, 100, 598, 19, 8.5, ZOO.leafLt, THIN);
  E(pond, 254, 602, 15, 6.5, ZOO.leaf, THIN);
  Ln(pond, 'M100,598 L116,602 M254,602 L243,598', ZOO.leafDk, 2);
  el('path', { d: leaf(99, 595, -140, 14, 0.34) + leaf(99, 595, -40, 14, 0.34) + leaf(99, 596, -90, 17, 0.34), fill: K.pinkLt, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, pond);
  // petals the wind has dropped on the water
  el('path', { d: 'M196,566 q7,-6 13,0 q-6,6 -13,0Z M150,618 q6,-5 12,0 q-6,5 -12,0Z M226,612 q6,-5 11,1 q-6,5 -11,-1Z', fill: K.pinkLt, stroke: K.pinkDk, 'stroke-width': 1.4 }, pond);
  // a bamboo spout trickles into the pond
  Ln(pond, 'M106,556 V528 M126,558 V532', INK, 8); Ln(pond, 'M106,556 V528 M126,558 V532', K.caneDk, 4, { class: 'ln ln2' });
  Ln(pond, 'M152,546 Q157,560 157,574', '#ffffff', 4.5, { opacity: 0.9 });
  Ln(pond, 'M152,546 Q157,560 157,574', K.water, 2.5, { 'stroke-dasharray': '6 5', class: 'ln flicker', style: 'animation-duration:.5s' });
  el('ellipse', { cx: 157, cy: 577, rx: 12, ry: 4, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, class: 'shimmer', style: 'animation-duration:1.1s' }, pond);
  const spout = el('g', { class: 'nod', style: 'animation-duration:1.7s' }, pond);
  P(spout, 'M88,523 L153,538 L150,549 L86,534Z', K.cane, THIN);
  patch(spout, 'M90,525 L151,539 L150.4,542 L89.4,528Z', K.caneLt);
  // rocks on the bank
  P(pond, 'M276,628 C272,612 286,604 298,608 C312,606 320,618 314,630Z M44,622 C42,610 52,604 60,606 C70,604 76,614 72,624Z', K.stone, THIN);
  patch(pond, 'M282,616 C286,609 296,609 302,612 C294,612 288,613 282,616Z M48,613 C51,608 58,608 62,610 C56,610 52,611 48,613Z', K.stoneLt);
  tufts(pond, [[306, 634, 0.9], [38, 628, 0.9]]);
  const splashG = el('g', { 'pointer-events': 'none' }, pond);
  parts.koi = pond;

  // ------------------------------------------------ Bao's tree house
  const house = el('g', null, mid);
  shadow(house, 872, 572, 76, 11);
  const crown = el('g', { class: 'sway-s', style: 'animation-duration:6.6s;transform-origin:50% 100%' }, house);
  const cr = G(crown, 866, 372, 1.45);
  P(cr, CROWN, ZOO.leaf, { 'stroke-width': 2.1 });
  patch(cr, CROWN_LT, ZOO.leafLt);
  patch(cr, CROWN_DK, ZOO.leafDk, 0.7);
  Ln(cr, 'M-58,-110 q5,-6 10,0 M-30,-150 q5,-6 10,0 M-8,-118 q5,-6 10,0 M24,-166 q5,-6 10,0 M50,-122 q5,-6 10,0 M62,-150 q4,-5 8,0 M-66,-134 q4,-5 8,0 M0,-180 q5,-6 10,0', ZOO.leafLt, 2.2);
  // the trunk, and the struts that hold the platform
  P(house, 'M840,572 C852,524 852,440 850,350 H896 C894,440 894,524 906,572 C886,565 860,565 840,572Z', ZOO.trunk);
  patch(house, 'M878,567 C876,500 878,420 878,351.5 H894.5 C892.5,440 892.5,524 903,569.5Z', ZOO.trunkDk, 0.6);
  Ln(house, 'M860,544 q3,-14 0,-28 M866,440 q-3,-12 0,-24 M858,400 q2,-10 0,-20', ZOO.trunkDk, 2);
  const STRUTS = 'M854,428 L790,358 M892,428 L946,358';
  Ln(house, STRUTS, INK, 10); Ln(house, STRUTS, ZOO.wood, 5, { class: 'ln ln2' });
  // his name plate: the same paw print as on the maze
  R(house, 859, 468, 28, 30, K.cream, { rx: 6, 'stroke-width': 2 });
  el('path', { d: ovals([[873, 487, 5.2, 4.2], [866.5, 480.5, 2.2, 2.7], [873, 478, 2.2, 2.7], [879.5, 480.5, 2.2, 2.7]]), fill: BAO.dark }, house);
  // the platform
  R(house, 764, 338, 198, 17, ZOO.woodLt, { rx: 4 });
  patch(house, 'M766,348.5 h194 v5 h-194Z', ZOO.woodDk, 0.5);
  Ln(house, 'M800,340 v13 M844,340 v13 M884,340 v13 M924,340 v13', ZOO.woodDk, 2);
  // the hut
  P(house, 'M796,338 V252 H930 V338Z', ZOO.wood);
  patch(house, 'M797.5,253.5 h11 v83 h-11Z', ZOO.woodLt, 0.85);
  patch(house, 'M908,253.5 h20.5 v83 h-20.5Z', SHADE, 0.16);
  Ln(house, 'M819,266 V336 M907,266 V336 M809,318 H819 M907,292 H929 M907,316 H929', ZOO.woodDk, 2);
  P(house, 'M826,338 V298 A36,36 0 0 1 898,298 V338Z', K.cream);
  P(house, 'M832,338 V298 A30,30 0 0 1 892,298 V338Z', BAO.dark);
  patch(house, 'M833.5,336.5 V326 h57 V336.5Z', ZOO.woodDk, 0.7);
  C(house, 811, 294, 8.5, K.waterLt, { 'stroke-width': 2.5 });
  Ln(house, 'M811,286 V302 M803,294 H819', INK, 2);
  // the door curtain: two flaps on a rod, lifting in the wind
  const flaps = [['M837,284 H861 V311 Q849,316 837,311Z', [[849, 298]]], ['M863,284 H887 V311 Q875,316 863,311Z', [[875, 298]]]].map(([d, spot], i) => {
    const fl = el('g', { class: 'grass', style: `transform-origin:50% 0%;animation-duration:${0.62 + i * 0.16}s` }, house);
    P(fl, d, K.blue, THIN);
    el('path', { d: dots(spot, 4), fill: K.cream }, fl);
    return fl;
  });
  Ln(house, 'M833,283 H891', INK, 5.5); Ln(house, 'M833,283 H891', ZOO.woodLt, 2.4, { class: 'ln ln2' });
  // a bowl of bamboo shoots, ready for him
  el('path', { d: leaf(938, 330, -110, 20, 0.26) + leaf(944, 330, -84, 24, 0.26) + leaf(950, 330, -60, 19, 0.26), fill: K.cane, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, house);
  P(house, 'M930,326 h28 q0,13 -14,13 q-14,0 -14,-13Z', K.gold, THIN);
  // the red roof, a paper lantern on the eave and a pinwheel on top
  P(house, 'M770,264 Q794,256 808,240 L862,190 L916,240 Q930,256 954,264Z', K.red);
  patch(house, 'M790,259 Q804,252 816,240 L858,200 L840,259Z', '#ffffff', 0.25);
  patch(house, 'M866,195 L914,241 Q927,256 946,262.5 H900Z', SHADE, 0.18);
  R(house, 784, 256, 156, 10, K.cream, { rx: 5 });
  const lamp = el('g', { class: 'sway', style: 'animation-duration:2.5s' }, G(house, 777, 263));
  const lampSwing = pivot(lamp, '50% 0%');
  Ln(lampSwing, 'M0,0 V10 M0,36 V46', INK, 2.5);
  E(lampSwing, 0, 23, 9.5, 12.5, K.gold, THIN);
  Ln(lampSwing, 'M-5,11 H5 M-5,35.5 H5', K.red, 4);
  Ln(house, 'M862,190 V160', INK, 4);
  const wheel = el('g', { class: 'crank', style: 'transform-origin:0px 0px;animation-duration:1.5s' }, G(house, 862, 158));
  P(wheel, 'M0,0 L0,-18 Q13,-15 11,-4Z M0,0 L0,18 Q-13,15 -11,4Z', K.gold, THIN);
  P(wheel, 'M0,0 L18,0 Q15,13 4,11Z M0,0 L-18,0 Q-15,-13 -4,-11Z', K.blue, THIN);
  C(wheel, 0, 0, 3.2, K.red, { 'stroke-width': 1.5 });
  // the ladder
  let lad = 'M792,572 L809,354 M828,572 L837,354';
  for (let i = 1; i <= 7; i++) { const t = i / 8; lad += ` M${f1(792 + 17 * t)},${f1(572 - 218 * t)} H${f1(828 + 9 * t)}`; }
  Ln(house, lad, INK, 9.5); Ln(house, lad, ZOO.woodLt, 4.5, { class: 'ln ln2' });
  // toadstools at the foot of the tree
  P(house, 'M914,574 v-9 h6 v9Z M934,580 v-8 h5 v8Z', K.cream, THIN);
  P(house, 'M905,566 q12,-16 24,0Z M927,573 q9,-12 19,0Z', K.red, THIN);
  el('path', { d: dots([[913, 561], [920, 558], [936, 569]], 1.8), fill: '#ffffff' }, house);
  tufts(house, [[836, 578, 1], [760, 590, 0.8]]);
  parts['tree-house'] = house;

  // ------------------------------------------------ Bao himself: out of the maze, or at home
  const baoPos = el('g', null, mid);
  const baoRun = el('g', null, baoPos);
  const baoHop = pivot(baoRun);
  const baoIdle = el('g', { class: 'breathe' }, baoHop);
  const arm = el('g', { style: 'transform-origin:-15px 24px;display:none' }, baoIdle);   // the paw he waves
  Ln(arm, 'M-15,24 L-33,0', INK, 12); Ln(arm, 'M-15,24 L-33,0', BAO.dark, 6.5, { class: 'ln ln2' });
  game.icon(baoIdle, 'bao', 0, 0, 1);
  const baoAt = ([x, y, s]) => baoPos.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
  const fxG = el('g', { 'pointer-events': 'none' }, mid);       // falling leaves, sparkles, hearts

  // ------------------------------------------------ the stone lantern
  const lantern = el('g', null, mid);
  shadow(lantern, 704, 636, 46, 8);
  const stoneL = pivot(lantern);
  P(stoneL, 'M674,636 q0,-13 30,-13 q30,0 30,13Z', K.stone);
  R(stoneL, 694, 580, 20, 46, K.stone, { rx: 3 });
  patch(stoneL, 'M706,582 h6.5 v42 h-6.5Z', K.stoneDk, 0.7);
  P(stoneL, 'M676,582 H732 L725,568 H683Z', K.stoneLt);
  R(stoneL, 685, 534, 38, 36, K.stone, { rx: 3 });
  patch(stoneL, 'M713,535.5 h8.5 v33 h-8.5Z', K.stoneDk, 0.7);
  R(stoneL, 694, 541, 20, 22, K.gold, { rx: 6, 'stroke-width': 2.2, class: 'flicker' });
  Ln(stoneL, 'M704,541 V563 M694,552 H714', INK, 2);
  P(stoneL, 'M662,540 C676,537 690,535 704,535 C718,535 732,537 746,540 C737,531 729,521 723,512 H685 C679,521 671,531 662,540Z', K.stoneLt);
  patch(stoneL, 'M708,513.5 H722 C728,522 735,530 741,537.5 C730,535.5 719,534 708,533.6Z', K.stoneDk, 0.6);
  C(stoneL, 704, 506, 7.5, K.stone);
  patch(stoneL, 'M676,634 q2,-9 12,-10 q-2,6 4,10Z M684,568 l4,-6 h14 l-2,6Z', K.hedgeLt);
  // a butterfly rests on top
  const fly = el('g', null, G(lantern, 704, 497));
  const wings = pivot(fly, '50% 55%');
  P(wings, 'M-1,1 C-10,-16 -22,-10 -15,0 C-19,8 -8,12 -1,1Z M1,1 C10,-16 22,-10 15,0 C19,8 8,12 1,1Z', K.violet, THIN);
  loop(wings, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.3)' }], 700);
  Ln(fly, 'M0,-5 V5', INK, 3.5);
  tufts(lantern, [[738, 640, 0.9]]);
  parts.lantern = lantern;

  // the ending: flags on the hedge, bunches of balloons and a picnic rug
  let festive = null;
  const balloon = (parent, x, y, col, tx, ty, i) => {
    const b = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:${tx}px ${ty}px;animation-duration:${2.2 + (i % 3) * 0.5}s;animation-delay:${-i * 0.7}s` }, parent);
    Ln(b, `M${tx},${ty} Q${(x + tx) / 2 + 8},${(y + ty) / 2 + 12} ${x},${y + 24}`, '#ffffff', 2, { opacity: 0.9 });
    P(b, `M${x - 5},${y + 27} L${x},${y + 19} L${x + 5},${y + 27}Z`, col, THIN);
    E(b, x, y, 18, 22, col);
    el('ellipse', { cx: x - 7, cy: y - 8, rx: 4, ry: 7, fill: '#ffffff', opacity: 0.5 }, b);
  };
  const buildFestive = () => {
    festive = el('g', null, festiveHost);
    bunting(festive, 316, 330, 446, 326, 5, 20);
    bunting(festive, 578, 326, 686, 330, 4, 18);
    [[742, 262, ZOO.flags[3]], [716, 292, ZOO.flags[1]], [758, 300, ZOO.flags[0]]].forEach(([x, y, c], i) => balloon(festive, x, y, c, 766, 346, i));
    [[430, 432, ZOO.flags[4]], [404, 458, ZOO.flags[5]]].forEach(([x, y, c], i) => balloon(festive, x, y, c, 452, 520, i + 1));
    // a picnic rug on the lawn, with a basket
    P(festive, 'M566,636 L590,606 H668 L652,636Z', K.cream);
    patch(festive, 'M577.5,621 L589.5,606 H609 L599,621Z M638,621 L628,636 H608 L618,621Z M648,606 H667 L659,621 H638Z M566,636 L578,621 H599 L589,636Z', K.red, 0.9);
    P(festive, 'M606,618 h30 l-3,-16 h-24Z', ZOO.woodLt, THIN);
    Ln(festive, 'M610,602 q11,-16 22,0', INK, 3);
    C(festive, 650, 624, 5.5, K.red, THIN);
  };

  // ----------------------------------------------------------------- foreground
  // tall grass at the corners, a flowering bush, and leaves and petals on the wind
  const blade = (x, y, h, lean, w) => `M${x - w},${y} Q${x - w + lean * 0.3},${f1(y - h * 0.6)} ${x + lean},${y - h} Q${x + w + lean * 0.5},${f1(y - h * 0.5)} ${x + w},${y}Z`;
  const clump = (blades, fill) => P(el('g', { class: 'grass', style: 'animation-duration:3.4s' }, fg), blades, fill);
  clump(blade(-14, 706, 150, 26, 12) + blade(14, 706, 96, 34, 10), ZOO.leafDk);
  clump(blade(-30, 706, 110, 6, 12) + blade(-2, 706, 60, -14, 9), ZOO.leaf);
  clump(blade(1038, 706, 170, -30, 13) + blade(1010, 706, 90, -26, 10), ZOO.leafDk);
  clump(blade(1052, 706, 120, -8, 12), ZOO.leaf);
  bush(fg, 356, 704, 1, { flowers: '#ff8ac8' });
  flower(fg, 446, 688, '#ffc93c', 1.1);
  flower(fg, 664, 690, '#ffffff', 1.1);
  tufts(fg, [[268, 684, 1.2], [596, 684, 1.1], [820, 668, 1.1]]);
  windLeaves(fg, 7, 130, 600, ['#7ccf6a', K.pink, '#f0a31e', K.pinkLt, '#49a84e', K.pink, '#ffc93c']);

  // -------------------------------------------------------------- animations
  const swing = (node, deg, ms) => tween(node, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${-deg * 0.7}deg)` }, { transform: `rotate(${deg * 0.4}deg)` }, { transform: 'rotate(0deg)' }], { duration: ms, fill: 'none' });
  const hop = (node, up, ms = 320) => tween(node, [{ transform: 'translateY(0px)' }, { transform: `translateY(${-up}px)` }, { transform: 'translateY(0px)' }], { duration: ms, fill: 'none', easing: 'ease-out' });
  /** A leaf comes loose at (x, y) and drifts down on the wind. */
  const dropLeaf = (x, y, col, dx, dy, ms, delay = 0) => {
    const lf = el('path', { d: 'M-10,0 C-5,-9 6,-9 11,0 C6,8 -5,8 -10,0Z', fill: col, stroke: INK, 'stroke-width': 1.6, opacity: 0 }, fxG);
    tween(lf, [
      { transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${x + dx * 0.6}px,${y + dy * 0.4}px) rotate(160deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x + dx * 0.5}px,${y + dy * 0.75}px) rotate(250deg)`, opacity: 1, offset: 0.75 },
      { transform: `translate(${x + dx}px,${y + dy}px) rotate(380deg)`, opacity: 0 },
    ], { duration: ms, delay, easing: 'ease-in-out' }).then(() => lf.remove());
  };
  /** A four-pointed sparkle that winks at (x, y). */
  const sparkle = (x, y, s, delay) => {
    const at = G(fxG, x, y, s);
    const st = el('path', { d: 'M0,-12 Q2,-2 12,0 Q2,2 0,12 Q-2,2 -12,0 Q-2,-2 0,-12Z', fill: K.gold, stroke: INK, 'stroke-width': 1.6, opacity: 0 }, at);
    tween(st, [{ transform: 'scale(0) rotate(0deg)', opacity: 0 }, { transform: 'scale(1) rotate(30deg)', opacity: 1, offset: 0.3 }, { transform: 'scale(1) rotate(50deg)', opacity: 1, offset: 0.7 }, { transform: 'scale(0) rotate(80deg)', opacity: 0 }], { duration: 760, delay }).then(() => at.remove());
  };
  /** A little heart floats up from (x, y). */
  const heart = (x, y) => {
    const at = G(fxG, x, y, 0.42);
    const h = el('g', null, at);
    game.icon(h, 'heart', 0, 0, 1);
    tween(h, [{ transform: 'translateY(0px) scale(0.3)', opacity: 0 }, { transform: 'translateY(-50px) scale(1)', opacity: 1, offset: 0.3 }, { transform: 'translateY(-130px) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).then(() => at.remove());
  };
  /** Drops and a ring where something breaks the water at (x, y). */
  const splash = (x, y) => {
    for (let i = 0; i < 7; i++) {
      const d = el('circle', { cx: x + (i % 3) * 4 - 4, cy: y, r: 2.6 + (i % 3), fill: '#e2f7ff', stroke: K.waterDk, 'stroke-width': 1.5 }, splashG);
      const a = (-160 + i * 23) * Math.PI / 180, r = 22 + (i % 3) * 11;
      tween(d, [{ transform: 'translate(0px,0px)', opacity: 1 }, { transform: `translate(${f1(Math.cos(a) * r)}px,${f1(Math.sin(a) * r - 10)}px)`, opacity: 1, offset: 0.55 }, { transform: `translate(${f1(Math.cos(a) * r * 1.3)}px,6px)`, opacity: 0 }], { duration: 520, easing: 'ease-out' }).then(() => d.remove());
    }
    const ring = el('ellipse', { cx: x, cy: y + 2, rx: 24, ry: 7, fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5, style: 'transform-box:fill-box;transform-origin:center' }, splashG);
    tween(ring, [{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 600, easing: 'ease-out' }).then(() => ring.remove());
  };
  /** The leaves round the arch shiver and a few come loose. */
  const rustle = () => {
    tween(rim, [{ transform: 'scale(1,1) rotate(0deg)' }, { transform: 'scale(1.05,1.04) rotate(-1.5deg)' }, { transform: 'scale(0.98,1.01) rotate(1.5deg)' }, { transform: 'scale(1.03,1.02) rotate(-1deg)' }, { transform: 'scale(1,1) rotate(0deg)' }], { duration: 520, fill: 'none' });
    [[466, 420, -30], [512, 398, 12], [556, 420, 34]].forEach(([x, y, dx], i) => dropLeaf(x, y, i % 2 ? K.hedgeLt : K.hedge, dx, 120 + i * 8, 900 + i * 120, i * 60));
  };
  /** Bao waves a paw. */
  const wave = async (times = 3) => {
    arm.style.display = '';
    await tween(arm, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(34deg)' }, { transform: 'rotate(0deg)' }], { duration: 260, iterations: times, fill: 'none' });
    arm.style.display = 'none';
  };
  // While the maze close-up covers the garden, the garden holds still (its looping
  // animations and the drift of its layers are paused), so every frame goes to the puzzle.
  const layers = [far, back, mid, fg];
  let held = null, heldTimer = 0;
  const release = () => {
    if (!held) return;
    clearInterval(heldTimer);
    held.forEach(a => { try { a.play(); } catch { /* it ended meanwhile */ } });
    held = null;
  };
  const hold = () => {
    if (held || !game.closeup || !document.getAnimations) return;
    held = document.getAnimations().filter(a => { const t = a.effect && a.effect.target; return t && a.playState === 'running' && layers.some(l => l === t || l.contains(t)); });
    held.forEach(a => a.pause());
    heldTimer = setInterval(() => { if (!game.closeup) release(); }, 200);
  };
  const showBao = home => {
    peepAt.style.display = paws.style.display = home ? 'none' : '';
    baoPos.style.display = home ? '' : 'none';
  };

  return {
    parts,
    destroy() { release(); timers.forEach(clearTimeout); loops.forEach(a => a.cancel()); },
    sync(s) {
      if (held && !game.closeup) release();
      if (s.ended && !festive) buildFestive();
      if (festive) festive.style.display = s.ended ? '' : 'none';
      if (rescuing) return;
      baoRun.getAnimations?.().forEach(a => a.cancel());
      baoAt(HOME);
      arm.style.display = 'none';
      showBao(s.rescued.includes('bao'));
    },
    react: {
      // the canes sway and knock together, and a leaf or two comes down
      bamboo: async () => {
        canes.forEach((c, i) => { const d = i % 2 ? 6 : -6; tween(c, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${d}deg)` }, { transform: `rotate(${-d * 0.8}deg)` }, { transform: `rotate(${d * 0.5}deg)` }, { transform: `rotate(${-d * 0.25}deg)` }, { transform: 'rotate(0deg)' }], { duration: 950, delay: (i % 3) * 40, fill: 'none' }); });
        dropLeaf(120, 150, ZOO.leafLt, 46, 300, 1300);
        dropLeaf(182, 190, ZOO.leaf, 60, 280, 1500, 120);
        await wait(480);
      },
      // the chimes swing wide and sparkle
      chimes: async () => {
        swing(chimeSwing, 24, 1000);
        [[368, 232, 1.3, 0], [434, 214, 1.6, 90], [402, 306, 1.2, 180], [356, 282, 1.1, 260], [440, 272, 1.3, 340]].forEach(([x, y, s, dl]) => sparkle(x, y, s, dl));
        await wait(520);
      },
      // the lantern rocks and the butterfly lifts off, loops round and settles again
      lantern: async () => {
        swing(stoneL, 5, 700);
        tween(fly, [
          { transform: 'translate(0px,0px) rotate(0deg)' },
          { transform: 'translate(-30px,-44px) rotate(-18deg)', offset: 0.22 },
          { transform: 'translate(-64px,-70px) rotate(-8deg)', offset: 0.42 },
          { transform: 'translate(-34px,-98px) rotate(14deg)', offset: 0.6 },
          { transform: 'translate(10px,-58px) rotate(10deg)', offset: 0.8 },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ], { duration: 2100, fill: 'none' });
        await wait(480);
      },
      // a koi leaps out of the water and dives back in
      koi: async () => {
        const at = G(splashG, PX, PY - 2, 1);
        const jump = el('g', { style: 'transform-origin:0px 0px' }, at);
        drawKoi(jump, '#fffaf0', K.koi, K.koi);
        koiA.style.opacity = 0;
        splash(PX + 32, PY + 2);
        later(() => splash(PX - 36, PY + 4), 800);
        tween(jump, [
          { transform: 'translate(44px,14px) rotate(64deg) scale(0.6)', opacity: 0 },
          { transform: 'translate(36px,-30px) rotate(58deg) scale(1)', opacity: 1, offset: 0.16 },
          { transform: 'translate(0px,-104px) rotate(0deg) scale(1)', opacity: 1, offset: 0.5 },
          { transform: 'translate(-38px,-30px) rotate(-60deg) scale(1)', opacity: 1, offset: 0.84 },
          { transform: 'translate(-46px,14px) rotate(-70deg) scale(0.6)', opacity: 0 },
        ], { duration: 950, easing: 'ease-in-out' }).then(() => { at.remove(); koiA.style.opacity = ''; });
        await wait(540);
      },
      // the door curtain flaps and the paper lantern swings; Bao waves if he is home
      'tree-house': async () => {
        flaps.forEach((fl, i) => tween(fl, [{ transform: 'scaleY(1) skewX(0deg)' }, { transform: 'scaleY(0.45) skewX(-22deg)' }, { transform: 'scaleY(1.08) skewX(12deg)' }, { transform: 'scaleY(0.6) skewX(-14deg)' }, { transform: 'scaleY(1) skewX(0deg)' }], { duration: 800, delay: i * 70, fill: 'none' }));
        swing(lampSwing, 22, 800);
        if (game.isHome('bao')) { hop(baoHop, 14, 340); wave(3); heart(826, 286); }
        await wait(480);
      },
      // the leaves round the arch rustle
      maze: async () => { rustle(); await wait(250); },
      'maze-open': () => hold(),
      'maze-done': async () => { rustle(); await wait(250); },
      // he pops up for a better look, then ducks right down behind the hedge
      'bao-ears': async () => {
        tween(peep, [
          { transform: 'translateY(0px)' }, { transform: 'translateY(-27px)', offset: 0.16 }, { transform: 'translateY(-24px)', offset: 0.5 },
          { transform: 'translateY(52px)', offset: 0.64 }, { transform: 'translateY(52px)', offset: 0.84 }, { transform: 'translateY(0px)' },
        ], { duration: 1500, fill: 'none' });
        tween(paws, [{ opacity: 1 }, { opacity: 1, offset: 0.58 }, { opacity: 0, offset: 0.64 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }], { duration: 1500, fill: 'none' });
        await wait(560);
      },
      // Bao ducks down, trots out of the arch, runs along the stepping stones to his tree,
      // scampers up the ladder, turns round in his doorway and waves.
      rescue: async () => {
        rescuing = true;
        try {
          release();
          showBao(false);
          game.sfx.squeak();
          await tween(peep, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-24px)', offset: 0.4 }, { transform: 'translateY(54px)' }], { duration: 440, fill: 'forwards' });
          peepAt.style.display = paws.style.display = 'none';
          peep.getAnimations?.().forEach(a => a.cancel());
          rustle();
          baoPos.removeAttribute('transform');
          const trot = baoHop.animate ? baoHop.animate([{ transform: 'translateY(0px) rotate(-5deg)' }, { transform: 'translateY(-13px) rotate(5deg)' }], { duration: 120, iterations: Infinity, direction: 'alternate' }) : null;
          const leg = (frames, ms, easing = 'linear') => tween(baoRun, frames.map(([x, y, sx, s, o]) => ({ transform: `translate(${x}px,${y}px) scale(${sx * s},${s})`, ...(o == null ? null : { offset: o }) })), { duration: ms, easing, fill: 'forwards' });
          const first = leg([[512, 500, -1, 0.5], [512, 522, -1, 0.92, 0.2], [574, 530, -1, 0.92, 0.4], [806, 528, -1, 0.9]], 1250);
          baoPos.style.display = '';
          game.sfx.swoosh();
          await first;
          await leg([[806, 528, -1, 0.9], [823, 300, -1, 0.82]], 760, 'ease-in-out');
          trot?.cancel();
          await leg([[823, 300, -1, 0.82], [844, 266, -1, 0.82, 0.5], [HOME[0], HOME[1], -1, HOME[2]]], 320, 'ease-out');
          baoRun.getAnimations?.().forEach(a => a.cancel());
          baoAt(HOME);
          game.sfx.twinkle();
          game.burst({ x: HOME[0], y: HOME[1] - 8 });
          // he turns round to face his friends, and waves
          tween(baoHop, [{ transform: 'scale(0.7,1.12)' }, { transform: 'scale(1.1,0.94)' }, { transform: 'scale(1,1)' }], { duration: 300, fill: 'none' });
          heart(826, 286);
          await wave(3);
          await wait(120);
        } finally {
          rescuing = false;
        }
      },
    },
  };
}
