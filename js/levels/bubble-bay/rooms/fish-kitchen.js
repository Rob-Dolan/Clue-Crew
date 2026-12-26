// Fish Kitchen: Inky's holding tank, the Lunch Card, the cool box and the blue bowl (puzzle 2).
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, Far, NO, patch, bandsV, shadow, glints, water, bubbles, pattern, dither, planks, rivets } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { FOODS, RECIPE, AVAILABLE, food } from '../puzzles.js';

const ID = 'fish-kitchen';
const H = T.hints[ID];

// inside the open cool box: 6 shrimp among ice cubes and a lemon, in two rows on the ice
const BOX_ITEMS = [
  ['shrimp-0', 347, 514, 64], ['shrimp-1', 411, 514, 64], ['ice', 475, 514, 64], ['shrimp-2', 539, 514, 64],
  ['lemon', 339, 578, 66], ['shrimp-3', 407, 578, 66], ['shrimp-4', 475, 578, 66], ['shrimp-5', 543, 578, 66],
];

const coolItems = BOX_ITEMS.map(([id, x, y, w]) => {
  const shrimp = id.startsWith('shrimp');
  return {
    id, box: [x, y, w, 64], label: shrimp ? 'shrimp' : id,
    fun: !shrimp, sound: 'squeak',
    show: s => !!s.flags.coolOpen && !(shrimp && s.flags['took-' + id]),
    tap: g => {
      if (!shrimp) return g.react(id);          // the ice and the lemon only wobble
      g.flags['took-' + id] = true;
      g.give('shrimp', id);
    },
  };
});

const LIGHTS = [
  { x: 718, y: 400, r: 250 },                // battery lantern on the counter
  { x: 155, y: 336, r: 150, a: 0.6 },        // Inky's tank
  { x: 520, y: 180, r: 92, a: 0.45 },        // the glow shell in Inky's den
];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#8a5a3c',

  // the open cool box catches a little of the lantern light, so the shrimp can be seen
  lights: s => (s.flags.coolOpen ? [...LIGHTS, { x: 470, y: 566, rx: 190, ry: 96, a: 0.7 }] : LIGHTS),

  objects: [
    {
      id: 'inky', label: 'Inky\n(grey and grumpy)', box: [52, 222, 206, 202], mouth: [200, 306],
      show: s => !s.rescued.includes('inky'),
      // He peeks out with a thought bubble: an empty bowl and a question mark.
      tap: async g => {
        g.think('inky', b => { g.icon(b, 'bowl', -26, 4, 0.8); g.icon(b, 'qmark', 38, 0, 0.7); });
        await g.react('inky');
      },
    },
    {
      id: 'den', box: [454, 114, 132, 132], fun: true, sound: 'boing',
      label: s => s.rescued.includes('inky') ? 'den window\nInky is home' : 'den window',
      tap: g => g.react('den', 'pop'),
    },
    { id: 'jar', label: 'jar', box: [294, 204, 82, 94], fun: true, sound: 'squeak', tap: g => g.react('jar') },
    { id: 'ladles', label: 'ladles', box: [618, 146, 142, 98], fun: true, sound: 'twinkle', tap: g => g.react('ladles', 'wobble', 900) },
    { id: 'tap', label: 'tap', box: [414, 340, 92, 92], fun: true, sound: 'splash', tap: g => g.react('tap') },
    { id: 'lantern', label: 'lantern', box: [680, 336, 78, 116], fun: true, sound: 'twinkle', tap: g => { g.light.flash(); return g.react('lantern'); } },
    {
      id: 'bowl', label: 'blue bowl', box: [550, 384, 124, 72],
      tap: g => g.isHome('inky') ? g.react('bowl') : g.openCloseup('bowl'),
      use: Object.fromEntries(FOODS.map(k => [k, g => { if (!g.isHome('inky')) g.openCloseup('bowl'); }])),
    },
    {
      id: 'clipboard', label: 'clipboard', box: [892, 234, 98, 176],
      show: s => !!s.flags.apronMoved,
      tap: async g => {
        const isNew = g.addNote('lunch-card');
        if (isNew) g.find('clipboard');
        await g.showCard('lunch-card');
        if (isNew) g.hud.pulse('notebook');
      },
    },
    {
      id: 'apron', label: 'apron', box: s => s.flags.apronMoved ? [790, 236, 92, 206] : [860, 222, 112, 250],
      fun: false,
      // The apron slides along its rail and uncovers the clipboard.
      tap: g => {
        if (g.flags.apronMoved) return g.react('apron');
        g.set('apronMoved');
        return g.react('apron-slide');
      },
    },
    {
      id: 'cool-box', label: 'cool box', box: [324, 508, 302, 146],
      show: s => !s.flags.coolOpen,
      // The lid lifts with a puff of frost.
      tap: g => { g.set('coolOpen'); return g.react('cool-box'); },
    },
    ...coolItems,
  ],

  hint(s) {
    if (s.rescued.includes('inky')) return null;
    if (!s.notebook.includes('lunch-card')) {
      return { id: 'card', nudge: H.card[0], clear: H.card[1], sparkle: s.flags.apronMoved ? 'clipboard' : 'apron' };
    }
    // first food still short, counting pieces in the bowl as well as the bag
    const short = ['shrimp', 'fish', 'seaweed'].find(k => food(s, k) < RECIPE[k]);
    if (short) {
      const sparkle = short === 'shrimp' ? (s.flags.coolOpen ? coolItems.filter(o => o.show(s) && !o.fun).map(o => o.id) : 'cool-box') : 'map';
      return { id: 'food-' + short, nudge: H.foodNudge, clear: H[short], sparkle };
    }
    return { id: 'cook', nudge: H.cook[0], clear: H.cook[1], sparkle: 'bowl' };
  },

  // Inky turns bright orange, eats, unscrews the lid and zooms down the tube slide to his den.
  async rescueAnim(g) {
    await g.react('rescue');
  },

  AVAILABLE,

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (470, 300): we stand in the doorway,
// a little to the left, so the right wall (apron and clipboard) shows well.
// ============================================================================

const K = {
  wall: '#f2b950', wallLt: '#f9d57c', wallDk: '#d9963a', wallDeep: '#b3742c',
  tile: '#37a6a0', tileLt: '#6fd0c4', tileDk: '#27807f', tileDeep: '#1d6166',
  floor: '#cf6b42', floorDk: '#b25432', floorLt: '#e89468',
  steel: '#9db0cb', steelLt: '#d5e0ee', steelDk: '#6b7c9a', steelDeep: '#48557a',
  wood: '#a8683a', woodLt: '#d09458', woodDk: '#784627',
  clay: '#cf6a3e', clayLt: '#ea9566', clayDk: '#a04a2c',
  water1: '#8fe3ee', water2: '#58c3e2', water3: '#2f9ad0', waterDeep: '#1c5fa6',
  white: '#fbf8ee', whiteDk: '#cfd8e8',
  red: '#e9483f', redDk: '#b3303a', blue: '#4f8fe8', blueDk: '#2c5fb5', blueLt: '#86b6f5',
  gold: '#ffd23f', cream: '#fff3d2', night: '#2a3162', glass: '#d3f1f5',
};

const VP = { x: 470, y: 300 };

// Side walls run to the vanishing point. A shape on a side wall is written with each
// height as the y it has at the wall's reference column; the mapper puts it in perspective.
const mapper = ref => d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, v) => `${x},${(VP.y + (v - VP.y) * (x - VP.x) / (ref - VP.x)).toFixed(1)}`);
const lc = mapper(130);    // left wall, heights as at its back corner
const rc = mapper(770);    // right wall, heights as at its back corner
const rp = mapper(916);    // right wall, heights as at x = 916, where the apron hangs
/** A scale about the vanishing point: sliding something along a side wall. */
const about = k => `translate(${VP.x}px,${VP.y}px) scale(${k}) translate(${-VP.x}px,${-VP.y}px)`;
const APRON_K = 0.82;      // the apron slid along its rail toward the back of the room
const LID_OFF = 'translate(74 8) rotate(18 155 235)';   // the screw lid, lying askew on the tank

// the tube slide, from the funnel over the tank to the wall beside the den window
const TUBE = 'M155,200 V170 C155,122 190,104 228,112 C300,128 330,178 432,178';
const cubic = (a, b, c, d, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); };
function tubeFrames() {
  const pts = [[155, 206], [155, 170]];
  for (let i = 1; i <= 5; i++) pts.push(cubic([155, 170], [155, 122], [190, 104], [228, 112], i / 5));
  for (let i = 1; i <= 8; i++) pts.push(cubic([228, 112], [300, 128], [330, 178], [432, 178], i / 8));
  let total = 0;
  const at = pts.map((p, i) => (total += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  return pts.map((p, i) => ({ transform: `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`, offset: at[i] / total }));
}

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const wall = game.depth('back-wall', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  const parts = {};
  let animating = false;      // true while the rescue animation owns Inky, the lid and the den
  const pivot = at => ({ style: `transform-box:fill-box;transform-origin:${at}` });
  const loop = (node, frames, ms) => { if (node.animate) node.animate(frames, { duration: ms, iterations: Infinity, easing: 'ease-in-out' }); };
  const still = (...nodes) => nodes.forEach(n => n.getAnimations?.().forEach(a => a.cancel()));

  const tex = {
    tile: pattern(defs, 'fk-tile', 28, 28, p => {
      el('rect', { width: 28, height: 28, fill: K.tile }, p);
      el('path', { d: 'M0,0 H28 M0,0 V28', stroke: K.tileDk, 'stroke-width': 2, fill: 'none' }, p);
      el('rect', { x: 4, y: 4, width: 9, height: 3, fill: K.tileLt, opacity: 0.7 }, p);
    }),
    wood: planks(defs, 'fk-wood', K.wood, K.woodDk, 30, 64),
    rivet: rivets(defs, 'fk-rivet', K.steel, K.steelDk, 22),
    dither: dither(defs, 'fk-dither', K.wall, K.wallDk, 4),
  };

  // Inky, Toy style like the icons: one drawing, grey and grumpy or orange and happy
  const octo = (g, col, dk, lt, happy) => {
    if (happy) [[-24, 22], [-9, 27], [9, 27], [24, 22]].forEach(([x, y]) => E(g, x, y, 8.5, 12, dk));
    P(g, 'M-35,0 C-35,-46 35,-46 35,0 C35,18 20,25 0,25 C-20,25 -35,18 -35,0Z', col);
    patch(g, 'M-24,-18 C-16,-34 4,-36 14,-32 C0,-32 -14,-28 -24,-18Z', lt);
    patch(g, 'M33,-4 C33,16 20,24 0,24 C-6,24 -12,23 -18,21 C6,20 24,10 26,-4Z', dk, 0.5);
    if (happy) for (const x of [-24, 24]) el('ellipse', { cx: x, cy: 6, rx: 6.5, ry: 4.5, fill: '#ff8f85', opacity: 0.65 }, g);
    const eyes = el('g', { class: 'blink' }, g);
    for (const x of [-13, 13]) { E(eyes, x, -6, 4.6, 6.6, INK, NO); C(eyes, x + 1.4, -8.8, 1.85, '#fff', NO); }
    if (happy) Ln(g, 'M-6,8 Q0,14 6,8', INK, 2.8);
    else { Ln(g, 'M-21,-17 L-8,-13 M21,-17 L8,-13', INK, 3); Ln(g, 'M-6,12 Q0,7 6,12', INK, 2.8); }
  };

  // ------------------------------------------------ far background: Inky's den
  water(far, 430, 96, 180, 170, K.water1, K.waterDeep, 4);
  el('path', { d: 'M430,266 V228 C462,216 492,228 524,222 C556,216 584,226 610,220 V266Z', fill: '#e2cd86' }, far);
  Far(far, 'M522,230 C516,196 534,176 556,176 C580,176 592,198 588,230Z', '#7d72b4');
  patch(far, 'M528,214 C528,196 540,184 556,182 C544,190 538,200 538,214Z', '#a297d6');
  el('path', { d: 'M542,230 C540,208 548,198 558,198 C568,198 576,208 574,230Z', fill: '#2d2757' }, far);
  [[480, 232, 48, '#2f9d7a', 0], [492, 234, 30, '#37b088', -2]].forEach(([x, y, h, col, dl]) => {
    const blade = el('g', { class: 'grass', style: `animation-delay:${dl}s` }, far);
    el('path', { d: `M${x - 5},${y} q-8,${-h / 2} 3,${-h} q10,${h / 2} 7,${h}Z`, fill: col }, blade);
  });
  // the glow shell: a night light, so the den shows in the power cut
  const shell = el('g', pivot('50% 50%'), far);
  el('circle', { cx: 548, cy: 150, r: 17, fill: '#fff3a0', opacity: 0.3, class: 'flicker' }, shell);
  Far(shell, 'M548,139 l3.4,7 7.6,1 -5.6,5.2 1.6,7.6 -7,-3.8 -7,3.8 1.6,-7.6 -5.6,-5.2 7.6,-1Z', '#ffe45c');
  el('ellipse', { cx: 471, cy: 176, rx: 7, ry: 21, fill: '#20305c', stroke: K.steelDk, 'stroke-width': 3 }, far);   // where the tube slide comes out
  bubbles(far, 484, 240, 70, 100, 3, 4);
  const denFx = el('g', null, far);
  const denPos = G(far, 506, 196, 0.82);
  const denIn = el('g', pivot('50% 50%'), denPos);
  const denBob = el('g', { class: 'bob', style: 'animation-duration:3s' }, denIn);
  const waveArm = el('g', pivot('0% 100%'), denBob);
  Ln(waveArm, 'M28,4 C40,-2 46,-14 40,-28', INK, 13); Ln(waveArm, 'M28,4 C40,-2 46,-14 40,-28', '#e86a1c', 7.5);
  game.icon(denBob, 'inky', 0, 0, 1);

  // ------------------------------------------------------------------ walls
  // back wall, with the round den window cut out of it
  el('path', { d: 'M-40,-20 H1064 V560 H-40Z M582,180 a62,62 0 1,0 -124,0 a62,62 0 1,0 124,0Z', fill: K.wall, 'fill-rule': 'evenodd' }, wall);
  el('rect', { x: 130, y: -20, width: 640, height: 86, fill: K.wallDk }, wall);
  el('rect', { x: 130, y: 66, width: 640, height: 12, fill: tex.dither }, wall);
  // side walls, darker, running to the vanishing point
  el('path', { d: 'M-40,-20 H130 V536 L-40,650Z', fill: K.wallDeep }, wall);
  el('path', { d: 'M770,-20 H1064 V760 L770,536Z', fill: K.wallDk }, wall);
  // teal tiles from the counter line down
  el('rect', { x: 130, y: 268, width: 640, height: 270, fill: tex.tile }, wall);
  el('path', { d: lc('M130,268 L-40,268 L-40,540 L130,540Z'), fill: K.tileDeep }, wall);
  el('path', { d: rc('M770,268 L1064,268 L1064,540 L770,540Z'), fill: K.tileDk }, wall);
  Ln(wall, rc('M770,310 L1064,310 M770,352 L1064,352 M770,394 L1064,394 M770,436 L1064,436 M770,478 L1064,478 M806,268 L806,520 M848,268 L848,520 M898,268 L898,520 M956,268 L956,520 M1022,268 L1022,520'), K.tileDeep, 2, { opacity: 0.7 });
  Ln(wall, lc('M130,352 L-40,352 M130,436 L-40,436 M86,268 L86,520 M34,268 L34,520'), '#134a50', 2, { opacity: 0.7 });
  const trim = `${lc('M-40,268 L130,268')} H770 ${rc('L1064,268')}`;
  Ln(wall, trim, INK, 9); Ln(wall, trim, K.cream, 4);
  Ln(wall, 'M130,-20 V520 M770,-20 V520', K.wallDeep, 3, { opacity: 0.6 });
  Ln(wall, 'M300,150 l14,-6 l8,6 M420,110 l-10,8 M604,236 l12,-4 M700,262 l-12,-3 l-6,4 M250,246 l10,4 M196,236 l-8,6', K.wallDk, 3, { opacity: 0.8 });
  patch(wall, 'M130,244 H770 V256 H130Z', K.wallLt, 0.55);

  // the round den window: a steel porthole
  el('circle', { cx: 520, cy: 180, r: 63, fill: 'none', stroke: INK, 'stroke-width': 16 }, wall);
  el('circle', { cx: 520, cy: 180, r: 63, fill: 'none', stroke: K.steel, 'stroke-width': 10 }, wall);
  Ln(wall, 'M462,162 A61,61 0 0 1 538,122', K.steelLt, 4);
  Ln(wall, 'M475.5,135.5 h0.01 M564.5,135.5 h0.01 M475.5,224.5 h0.01 M564.5,224.5 h0.01', K.steelDeep, 6);
  patch(wall, 'M488,144 l16,-9 l-24,52 l-10,-3Z', '#ffffff', 0.22);
  const plate = G(wall, 520, 262);
  R(plate, -30, -13, 60, 26, K.gold, { rx: 6 });
  game.icon(plate, 'inky', 0, 0, 0.3);

  // left shelf: the jar with the rattling lid, and a bucket
  el('rect', { x: 284, y: 306, width: 142, height: 10, fill: '#141038', opacity: 0.18 }, wall);
  P(wall, 'M290,304 V322 L306,304Z M416,304 V322 L400,304Z', K.woodDk);
  P(wall, 'M276,294 H430 V306 H276Z', K.woodLt);
  patch(wall, 'M278,296 h150 v4 h-150Z', '#eab87c');
  P(wall, 'M384,262 H424 L419,294 H389Z', K.blue);
  patch(wall, 'M388,266 h8 l3,26 h-7Z', K.blueLt);
  Ln(wall, 'M386,264 C386,238 422,238 422,264', INK, 3);
  const jar = el('g', pivot('50% 100%'), wall);
  R(jar, 304, 224, 60, 70, '#e6f7f4', { rx: 12 });
  [[318, 280, '#ff7fa8'], [335, 283, K.gold], [351, 279, '#6fd3f2'], [326, 265, '#8fd46a'], [344, 267, '#ff8a6b'], [335, 250, '#b06cf0']].forEach(([x, y, c]) => C(jar, x, y, 8.5, c, { 'stroke-width': 2 }));
  patch(jar, 'M310,234 h7 v50 h-7Z', '#ffffff', 0.6);
  const jarLid = el('g', pivot('50% 100%'), jar);
  C(jarLid, 334, 208, 6, K.redDk);
  R(jarLid, 299, 211, 70, 16, K.red, { rx: 5 });
  patch(jarLid, 'M303,214 h62 v4 h-62Z', '#ff8a7c');
  parts.jar = jar;
  // wash-your-hands picture sign
  R(wall, 300, 336, 54, 54, K.cream, { rx: 9 });
  P(wall, 'M327,345 q15,19 0,32 q-15,-13 0,-32Z', '#4fb6f0', { 'stroke-width': 2 });
  Ln(wall, 'M312,352 h0.01 M342,376 h0.01 M310,372 h0.01', '#9fdcf2', 7);

  // tea towel and clock
  Ln(wall, 'M590,280 v8', INK, 6);
  P(wall, 'M572,288 H608 V352 Q590,360 572,352Z', K.cream);
  Ln(wall, 'M574,300 H606 M574,340 H606', K.red, 4);
  C(wall, 662, 292, 21, K.cream); C(wall, 662, 292, 21, 'none', { stroke: K.red, 'stroke-width': 4, class: 'ln' });
  Ln(wall, 'M662,292 V279 M662,292 L671,298', INK, 3.5);

  // right shelf of buckets and jars, and the rail of hanging ladles
  P(wall, 'M620,140 V156 L634,140Z M752,140 V156 L738,140Z', K.woodDk);
  P(wall, 'M606,128 H766 V140 H606Z', K.woodLt);
  patch(wall, 'M608,130 h156 v4 h-156Z', '#eab87c');
  P(wall, 'M642,92 H684 L679,128 H647Z', K.tile);
  patch(wall, 'M646,96 h8 l3,30 h-7Z', K.tileLt);
  Ln(wall, 'M644,94 C644,70 682,70 682,94', INK, 3);
  R(wall, 692, 96, 30, 32, '#e6f7f4', { rx: 7 });
  patch(wall, 'M695,108 h24 v17 h-24Z', '#8fd46a');
  R(wall, 690, 88, 34, 10, K.gold, { rx: 4 });
  P(wall, 'M730,118 H762 C762,126 754,128 746,128 C738,128 730,126 730,118Z M728,108 H764 C764,116 756,118 746,118 C736,118 728,116 728,108Z', K.cream);
  Ln(wall, 'M622,152 H758', INK, 8); Ln(wall, 'M622,152 H758', K.steel, 4);
  const ladles = [];
  const hang = (x, dl, draw) => {
    const g = el('g', { class: 'sway-s', style: `animation-delay:${dl}s` }, wall);
    Ln(g, `M${x},152 V${x === 690 ? 204 : 214}`, INK, 7.5); Ln(g, `M${x},156 V${x === 690 ? 204 : 214}`, K.steelLt, 3.5);
    draw(g);
    ladles.push(g);
  };
  hang(644, 0, g => { C(g, 644, 224, 13, K.steel); patch(g, 'M635,220 q4,-8 12,-7 q-7,2 -9,9Z', K.steelLt); });
  hang(690, -2.4, g => { R(g, 679, 202, 22, 34, K.steel, { rx: 5 }); Ln(g, 'M686,210 V228 M694,210 V228', INK, 2.5); });
  hang(736, -4.6, g => { E(g, 736, 224, 10, 15, K.steelLt); patch(g, 'M740,212 q6,10 0,24 q2,-12 0,-24Z', K.steelDk, 0.7); });
  parts.ladles = ladles[1];

  // right wall: a storm window, a feeding poster, the apron rail, the clipboard and the apron
  P(wall, rp('M798,92 L868,92 L868,208 L798,208Z'), K.woodDk);
  patch(wall, rp('M806,102 L860,102 L860,198 L806,198Z'), K.night);
  patch(wall, rp('M806,102 L860,102 L860,128 L806,134Z'), '#3d4a86');
  [0, 1, 2].forEach(i => {
    const drop = el('g', { class: 'rise', style: `--rise:34px;--t:${1.3 + i * 0.3}s;--dl:${-i * 0.5}s` }, wall);
    Ln(drop, `M${816 + i * 17},${158 - i * 5} v12`, '#cfe6ff', 2.5);
  });
  Ln(wall, rp('M833,102 L833,198 M806,150 L860,150'), K.woodDk, 4);
  P(wall, rp('M900,124 L982,124 L982,212 L900,212Z'), K.cream);
  patch(wall, rp('M908,132 L974,132 L974,190 L908,190Z'), '#8fd9c0');
  game.icon(wall, 'room:fish-kitchen', 0, 0, 1, { transform: 'translate(941 141) skewY(-17) scale(0.46)' });
  Ln(wall, rp('M918,201 L964,201'), '#b9b0d6', 4);
  Ln(wall, rp('M792,232 L792,220 M1006,232 L1006,220'), INK, 7);
  Ln(wall, rp('M784,232 L1014,232'), INK, 9); Ln(wall, rp('M784,232 L1014,232'), K.steelLt, 4.5);
  // the clipboard on its hook: a tiny Lunch Card
  const clip = el('g', null, wall);
  Ln(clip, rp('M940,238 L940,252'), INK, 5);
  P(clip, rp('M896,252 L984,252 L984,392 L896,392Z'), K.wood);
  patch(clip, rp('M899,255 L981,255 L981,262 L899,262Z'), K.woodLt);
  P(clip, rp('M904,268 L976,268 L976,384 L904,384Z'), K.cream, { 'stroke-width': 2 });
  [['#cdd9ea', 294], ['#44b560', 326], ['#ffa093', 358]].forEach(([c, v]) => el('path', { d: rp(`M912,${v - 9} L930,${v - 9} L930,${v + 9} L912,${v + 9}Z`), fill: c, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, clip));
  Ln(clip, rp('M938,294 L968,294 M938,326 L960,326 M938,358 L968,358'), '#b9b0d6', 4.5);
  P(clip, rp('M922,244 L958,244 L958,264 L922,264Z'), K.steelLt);
  parts.clipboard = clip;
  // the apron (sync slides it along the rail)
  const apronPos = el('g', null, wall);
  const apronSlide = el('g', null, apronPos);
  const apron = el('g', { class: 'sway-s' }, apronSlide);
  const straps = rp('M900,248 L892,232 M932,248 L940,232');
  Ln(apron, straps, INK, 9); Ln(apron, straps, K.cream, 4.5);
  P(apron, rp('M894,244 L938,244 C940,270 944,292 964,312 L962,448 C940,456 890,456 870,448 L868,312 C888,292 892,270 894,244Z'), K.red);
  patch(apron, rp('M950,298 C954,304 958,309 964,312 L962,448 C956,451 950,452 946,453Z'), K.redDk, 0.55);
  Ln(apron, rp('M884,318 L886,449 M916,246 L916,352 M916,408 L916,453 M948,320 L946,449'), K.cream, 5);
  P(apron, rp('M898,354 L934,354 L932,402 C920,408 910,408 900,402Z'), K.cream);
  parts.apron = apron;

  // ------------------------------------------------------------ middle stage
  // tiled floor running back to the wall
  el('path', { d: 'M-40,630 L130,520 H770 L1064,736 V800 H-40Z' }, el('clipPath', { id: 'fk-floor' }, defs));
  const floor = el('g', { 'clip-path': 'url(#fk-floor)' }, mid);
  el('rect', { x: -40, y: 510, width: 1104, height: 300, fill: K.floor }, floor);
  const zs = [1, 0.9, 0.81, 0.73, 0.66, 0.6, 0.545, 0.5, 0.46];
  const fy = z => (VP.y + 220 / z).toFixed(1), fx = (i, z) => (VP.x + i * 84 / z).toFixed(1);
  let tiles = '', grout = '';
  for (let k = 0; k < zs.length - 1; k++) {
    for (let i = -10; i < 10; i++) {
      if ((i + k) & 1) continue;
      const z0 = zs[k], z1 = zs[k + 1];
      if (fx(i + 1, z0) < -40 && fx(i + 1, z1) < -40) continue;
      if (fx(i, z0) > 1064 && fx(i, z1) > 1064) continue;
      tiles += `M${fx(i, z0)},${fy(z0)}L${fx(i + 1, z0)},${fy(z0)}L${fx(i + 1, z1)},${fy(z1)}L${fx(i, z1)},${fy(z1)}Z`;
    }
  }
  el('path', { d: tiles, fill: K.floorDk }, floor);
  for (let i = -10; i <= 10; i++) grout += `M${fx(i, 1)},520L${fx(i, 0.46)},${fy(0.46)}`;
  zs.forEach(z => { grout += `M-40,${fy(z)}H1064`; });
  el('path', { d: grout, stroke: K.floorLt, 'stroke-width': 2, fill: 'none', opacity: 0.55 }, floor);
  el('rect', { x: -40, y: 510, width: 1104, height: 48, fill: '#5d7fc4', opacity: 0.22 }, floor);
  // rippling light on the floor beside the tank
  [[262, 620, 44], [286, 644, 54], [246, 664, 40]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-6 ${w / 2},0 t${w / 2},0`, stroke: '#ffe9c0', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.9}s` }, floor);
  });
  Ln(floor, 'M700,640 l26,-5 M560,668 l22,4 M840,610 l18,-6', '#7a3520', 3, { opacity: 0.35 });

  // the lantern's warm glow on the wall behind it
  const glow = el('g', null, mid);
  el('circle', { cx: 718, cy: 400, r: 118, fill: '#ffe9a0', opacity: 0.1 }, glow);
  el('circle', { cx: 718, cy: 400, r: 70, fill: '#ffe9a0', opacity: 0.16, class: 'flicker' }, glow);

  // the steel counter along the back wall
  const counter = el('g', null, mid);
  patch(counter, 'M206,488 H847 V524 H206Z', '#141038', 0.34);
  patch(counter, 'M240,520 H770 L847,577 H206Z', '#141038', 0.26);
  // a bucket and a crate underneath
  P(counter, 'M666,512 H716 L710,566 H672Z', K.gold);
  patch(counter, 'M671,516 h9 l3,46 h-8Z', '#fff0a0');
  P(counter, 'M736,522 H806 V572 H736Z', tex.wood);
  Ln(counter, 'M736,539 H806 M736,556 H806', INK, 2.5);
  patch(counter, 'M640,488 H847 V580 H640Z', '#141038', 0.22);
  R(counter, 640, 486, 11, 92, K.steelDk, { rx: 2 });
  R(counter, 828, 486, 11, 92, K.steelDk, { rx: 2 });
  P(counter, 'M240,424 H770 L847,456 H206Z', K.steelLt);
  patch(counter, 'M239,426 H771 L781,430 H233Z', '#ffffff', 0.7);
  patch(counter, 'M214,450 H832 L847,456 H206Z', K.steel, 0.8);
  el('ellipse', { cx: 716, cy: 444, rx: 80, ry: 9, fill: '#ffe9a0', opacity: 0.55 }, counter);
  P(counter, 'M206,456 H847 V488 H206Z', tex.rivet);
  patch(counter, 'M208,458 h637 v6 h-637Z', K.steelLt, 0.9);
  patch(counter, 'M208,480 h637 v6 h-637Z', K.steelDk, 0.6);
  Ln(counter, 'M308,464 V486 M640,464 V486', K.steelDeep, 2.5);
  R(counter, 448, 469, 54, 9, K.steelDeep, { rx: 4.5, 'stroke-width': 2 });
  R(counter, 714, 469, 54, 9, K.steelDeep, { rx: 4.5, 'stroke-width': 2 });
  // sink
  P(counter, 'M402,431 H506 L514,451 H394Z', K.steelDk);
  patch(counter, 'M410,436 H500 L505,448 H404Z', K.steelDeep);
  el('path', { d: 'M424,444 q9,-4 18,0 t18,0 t18,0', stroke: '#bfe9ff', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer' }, counter);
  // chopping board with a loaf of bread
  P(counter, 'M290,433 H386 L394,451 H280Z', K.woodLt);
  P(counter, 'M302,443 C296,420 316,409 338,410 C362,411 374,424 368,443Z', '#c98a4c');
  patch(counter, 'M308,428 C312,418 326,414 340,414 C326,418 316,422 312,432Z', '#e8b478');
  Ln(counter, 'M326,414 l5,10 M344,413 l5,10', '#8a5a2c', 3);
  E(counter, 380, 441, 10, 6, '#f2d39a');
  // a mug of cocoa, steaming
  R(counter, 784, 428, 22, 24, K.tile, { rx: 5 });
  patch(counter, 'M787,431 h5 v18 h-5Z', K.tileLt);
  Ln(counter, 'M806,436 q9,4 0,11', INK, 3);
  [0, 1].forEach(i => {
    const steam = el('g', { class: 'rise', style: `--rise:-30px;--t:${2.6 + i * 0.7}s;--dl:${-i * 1.2}s` }, counter);
    Ln(steam, `M${790 + i * 9},424 q-4,-6 0,-11`, '#ffffff', 3, { opacity: 0.8 });
  });

  // the tap, dripping
  const tapG = el('g', null, mid);
  R(tapG, 435, 422, 22, 11, K.steel, { rx: 3 });
  C(tapG, 428, 426, 6.5, K.red, { 'stroke-width': 2 }); C(tapG, 464, 426, 6.5, K.blue, { 'stroke-width': 2 });
  Ln(tapG, 'M446,424 V378 C446,350 486,350 486,378 V386', INK, 15, { 'stroke-linecap': 'butt' });
  Ln(tapG, 'M446,424 V378 C446,350 486,350 486,378 V386', K.steelLt, 9, { 'stroke-linecap': 'butt' });
  Ln(tapG, 'M443,420 V378 C443,352 470,348 480,360', '#ffffff', 2.5, { opacity: 0.8 });
  const DROP = 'M486,389 q5,8 0,12 q-5,-4 0,-12Z';
  const idleDrip = el('g', { class: 'rise', style: '--rise:44px;--t:2.8s' }, tapG);
  el('path', { d: DROP, fill: '#7fd8f6' }, idleDrip);
  const tapFx = el('g', null, tapG);
  parts.tap = tapG;

  // the blue feeding bowl
  const bowlPos = el('g', null, mid);
  shadow(bowlPos, 612, 451, 58, 6);
  const bowlG = el('g', pivot('50% 100%'), bowlPos);
  P(bowlG, 'M556,400 C556,438 586,452 612,452 C638,452 668,438 668,400Z', K.blue);
  patch(bowlG, 'M562,410 C566,430 584,444 604,448 C586,438 574,426 570,410Z', K.blueLt);
  patch(bowlG, 'M664,410 C660,430 642,445 622,449 C644,440 656,428 660,410Z', K.blueDk, 0.6);
  E(bowlG, 612, 400, 56, 10, K.blueDk);
  el('ellipse', { cx: 612, cy: 402, rx: 46, ry: 6.5, fill: '#234c96' }, bowlG);
  const bumps = [['fish', 595, '#cdd9ea', 13], ['seaweed', 612, '#44b560', 10], ['shrimp', 629, '#ffa093', 12]].map(([k, x, c, rx]) => [k, el('ellipse', { cx: x, cy: 400, rx, ry: 5.5, fill: c, stroke: INK, 'stroke-width': 2 }, bowlG)]);
  parts.bowl = bowlG;

  // the battery lantern: the room's main light
  const lanPos = el('g', null, mid);
  shadow(lanPos, 718, 451, 32, 5);
  const lan = el('g', null, lanPos);
  Ln(lan, 'M702,372 C698,338 738,338 734,372', INK, 8); Ln(lan, 'M702,372 C698,338 738,338 734,372', K.steelLt, 3.5);
  R(lan, 695, 430, 46, 20, K.red, { rx: 6 });
  patch(lan, 'M699,433 h38 v5 h-38Z', '#ff8a7c');
  C(lan, 718, 442, 4, K.gold, { 'stroke-width': 2 });
  R(lan, 700, 380, 36, 52, '#fff6c2', { rx: 10 });
  const bulb = el('ellipse', { cx: 718, cy: 407, rx: 9, ry: 15, fill: '#ffae3c', class: 'flicker' }, lan);
  patch(lan, 'M705,386 h5 v40 h-5Z', '#ffffff', 0.8);
  Ln(lan, 'M711,381 V431 M725,381 V431', INK, 2);
  R(lan, 697, 368, 42, 14, K.red, { rx: 5 });
  parts.lantern = lan;

  // the clear tube slide, from the funnel over the tank to the wall beside the den window
  const tube = el('g', null, mid);
  Ln(tube, TUBE, INK, 46, { 'stroke-linecap': 'butt' });
  Ln(tube, TUBE, K.glass, 40, { 'stroke-linecap': 'butt' });
  Ln(tube, 'M167,198 V170 C167,127 194,116 230,124 C298,140 328,190 430,190', '#9fd9e6', 6, { 'stroke-linecap': 'butt', opacity: 0.7 });
  const trav = el('g', { style: 'display:none' }, tube);          // Inky, zooming through
  game.icon(el('g', { class: 'spinny' }, trav), 'inky', 0, 0, 0.5);
  Ln(tube, 'M144,198 V170 C144,119 187,93 226,101 C302,117 332,167 428,167', '#ffffff', 5, { 'stroke-linecap': 'butt', opacity: 0.8 });
  const RINGS = 'M132,184 H178 M266.3,99.8 L249.5,142.6 M361.7,145 L347.3,188.6';
  Ln(tube, RINGS, INK, 11); Ln(tube, RINGS, K.steel, 5.5);
  P(tube, 'M118,214 L138,196 H172 L192,214Z', K.glass);
  patch(tube, 'M128,211 L142,199 H150 L138,211Z', '#ffffff', 0.8);
  E(tube, 432, 178, 9, 28, K.steel);
  el('ellipse', { cx: 430, cy: 178, rx: 4, ry: 19, fill: K.steelDeep }, tube);

  // the white cool box under the counter
  const cool = el('g', null, mid);
  shadow(cool, 475, 652, 176, 12);
  const coolShut = el('g', null, cool);
  P(coolShut, 'M326,600 H624 V646 Q624,652 618,652 H332 Q326,652 326,646Z', K.white);
  patch(coolShut, 'M329,634 H621 V646 Q621,650 617,650 H333 Q329,650 329,646Z', K.whiteDk);
  P(coolShut, 'M344,512 H606 L624,584 H326Z', '#ffffff');
  patch(coolShut, 'M366,524 H584 L594,570 H356Z', K.whiteDk, 0.7);
  R(coolShut, 418, 536, 114, 17, K.blue, { rx: 8.5 });
  patch(coolShut, 'M426,539 h98 v4 h-98Z', K.blueLt);
  R(coolShut, 322, 582, 306, 20, K.blue, { rx: 7 });
  patch(coolShut, 'M327,585 h296 v5 h-296Z', K.blueLt);
  R(coolShut, 460, 588, 30, 30, K.steelLt, { rx: 6 });
  C(coolShut, 475, 607, 4.5, K.steelDeep, NO);
  const FLAKE = 'M372,612 v28 M360,619 l24,14 M384,619 l-24,14';
  Ln(coolShut, FLAKE, K.blue, 4);
  parts['cool-box'] = coolShut;
  const coolOpen = el('g', null, cool);
  const lidUp = el('g', pivot('50% 100%'), coolOpen);
  P(lidUp, 'M344,514 L337,472 H613 L606,514Z', K.whiteDk);
  patch(lidUp, 'M356,506 L352,480 H598 L594,506Z', '#eef5fc');
  R(lidUp, 333, 462, 284, 13, K.blue, { rx: 6 });
  P(coolOpen, 'M344,512 H606 L602,532 H348Z', '#a9c6e2');
  P(coolOpen, 'M348,530 q16,-9 32,0 t32,0 t32,0 t32,0 t32,0 t32,0 t32,0 t30,0 L622,630 H328Z', '#cdeafb');
  Ln(coolOpen, 'M362,560 q8,-6 16,0 M430,572 q8,-6 16,0 M520,566 q8,-6 16,0 M586,580 q8,-6 16,0 M356,628 q8,-6 16,0 M452,634 q8,-6 16,0 M540,630 q8,-6 16,0', '#ffffff', 3);
  const itemsG = el('g', null, coolOpen);
  const items = {};
  BOX_ITEMS.forEach(([id, x, y, w], i) => {
    const cx = x + w / 2, cy = y + 31;
    const g = el('g', pivot('50% 50%'), itemsG);
    if (id === 'ice') {
      [[-13, -4, -8], [11, -8, 10], [0, 12, 3]].forEach(([dx, dy, r]) => {
        const cube = G(g, cx + dx, cy + dy, 1, { transform: `translate(${cx + dx} ${cy + dy}) rotate(${r})` });
        R(cube, -11, -11, 22, 22, '#c9ecff', { rx: 5 });
        patch(cube, 'M-7,-7 h9 v4 h-5 v5 h-4Z', '#ffffff', 0.9);
      });
    } else if (id === 'lemon') {
      P(g, `M${cx - 24},${cy} C${cx - 16},${cy - 20} ${cx + 14},${cy - 20} ${cx + 22},${cy - 3} L${cx + 28},${cy} L${cx + 22},${cy + 3} C${cx + 14},${cy + 20} ${cx - 16},${cy + 20} ${cx - 24},${cy}Z`, K.gold);
      patch(g, `M${cx - 14},${cy - 7} q10,-8 22,-5 q-12,0 -20,8Z`, '#fff2a0');
      Ln(g, `M${cx - 10},${cy + 8} h0.01 M${cx + 2},${cy + 11} h0.01`, '#e0a81f', 3.5);
    } else {
      game.icon(g, 'shrimp', 0, 0, 1, { transform: `translate(${cx + 3} ${cy}) rotate(${[-8, 10, 0, -14, 6, 12, -6, 9][i]}) scale(0.8)` });
    }
    items[id] = g;
    parts[id] = g;
  });
  // front wall, with the latch hanging open
  P(coolOpen, 'M326,626 H624 V646 Q624,652 618,652 H332 Q326,652 326,646Z', K.white);
  patch(coolOpen, 'M329,640 H621 V646 Q621,650 617,650 H333 Q329,650 329,646Z', K.whiteDk);
  R(coolOpen, 322, 620, 306, 10, K.blue, { rx: 5 });
  R(coolOpen, 462, 630, 26, 20, K.steelLt, { rx: 5 });
  // cold air curling off the ice
  [[380, 3.6, 0], [476, 4.4, -1.6], [566, 3.9, -2.7]].forEach(([x, t, dl]) => {
    const wisp = el('g', { class: 'rise', style: `--rise:-52px;--t:${t}s;--dl:${dl}s` }, coolOpen);
    el('ellipse', { cx: x, cy: 520, rx: 20, ry: 7, fill: '#ffffff', opacity: 0.6 }, wisp);
  });
  const frostFx = el('g', null, cool);

  // Inky's holding tank: a glass cube on a stand, with a round screw lid
  const tank = el('g', null, mid);
  shadow(tank, 155, 612, 132, 13);
  R(tank, 64, 436, 13, 174, K.wood, { rx: 3 }); R(tank, 234, 436, 13, 174, K.wood, { rx: 3 });
  patch(tank, 'M67,440 h4 v166 h-4Z M237,440 h4 v166 h-4Z', K.woodLt);
  P(tank, 'M58,538 H252 V552 H58Z', K.woodDk);
  // on the stand's shelf: a tin of octopus treats and a sponge
  R(tank, 96, 500, 40, 38, K.tile, { rx: 5 });
  patch(tank, 'M99,510 h34 v14 h-34Z', K.cream);
  game.icon(tank, 'heart', 116, 517, 0.2);
  R(tank, 150, 520, 44, 18, K.gold, { rx: 6 });
  patch(tank, 'M152,522 h40 v6 h-40Z', '#8fd46a');
  R(tank, 46, 420, 218, 18, tex.wood, { rx: 4 });
  patch(tank, 'M49,422 h212 v5 h-212Z', K.woodLt, 0.85);
  el('rect', { x: 62, y: 254, width: 186, height: 166, fill: '#dcf5fa' }, tank);
  bandsV(tank, 62, 272, 186, 148, [K.water1, K.water2, K.water3]);
  Ln(tank, 'M62,272 q15.5,-6 31,0 t31,0 t31,0 t31,0 t31,0 t31,0', '#ffffff', 3, { opacity: 0.85 });
  el('path', { d: 'M62,420 V404 q16,-7 32,-1 t34,0 t30,2 t34,-3 t30,1 q14,-2 26,1 V420Z', fill: '#e2cd86' }, tank);
  const weed = el('g', { class: 'grass' }, tank);
  el('path', { d: 'M216,406 q-10,-22 2,-46 q10,24 6,46Z', fill: '#2f9d7a' }, weed);
  el('path', { d: 'M228,406 q-6,-14 4,-30 q8,16 4,30Z', fill: '#37b088' }, weed);
  E(tank, 86, 408, 11, 7, '#9a8fd0');
  // the clay pot he sulks in
  const pot = G(tank, 150, 412);
  E(pot, 0, -64, 40, 9, '#5a2a1c');
  const riser = el('g', null, pot);                    // peeks, climbs and hops out
  const bobber = el('g', pivot('50% 100%'), riser);
  const headAt = G(bobber, 0, -70, 1.12);
  const grey = el('g', null, headAt);
  const orange = el('g', { opacity: 0 }, headAt);
  octo(grey, '#a3a9bd', '#858ba3', '#c4c9d8', false);
  octo(orange, '#ff8a3c', '#e86a1c', '#ffc08a', true);
  loop(bobber, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0px)' }], 3200);
  P(pot, 'M-41,-65 C-56,-44 -51,-10 -30,0 H30 C51,-10 56,-44 41,-65 Q0,-51 -41,-65Z', K.clay);
  patch(pot, 'M-45,-42 C-45,-22 -38,-8 -28,-3 C-34,-14 -38,-28 -38,-52Z', K.clayLt);
  patch(pot, 'M45,-44 C46,-22 40,-8 28,-2 H12 C30,-8 38,-26 38,-54Z', K.clayDk, 0.6);
  Ln(pot, 'M-44,-28 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6', K.cream, 3);
  P(pot, 'M-43,-67 Q0,-53 43,-67 L41,-58 Q0,-44 -41,-58Z', K.clayLt);
  const tent = el('g', null, pot);                     // the one tentacle over the rim
  const TENT = 'M22,-64 C32,-75 43,-65 40,-50 C38,-39 29,-36 28,-27 C27,-20 33,-17 37,-21';
  Ln(tent, TENT, INK, 15);
  const tentCol = Ln(tent, TENT, '#858ba3', 9);
  const tankFx = el('g', null, tank);
  bubbles(tank, 80, 408, 150, 122, 3, 2);
  el('rect', { x: 62, y: 254, width: 16, height: 166, fill: '#0e3f73', opacity: 0.22 }, tank);
  el('rect', { x: 232, y: 254, width: 16, height: 166, fill: '#0e3f73', opacity: 0.22 }, tank);
  glints(tank, 70, 262, 170, 150, 2, 0.3);
  R(tank, 62, 254, 186, 166, 'none', { rx: 3 });
  R(tank, 54, 244, 202, 13, K.steel, { rx: 4 });
  patch(tank, 'M58,246 h194 v4 h-194Z', K.steelLt);
  E(tank, 155, 245, 40, 6, '#2d2757');                 // the round opening
  const lidPos = el('g', null, tank);
  const lid = el('g', pivot('50% 50%'), lidPos);
  R(lid, 104, 224, 102, 22, K.red, { rx: 7 });
  patch(lid, 'M109,227 h92 v5 h-92Z', '#ff8a7c');
  Ln(lid, 'M118,236 v7 M130,236 v7 M142,236 v7 M154,236 v7 M166,236 v7 M178,236 v7 M190,236 v7', K.redDk, 3.5);
  parts.inky = tank;

  // ----------------------------------------------------------------- foreground
  // the door frame we look through, a string of onions, a crate and the mop bucket
  el('path', { d: 'M-40,-20 H20 V800 H-40Z', fill: '#3a2216' }, fg);
  el('path', { d: 'M8,-20 H20 V800 H8Z', fill: '#5d3c24' }, fg);
  el('path', { d: 'M1006,-20 H1064 V800 H1006Z', fill: '#3a2216' }, fg);
  el('path', { d: 'M1006,-20 H1018 V800 H1006Z', fill: '#5d3c24' }, fg);
  const onions = el('g', { class: 'sway', style: 'animation-duration:6s' }, fg);
  Ln(onions, 'M42,60 V214', '#c9a25a', 4);
  [[34, 126, '#e9a04a'], [50, 154, '#d9823a'], [36, 184, '#e9a04a'], [50, 212, '#c05a8a']].forEach(([x, y, c]) => {
    P(onions, `M${x},${y - 20} C${x - 22},${y - 8} ${x - 18},${y + 16} ${x},${y + 16} C${x + 18},${y + 16} ${x + 22},${y - 8} ${x},${y - 20}Z`, c);
    patch(onions, `M${x - 9},${y - 4} q2,-8 8,-10 q-4,5 -4,12Z`, '#ffffff', 0.5);
  });
  const crate = el('g', null, fg);
  shadow(crate, 10, 688, 70, 9);
  P(crate, 'M-40,600 H52 V690 H-40Z', tex.wood);
  Ln(crate, 'M-40,630 H52 M-40,660 H52', INK, 3);
  patch(crate, 'M-40,602 H50 V610 H-40Z', K.woodLt, 0.8);
  const mop = el('g', null, fg);
  shadow(mop, 986, 668, 50, 8);
  Ln(mop, 'M992,612 L1052,372', INK, 10); Ln(mop, 'M992,612 L1052,372', K.woodLt, 5);
  P(mop, 'M948,602 H1022 L1014,668 H956Z', K.gold);
  patch(mop, 'M954,606 h10 l5,58 h-9Z', '#fff0a0');
  E(mop, 985, 602, 37, 8, '#e0a81f');

  // ------------------------------------------------------------- animations
  const swing = (node, deg, ms, delay = 0) => tween(node, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${-deg * 0.7}deg)` }, { transform: `rotate(${deg * 0.4}deg)` }, { transform: 'rotate(0deg)' }], { duration: ms, delay, fill: 'none' });
  const riseBubble = (parent, x, y, r, rise) => {
    const b = el('circle', { cx: x, cy: y, r, fill: '#ffffff', 'fill-opacity': 0.3, stroke: '#ffffff', 'stroke-width': 2 }, parent);
    return tween(b, [{ transform: 'translateY(0px)', opacity: 1 }, { transform: `translateY(${-rise}px)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).then(() => b.remove());
  };
  const wave = () => tween(waveArm, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-24deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-24deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(0deg)' }], { duration: 1200, fill: 'none' });
  const frostPuff = () => [0, 1, 2, 3, 4, 5].forEach(i => {
    const puff = el('ellipse', { cx: 366 + i * 44, cy: 522 - (i % 2) * 10, rx: 30, ry: 16, fill: '#ffffff', opacity: 0, ...pivot('50% 50%') }, frostFx);
    tween(puff, [{ transform: 'translateY(10px) scale(0.5)', opacity: 0.95 }, { transform: `translateY(${-70 - (i % 3) * 16}px) scale(1.5)`, opacity: 0 }], { duration: 1000 + (i % 3) * 150, delay: i * 40, easing: 'ease-out' }).then(() => puff.remove());
  });

  // the static picture of Inky, his lid and his den for "home" or "not yet"
  function settle(home) {
    riser.style.display = tent.style.display = home ? 'none' : '';
    tentCol.setAttribute('stroke', '#858ba3');
    if (home) lidPos.setAttribute('transform', LID_OFF); else lidPos.removeAttribute('transform');
    denPos.style.display = home ? '' : 'none';
    trav.style.display = 'none';
  }

  return {
    parts,
    destroy() {},
    sync(s) {
      if (!animating) settle(s.rescued.includes('inky'));
      if (s.flags.apronMoved) apronPos.setAttribute('transform', `translate(${VP.x} ${VP.y}) scale(${APRON_K}) translate(${-VP.x} ${-VP.y})`);
      else apronPos.removeAttribute('transform');
      const open = !!s.flags.coolOpen;
      coolShut.style.display = open ? 'none' : '';
      coolOpen.style.display = open ? '' : 'none';
      for (const id in items) items[id].style.display = s.flags['took-' + id] ? 'none' : '';
      for (const [k, node] of bumps) node.style.display = s.puzzles.bowl?.[k] > 0 && !animating ? '' : 'none';
    },
    react: {
      // he peeks out further, grey and grumpy, shakes his head and sinks back
      inky: async () => {
        if (animating || game.isHome('inky')) return;
        tween(riser, [
          { transform: 'translate(0px,0px)' }, { transform: 'translate(0px,-22px)', offset: 0.16 },
          { transform: 'translate(-4px,-22px)', offset: 0.3 }, { transform: 'translate(4px,-22px)', offset: 0.42 }, { transform: 'translate(-3px,-22px)', offset: 0.54 },
          { transform: 'translate(0px,-22px)', offset: 0.64 }, { transform: 'translate(0px,-22px)', offset: 0.84 }, { transform: 'translate(0px,0px)' },
        ], { duration: 1900, fill: 'none', easing: 'ease-out' });
        riseBubble(tankFx, 176, 318, 5, 40);
        await wait(420);
      },
      // Right serve: orange, eats, unscrews the lid from the inside, zooms down the slide to his den.
      rescue: async () => {
        animating = true;
        bumps.forEach(([, node]) => { node.style.display = 'none'; });
        // bright orange, and up out of the pot
        tentCol.setAttribute('stroke', '#e86a1c');
        tween(orange, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 });
        await tween(riser, [{ transform: 'translate(0px,0px) scale(1)' }, { transform: 'translate(0px,-30px) scale(1.12)', offset: 0.6 }, { transform: 'translate(0px,-26px) scale(1)' }], { duration: 420, easing: 'ease-out' });
        // lunch drops in and he gobbles it up
        ['fish', 'seaweed', 'shrimp'].forEach((k, i) => {
          const bit = el('g', null, tankFx);
          game.icon(bit, k, 0, 0, 0.42);
          tween(bit, [{ transform: `translate(${124 + i * 26}px,266px)`, opacity: 1 }, { transform: 'translate(150px,326px) scale(0.5)', opacity: 1, offset: 0.9 }, { transform: 'translate(150px,328px) scale(0.2)', opacity: 0 }], { duration: 330, delay: i * 170, fill: 'both', easing: 'ease-in' }).then(() => bit.remove());
          tween(bobber, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.1,0.86)' }, { transform: 'scale(0.95,1.08)' }, { transform: 'scale(1,1)' }], { duration: 230, delay: 290 + i * 170, fill: 'none' });
        });
        await wait(780);
        // up to the lid, and unscrew it from the inside
        tween(tent, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 });
        await tween(riser, [{ transform: 'translate(0px,-26px)' }, { transform: 'translate(0px,-62px)' }], { duration: 260, easing: 'ease-out' });
        await tween(lid, [{ transform: 'translateY(0px) scaleX(1)' }, { transform: 'translateY(-3px) scaleX(-1)' }, { transform: 'translateY(-6px) scaleX(1)' }, { transform: 'translateY(-9px) scaleX(-1)' }, { transform: 'translateY(-12px) scaleX(1)' }], { duration: 520, easing: 'linear' });
        tween(lid, [{ transform: 'translate(0px,-12px) rotate(0deg)' }, { transform: 'translate(34px,-58px) rotate(190deg)', offset: 0.5 }, { transform: 'translate(74px,8px) rotate(378deg)' }], { duration: 420, easing: 'ease-in' })
          .then(() => { lidPos.setAttribute('transform', LID_OFF); still(lid); });
        // hop into the funnel and zoom down the tube slide
        await tween(riser, [{ transform: 'translate(0px,-62px) translate(0px,-70px) scale(1) translate(0px,70px)' }, { transform: 'translate(5px,-136px) translate(0px,-70px) scale(0.45) translate(0px,70px)' }], { duration: 260, easing: 'ease-in' });
        riser.style.display = 'none';
        trav.style.display = '';
        game.light.set([...LIGHTS, { x: 292, y: 150, rx: 200, ry: 86, a: 0.75 }]);   // bright orange Inky lights up his slide
        await tween(trav, tubeFrames(), { duration: 820, easing: 'ease-in-out' });
        trav.style.display = 'none';
        // out into his den
        denPos.style.display = '';
        riseBubble(denFx, 486, 170, 6, 50); riseBubble(denFx, 500, 190, 4, 60);
        await tween(denIn, [{ transform: 'translate(-44px,-27px) scale(0.45)' }, { transform: 'translate(4px,6px) scale(1.12)', offset: 0.7 }, { transform: 'translate(0px,0px) scale(1)' }], { duration: 380, fill: 'none', easing: 'ease-out' });
        wave();
        await wait(250);
        still(riser, orange, tent, trav);
        animating = false;
        settle(true);
      },
      // after the rescue Inky waves from his den; before it, the den only bubbles
      den: async () => {
        if (game.isHome('inky')) { wave(); await wait(450); return; }
        for (let i = 0; i < 4; i++) riseBubble(denFx, 540 + (i % 2) * 14, 210 - i * 6, 4 + (i % 3) * 2, 70 + i * 10);
        tween(shell, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 500, fill: 'none' });
        await wait(300);
      },
      // the jar lid rattles
      jar: async () => {
        tween(jarLid, [0, -9, 0, -7, 0, -4, 0].map((y, i) => ({ transform: `translateY(${y}px) rotate(${y ? (i % 4 === 1 ? -7 : 7) : 0}deg)` })), { duration: 620, fill: 'none', easing: 'linear' });
        swing(jar, 2.5, 620);
        await wait(420);
      },
      // the hanging ladles swing
      ladles: async () => {
        ladles.forEach((g, i) => swing(g, i === 1 ? -15 : 17, 1500, i * 90));
        await wait(500);
      },
      // the tap drips into the sink
      tap: async () => {
        [0, 1, 2].forEach(i => {
          const drop = el('path', { d: DROP, fill: '#7fd8f6', stroke: INK, 'stroke-width': 1.5, opacity: 0 }, tapFx);
          tween(drop, [{ transform: 'translateY(0px)', opacity: 1 }, { transform: 'translateY(48px)', opacity: 1 }], { duration: 260, delay: i * 190, easing: 'ease-in', fill: 'backwards' }).then(() => drop.remove());
          const ring = el('ellipse', { cx: 486, cy: 444, rx: 13, ry: 4, fill: 'none', stroke: '#dff6ff', 'stroke-width': 2.5, opacity: 0, ...pivot('50% 50%') }, tapFx);
          tween(ring, [{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 380, delay: 250 + i * 190 }).then(() => ring.remove());
        });
        await wait(520);
      },
      // the lantern flickers
      lantern: async () => {
        const blink = [{ opacity: 1 }, { opacity: 0.15 }, { opacity: 0.9 }, { opacity: 0.25 }, { opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }];
        tween(glow, blink, { duration: 640, fill: 'none', easing: 'linear' });
        tween(bulb, blink, { duration: 640, fill: 'none', easing: 'linear' });
        await wait(420);
      },
      bowl: () => swing(bowlG, 6, 520),
      apron: () => swing(apron, 7, 620),
      // the apron slides along its rail and uncovers the clipboard
      'apron-slide': async () => {
        await tween(apronSlide, [{ transform: about(1 / APRON_K) }, { transform: about(1) }], { duration: 520, fill: 'none' });
        swing(apron, 5, 700);
      },
      // the lid lifts with a puff of frost
      'cool-box': async () => {
        tween(lidUp, [{ transform: 'scaleY(0.12)' }, { transform: 'scaleY(1.08)', offset: 0.7 }, { transform: 'scaleY(1)' }], { duration: 380, fill: 'none', easing: 'ease-out' });
        tween(itemsG, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: 'none' });
        frostPuff();
        await wait(400);
      },
    },
  };
}
