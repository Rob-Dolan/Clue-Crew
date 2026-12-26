// Pump Room: Mo, the pipe board and Coral's holding tank (puzzle 3).
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, bandsV, shadow, water, bubbles, pattern, brick, rivets } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { PIPES, flow, pipeFound, pipesFitted } from '../puzzles.js';
import { mo as drawMo, SKIN } from '../cast.js';

const ID = 'pump-room';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#7a3f3a',

  lights: () => [
    { x: 512, y: 318, rx: 350, ry: 270 },      // caged work lamp
    { x: 160, y: 446, r: 128, a: 0.6 },        // Coral's tank and its little lamp
    { x: 880, y: 372, r: 106, a: 0.5 },        // the glow of her home tank
    { x: 896, y: 204, r: 84, a: 0.45 },        // Mo's torch on the pegboard
  ],

  objects: [
    { id: 'dial', label: 'pump dial', box: [442, 506, 74, 74], fun: true, sound: 'twinkle', tap: g => g.react('dial', 'spin', 900) },
    { id: 'valve', label: 'valve', box: [236, 402, 74, 80], fun: true, sound: 'squeak', tap: g => g.react('valve', 'pop') },
    { id: 'spanner', label: 'spanner', box: [820, 114, 68, 116], fun: true, sound: 'boing', tap: g => g.react('spanner', 'wobble', 900) },
    {
      id: 'coral', box: [84, 368, 148, 156], fun: true, sound: 'twinkle',
      label: s => s.rescued.includes('coral') ? 'holding tank\n(empty)' : 'Coral\n(holding tank)',
      tap: g => g.react('coral', 'pop'),       // Coral changes colour
    },
    {
      id: 'pipe-board', box: [316, 228, 312, 240],
      label: s => s.flags.pipesDone ? 'pipe board\n(water flows)' : 'pipe board\n4 x 3',
      tap: g => {
        if (g.isHome('coral')) return g.react('pipe-board');
        if (g.flags.pipesDone) { g.sfx.gurgle(); g.sparkle('wheel'); return g.react('pipe-board'); }
        g.openCloseup('pipes');
      },
      use: {
        'bent-pipe': g => g.openCloseup('pipes'),
        'straight-pipe': g => g.openCloseup('pipes'),
      },
    },
    {
      id: 'mo', label: 'Mo', box: [672, 226, 120, 148], mouth: [732, 270],
      tap: async g => {
        await g.say('mo', T.mo);
        if (!g.flags.metMo) g.set('metMo');
      },
    },
    {
      id: 'wheel', box: [660, 374, 144, 142],
      label: s => (s.flags.pipesDone && !s.rescued.includes('coral')) ? 'red wheel\n(glowing)' : 'red hand\nwheel',
      // When the water reaches the home tank, Mo spins the wheel and Coral whooshes home.
      tap: g => {
        if (g.flags.pipesDone && !g.isHome('coral')) return g.rescue('coral');
        g.sfx.bwomp();
        return g.react('wheel');
      },
    },
  ],

  hint(s) {
    if (s.rescued.includes('coral')) return null;
    if (s.flags.pipesDone) return { id: 'wheel', nudge: H.wheel, sparkle: 'wheel' };
    if (pipesFitted(s)) {
      return { id: 'turn', nudge: H.turn[0], clear: H.turn[1], sparkle: 'pipe-board', inCloseup: { id: 'pipes', what: 'stop' } };
    }
    const missing = ['bent', 'straight'].find(slot => !pipeFound(s, slot));
    if (missing) return { id: 'missing-' + missing, nudge: H.missingNudge, clear: H[missing], sparkle: 'map' };
    return { id: 'fit', nudge: H.fit[0], clear: H.fit[1], sparkle: 'pipe-board', inCloseup: { id: 'pipes', what: 'gaps' } };
  },

  // Mo spins the wheel and Coral whooshes through the glass pipes into her home tank.
  async rescueAnim(g) {
    g.sfx.gurgle(2.6);
    await g.react('rescue');
  },

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (512, 300). Back wall x 84..940,
// ceiling line y 46, floor line y 516; thin brick side walls left and right.
// ============================================================================

const K = {
  brick: '#b2533f', brickDk: '#84393a', mortar: '#642b36', ceil: '#2a1c3c',
  steel: '#8d96b3', steelLt: '#bcc4da', steelDk: '#5d6380', steelDeep: '#3b4468',
  floor: '#56658e', floorLn: '#2b3459', floorLt: '#8e9cc0',
  pump: '#2f9c8f', pumpLt: '#62c9b6', pumpDk: '#1f6c6d',
  red: '#e9483f', redLt: '#ff8a7c', redDk: '#b02a3a',
  yellow: '#ffd23f', yellowDk: '#e0a81e', black: '#2a2440',
  glass: '#d6efff', dry: '#f4fbff', water: '#2f9bf0', waterLt: '#9fd8ff',
  w1: '#74d9ec', w3: '#1d6fae',
  brass: '#ecbb4c', brassDk: '#b8862a',
  green: '#49b86b', greenDk: '#2f8f4a', cream: '#fdf6e3', wood: '#d3a468', woodDk: '#a67c45',
};

const VP = { x: 512, y: 300 };
const S = 72, BX = 328, BY = 240;            // the pipe board: square size and top-left corner
const cellAt = (c, r) => ({ x: BX + c * S + S / 2, y: BY + r * S + S / 2 });
const TANK = { x: 160, y: 446, r: 72 };      // Coral's holding tank
const HOME = { x: 880, y: 372, r: 60 };      // porthole into her home tank
const WHEEL = { x: 732, y: 445 };
const BUTT = { 'stroke-linecap': 'butt' };
// piece shapes at turn 0, around the square's centre (as in the close-up)
const SHAPE = { straight: `M${-S / 2},0 H${S / 2}`, bend: `M0,${-S / 2} V-10 Q0,0 10,0 H${S / 2}` };

const circ = (cx, cy, r) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
const dots = pts => pts.map(([x, y]) => `M${x},${y} h0.01`).join(' ');
/** The part of a circle (radius r, centre 0,0) below the line y. */
const seg = (r, y) => { const w = Math.sqrt(r * r - y * y).toFixed(1); return `M${-w},${y} A${r},${r} 0 ${y < 0 ? 1 : 0} 0 ${w},${y}Z`; };

// Coral's colours: body, shade, highlight, fins. The first row is how the icon is drawn.
const CORAL_SKINS = [
  ['#ffb83f', '#f09a2c', '#ffd98a', '#ff7fa8'],
  ['#ff7fb8', '#e0559a', '#ffc4de', '#ffd23f'],
  ['#74db6c', '#3fae5a', '#c6f6ac', '#ffd23f'],
  ['#5cc8ff', '#2f9bf0', '#c6eeff', '#ff7fa8'],
  ['#b890ff', '#8a5fe0', '#e2d0ff', '#ffd23f'],
];

function art(game, layer) {
  const far = game.depth('far-background', 1.5);
  const wall = game.depth('back-wall', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  const parts = {};

  const tex = {
    brick: brick(defs, 'pr-brick', K.brick, K.mortar, 40, 18),
    hazard: pattern(defs, 'pr-hazard', 24, 24, p => {
      el('rect', { width: 24, height: 24, fill: K.yellow }, p);
      el('path', { d: 'M0,0 H12 L0,12Z M24,0 V12 L12,24 H0Z', fill: K.black }, p);
    }),
    rivet: rivets(defs, 'pr-rivet', K.steel, K.steelDk, 18),
    peg: rivets(defs, 'pr-peg', K.wood, K.woodDk, 14),
    dith: pattern(defs, 'pr-dith', 8, 8, p => { el('path', { d: 'M0,0 h4 v4 h-4Z M4,4 h4 v4 h-4Z', fill: '#141038' }, p); }),
  };

  // Coral is drawn three times (holding tank, pipes, home); all change colour together.
  const coralInk = [];
  const drawCoral = (parent, x, y, s) => {
    const n = game.icon(parent, 'coral', x, y, s);
    n.querySelectorAll('*').forEach(node => ['fill', 'stroke'].forEach(attr => {
      const i = CORAL_SKINS[0].indexOf(node.getAttribute(attr));
      if (i >= 0) coralInk.push([node, attr, i]);
    }));
    return n;
  };
  let skin = 0;
  const paintCoral = () => coralInk.forEach(([node, attr, i]) => node.setAttribute(attr, CORAL_SKINS[skin][i]));

  /** A glass pipe: dark outline, glass wall, inside (dry or water) and glints on the water. */
  const tube = (g, d, wet) => {
    Ln(g, d, INK, 24, BUTT);
    Ln(g, d, K.glass, 18, BUTT);
    const inside = Ln(g, d, wet ? K.water : K.dry, 11, BUTT);
    const shine = Ln(g, d, K.waterLt, 3.5, { ...BUTT, 'stroke-dasharray': '7 9', class: 'ln shimmer' });
    if (!wet) shine.style.display = 'none';
    return { inside, shine };
  };
  const setWet = (t, wet) => {
    t.inside.setAttribute('stroke', wet ? K.water : K.dry);
    t.shine.style.display = wet ? '' : 'none';
  };

  // ------------------------------------------------------------ far background
  el('rect', { x: -30, y: -10, width: 1084, height: 790, fill: K.ceil }, far);
  // storm sky through the little basement window, with rain
  bandsV(far, 98, 102, 136, 76, ['#2a3162', '#394179', '#4c5693']);
  el('path', { d: 'M98,178 V160 q8,-12 15,0 q6,-15 13,0 q9,-9 17,0 q7,-13 15,0 q8,-9 16,0 q8,-13 17,0 q7,-10 15,0 q9,-9 16,0 q6,-8 12,0 V178Z', fill: '#1d2752' }, far);
  for (let i = 0; i < 5; i++) {
    const drop = el('g', { class: 'rise', style: `--rise:${38 + (i % 3) * 8}px;--t:${0.9 + (i % 4) * 0.22}s;--dl:${-i * 0.31}s` }, far);
    Ln(drop, `M${122 + i * 21},${108 + ((i * 29) % 18)} l-3,12`, '#cfe6ff', 2.5);
  }
  // Coral's home tank, seen through the porthole: deep water, sand, far sea grass
  water(far, HOME.x - 74, HOME.y - 74, 148, 148, K.w1, K.w3, 5);
  el('path', { d: 'M806,448 V424 C830,412 852,424 878,418 C906,412 930,422 954,414 V448Z', fill: '#e6cd8c' }, far);
  [[838, 428, 78, '#1f8a6c'], [866, 430, 104, '#27a07a'], [902, 430, 92, '#1f8a6c'], [926, 426, 66, '#27a07a']].forEach(([x, y, h, col], i) => {
    const blade = el('g', { class: 'grass', style: `animation-delay:${-i * 1.3}s` }, far);
    el('path', { d: `M${x - 6},${y} q-9,${-h / 2} 3,${-h} q11,${h / 2} 8,${h}Z`, fill: col }, blade);
  });
  [[852, 342, 16, 7], [896, 390, -18, 9]].forEach(([x, y, sx, t], i) => {
    const f = el('g', { class: 'swim', style: `--sx:${sx}px;--sy:-5px;--t:${t}s;--dl:${-i * 3}s` }, far);
    el('path', { d: `M${x},${y} q7,-5 14,0 l5,-4 v8 l-5,-4 q-7,5 -14,0Z`, fill: i ? '#ffd27a' : '#f08a5a' }, f);
  });
  bubbles(far, 846, 428, 66, 104, 3, 3);

  // ----------------------------------------------------------------- back wall
  // brick wall with the window and porthole cut out, so the far layer shows through
  el('path', { d: `M-40,-40 H1064 V800 H-40Z ${circ(HOME.x, HOME.y, HOME.r)} M110,112 H222 V166 H110Z`, 'clip-rule': 'evenodd' }, el('clipPath', { id: 'pr-wall' }, defs));
  const wg = el('g', { 'clip-path': 'url(#pr-wall)' }, wall);
  el('path', { d: 'M-30,-40 H1054 V-22 L940,46 H84 L-30,-22Z', fill: K.ceil }, wg);
  el('rect', { x: 84, y: 46, width: 856, height: 520, fill: tex.brick }, wg);
  // lamp light on the bricks, and shade toward the corners and the ceiling (flat steps, dithered joins)
  patch(wg, 'M300,104 H724 C812,210 812,410 716,520 H308 C212,410 212,210 300,104Z', '#ffd98a', 0.1);
  patch(wg, 'M372,150 H652 C708,230 708,380 648,470 H376 C316,380 316,230 372,150Z', '#ffe9a0', 0.1);
  patch(wg, 'M84,46 H940 V104 H84Z', '#141038', 0.22);
  [[84, 112, 0.2], [828, 112, 0.2], [84, 52, 0.18], [888, 52, 0.18]].forEach(([x, w, o]) => el('rect', { x, y: 46, width: w, height: 520, fill: '#141038', opacity: o }, wg));
  [196, 816].forEach(x => el('rect', { x, y: 46, width: 12, height: 520, fill: tex.dith, opacity: 0.2 }, wg));
  patch(wg, 'M84,486 H940 V566 H84Z', '#141038', 0.16);                 // damp at the foot of the wall
  // side walls, their courses running to the vanishing point
  const k = (VP.x + 30) / (VP.x - 84);
  let courses = '';
  for (let y = 62; y < 520; y += 30) {
    const ye = (VP.y + (y - VP.y) * k).toFixed(1);
    courses += `M84,${y} L-30,${ye} M940,${y} L1054,${ye} `;
  }
  el('path', { d: 'M-30,-22 L84,46 V566 H-30Z M1054,-22 L940,46 V566 H1054Z', fill: K.brickDk }, wg);
  Ln(wg, courses, K.mortar, 2);
  patch(wg, 'M-30,-22 L84,46 V566 H-30Z M1054,-22 L940,46 V566 H1054Z', '#141038', 0.22);
  Ln(wg, 'M84,46 V566 M940,46 V566', INK, 2.5, { opacity: 0.5 });

  // the big pipe under the ceiling, with flanges and a slow drip
  const top = el('g', null, wall);
  R(top, -40, 58, 1104, 38, K.steel);
  patch(top, 'M-40,61 H1064 V70 H-40Z', K.steelLt);
  patch(top, 'M-40,84 H1064 V94 H-40Z', K.steelDk, 0.85);
  [150, 334, 690, 874].forEach(x => { R(top, x - 9, 52, 18, 50, K.steelDk, { rx: 4 }); patch(top, `M${x - 6},55 h5 v44 h-5Z`, K.steel); });
  [[334, 104, 0], [690, 104, -2.2]].forEach(([x, y, dl]) => {
    const drip = el('g', { class: 'rise', style: `--rise:64px;--t:3.6s;--dl:${dl}s` }, top);
    el('path', { d: `M${x},${y} q5,8 0,11 q-5,-3 0,-11Z`, fill: K.waterLt }, drip);
  });

  // basement window: bars and a sill
  el('path', { d: 'M102,104 H230 V174 H102Z M110,112 V166 H222 V112Z', fill: K.steelDk, 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, wall);
  Ln(wall, 'M138,112 V166 M166,112 V166 M194,112 V166', INK, 6); Ln(wall, 'M138,112 V166 M166,112 V166 M194,112 V166', K.steel, 2.5);
  R(wall, 96, 172, 140, 9, K.steel, { rx: 3, 'stroke-width': 2.5 });
  patch(wall, 'M118,116 l16,0 l-18,44 l-6,0 v-20Z', '#ffffff', 0.14);

  // poster of Coral, taped up
  const poster = G(wall, 104, 196);
  R(poster, 0, 0, 78, 100, K.cream, { rx: 4, 'stroke-width': 2.5 });
  el('rect', { x: 7, y: 7, width: 64, height: 64, fill: '#2f6fb0' }, poster);
  el('path', { d: 'M7,71 V58 q10,-8 18,0 t16,0 t16,0 t14,0 V71Z', fill: '#27a07a' }, poster);
  game.icon(poster, 'coral', 40, 40, 0.5);
  Ln(poster, 'M16,82 H62 M24,91 H54', '#b9b0d6', 3.5);
  el('rect', { x: -5, y: -5, width: 18, height: 10, fill: '#f2dc8a', opacity: 0.9, transform: 'rotate(-30 4 0)' }, poster);

  // fuse box with a lightning sign: the power is out
  Ln(wall, 'M356,120 V96 M372,120 V96', INK, 6); Ln(wall, 'M356,120 V96', K.yellow, 2.5); Ln(wall, 'M372,120 V96', K.red, 2.5);
  const fuse = G(wall, 326, 118);
  R(fuse, 0, 0, 62, 90, K.steel, { rx: 6, 'stroke-width': 2.5 });
  patch(fuse, 'M3,3 h56 v9 h-56Z', K.steelLt);
  patch(fuse, 'M46,12 h13 v75 h-13Z', K.steelDk, 0.6);
  P(fuse, 'M27,18 L46,50 H8Z', K.yellow, { 'stroke-width': 2.5 });
  Ln(fuse, 'M29,27 l-6,9 h8 l-6,9', INK, 2.5);
  R(fuse, 10, 60, 42, 20, K.steelDeep, { rx: 4, 'stroke-width': 2 });
  Ln(fuse, dots([[20, 70], [31, 70], [42, 70]]), '#6c7392', 7);

  // picture sign: Coral goes this way, to the sea grass
  const sign = G(wall, 566, 136);
  R(sign, 0, 0, 112, 60, K.cream, { rx: 9, 'stroke-width': 2.5 });
  game.icon(sign, 'coral', 24, 31, 0.3);
  P(sign, 'M44,31 h18 v-9 l15,9 l-15,9 v-9Z', K.red, { 'stroke-width': 2 });
  Ln(sign, 'M88,48 q-6,-16 0,-32 M96,48 q6,-14 2,-26 M103,48 q5,-10 3,-18', K.greenDk, 5);
  // stopped clock
  const clock = G(wall, 732, 150);
  C(clock, 0, 0, 25, K.cream, { 'stroke-width': 2.5 }); C(clock, 0, 0, 25, 'none', { stroke: K.steelDk, 'stroke-width': 4, class: 'ln' });
  Ln(clock, 'M0,0 V-15 M0,0 L-10,8', INK, 3.5); C(clock, 0, 0, 2.5, K.red, NO);
  // Mo's clipboard
  const clip = G(wall, 640, 256);
  R(clip, 0, 0, 34, 46, K.wood, { rx: 3, 'stroke-width': 2.5 });
  el('rect', { x: 4, y: 7, width: 26, height: 35, fill: K.cream }, clip);
  Ln(clip, 'M9,16 l3,3 l5,-6 M9,27 l3,3 l5,-6 M21,17 h6 M21,28 h6 M9,37 h18', '#8f86b8', 2);
  R(clip, 10, -4, 14, 9, K.steelLt, { rx: 2, 'stroke-width': 2 });
  // coiled hose under the porthole
  Ln(wall, `${circ(884, 482, 24)} ${circ(884, 482, 14)}`, INK, 9); Ln(wall, `${circ(884, 482, 24)} ${circ(884, 482, 14)}`, K.green, 5);
  R(wall, 876, 452, 16, 12, K.steelDk, { rx: 3, 'stroke-width': 2.5 });

  // steam pipe down the wall, with its valve
  Ln(wall, 'M268,96 V566', INK, 20, BUTT); Ln(wall, 'M268,96 V566', K.steel, 14, BUTT); Ln(wall, 'M263,96 V566', K.steelLt, 3, BUTT);
  [196, 388, 496].forEach(y => R(wall, 254, y, 28, 9, K.steelDk, { rx: 3, 'stroke-width': 2.5 }));
  const valve = el('g', null, wall);
  P(valve, 'M286,438 L304,428 V420 L286,426Z', K.brassDk);              // the little spout the steam comes from
  R(valve, 250, 418, 36, 48, K.brass, { rx: 8 });
  patch(valve, 'M253,421 h9 v42 h-9Z', '#f7d680');
  const valveTurn = el('g', { style: 'transform-origin:0px 0px' }, G(valve, 268, 442));
  Ln(valveTurn, circ(0, 0, 19), INK, 11); Ln(valveTurn, circ(0, 0, 19), K.green, 5.5);
  Ln(valveTurn, 'M-19,0 H19 M0,-19 V19', INK, 8); Ln(valveTurn, 'M-19,0 H19 M0,-19 V19', K.green, 3.5);
  C(valveTurn, 0, 0, 6, K.brass, { 'stroke-width': 2.5 });
  const wisp = el('g', { class: 'rise', style: '--rise:-46px;--t:5.5s' }, valve);
  el('circle', { cx: 308, cy: 416, r: 6, fill: '#ffffff', opacity: 0.5 }, wisp);
  const drip = el('g', { class: 'rise', style: '--rise:104px;--t:2.8s;--dl:-1s' }, valve);
  el('path', { d: 'M268,470 q5,8 0,11 q-5,-3 0,-11Z', fill: K.waterLt }, drip);
  parts.valve = valve;

  // glass pipe from Coral's tank to the board (always full of her water)
  const pipesG = el('g', null, wall);
  tube(pipesG, `M${TANK.x},${TANK.y - 54} V366 Q${TANK.x},348 ${TANK.x + 18},348 H${BX}`, true);
  [212, 296].forEach(x => R(pipesG, x, 333, 10, 30, K.steelDk, { rx: 3, 'stroke-width': 2.5 }));
  // and from the board, through the wheel valve, to the porthole
  const outPipe = tube(pipesG, `M${BX + 4 * S},${cellAt(3, 2).y} H${HOME.x - 30}`, false);

  // the board of glass pipes, four squares wide and three high
  const board = el('g', null, wall);
  R(board, BX - 12, BY - 12, 4 * S + 24, 3 * S + 24, K.steelDeep, { rx: 12 });
  patch(board, `M${BX - 8},${BY - 8} h${4 * S + 16} v6 h${-4 * S - 16}Z`, '#56618c');
  Ln(board, dots([[BX - 5, BY - 5], [BX + 4 * S + 5, BY - 5], [BX - 5, BY + 3 * S + 5], [BX + 4 * S + 5, BY + 3 * S + 5]]), K.steelLt, 5);
  R(board, BX - 16, 333, 12, 30, K.brass, { rx: 3, 'stroke-width': 2.5 });
  R(board, BX + 4 * S + 4, 405, 12, 30, K.brass, { rx: 3, 'stroke-width': 2.5 });
  const cells = {};
  const needles = [];
  for (let r = 0; r < PIPES.rows; r++) for (let c = 0; c < PIPES.cols; c++) {
    const key = `${c},${r}`;
    const cell = PIPES.cells[key];
    const { x, y } = cellAt(c, r);
    const sq = G(board, x, y);
    if (!cell) {
      // metal plate with rivets and a gauge whose needle points to zero
      R(sq, -33, -33, 66, 66, K.steel, { rx: 6, 'stroke-width': 2.5 });
      patch(sq, 'M-30,-30 h60 v7 h-60Z', K.steelLt);
      Ln(sq, dots([[-25, -25], [25, -25], [-25, 25], [25, 25]]), K.steelDeep, 5);
      C(sq, 0, 1, 17, K.cream, { 'stroke-width': 2.5 });
      Ln(sq, 'M-11,8 A14,14 0 1 1 11,8', (c + r) % 2 ? K.red : K.greenDk, 3, { 'stroke-dasharray': '3 5' });
      const needle = el('g', { style: 'transform-origin:0px 0px' }, G(sq, 0, 1));
      Ln(needle, 'M0,0 L-9,8', K.red, 3.5);
      needles.push(needle);
      continue;
    }
    R(sq, -33, -33, 66, 66, '#4b5786', { rx: 6, 'stroke-width': 2.5 });
    const turned = el('g', null, sq);
    const piece = el('g', null, turned);
    const t = tube(piece, SHAPE[cell.type], false);
    let empty = null;
    if (cell.slot) {
      // an empty square: the ghost of the piece that belongs here
      empty = el('g', null, turned);
      Ln(empty, SHAPE[cell.type], '#cfd6ee', 22, { ...BUTT, 'stroke-opacity': 0.22 });
      Ln(empty, SHAPE[cell.type], '#ffffff', 2.5, { ...BUTT, 'stroke-dasharray': '6 6', 'stroke-opacity': 0.8 });
    }
    cells[key] = { cell, turned, piece, empty, t };
  }
  parts['pipe-board'] = board;
  const steamFx = el('g', null, wall);

  // Coral, zooming through the pipes on her way home (only during the rescue)
  const traveller = el('g', { style: 'display:none' }, wall);
  el('circle', { cx: -14, cy: 8, r: 5, fill: '#ffffff', 'fill-opacity': 0.4, stroke: '#ffffff', 'stroke-width': 1.5 }, traveller);
  el('circle', { cx: -24, cy: -4, r: 3.5, fill: '#ffffff', 'fill-opacity': 0.4, stroke: '#ffffff', 'stroke-width': 1.5 }, traveller);
  drawCoral(el('g', { class: 'wobble', style: 'animation-iteration-count:infinite;animation-duration:.4s' }, traveller), 0, 2, 0.5);

  // the porthole: near sea grass, Coral when she is home, glass and a brass rim
  const port = el('g', null, wall);
  [[856, 430, 64, '#37b088'], [912, 432, 80, '#2f9d7a']].forEach(([x, y, h, col], i) => {
    const blade = el('g', { class: 'grass', style: `animation-delay:${-i * 1.7 - 0.6}s` }, port);
    el('path', { d: `M${x - 6},${y} q-10,${-h / 2} 4,${-h} q12,${h / 2} 8,${h}Z`, fill: col }, blade);
  });
  const coralHome = el('g', null, port);
  const homePop = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, coralHome);
  drawCoral(el('g', { class: 'bob', style: 'animation-duration:3s' }, homePop), HOME.x + 2, HOME.y + 4, 0.72);
  const homeFx = el('g', null, port);
  patch(port, `M${HOME.x + 30},${HOME.y - 52} A60,60 0 0 1 ${HOME.x + 30},${HOME.y + 52} A76,76 0 0 0 ${HOME.x + 30},${HOME.y - 52}Z`, '#0e3f73', 0.3);
  patch(port, 'M846,340 l14,0 l-20,44 l-10,0Z M866,334 l6,0 l-14,30 l-4,0Z', '#ffffff', 0.3);
  el('path', { d: `${circ(HOME.x, HOME.y, 74)} ${circ(HOME.x, HOME.y, HOME.r)}`, fill: K.brass, 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': 3 }, port);
  Ln(port, `M${HOME.x - 58},${HOME.y - 34} A67,67 0 0 1 ${HOME.x - 10},${HOME.y - 66}`, '#f7d680', 5);
  Ln(port, `M${HOME.x + 60},${HOME.y + 30} A67,67 0 0 1 ${HOME.x + 14},${HOME.y + 65}`, K.brassDk, 5);
  Ln(port, dots([0, 1, 2, 3, 4, 5, 6, 7].map(i => [HOME.x + 67 * Math.cos(i * Math.PI / 4 + 0.39), HOME.y + 67 * Math.sin(i * Math.PI / 4 + 0.39)].map(v => +v.toFixed(1)))), K.brassDk, 6);
  R(port, HOME.x - 46, 405, 12, 30, K.brassDk, { rx: 3, 'stroke-width': 2.5 });

  // pegboard of tools; the spanner hangs on its hook, and Mo's torch is switched on
  const peg = G(wall, 822, 112);
  R(peg, 0, 0, 112, 172, tex.peg, { rx: 6 });
  patch(peg, 'M3,3 h106 v7 h-106Z', '#e8c089');
  el('circle', { cx: 80, cy: 96, r: 40, fill: '#ffe9a0', opacity: 0.16 }, peg);
  el('circle', { cx: 80, cy: 96, r: 24, fill: '#ffe9a0', opacity: 0.2, class: 'flicker' }, peg);
  P(peg, 'M72,58 H88 V84 H72Z', K.yellow, { 'stroke-width': 2.5 });        // torch, lens down
  P(peg, 'M68,84 H92 L96,98 H64Z', K.yellowDk, { 'stroke-width': 2.5 });
  el('path', { d: 'M66,99 H94 L90,104 H70Z', fill: '#fff7c2', class: 'flicker' }, peg);
  Ln(peg, 'M80,58 V50', INK, 3);
  P(peg, 'M62,122 H98 V136 H86 V160 H76 V136 H62Z', K.steelLt, { 'stroke-width': 2.5 });   // hammer
  patch(peg, 'M77,137 h4 v22 h-4Z', K.wood);
  Ln(peg, 'M14,128 V160', INK, 8); Ln(peg, 'M14,128 V160', K.red, 4); Ln(peg, 'M14,112 V130', INK, 4);   // screwdriver
  el('path', { d: 'M27,26 V78 C20,80 17,88 18,102 L26,102 L26,92 Q32,86 38,92 L38,102 L46,102 C47,88 44,80 37,78 V26Z', fill: K.woodDk, opacity: 0.45 }, peg);   // the spanner's painted outline
  const spannerSwing = el('g', { style: 'transform-box:fill-box;transform-origin:50% 6%' }, G(peg, 32, 14));
  P(spannerSwing, 'M-5,12 V66 C-12,68 -15,76 -14,92 L-6,92 L-6,80 Q0,74 6,80 L6,92 L14,92 C15,76 12,68 5,66 V12Z', K.steelLt);
  C(spannerSwing, 0, 6, 11, K.steelLt);
  patch(spannerSwing, 'M1,18 h3 v48 h-3Z', K.steel);
  C(spannerSwing, 0, 6, 4.5, K.woodDk, { 'stroke-width': 2.5 });
  Ln(peg, 'M32,14 v8', INK, 4);
  parts.spanner = spannerSwing;

  // ------------------------------------------------------------ middle stage
  // metal grate floor running back to the wall
  el('path', { d: 'M84,516 H940 L1054,573.5 V800 H-30 V573.5Z' }, el('clipPath', { id: 'pr-floor' }, defs));
  const floor = el('g', { 'clip-path': 'url(#pr-floor)' }, mid);
  el('rect', { x: -30, y: 510, width: 1084, height: 300, fill: K.floor }, floor);
  el('rect', { x: -30, y: 510, width: 1084, height: 52, fill: '#5d7fc4', opacity: 0.3 }, floor);       // further back is bluer
  el('rect', { x: -30, y: 562, width: 1084, height: 30, fill: '#5d7fc4', opacity: 0.14 }, floor);
  el('ellipse', { cx: 512, cy: 606, rx: 270, ry: 62, fill: '#ffe9a0', opacity: 0.1 }, floor);          // pool of lamp light
  el('ellipse', { cx: 512, cy: 606, rx: 160, ry: 36, fill: '#ffe9a0', opacity: 0.1 }, floor);
  const kf = (800 - VP.y) / (516 - VP.y);
  let grid = '', fine = '';
  for (let i = -26; i <= 26; i++) {
    const d = `M${VP.x + i * 22},516 L${(VP.x + i * 22 * kf).toFixed(1)},800 `;
    if (i % 2) fine += d; else grid += d;
  }
  for (let j = 1; j <= 13; j++) {
    const y = (VP.y + 216 / (1 - j * 0.0425)).toFixed(1);
    if (j % 2) fine += `M-30,${y} H1054 `; else grid += `M-30,${y} H1054 `;
  }
  Ln(floor, fine, K.floorLn, 1.2, { opacity: 0.7 });
  Ln(floor, grid, K.floorLn, 3);
  Ln(floor, grid, K.floorLt, 1, { opacity: 0.55, transform: 'translate(2 2)' });
  const bolts = [];
  for (let j = 2; j <= 12; j += 2) {
    const y = VP.y + 216 / (1 - j * 0.0425);
    for (let i = -24; i <= 24; i += 2) bolts.push([+(VP.x + i * 22 * (y - VP.y) / 216 + 6).toFixed(1), +(y + 6).toFixed(1)]);
  }
  Ln(floor, dots(bolts.filter(([x]) => x > -30 && x < 1054)), K.floorLt, 4, { opacity: 0.8 });
  // yellow hazard stripes edging the floor
  P(floor, 'M84,516 H940 L1502.7,800 H1437.9 L941.6,533 H82.4 L-413.9,800 H-478.7Z', tex.hazard, { 'stroke-width': 2.5 });
  // rippling light from Coral's tank, scuffs and a patch of oil
  [[214, 606, 40], [246, 628, 54], [200, 646, 44], [88, 622, 36]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-6 ${w / 2},0 t${w / 2},0`, stroke: '#bff3ff', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.8}s` }, floor);
  });
  el('ellipse', { cx: 690, cy: 640, rx: 44, ry: 10, fill: '#141038', opacity: 0.22 }, floor);
  Ln(floor, 'M560,654 l30,-4 M300,662 l24,4 M800,628 l26,-6', '#1c2346', 3, { opacity: 0.4 });

  // the big pump: silent, every dial at zero
  const pump = el('g', null, mid);
  P(pump, 'M296,636 L332,582 H648 L684,636Z M320,627 L343,591 H637 L660,627Z', tex.hazard, { 'fill-rule': 'evenodd', 'stroke-width': 2.5 });
  shadow(pump, 490, 622, 176, 13);
  Ln(pump, 'M340,562 H308 Q296,562 296,574 V606', INK, 24, BUTT); Ln(pump, 'M340,562 H308 Q296,562 296,574 V606', K.steel, 18, BUTT);   // suction pipe into the floor
  Ln(pump, 'M303,560 H330', K.steelLt, 4);
  R(pump, 280, 602, 32, 10, K.steelDk, { rx: 3 });
  Ln(pump, 'M380,510 V468', INK, 32, BUTT); Ln(pump, 'M380,510 V468', K.steel, 26, BUTT); Ln(pump, 'M372,510 V468', K.steelLt, 5, BUTT);        // delivery pipe up to the board
  R(pump, 360, 462, 40, 11, K.steelDk, { rx: 3 });
  R(pump, 336, 604, 308, 18, K.steelDk, { rx: 4 });
  patch(pump, 'M339,606 h302 v5 h-302Z', K.steel);
  Ln(pump, dots([[350, 614], [630, 614], [490, 614]]), K.steelLt, 6);
  P(pump, 'M440,606 L452,584 H478 L490,606Z M540,606 L552,584 H578 L590,606Z', K.pumpDk);
  R(pump, 416, 494, 200, 96, K.pump, { rx: 20 });                                      // motor
  patch(pump, 'M434,498 h164 q10,1 13,12 h-190 q3,-11 13,-12Z', K.pumpLt);
  patch(pump, 'M419,562 h194 v8 q-2,17 -18,17 h-158 q-16,0 -18,-17Z', K.pumpDk, 0.85);
  Ln(pump, 'M554,502 V584 M568,500 V586 M582,500 V586 M596,502 V584', K.pumpDk, 3.5);
  R(pump, 610, 508, 20, 68, K.pumpDk, { rx: 6 });
  const warn = C(pump, 620, 542, 6, '#7a2630', { 'stroke-width': 2.5 });                            // warning light, out
  C(pump, 380, 550, 50, K.pump);                                                       // round pump casing
  patch(pump, 'M352,516 A44,44 0 0 1 404,512 A52,52 0 0 0 352,516Z', K.pumpLt);
  patch(pump, 'M420,580 A50,50 0 0 1 340,580 A62,62 0 0 0 420,580Z', K.pumpDk, 0.85);
  Ln(pump, dots([0, 1, 2, 3, 4, 5].map(i => [+(380 + 39 * Math.cos(i * Math.PI / 3)).toFixed(1), +(550 + 39 * Math.sin(i * Math.PI / 3)).toFixed(1)])), K.pumpDk, 7);
  C(pump, 380, 550, 20, K.steel);
  const hub = el('g', { style: 'transform-origin:380px 550px' }, pump);
  Ln(hub, 'M366,550 H394 M380,536 V564', K.steelDk, 4);
  C(pump, 380, 550, 7, K.steelDeep, { 'stroke-width': 2.5 });
  // dial plate on the motor
  R(pump, 442, 506, 100, 74, tex.rivet, { rx: 7 });
  const smallNeedles = [[524, 526], [524, 560]].map(([x, y]) => {
    C(pump, x, y, 12, K.cream, { 'stroke-width': 2.5 });
    return Ln(pump, `M${x},${y} l-6,6`, K.red, 3);
  });
  const dial = el('g', null, pump);
  C(dial, 478, 543, 29, K.cream);
  Ln(dial, 'M459,562 A27,27 0 1 1 497,562', K.steelDk, 4, { 'stroke-dasharray': '3 7.6' });
  Ln(dial, 'M501,532 A25,25 0 0 1 496,561', K.red, 4.5, BUTT);
  const needleSet = G(dial, 478, 543);
  const needleRun = el('g', null, needleSet);                // turned by sync when the pump is running
  const needle = el('g', { style: 'transform-origin:0px 0px' }, needleRun);
  Ln(needle, 'M0,0 L-15,15', K.red, 4.5); C(needle, 0, 0, 4.5, INK, NO);
  patch(dial, 'M462,524 l10,0 l-12,20 l-6,0Z', '#ffffff', 0.5);
  parts.dial = dial;

  // bucket catching the drip under the valve
  const bucket = el('g', null, mid);
  shadow(bucket, 268, 612, 30, 6);
  P(bucket, 'M246,572 H290 L285,612 H251Z', K.yellow);
  patch(bucket, 'M249,574 h9 l3,36 h-8Z', '#ffec9a');
  patch(bucket, 'M279,574 h8 l-4,36 h-7Z', K.yellowDk);
  E(bucket, 268, 572, 22, 5, '#3b6fb0');
  Ln(bucket, 'M246,574 C240,548 296,548 290,574', INK, 3);

  // Coral's holding tank: a round glass bowl on a stand
  const tank = el('g', null, mid);
  shadow(tank, 160, 598, 66, 10);
  P(tank, 'M124,594 L142,512 H178 L196,594Z', K.steel);
  patch(tank, 'M128,592 L145,514 h9 l-13,78Z', K.steelLt);
  patch(tank, 'M180,592 L170,514 h6 l17,78Z', K.steelDk, 0.8);
  R(tank, 112, 588, 96, 12, K.steelDk, { rx: 4 });
  R(tank, 124, 504, 72, 16, K.steelDk, { rx: 6 });
  const bowl = G(tank, TANK.x, TANK.y);
  el('circle', { r: TANK.r + 46, fill: '#bff3ff', opacity: 0.07 }, bowl);                 // her water glows a little
  el('circle', { r: TANK.r, fill: '#d9f3fb' }, bowl);
  el('path', { d: seg(TANK.r, -46), fill: '#8fe0f0' }, bowl);
  el('path', { d: seg(TANK.r, -6), fill: '#62c6e4' }, bowl);
  el('path', { d: seg(TANK.r, 34), fill: '#42aad4' }, bowl);
  el('path', { d: seg(TANK.r, 58), fill: '#e6cd8c' }, bowl);
  Ln(bowl, 'M-54,-46 q9,-6 18,0 t18,0 t18,0 t18,0 t18,0 t18,0', '#ffffff', 3, { opacity: 0.85 });
  // the plastic plant she clings to
  const plant = el('g', { class: 'grass', style: 'animation-duration:6s' }, bowl);
  Ln(plant, 'M-2,60 C-10,30 8,4 -2,-36', INK, 9); Ln(plant, 'M-2,60 C-10,30 8,4 -2,-36', '#8fe04a', 5);
  P(plant, 'M-4,34 C-26,30 -38,14 -40,-2 C-22,2 -10,14 -4,34Z', '#6fd03a', { 'stroke-width': 2.5 });
  P(plant, 'M2,10 C22,8 36,-8 38,-24 C20,-20 8,-8 2,10Z', '#8fe04a', { 'stroke-width': 2.5 });
  P(plant, 'M-2,-12 C-20,-18 -28,-32 -28,-46 C-14,-40 -4,-28 -2,-12Z', '#8fe04a', { 'stroke-width': 2.5 });
  P(plant, 'M-2,-34 C-2,-48 6,-54 14,-58 C14,-48 8,-40 -2,-34Z', '#ff7fa8', { 'stroke-width': 2.5 });
  const coralIn = el('g', null, bowl);
  const coralPop = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, coralIn);
  drawCoral(el('g', { class: 'bob', style: 'animation-duration:3.1s' }, coralPop), 8, 4, 0.9);
  const tankFx = el('g', null, bowl);
  bubbles(bowl, -44, 52, 80, 92, 3, 4);
  patch(bowl, 'M38,-61 A72,72 0 0 1 38,61 A92,92 0 0 0 38,-61Z', '#0e3f73', 0.22);
  patch(bowl, 'M-46,-34 l16,0 l-22,48 l-10,0 q0,-28 16,-48Z M-22,-42 l7,0 l-16,34 l-5,0Z', '#ffffff', 0.34);
  C(bowl, 0, 0, TANK.r, 'none');
  // brass lid where the glass pipe leaves, with a small battery lamp
  R(tank, 134, 364, 52, 18, K.brass, { rx: 6 });
  patch(tank, 'M137,367 h46 v5 h-46Z', '#f7d680');
  el('circle', { cx: 201, cy: 372, r: 15, fill: '#ffe9a0', opacity: 0.22, class: 'flicker' }, tank);
  R(tank, 194, 366, 14, 13, '#fff3b0', { rx: 5, 'stroke-width': 2.5 });
  parts.coral = tank;

  // Mo the engineer, behind the valve stand, both hands on the red hand wheel
  const moG = el('g', null, mid);
  drawMo(G(moG, WHEEL.x, 344, 0.9), 'wheel');
  parts.mo = moG;
  const stand = el('g', null, mid);
  shadow(stand, 732, 590, 78, 11);
  P(stand, 'M686,584 L693,428 Q732,404 771,428 L778,584Z', tex.rivet);
  patch(stand, 'M689,582 L696,430 l8,-5 l-4,157Z', K.steelLt, 0.8);
  patch(stand, 'M762,423 l9,5 l7,154 h-14Z', K.steelDk, 0.7);
  P(stand, 'M687,550 H777 L778,570 H686Z', tex.hazard, { 'stroke-width': 2.5 });
  R(stand, 676, 580, 112, 13, K.steelDk, { rx: 4 });
  C(stand, WHEEL.x, WHEEL.y, 27, K.steelDk);
  const wheelAt = G(mid, WHEEL.x, WHEEL.y);
  const glow = el('g', { class: 'pulse-loop' }, wheelAt);                          // "the water is ready" ring
  el('circle', { r: 84, fill: '#ffe36b', opacity: 0.24 }, glow);
  el('circle', { r: 84, fill: 'none', stroke: '#fff3a0', 'stroke-width': 7 }, glow);
  const strain = el('g', { style: 'transform-origin:0px 0px' }, wheelAt);
  const wheelSpin = el('g', { style: 'transform-origin:0px 0px' }, strain);
  const spokes = [0, 1, 2, 3, 4].map(i => `M0,0 L${(57 * Math.cos(i * 1.2566 - 1.5708)).toFixed(1)},${(57 * Math.sin(i * 1.2566 - 1.5708)).toFixed(1)}`).join(' ');
  Ln(wheelSpin, spokes, INK, 13); Ln(wheelSpin, spokes, K.red, 7);
  Ln(wheelSpin, circ(0, 0, 62), INK, 16); Ln(wheelSpin, circ(0, 0, 62), K.red, 10);
  Ln(wheelSpin, 'M-60,-26 A65.5,65.5 0 0 1 -14,-64', K.redLt, 3.5);
  Ln(wheelSpin, 'M61,24 A65.5,65.5 0 0 1 17,63', K.redDk, 3.5);
  C(wheelSpin, 0, 0, 16, K.red); C(wheelSpin, 0, 0, 6, K.yellow, { 'stroke-width': 2.5 });
  const mitts = el('g', null, strain);                                              // Mo's hands, gripping the rim
  C(mitts, -57, -37, 10.5, SKIN.tan[0]); C(mitts, 57, -37, 10.5, SKIN.tan[0]);
  parts.wheel = wheelAt;

  // Mo's toolbox and oil can
  const box = el('g', null, mid);
  shadow(box, 858, 618, 58, 8);
  P(box, 'M814,574 H898 L902,560 H818Z', '#4a6ab0');
  R(box, 812, 574, 88, 42, '#3d5a9a', { rx: 4 });
  patch(box, 'M815,577 h82 v7 h-82Z', '#5c7cc4');
  patch(box, 'M815,604 h82 v9 h-82Z', '#2c4a8a');
  R(box, 846, 588, 20, 10, K.brass, { rx: 3, 'stroke-width': 2.5 });
  Ln(box, 'M838,560 C838,540 874,540 874,560', INK, 8); Ln(box, 'M838,560 C838,540 874,540 874,560', K.steelLt, 3.5);
  P(box, 'M916,618 V600 L924,592 H934 L942,600 V618Z', K.red);
  Ln(box, 'M929,592 V582 L944,574', INK, 6); Ln(box, 'M929,592 V582 L944,574', K.steelLt, 2.5);

  // the caged work lamp hanging from the ceiling
  const lamp = el('g', { class: 'sway-s' }, mid);
  Ln(lamp, 'M512,-12 V98', INK, 6); Ln(lamp, 'M512,-12 V98', K.yellow, 2.5);
  el('circle', { cx: 512, cy: 140, r: 86, fill: '#ffe9a0', opacity: 0.09 }, lamp);
  el('circle', { cx: 512, cy: 140, r: 54, fill: '#ffe9a0', opacity: 0.16, class: 'flicker' }, lamp);
  P(lamp, 'M482,122 L494,98 H530 L542,122Z', K.steelDk);
  patch(lamp, 'M486,120 L496,101 h9 l-8,19Z', K.steel);
  P(lamp, 'M494,122 C486,160 538,160 530,122Z', '#fff3b0');
  el('ellipse', { cx: 512, cy: 137, rx: 8, ry: 11, fill: '#ffae3c', class: 'flicker' }, lamp);
  Ln(lamp, 'M490,122 C478,170 546,170 534,122 M512,122 V160 M488,140 H536', INK, 2.5);
  C(lamp, 512, 163, 4, K.steelDk, { 'stroke-width': 2.5 });

  // ----------------------------------------------------------------- foreground
  // fat pipes close to us at both edges, a striped post and a hanging chain
  [[-30, 16], [996, 996]].forEach(([x, lx]) => {
    el('rect', { x, y: -10, width: 58, height: 800, fill: '#1f1733' }, fg);
    el('rect', { x: lx, y: -10, width: 12, height: 800, fill: '#35284f' }, fg);
  });
  [[-30, 204], [-30, 470], [986, 300], [986, 560]].forEach(([x, y]) => {
    el('rect', { x, y, width: 68, height: 28, rx: 5, fill: '#2b2145' }, fg);
    el('rect', { x, y, width: 68, height: 7, rx: 3, fill: '#40325f' }, fg);
  });
  const post = el('g', null, fg);
  shadow(post, 58, 672, 30, 6);
  P(post, 'M44,668 V596 H72 V668Z', tex.hazard);
  P(post, 'M40,596 C40,576 76,576 76,596Z', K.yellow);
  patch(post, 'M46,592 C48,582 56,580 60,580 C54,584 52,588 52,592Z', '#ffec9a');
  P(post, 'M34,664 H82 L86,678 H30Z', K.steelDk);
  const chain = el('g', { class: 'sway', style: 'animation-duration:7s' }, fg);
  Ln(chain, 'M972,-10 V118', INK, 6, { 'stroke-dasharray': '2 9' });
  Ln(chain, circ(972, 130, 10), INK, 9); Ln(chain, circ(972, 130, 10), K.steelLt, 4);

  // ------------------------------------------------------------ small motions
  const riseBubble = (parent, x, y, r, rise, delay = 0) => {
    const b = el('circle', { cx: x, cy: y, r, fill: '#ffffff', 'fill-opacity': 0.3, stroke: '#ffffff', 'stroke-width': 2, opacity: 0 }, parent);
    return tween(b, [{ transform: 'translateY(0px)', opacity: 1 }, { transform: `translateY(${-rise}px)`, opacity: 0 }], { duration: 900, delay, easing: 'ease-out' }).then(() => b.remove());
  };
  const swing = (node, deg, ms) => tween(node, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${-deg * 0.7}deg)` }, { transform: `rotate(${deg * 0.4}deg)` }, { transform: `rotate(${-deg * 0.15}deg)` }, { transform: 'rotate(0deg)' }], { duration: ms, fill: 'none' });
  const pop = (node, ms = 420) => tween(node, [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: ms, fill: 'none', easing: 'ease-out' });
  const puff = (x, y, dx, dy, r, delay) => {
    const p = el('g', { style: 'transform-box:fill-box;transform-origin:center', opacity: 0 }, steamFx);
    el('circle', { cx: x, cy: y, r, fill: '#ffffff' }, p);
    tween(p, [{ transform: 'translate(0px,0px) scale(0.4)', opacity: 0.95 }, { transform: `translate(${dx * 0.6}px,${dy * 0.6}px) scale(1.2)`, opacity: 0.8, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(1.9)`, opacity: 0 }], { duration: 950, delay, easing: 'ease-out' }).then(() => p.remove());
  };

  // where Coral travels: up out of her tank, through the solved pipes, on to the porthole
  const route = [[TANK.x, TANK.y - 60], [TANK.x, 348], ...PIPES.path.map(key => { const [c, r] = key.split(',').map(Number); const p = cellAt(c, r); return [p.x, p.y]; }), [HOME.x - 34, cellAt(3, 2).y], [HOME.x + 2, HOME.y + 4]];
  let rescuing = false;

  return {
    parts,
    destroy() {},
    sync(s) {
      const p = s.puzzles.pipes;
      const home = s.rescued.includes('coral');
      const { wet, done } = flow(p);
      for (const key in cells) {
        const { cell, turned, piece, empty, t } = cells[key];
        const fitted = !cell.slot || !!p.fitted[cell.slot];
        turned.setAttribute('transform', `rotate(${(p.rot[key] || 0) * 90})`);
        piece.style.display = fitted ? '' : 'none';
        if (empty) empty.style.display = fitted ? 'none' : '';
        setWet(t, wet.includes(key));
      }
      setWet(outPipe, done);
      glow.style.display = s.flags.pipesDone && !home && !rescuing ? '' : 'none';
      if (!rescuing) {
        coralIn.style.display = home ? 'none' : '';
        coralHome.style.display = home ? '' : 'none';
      }
      // when the power is back the pump runs again: needles up, shaft turning, light green
      hub.classList.toggle('crank', !!s.ended);
      warn.setAttribute('fill', s.ended ? '#6fe07a' : '#7a2630');
      const run = s.ended ? 150 : 0;
      needleRun.setAttribute('transform', `rotate(${run})`);
      smallNeedles.forEach((n, i) => n.setAttribute('transform', `rotate(${run ? 120 + i * 40 : 0} 524 ${526 + i * 34})`));
    },
    react: {
      // a dial needle spins and settles
      dial: async () => {
        tween(needle, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(560deg)', offset: 0.55 }, { transform: 'rotate(338deg)', offset: 0.75 }, { transform: 'rotate(368deg)', offset: 0.9 }, { transform: 'rotate(360deg)' }], { duration: 1100, fill: 'none', easing: 'ease-out' });
        await wait(450);
      },
      // the valve turns and lets out a puff of steam
      valve: async () => {
        tween(valveTurn, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(100deg)', offset: 0.35 }, { transform: 'rotate(100deg)', offset: 0.6 }, { transform: 'rotate(0deg)' }], { duration: 900, fill: 'none' });
        [[14, -34, 9, 0], [34, -52, 12, 90], [6, -68, 10, 180], [42, -86, 14, 270], [18, -102, 11, 380]].forEach(([dx, dy, r, dl]) => puff(308, 420, dx, dy, r, dl));
        await wait(400);
      },
      spanner: async () => { swing(spannerSwing, 26, 1500); await wait(400); },
      // Coral changes colour (or, once she is home, her old tank just bubbles)
      coral: async () => {
        if (game.isHome('coral')) {
          [0, 1, 2, 3].forEach(i => riseBubble(tankFx, -30 + i * 20, 40 - (i % 2) * 18, 5 + (i % 3) * 2, 70 + i * 8, i * 70));
        } else {
          skin = (skin + 1) % CORAL_SKINS.length;
          paintCoral();
          pop(coralPop);
          riseBubble(tankFx, -22, -4, 6, 40); riseBubble(tankFx, 34, 10, 4, 46, 80);
        }
        await wait(300);
      },
      // the needles on the board twitch and the water glints
      'pipe-board': async () => {
        needles.forEach((n, i) => tween(n, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(70deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(0deg)' }], { duration: 600, delay: i * 50, fill: 'none' }));
        if (game.isHome('coral')) { pop(homePop); riseBubble(homeFx, HOME.x - 22, HOME.y + 10, 5, 50); }
        await wait(350);
      },
      // not ready yet: Mo strains, the wheel will not turn
      wheel: async () => {
        tween(strain, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(0deg)' }], { duration: 620, fill: 'none' });
        tween(moG, [{ transform: 'translate(0px,0px)' }, { transform: 'translate(4px,3px)' }, { transform: 'translate(-1px,0px)' }, { transform: 'translate(3px,2px)' }, { transform: 'translate(0px,0px)' }], { duration: 620, fill: 'none' });
        await wait(480);
      },
      mo: () => wait(0),
      // Mo spins the wheel and Coral whooshes through the glass pipes into her home tank
      rescue: async () => {
        rescuing = true;
        glow.style.display = 'none';
        tween(wheelSpin, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(1440deg)' }], { duration: 3000, fill: 'none', easing: 'cubic-bezier(.35,0,.25,1)' });
        tween(mitts, [{ transform: 'translateY(0px)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(0px)' }], { duration: 300, iterations: 9, fill: 'none' });
        tween(moG, [{ transform: 'translateY(0px)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0px)' }], { duration: 300, iterations: 9, fill: 'none' });
        await wait(350);
        // she lets go of the plant and is drawn up into the pipe
        [0, 1, 2].forEach(i => riseBubble(tankFx, -16 + i * 16, -10, 5, 50, i * 60));
        await tween(coralPop, [{ transform: 'translate(0px,0px) scale(1)' }, { transform: 'translate(-8px,-56px) scale(0.45)' }], { duration: 330, easing: 'ease-in' });
        coralIn.style.display = 'none';
        coralPop.getAnimations?.().forEach(a => a.cancel());
        let total = 0;
        const along = route.map((pt, i) => (total += i ? Math.hypot(pt[0] - route[i - 1][0], pt[1] - route[i - 1][1]) : 0));
        traveller.style.display = '';
        const trip = await tween(traveller, route.map(([x, y], i) => ({ transform: `translate(${x}px,${y}px)`, offset: along[i] / total })), { duration: 2000, easing: 'cubic-bezier(.4,0,.6,1)' });
        traveller.style.display = 'none';
        trip?.cancel?.();
        // home: a happy pop among the sea grass
        coralHome.style.display = '';
        pop(homePop, 500);
        [0, 1, 2, 3, 4].forEach(i => riseBubble(homeFx, HOME.x - 30 + i * 15, HOME.y + 20 - (i % 2) * 22, 4 + (i % 3) * 2, 44 + i * 6, i * 50));
        await wait(600);
        rescuing = false;
      },
    },
  };
}
