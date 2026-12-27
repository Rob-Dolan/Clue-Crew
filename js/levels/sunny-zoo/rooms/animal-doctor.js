// Animal Doctor: Dee and the slippery soap. It slips away twice and is caught the third time.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, shadow, pattern, lighten, darken, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { stickerTap } from '../common.js';
import { ZOO, sky, hills, tree, bunting, windLeaves } from '../scenery.js';
import { dee as drawDee } from '../cast.js';

const ID = 'animal-doctor';
const H = T.hints[ID];

// where the soap is after 0, 1 and 2 slips: by the sink, on the scales, in the towel basket
const SOAP_AT = [[412, 264, 92, 84], [776, 488, 92, 82], [548, 496, 100, 84]];
// the middle of the soap in each of those places, and how big it is drawn there (the art uses these)
const SOAP_SPOT = [[458, 313, 1.1], [822, 536, 1.2], [598, 548, 1.3]];
const slips = s => Math.min(2, s.flags.slips || 0);

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#9a8ae0',
  wind: 0.15,          // indoors: the wind is only heard faintly

  objects: [
    { id: 'chart', label: 'height chart', box: [882, 130, 98, 276], fun: true, sound: 'boing', tap: g => g.react('chart') },
    { id: 'jar', label: 'treat jar', box: [690, 204, 86, 104], fun: true, sound: 'twinkle', tap: g => g.react('jar') },
    { id: 'scales', label: 'scales', box: [716, 392, 190, 202], fun: true, sound: 'boing', tap: g => g.react('scales') },
    { id: 'basket', label: 'towel basket', box: [474, 556, 208, 104], fun: true, sound: 'squeak', tap: g => g.react('basket') },
    {
      id: 'hedgehog', label: 'hedgehog\n(with a plaster)', box: [292, 406, 142, 124], fun: true, sound: 'squeak',
      tap: stickerTap('sticker-hedgehog', 'hedgehog'),
    },
    {
      id: 'dee', label: 'Dee', box: [126, 284, 164, 220], mouth: [250, 296],
      tap: async g => {
        await g.say('dee', T.dee);
        if (!g.flags.metDee) g.set('metDee');
      },
    },
    {
      id: 'soap',
      box: s => SOAP_AT[slips(s)],
      label: s => ['soap\n(by the sink)', 'soap\n(on the scales)', 'soap\n(in the basket)'][slips(s)],
      show: s => !s.flags.soapTaken,
      tap: async g => {
        const n = slips(g.state);
        if (n < 2) {                                  // whoops: it shoots across the room
          g.sfx.slip();
          g.set('slips', n + 1);
          return g.react('soap-slip-' + (n + 1), 'pop');
        }
        g.flags.soapTaken = true;
        g.find('soap');
        g.give('soap', 'soap');
      },
    },
  ],

  hint(s) {
    if (s.flags.soapTaken) return null;
    if (slips(s) >= 2) return { id: 'take', nudge: H.take, sparkle: 'soap' };
    if (!s.flags.metDee && !s.flags.slips) return { id: 'dee', nudge: H.dee[0], clear: H.dee[1], sparkle: 'dee' };
    return { id: 'chase-' + slips(s), nudge: H.chase[0], clear: H.chase[1], sparkle: 'soap' };
  },

  art,
};

// ============================================================================
// Art. The one indoor room: Dee's bright surgery on the windy morning. A room box
// in one-point perspective, vanishing point (512, 300): the floor tiles and the
// right-hand wall, with everything on it, run to that point. The window in the back
// wall is a real hole: the zoo outside is drawn on the layer behind it, so the tree,
// the flags and the blowing leaves show through.
// ============================================================================

const K = {
  wall: '#ffe7a6', wallLt: '#fff2c6', wallDk: '#f0cb74', side: '#f7d88a', ceil: '#fffaf0',
  mint: '#c3ecdf', mintDk: '#8fd3c2',
  teal: '#2caba4', tealLt: '#62cdc3', tealDk: '#1f807b',
  tileA: '#fdf6e6', tileB: '#c6b9f3',
  white: '#ffffff', shade: '#d3e0ee',
  steel: '#8d96b3', steelLt: '#d5dbea', navy: '#3a2f4a',
  pink: '#ff8fc4', pinkLt: '#ffd6ea', pinkDk: '#ff64ab', suds: '#e9f7ff',
  red: '#e9483f', gold: '#ffc93c', blue: '#4f8fe8', glass: '#dff3fb', drop: '#6fd3f2',
  hog: '#8a5a3c', hogLt: '#a5763f', fur: '#f3d2a4', blush: '#ff8f85',
};

const VP = { x: 512, y: 300 };
const FLOOR = 440;            // where the back wall meets the floor
const CORNER = 860;           // where the back wall meets the right-hand wall
const f = v => v.toFixed(1);
/** Many small circles as one path. pts: [x, y, r?]. */
const dots = (pts, r) => pts.map(([x, y, q = r]) => `M${f(x - q)},${f(y)}a${q},${q} 0 1,0 ${q * 2},0a${q},${q} 0 1,0 ${-q * 2},0`).join('');
/** A paw print: one pad and three toes. */
const paw = (x, y, s = 1) => dots([[x, y + 4 * s, 7.5 * s], [x - 9 * s, y - 6 * s, 3.8 * s], [x, y - 10.5 * s, 3.8 * s], [x + 9 * s, y - 6 * s, 3.8 * s]]);
/** The right-hand wall: how steeply a level line slopes that is v high where it meets the corner. */
const sideM = v => (v - VP.y) / (CORNER - VP.x);
/** The right-hand wall: the screen y, at screen x, of a point that is v high at the corner. */
const sideY = (x, v) => VP.y + (x - VP.x) * sideM(v);
const sp = (x, v) => `${x},${f(sideY(x, v))}`;
const BONE = 'M-8,-3 H8 C8,-8 15,-8 15,-3 C19,-3 19,3 15,3 C15,8 8,8 8,3 H-8 C-8,8 -15,8 -15,3 C-19,3 -19,-3 -15,-3 C-15,-8 -8,-8 -8,-3Z';

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('outdoors', 1.5);
  const wall = game.depth('walls', 5);
  const mid = game.depth('room', 7.5);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  const parts = {};
  const loops = [];
  const loop = (node, frames, ms, opts) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts })); };
  const show = (n, on) => { n.style.display = on ? '' : 'none'; };
  const rot = (...a) => a.map(d => ({ transform: `rotate(${d}deg)` }));
  const lift = (...a) => a.map(y => ({ transform: `translateY(${y}px)` }));
  const squash = (...a) => a.map(([x, y]) => ({ transform: `scale(${x},${y})` }));
  const THIN = { 'stroke-width': 2 };
  /** A line with the dark outline round it: rods, pipes, legs. */
  const bar = (g, d, col, w = 4, x) => { Ln(g, d, INK, w + 4, x); return Ln(g, d, col, w, { class: 'ln ln2', ...x }); };

  const tex = {
    paws: pattern(defs, 'ad-paws', 104, 104, p => {
      el('rect', { width: 104, height: 104, fill: K.wall }, p);
      el('path', { d: paw(26, 30) + paw(78, 82), fill: K.wallLt }, p);
    }),
    tile: pattern(defs, 'ad-tile', 25, 25, p => {
      el('rect', { width: 25, height: 25, fill: K.mint }, p);
      el('path', { d: 'M0,0 H25 M0,0 V25', stroke: K.mintDk, 'stroke-width': 2, fill: 'none' }, p);
      el('rect', { x: 4, y: 4, width: 8, height: 3, fill: K.white, opacity: 0.75 }, p);
    }, { x: 10, y: 354 }),
    weave: pattern(defs, 'ad-weave', 20, 11, p => {
      el('rect', { width: 20, height: 11, fill: ZOO.woodLt }, p);
      el('path', { d: 'M-1,5.5 Q5,-1.5 10,5.5 T21,5.5', stroke: ZOO.wood, 'stroke-width': 2.4, fill: 'none' }, p);
      el('path', { d: 'M0,0 V11 M10,0 V11', stroke: ZOO.woodDk, 'stroke-width': 1.2, fill: 'none', opacity: 0.45 }, p);
    }, { x: 6, y: 580 }),
  };

  // --------------------------------------------- far: the zoo outside the window
  sky(far, 300, { sun: [592, 150], clouds: [[440, 138, 0.5], [624, 226, 0.36]] });
  hills(far, 238, ZOO.hillFar, 30, 1);
  hills(far, 262, ZOO.hillMid, 20, 2);
  hills(far, 286, ZOO.grass, 10, 3);
  tree(far, 574, 274, 0.3, { far: true, leaf: distant(ZOO.leaf, 0.3), leafLt: distant(ZOO.leafLt, 0.3), leafDk: distant(ZOO.leafDk, 0.3) });
  tree(far, 434, 306, 0.74);
  bunting(far, 336, 118, 684, 126, 6, 22);
  windLeaves(far, 6, 136, 276);

  // ------------------------------------------------ the walls and the ceiling
  // back wall, with the window cut out of it
  el('path', { d: `M-30,-10 H${CORNER + 4} V470 H-30Z M362,112 H658 V296 H362Z`, fill: tex.paws, 'fill-rule': 'evenodd' }, wall);
  patch(wall, `M-30,46 H${CORNER} V70 H-30Z`, K.wallLt, 0.7);
  patch(wall, `M${CORNER - 56},46 H${CORNER} V344 H${CORNER - 56}Z M-30,46 H26 V344 H-30Z`, K.wallDk, 0.3);
  // the right-hand wall
  el('path', { d: `M${CORNER},-10 H1054 V${f(sideY(1054, FLOOR) + 40)} L${CORNER},470Z`, fill: K.side }, wall);
  patch(wall, `M${sp(CORNER, 46)} L${sp(1054, 46)} V${f(sideY(1054, 46) + 60)} L${CORNER},84Z`, K.wall, 0.8);
  // the ceiling
  el('path', { d: `M-30,-10 H${f(CORNER + (CORNER - VP.x) * 56 / 254)} L${CORNER},46 H-30Z`, fill: K.ceil }, wall);
  // tiles round the bottom of both walls, a rail above them and a skirting board below
  el('rect', { x: -30, y: 354, width: CORNER + 30, height: 75, fill: tex.tile }, wall);
  el('path', { d: `M${sp(CORNER, 354)} L${sp(1054, 354)} V${f(sideY(1054, 429))} L${CORNER},429Z`, fill: K.mintDk }, wall);
  let d = '';
  for (const v of [379, 404]) d += `M${sp(CORNER, v)} L${sp(1054, v)}`;
  for (const x of [884, 914, 950, 994, 1046]) d += `M${sp(x, 354)} L${sp(x, 429)}`;
  el('path', { d, stroke: K.tealLt, 'stroke-width': 2, fill: 'none' }, wall);
  el('path', { d: `M-30,344 H${CORNER} L${sp(1054, 344)} V${f(sideY(1054, 355))} L${CORNER},355 H-30Z`, fill: K.white }, wall);
  el('path', { d: `M-30,428 H${CORNER} L${sp(1054, 428)} V${f(sideY(1054, FLOOR) + 40)} L${CORNER},470 H-30Z`, fill: K.white }, wall);
  el('path', { d: `M-30,355 H${CORNER} L${sp(1054, 355)} M-30,428 H${CORNER} L${sp(1054, 428)}`, stroke: K.shade, 'stroke-width': 2.5, fill: 'none' }, wall);
  // where the walls and the ceiling meet
  el('path', { d: `M-30,46 H${CORNER} L${sp(1054, 46)} M${CORNER},46 V${FLOOR}`, stroke: K.wallDk, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, wall);

  // ---- the big window, with its curtains moving in the draught --------------------
  el('path', { d: 'M350,100 H670 V308 H350Z M362,112 H658 V296 H362Z', fill: K.white, 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, wall);
  patch(wall, 'M376,113.5 h30 l-42,96 v-66Z M424,113.5 h13 l-73,166 v-30Z M526,113.5 h20 l-34,78 v-46Z', K.white, 0.4);
  bar(wall, 'M510,113 V295 M363,184 H657', K.white, 5);
  R(wall, 340, 306, 340, 15, K.white, { rx: 5 });
  patch(wall, 'M344,315 h332 v4.5 h-332Z', K.shade);
  const curtains = [-1, 1].map(sx => {
    const x = t => 510 + sx * t;
    const g = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:${x(160)}px 96px;animation-duration:${sx < 0 ? 3.1 : 2.5}s` }, wall);
    P(g, `M${x(164)},98 H${x(104)} C${x(104)},150 ${x(120)},218 ${x(152)},300 H${x(164)}Z`, K.white);
    patch(g, `M${x(162.5)},100 H${x(150)} C${x(150)},170 ${x(156)},240 ${x(160)},298.5 H${x(162.5)}Z`, K.shade);
    Ln(g, `M${x(126)},100 C${x(126)},150 ${x(136)},200 ${x(150)},246 M${x(142)},100 C${x(142)},150 ${x(148)},196 ${x(156)},236`, K.shade, 2.5);
    P(g, `M${x(164)},252 L${x(141)},246 L${x(137)},258 L${x(164)},266Z`, K.tileB, THIN);
    return g;
  });
  bar(wall, 'M338,95 H682', ZOO.wood, 5);
  el('path', { d: dots([[336, 95], [684, 95]], 7), fill: ZOO.woodLt, stroke: INK, 'stroke-width': 2.5 }, wall);

  // ---- on the back wall, left of the window ----------------------------------------
  // a round picture sign: this is the animal doctor's
  C(wall, 62, 262, 36, K.white);
  C(wall, 62, 262, 29.5, 'none', { stroke: K.teal, 'stroke-width': 3.5, class: 'ln' });
  game.icon(wall, 'room:animal-doctor', 62, 265, 0.44);
  // an eye test for animals: paw prints that get smaller and smaller
  R(wall, 160, 112, 92, 126, K.white, { rx: 7 });
  el('path', { d: paw(206, 140, 1.5) + paw(188, 176, 1.05) + paw(226, 176, 1.05) + paw(180, 204, 0.7) + paw(206, 204, 0.7) + paw(232, 204, 0.7) + paw(176, 224, 0.42) + paw(196, 224, 0.42) + paw(216, 224, 0.42) + paw(236, 224, 0.42), fill: K.navy }, wall);
  Ln(wall, 'M170,214 H242', K.red, 2.5);
  // an x-ray on a light box: somebody swallowed a fish bone
  R(wall, 28, 112, 104, 78, K.navy, { rx: 7 });
  R(wall, 36, 120, 88, 62, '#5b6fb5', { rx: 3, stroke: 'none' });
  Ln(wall, 'M54,151 H100 M100,151 l12,-11 v22Z M64,140 v22 M74,137 v28 M84,139 v24 M93,143 v16', K.suds, 3.5);
  P(wall, 'M40,151 C40,140 54,140 58,151 C54,162 40,162 40,151Z', K.suds, { 'stroke-width': 1.6 });
  C(wall, 46.5, 149, 2, K.navy, NO);
  // a lead and a collar on a hook
  Ln(wall, 'M290,238 C276,270 280,304 292,316 C304,304 306,270 296,238', INK, 8);
  Ln(wall, 'M290,238 C276,270 280,304 292,316 C304,304 306,270 296,238', K.red, 4, { class: 'ln ln2' });
  C(wall, 324, 262, 13, 'none', { stroke: INK, 'stroke-width': 9, class: 'ln' });
  C(wall, 324, 262, 13, 'none', { stroke: K.blue, 'stroke-width': 4.5, class: 'ln ln2' });
  C(wall, 324, 277, 4.2, K.gold, THIN);
  R(wall, 280, 228, 56, 10, ZOO.woodLt, { rx: 4 });
  el('path', { d: dots([[293, 236], [324, 236]], 4), fill: K.steelLt, stroke: INK, 'stroke-width': 2 }, wall);
  // the clock: its red hand ticks round
  C(wall, 300, 150, 31, K.teal);
  C(wall, 300, 150, 23.5, K.white, THIN);
  el('path', { d: dots([[300, 131], [319, 150], [300, 169], [281, 150]], 2.2), fill: K.navy }, wall);
  Ln(wall, 'M300,150 V136 M300,150 L311,156', INK, 3.5);
  const tick = el('g', { style: 'transform-origin:300px 150px' }, wall);
  Ln(tick, 'M300,154 V132', K.red, 2);
  loop(tick, rot(0, 360), 12000, { direction: 'normal', easing: 'steps(12)' });
  C(wall, 300, 150, 3, K.red, NO);

  // ---- the shelf right of the window: the treat jar, a bottle, a box of plasters ----
  P(wall, 'M704,309 v24 l20,-24Z M836,309 v24 l-20,-24Z', ZOO.wood, THIN);
  R(wall, 688, 298, 164, 11, ZOO.woodLt, { rx: 3 });
  const jar = el('g', null, wall);
  R(jar, 700, 230, 66, 68, K.glass, { rx: 13 });
  const treats = el('g', { style: 'transform-origin:733px 297px' }, jar);
  [[720, 287, -8, K.fur], [747, 285, 24, ZOO.woodLt], [733, 272, 6, K.gold], [718, 259, 38, ZOO.woodLt], [748, 260, -28, K.fur]].forEach(([x, y, a, c]) => P(treats, BONE, c, { 'stroke-width': 2, transform: `translate(${x} ${y}) rotate(${a})` }));
  patch(jar, 'M707,240 h8 v46 h-8Z', K.white, 0.75);
  P(jar, 'M713,281 H753 V297.5 H713Z', K.white, THIN);
  el('path', { d: paw(733, 289.5, 0.5), fill: K.red }, jar);
  const lid = el('g', { style: 'transform-origin:766px 231px' }, jar);
  C(lid, 733, 217, 7, K.red);
  R(lid, 695, 220, 76, 14, K.red, { rx: 6 });
  patch(lid, 'M701,222.5 h64 v3.5 h-64Z', lighten(K.red, 0.4));
  parts.jar = jar;
  P(wall, 'M784,298 V276 C784,268 790,268 790,260 V254 H802 V260 C802,268 808,268 808,276 V298Z', K.blue);
  patch(wall, 'M786,279 h20 v12 h-20Z', K.white, 0.9);
  R(wall, 787, 247, 18, 9, K.navy, { rx: 3 });
  R(wall, 816, 270, 32, 28, K.white, { rx: 4 });
  patch(wall, 'M822,280 l8,-5 l14,8 l-2,8 l-8,3 l-14,-8Z', K.gold);
  // a little white cupboard above the shelf
  R(wall, 778, 116, 70, 80, K.white, { rx: 7 });
  patch(wall, 'M779.5,180 h67 v10 q0,4.5 -5.5,4.5 h-56 q-5.5,0 -5.5,-4.5Z', K.shade);
  patch(wall, 'M806,134 h14 v13 h13 v14 h-13 v13 h-14 v-13 h-13 v-14 h13Z', K.teal);
  C(wall, 786, 156, 3.4, K.gold, THIN);
  const sprig = el('g', { class: 'sway', style: 'transform-box:view-box;transform-origin:813px 104px;animation-duration:3.4s' }, wall);
  P(sprig, 'M811,104 C800,96 798,84 802,76 C810,82 814,92 815,104Z M815,104 C818,90 826,82 836,80 C836,92 828,100 819,104Z', ZOO.leaf, THIN);
  P(wall, 'M799,102 H827 L823,116 H803Z', K.gold, THIN);
  // two lamps hang from the ceiling and swing a little in the draught
  [[250, 3.8], [732, 4.4]].forEach(([x, t]) => {
    const lamp = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:${x}px -10px;animation-duration:${t}s` }, wall);
    Ln(lamp, `M${x},-10 V44`, INK, 3);
    P(lamp, `M${x - 12},42 H${x + 12} L${x + 34},74 H${x - 34}Z`, K.teal);
    patch(lamp, `M${x - 11},43.5 H${x - 1} L${x - 12},72.5 H${x - 31}Z`, K.tealLt);
    P(lamp, `M${x - 12},74 C${x - 12},90 ${x + 12},90 ${x + 12},74Z`, '#fff6c8', THIN);
  });

  // ---- the height chart on the right-hand wall --------------------------------------
  const chart = el('g', null, wall);
  const [cx0, cx1, cTop, cBot] = [884, 974, 172, 392];
  const zone = (xa, va, vb) => `M${sp(xa, va)} L${sp(cx1, va)} L${sp(cx1, vb)} L${sp(xa, vb)}Z`;
  P(chart, zone(cx0, cTop, cBot), K.white);
  patch(chart, zone(906, cTop + 3, 246), lighten(K.blue, 0.68));
  patch(chart, zone(906, 246, 320), lighten(K.gold, 0.55));
  patch(chart, zone(906, 320, cBot - 3), lighten(ZOO.grassLt, 0.45));
  d = '';
  for (let v = 190, i = 0; v < cBot - 6; v += 18.5, i++) d += `M${sp(cx0 + 3, v)} L${sp(i & 1 ? 896 : 903, v)}`;
  Ln(chart, d, INK, 2);
  Ln(chart, `M${sp(906, cTop)} L${sp(906, cBot)}`, INK, 2);
  // animals of three sizes: who is as tall as you?
  const pic = (name, v, s) => game.icon(el('g', { transform: `matrix(1 ${sideM(v).toFixed(3)} 0 1 941 ${f(sideY(941, v))})` }, chart), name, 0, 0, s);
  pic('giraffe', 209, 0.5); pic('pony', 284, 0.52); pic('hedgehog', 354, 0.44);
  const marker = el('g', null, G(chart, 894, sideY(894, 284)));
  P(marker, 'M-14,-10 H0 L12,0 L0,10 H-14Z', K.red);
  patch(marker, 'M-12,-8 h10 v4 h-10Z', lighten(K.red, 0.45));
  parts.chart = chart;

  // -------------------------------------------------------------- middle: the floor
  el('path', { d: `M-30,${FLOOR} H${CORNER} L${sp(1054, FLOOR)} V800 H-30Z` }, el('clipPath', { id: 'ad-floor' }, defs));
  const floor = el('g', { 'clip-path': 'url(#ad-floor)' }, mid);
  el('rect', { x: -30, y: 420, width: 1084, height: 380, fill: K.tileA }, floor);
  const zs = [];
  for (let k = 0; k <= 9; k++) zs.push(0.84 + 0.3 * k);
  const fy = z => f(VP.y + 420 / z), tx = (i, z) => f(VP.x + i * 132 / z);
  d = '';
  for (let k = 0; k < zs.length - 1; k++) {
    for (let i = -22; i < 22; i++) {
      if ((i + k) & 1) continue;
      const z0 = zs[k], z1 = zs[k + 1];
      if (VP.x + (i + 1) * 132 / z0 < -40 && VP.x + (i + 1) * 132 / z1 < -40) continue;
      if (VP.x + i * 132 / z0 > 1064 && VP.x + i * 132 / z1 > 1064) continue;
      d += `M${tx(i, z0)},${fy(z0)}L${tx(i + 1, z0)},${fy(z0)}L${tx(i + 1, z1)},${fy(z1)}L${tx(i, z1)},${fy(z1)}Z`;
    }
  }
  el('path', { d, fill: K.tileB }, floor);
  // further back is paler and bluer, in two flat steps
  el('rect', { x: -30, y: 430, width: 1084, height: 38, fill: '#9fc4f2', opacity: 0.24 }, floor);
  el('rect', { x: -30, y: 468, width: 1084, height: 44, fill: '#9fc4f2', opacity: 0.1 }, floor);
  // sunshine from the window lies on the floor, and flickers as the tree outside sways
  el('path', { d: 'M436,458 H532 L506,522 H388Z M546,458 H664 L660,522 H522Z', fill: '#fffbd8', class: 'shimmer' }, floor);
  Ln(floor, 'M176,560 l24,-5 M650,610 l26,4 M900,520 l20,-6 M300,646 l22,-4', K.steel, 3, { opacity: 0.3 });

  // ---- the sink unit under the window ------------------------------------------------
  shadow(mid, 550, 457, 152, 8);
  R(mid, 424, 350, 252, 104, K.teal, { rx: 4 });
  patch(mid, 'M425.5,352 h249 v9 h-249Z', K.tealLt);
  patch(mid, 'M425.5,438 h249 v14.5 h-249Z', K.tealDk, 0.85);
  Ln(mid, 'M508,362 V437 M592,362 V437', K.tealDk, 2.5);
  el('path', { d: dots([[496, 398], [520, 398], [604, 398]], 4.2), fill: K.gold, stroke: INK, 'stroke-width': 2 }, mid);
  R(mid, 414, 338, 272, 14, ZOO.woodLt, { rx: 5 });
  patch(mid, 'M418,340 h264 v3.5 h-264Z', lighten(ZOO.woodLt, 0.45));
  // the tap, which drips
  bar(mid, 'M592,316 V288 C592,264 556,264 556,286', K.steelLt, 6);
  const drip = el('g', { class: 'rise', style: '--rise:24px;--t:1.7s' }, mid);
  P(drip, 'M556,288 q5,7 0,11 q-5,-4 0,-11Z', K.drop, { 'stroke-width': 1.6 });
  C(mid, 610, 304, 6.5, K.red, THIN);
  Ln(mid, 'M596,308 H604', INK, 4);
  // the basin
  P(mid, 'M502,318 H610 C610,336 596,340 556,340 C516,340 502,336 502,318Z', K.white);
  patch(mid, 'M584,320 H608.5 C608,333 596,338 566,338.5 C580,334 584,328 584,320Z', K.shade);
  R(mid, 496, 311, 120, 10, K.white, { rx: 5 });
  // the soap dish, and a bottle with a pump
  const dish = el('g', { style: 'transform-origin:458px 342px' }, mid);
  P(dish, 'M420,326 H496 C496,339 480,342 458,342 C436,342 420,339 420,326Z', K.white);
  patch(dish, 'M423,331 H493 C491,335 488,337 484,338 H432 C428,337 425,335 423,331Z', K.tealLt);
  P(mid, 'M638,338 V320 Q638,313 645,313 H657 Q664,313 664,320 V338Z', K.gold);
  patch(mid, 'M640,324 h22 v7 h-22Z', K.white, 0.85);
  Ln(mid, 'M651,313 V303 H641', INK, 3.5);

  // ---- Dee's desk, far left -----------------------------------------------------------
  shadow(mid, 44, 482, 96, 7);
  P(mid, 'M110,414 L122,404 V468 L110,480Z', ZOO.woodDk);
  R(mid, -34, 414, 144, 66, ZOO.wood, { rx: 2 });
  for (const y of [421, 449]) R(mid, -22, y, 120, 23, ZOO.woodLt, { rx: 4, 'stroke-width': 2 });
  el('path', { d: dots([[38, 432.5], [38, 460.5]], 4), fill: K.gold, stroke: INK, 'stroke-width': 2 }, mid);
  P(mid, 'M-34,404 H122 L110,415 H-34Z', ZOO.woodLt);
  patch(mid, 'M-34,405.5 H118 L114,409 H-34Z', lighten(ZOO.woodLt, 0.45));
  // her screen shows a heart beating
  P(mid, 'M38,408 L42,394 H58 L62,408Z', K.steel, THIN);
  R(mid, 4, 334, 92, 62, K.navy, { rx: 8 });
  R(mid, 11, 341, 78, 48, K.suds, { rx: 4, 'stroke-width': 2 });
  Ln(mid, 'M16,368 h13 l6,-15 l9,28 l7,-21 l5,8 h9', K.teal, 3);
  patch(el('g', { class: 'pulse-loop' }, G(mid, 76, 356)), 'M0,7 c-9,-7 -8,-13 -4,-13 c2,0 4,2 4,3 c0,-1 2,-3 4,-3 c4,0 5,6 -4,13Z', K.red);
  // a pot of pens
  Ln(mid, 'M100,388 L96,372 M105,388 L108,370', INK, 5);
  Ln(mid, 'M100,388 L96,372', K.gold, 2.4, { class: 'ln ln2' });
  Ln(mid, 'M105,388 L108,370', K.blue, 2.4, { class: 'ln ln2' });
  R(mid, 93, 386, 20, 21, K.red, { rx: 4, 'stroke-width': 2.5 });

  // ---- Dee, pointing to the soap ------------------------------------------------------
  const deeG = el('g', null, mid);
  shadow(deeG, 186, 500, 46, 7);
  bar(deeG, 'M171,462 V490 M201,462 V490', K.teal, 8, { 'stroke-linecap': 'butt' });
  P(deeG, 'M159,499 q0,-11 9,-11 h9 v11Z M213,499 q0,-11 -9,-11 h-9 v11Z', K.navy, { 'stroke-width': 2.5 });
  drawDee(G(deeG, 186, 380, 0.9), 'point');
  parts.dee = deeG;

  // ---- the low table with the hedgehog patient ---------------------------------------
  shadow(mid, 362, 590, 82, 8);
  bar(mid, 'M304,524 V582 M420,524 V582', K.steelLt, 5);
  R(mid, 298, 553, 128, 8, K.steelLt, { rx: 3 });
  el('path', { d: dots([[304, 586], [420, 586]], 5.5), fill: K.navy, stroke: INK, 'stroke-width': 2 }, mid);
  game.icon(mid, 'room:animal-doctor', 344, 538, 0.42);
  P(mid, 'M392,553 V540 H412 V553Z M396,540 V531 H408 V540Z', K.gold, THIN);
  P(mid, 'M302,498 H420 L432,514 H290Z', K.white);
  P(mid, 'M312,500 H410 L418,511 H304Z', lighten(K.blue, 0.6), THIN);
  R(mid, 290, 514, 142, 11, K.teal, { rx: 4 });
  patch(mid, 'M293,516 h136 v3 h-136Z', K.tealLt);

  // the hedgehog: he sits up, holding out the paw with the plaster on it
  const HW = { 'stroke-width': 2.4 };
  const hog = G(mid, 360, 464, 1.3);
  const hogOpen = el('g', { style: 'transform-origin:0px 30px' }, hog);
  const hogBody = el('g', { style: 'transform-origin:0px 40px' }, hogOpen);
  P(hogBody, 'M-30,22 L-40,6 L-30,2 L-38,-14 L-24,-12 L-26,-30 L-12,-22 L-8,-40 L2,-26 L12,-40 L16,-24 L30,-32 L28,-14 L42,-14 L34,2 L44,10 L32,22Z', K.hog, HW);
  patch(hogBody, 'M-22,16 L-28,4 L-20,2 L-24,-10 L-12,-8 L-12,-22 L-2,-14 L4,-26 L10,-12 L22,-18 L20,-4 L30,-2 L24,8 L30,16Z', K.hogLt);
  E(hogBody, -19, 36, 9, 5.5, K.fur, HW); E(hogBody, 15, 37, 9, 5.5, K.fur, HW);
  E(hogBody, 0, 18, 30, 20, K.fur, HW);
  const sore = el('g', { style: 'transform-origin:25px 24px' }, hogBody);
  P(sore, 'M20,21 C25,10 32,2 38,-5 C44,-14 60,-8 56,3 C53,11 36,24 24,31Z', K.fur, HW);
  const strip = el('g', { transform: 'translate(39 9) rotate(40)' }, sore);
  R(strip, -14, -6, 28, 12, K.white, { rx: 5, 'stroke-width': 2 });
  R(strip, -4.5, -5, 9, 10, K.blush, { stroke: 'none' });
  el('path', { d: dots([[-9.5, -2], [-9.5, 2], [9.5, -2], [9.5, 2]], 1.1), fill: K.steel }, strip);
  loop(sore, rot(-5, 9), 1100);
  for (const x of [-21, 19]) E(hogBody, x, 23, 6.5, 4.5, K.blush, { stroke: 'none', opacity: 0.65 });
  const hogEyes = el('g', { class: 'blink' }, hogBody);
  for (const x of [-11, 10]) { E(hogEyes, x, 10, 4.2, 6, INK, NO); C(hogEyes, x + 1.3, 7.5, 1.7, K.white, NO); }
  C(hogBody, -0.5, 20, 4.5, '#4a2c22', THIN);
  Ln(hogBody, 'M-5.5,26 Q-0.5,31 4.5,26', INK, 2.6);
  loop(hogBody, squash([1, 1], [1.025, 0.97]), 1500);
  // ... and rolled up into a prickly ball
  const hogBall = el('g', { style: 'transform-origin:0px 12px', opacity: 0 }, hog);
  const spiky = (r0, r1) => { let b = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? r0 : r1; b += (i ? 'L' : 'M') + f(Math.cos(a) * r) + ',' + f(12 + Math.sin(a) * r); } return b + 'Z'; };
  P(hogBall, spiky(31, 41), K.hog, HW);
  patch(hogBall, spiky(20, 28), K.hogLt);
  R(hogBall, -12, 32, 26, 11, K.white, { rx: 5.5, 'stroke-width': 2, transform: 'rotate(24 0 38)' });
  parts.hedgehog = hogOpen;

  // ---- a pedal bin in the corner -------------------------------------------------------
  shadow(mid, 830, 456, 30, 5);
  Ln(mid, 'M818,453 H806', INK, 5);
  R(mid, 812, 404, 38, 50, K.steelLt, { rx: 5 });
  patch(mid, 'M838,405.5 h10.5 v47 h-10.5Z', K.steel, 0.6);
  el('path', { d: paw(831, 430, 0.62), fill: K.steel }, mid);
  R(mid, 808, 396, 46, 11, K.teal, { rx: 5 });

  // ---- the big floor scales, with a dial ---------------------------------------------
  const scales = el('g', null, mid);
  shadow(scales, 816, 594, 106, 9);
  R(scales, 756, 450, 16, 92, K.steelLt, { rx: 3 });
  patch(scales, 'M765,452 h5.5 v88 h-5.5Z', K.steel, 0.7);
  P(scales, 'M724,570 L744,538 H892 L906,570Z', K.tealLt);
  R(scales, 724, 569, 182, 23, K.teal, { rx: 6 });
  patch(scales, 'M728,584 h174 v6 h-174Z', K.tealDk, 0.85);
  el('path', { d: dots([[744, 580], [886, 580]], 3.2), fill: K.gold, stroke: INK, 'stroke-width': 2 }, scales);
  const plate = el('g', null, scales);
  R(plate, 730, 560, 170, 8, K.steel, { rx: 3 });
  P(plate, 'M730,562 L748,534 H888 L900,562Z', K.steelLt);
  patch(plate, 'M740,558 L754,537.5 H884 L892,558Z', K.white, 0.75);
  Ln(plate, 'M772,539 L764,557 M800,539 L796,557 M828,539 V557 M856,539 L860,557 M880,539 L888,557', K.steel, 2);
  C(scales, 764, 420, 41, K.teal);
  patch(scales, 'M729,406 C734,390 748,381 764,381 C752,386 740,394 734,410Z', K.tealLt);
  C(scales, 764, 420, 31.5, K.white, THIN);
  d = '';
  for (let a = -120; a <= 120; a += 30) { const c = Math.sin(a * Math.PI / 180), s = -Math.cos(a * Math.PI / 180); d += `M${f(764 + c * 22)},${f(420 + s * 22)} L${f(764 + c * 28)},${f(420 + s * 28)}`; }
  Ln(scales, d, INK, 2.4);
  el('path', { d: paw(764, 437, 0.55), fill: K.tealLt }, scales);
  const needle = el('g', { style: 'transform-origin:764px 420px' }, scales);
  P(needle, 'M760.5,424 L764,394 L767.5,424Z', K.red, THIN);
  C(scales, 764, 420, 5, K.navy, NO);
  parts.scales = scales;

  // ---- a water bowl and a ball on the floor, and two leaves that blew in --------------
  shadow(mid, 236, 644, 40, 6);
  P(mid, 'M204,620 H268 L260,643 H212Z', K.blue);
  patch(mid, 'M207,630 H265.5 L261.5,641.5 H211Z', darken(K.blue, 0.18), 0.8);
  E(mid, 236, 620, 32, 7.5, K.drop);
  el('path', { d: paw(236, 632, 0.5), fill: K.white }, mid);
  shadow(mid, 722, 648, 20, 5);
  C(mid, 722, 632, 16, K.red);
  patch(mid, 'M707,628 C712,620 732,620 737,628 C732,636 712,636 707,628Z', K.white);
  [[944, 566, ZOO.leafLt, 20], [976, 606, '#f0a31e', -30]].forEach(([x, y, c, a], i) => {
    const lf = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, G(mid, x, y));
    el('path', { d: 'M-11,0 C-6,-9 6,-9 12,0 C6,8 -6,8 -11,0Z', fill: c, stroke: INK, 'stroke-width': 2, transform: `rotate(${a})` }, lf);
    loop(lf, [{ transform: 'translateX(-3px) rotate(-14deg)' }, { transform: 'translateX(5px) rotate(16deg)' }], 900 + i * 400);
  });

  // ---- the towel basket: its back and the towels first, then the soap, then its front --
  const basket = el('g', null, mid);
  shadow(basket, 578, 656, 110, 9);
  P(basket, 'M484,578 Q578,552 672,578Z', ZOO.woodDk);
  const towels = el('g', { style: 'transform-origin:578px 584px' }, basket);
  R(towels, 494, 540, 62, 44, K.tileB, { rx: 7 });
  Ln(towels, 'M496,554 H554 M496,567 H554', INK, 2);
  patch(towels, 'M495.5,544 h59 v6 h-59Z', lighten(K.tileB, 0.5));
  C(towels, 652, 562, 20, K.blue);
  Ln(towels, 'M652,562 c5,-6 12,2 4,8 c-12,6 -18,-10 -6,-16', INK, 2);
  R(towels, 556, 554, 82, 30, K.white, { rx: 7 });
  patch(towels, 'M558,566 h78 v5 h-78Z', K.shade);

  // the soap: bright pink, with suds and a twinkle. sync puts it in the right place
  const soapPos = el('g', null, mid);
  const soapFly = el('g', null, soapPos);
  const soapSpin = el('g', null, soapFly);
  const soapBody = el('g', { style: 'transform-origin:0px 18px' }, soapSpin);
  R(soapBody, -30, -18, 60, 36, K.pink, { rx: 14 });
  patch(soapBody, 'M-22,-12 C-16,-16.5 8,-17 18,-14 C4,-13.5 -12,-12 -22,-12Z', K.pinkLt);
  R(soapBody, -16, -5, 32, 12, K.pinkDk, { rx: 6, stroke: 'none' });
  patch(soapBody, 'M-28.5,6 C-22,13 22,13 28.5,6 C28,13 24,16.5 16,16.5 H-16 C-24,16.5 -28,13 -28.5,6Z', K.pinkDk, 0.6);
  P(el('g', { class: 'pulse-loop' }, G(soapBody, 21, -15)), 'M0,-10 L2.6,-2.6 L10,0 L2.6,2.6 L0,10 L-2.6,2.6 L-10,0 L-2.6,-2.6Z', K.white, { 'stroke-width': 1.6 });
  const suds = el('g', { class: 'bob', style: 'animation-duration:2.2s' }, soapFly);
  el('path', { d: dots([[-17, -30, 8], [3, -37, 10.5], [21, -31, 6]]), fill: K.suds, stroke: INK, 'stroke-width': 2 }, suds);
  el('path', { d: dots([[-19.5, -33, 2], [0, -41, 2.6], [19.5, -33, 1.6]]), fill: K.white }, suds);
  parts.soap = soapFly;

  const front = el('g', null, mid);
  bar(front, 'M487,590 C464,590 464,616 492,616 M669,590 C692,590 692,616 664,616', ZOO.woodLt, 4);
  P(front, 'M486,580 H670 L656,648 Q578,661 500,648Z', tex.weave);
  patch(front, 'M632,581.5 H668 L654.6,647 Q636,651 616,653Z', ZOO.woodDk, 0.3);
  patch(front, 'M487.6,581.5 H514 L522,651 Q510,650 501.2,647Z', K.white, 0.25);
  R(front, 478, 569, 200, 16, ZOO.woodLt, { rx: 8 });
  Ln(front, 'M494,571 l7,12 M516,571 l7,12 M538,571 l7,12 M560,571 l7,12 M582,571 l7,12 M604,571 l7,12 M626,571 l7,12 M648,571 l7,12', ZOO.woodDk, 2);
  // one towel hangs over the rim, ready to flop
  const flop = el('g', { style: 'transform-origin:526px 570px' }, front);
  P(flop, 'M502,566 H550 V620 Q526,630 502,620Z', K.gold);
  patch(flop, 'M503.5,596 H548.5 V606 H503.5Z', K.white, 0.9);
  patch(flop, 'M503.5,567.5 H548.5 V574 H503.5Z', lighten(K.gold, 0.5));
  parts.basket = front;
  const fx = el('g', { 'pointer-events': 'none' }, mid);

  // ----------------------------------------------------------------- foreground
  // the door frame we look in through, and a pot plant just inside
  el('path', { d: 'M-30,-10 H9 V800 H-30Z M1013,-10 H1054 V800 H1013Z', fill: K.white }, fg);
  el('path', { d: 'M1,-10 H9 V800 H1Z M1013,-10 H1021 V800 H1013Z', fill: K.shade }, fg);
  Ln(fg, 'M9,-10 V800 M1013,-10 V800', INK, 3);
  const plant = el('g', null, fg);
  shadow(plant, 50, 676, 58, 8);
  const fronds = el('g', { class: 'sway', style: 'transform-box:view-box;animation-duration:4.6s;transform-origin:50px 620px' }, plant);
  [['M44,620 C14,568 -26,548 -36,478 C8,508 38,548 50,614Z', ZOO.leafDk], ['M48,620 C44,548 64,498 102,460 C96,518 80,568 58,620Z', ZOO.leaf], ['M46,620 C28,556 24,508 34,448 C56,500 60,556 54,620Z', ZOO.leafLt], ['M50,622 C74,588 100,576 126,574 C108,600 82,614 56,626Z', ZOO.leafDk]].forEach(([dd, c]) => P(fronds, dd, c));
  P(plant, 'M10,618 H90 L80,680 H20Z', K.blue);
  patch(plant, 'M11.5,619.5 H88.5 L86.5,632 H13.5Z', lighten(K.blue, 0.45));

  // the ending: flags across the room, two balloons on the basket and a party hat for
  // the hedgehog. Built the first time the level is finished.
  let festive = null, hat = null;
  const balloon = (x, y, col, tx, ty, i) => {
    const b = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:${tx}px ${ty}px;animation-duration:${2.3 + (i % 3) * 0.5}s;animation-delay:${-i * 0.7}s` }, festive);
    Ln(b, `M${tx},${ty} Q${(x + tx) / 2 + 8},${(y + ty) / 2 + 12} ${x},${y + 24}`, K.white, 2.5);
    Ln(b, `M${tx},${ty} Q${(x + tx) / 2 + 8},${(y + ty) / 2 + 12} ${x},${y + 24}`, K.steel, 1.2);
    P(b, `M${x - 5},${y + 27} L${x},${y + 19} L${x + 5},${y + 27}Z`, col, THIN);
    E(b, x, y, 19, 23, col);
    el('ellipse', { cx: x - 7, cy: y - 8, rx: 4, ry: 7, fill: K.white, opacity: 0.5 }, b);
  };
  const buildFestive = () => {
    festive = el('g', { 'pointer-events': 'none' }, fg);
    bunting(festive, 14, 62, 1010, 62, 13, 44);
    [[664, 494, K.blue], [698, 460, K.gold], [654, 440, K.red]].forEach(([x, y, c], i) => balloon(x, y, c, 690, 604, i));
    hat = el('g', null, hogBody);
    P(hat, 'M-13,-27 L4,-62 L17,-23Z', K.gold, HW);
    patch(hat, 'M-7.5,-38 L11.5,-40 L14,-32.5 L-10.5,-30.5Z', K.red);
    C(hat, 4, -63, 5, K.red, HW);
  };

  // ---- states and small animations ---------------------------------------------------
  const REST = -62, WEIGHED = 24;                // where the needle points: nothing on the scales, the soap on them
  const sync = s => {
    const n = slips(s), there = !s.flags.soapTaken;
    const [x, y, k] = SOAP_SPOT[n];
    soapPos.setAttribute('transform', `translate(${x} ${y}) scale(${k})`);
    show(soapPos, there);
    needle.style.transform = `rotate(${n === 1 && there ? WEIGHED : REST}deg)`;
    if (s.ended && !festive) buildFestive();
    if (festive) { show(festive, !!s.ended); show(hat, !!s.ended); }
  };

  /** A soap bubble swells at (x, y), drifts up and pops. */
  const bubble = (x, y, r, delay = 0) => {
    const b = el('g', { opacity: 0 }, fx);
    C(b, 0, 0, r, K.suds, THIN);
    C(b, -r * 0.3, -r * 0.35, r * 0.26, K.white, NO);
    tween(b, [
      { transform: `translate(${f(x)}px,${f(y)}px) scale(0.3)`, opacity: 0 },
      { transform: `translate(${f(x)}px,${f(y - 6)}px) scale(1)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${f(x + 6)}px,${f(y - 26)}px) scale(1.35)`, opacity: 0 },
    ], { duration: 640, delay, easing: 'ease-out' }).then(() => b.remove());
  };
  /** Drops of water squirt out from (x, y). */
  const squirt = (x, y) => {
    [[-34, -30], [-10, -46], [18, -40], [40, -18]].forEach(([dx, dy], i) => {
      const p = el('g', { opacity: 0 }, fx);
      P(p, 'M0,-7 q6,8 0,12 q-6,-4 0,-12Z', K.drop, { 'stroke-width': 1.6 });
      tween(p, [
        { transform: `translate(${x}px,${y}px) scale(0.6)`, opacity: 1 },
        { transform: `translate(${x + dx}px,${y + dy}px) scale(1.1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x + dx * 1.3}px,${y + dy * 0.5 + 16}px) scale(0.8)`, opacity: 0 },
      ], { duration: 460, delay: i * 25, easing: 'ease-out' }).then(() => p.remove());
    });
  };
  /**
   * The soap squirts away from one spot and flies to the next in a high arc, spinning,
   * with bubbles behind it. (sync has already put it at `to`.) top is how high the arc goes.
   */
  const fly = async (from, to, top, turns, ms = 620) => {
    const [x0, y0, k0] = from, [x1, y1, k1] = to;
    const cy = 2 * top - (y0 + y1) / 2, T0 = 0.15, N = 10;
    const at = t => [x0 + (x1 - x0) * t, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
    const frame = t => { const [x, y] = at(t); return `translate(${f((x - x1) / k1)}px,${f((y - y1) / k1)}px) scale(${((k0 + (k1 - k0) * t) / k1).toFixed(3)})`; };
    const frames = [{ transform: frame(0), offset: 0 }];
    for (let i = 0; i <= N; i++) frames.push({ transform: frame(i / N), offset: T0 + (1 - T0) * i / N });
    for (const t of [0.22, 0.42, 0.62, 0.82]) { const [x, y] = at(t); bubble(x, y + 8, 7 + (t * 10) % 4, ms * (T0 + (1 - T0) * t) + 40); }
    squirt(x0, y0 + 6);
    tween(soapBody, [{ transform: 'scale(1,1)', offset: 0 }, { transform: 'scale(1.3,0.6)', offset: 0.09 }, { transform: 'scale(0.82,1.25)', offset: 0.2 }, { transform: 'scale(1,1)', offset: 0.4 }, { transform: 'scale(1,1)', offset: 1 }], { duration: ms, fill: 'none', easing: 'linear' });
    tween(soapSpin, [{ transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(0deg)', offset: T0 }, { transform: `rotate(${turns * 360}deg)`, offset: 1 }], { duration: ms, fill: 'none', easing: 'linear' });
    tween(deeG, lift(0, -11, 0, -4, 0), { duration: 440, delay: 120, fill: 'none' });       // Dee jumps: whoops!
    await tween(soapFly, frames, { duration: ms, fill: 'none', easing: 'linear' });
    tween(soapBody, squash([1.28, 0.68], [0.9, 1.14], [1.05, 0.95], [1, 1]), { duration: 320, fill: 'none' });
    for (let i = 0; i < 3; i++) bubble(x1 - 26 + i * 26, y1 - 22 - (i % 2) * 10, 6 + i * 1.5, i * 70);
  };

  return {
    parts,
    sync,
    destroy() { loops.forEach(a => a.cancel()); },
    react: {
      // the marker slides up to the giraffe, down to the hedgehog and back
      chart: async () => {
        tween(marker, lift(0, -82, -82, 74, 74, 0), { duration: 1150, fill: 'none' });
        await wait(480);
      },
      // the lid lifts and the treats jiggle
      jar: async () => {
        tween(lid, [{ transform: 'translateY(0px) rotate(0deg)' }, { transform: 'translateY(-20px) rotate(-16deg)', offset: 0.3 }, { transform: 'translateY(-20px) rotate(-12deg)', offset: 0.6 }, { transform: 'translateY(2px) rotate(0deg)', offset: 0.88 }, { transform: 'translateY(0px) rotate(0deg)' }], { duration: 900, fill: 'none' });
        tween(treats, [[0, 0, 0], [0, -9, -5], [0, 0, 4], [0, -6, -3], [0, 0, 2], [0, 0, 0]].map(([x, y, a]) => ({ transform: `translate(${x}px,${y}px) rotate(${a}deg)` })), { duration: 760, delay: 120, fill: 'none' });
        await wait(480);
      },
      // the plate dips and the needle swings
      scales: async () => {
        const r = slips(game.state) === 1 && !game.flags.soapTaken ? WEIGHED : REST;
        tween(needle, rot(r, r + 96, r + 30, r + 70, r - 12, r + 14, r), { duration: 1100, fill: 'none' });
        tween(plate, lift(0, 5, 0, 3, 0), { duration: 420, fill: 'none' });
        await wait(460);
      },
      // the towel flips up over the rim and flops back down
      basket: async () => {
        tween(flop, [{ transform: 'scaleY(1) rotate(0deg)' }, { transform: 'scaleY(-0.7) rotate(-8deg)', offset: 0.32 }, { transform: 'scaleY(-0.55) rotate(6deg)', offset: 0.5 }, { transform: 'scaleY(1.12) rotate(0deg)', offset: 0.82 }, { transform: 'scaleY(1) rotate(0deg)' }], { duration: 820, fill: 'none' });
        tween(towels, squash([1, 1], [1.03, 0.9], [0.98, 1.08], [1, 1]), { duration: 420, fill: 'none' });
        await wait(460);
      },
      // he curls into a prickly ball, rolls a little way and uncurls
      hedgehog: async () => {
        tween(hogOpen, [
          { transform: 'scale(1)', opacity: 1, offset: 0 }, { transform: 'scale(0.72)', opacity: 0, offset: 0.14 },
          { transform: 'scale(0.72)', opacity: 0, offset: 0.8 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.92 }, { transform: 'scale(1)', opacity: 1, offset: 1 },
        ], { duration: 1200, fill: 'none', easing: 'linear' });
        tween(hogBall, [
          { transform: 'translateX(0px) rotate(0deg) scale(0.7)', opacity: 0, offset: 0 }, { transform: 'translateX(0px) rotate(0deg) scale(1)', opacity: 1, offset: 0.14 },
          { transform: 'translateX(22px) rotate(150deg) scale(1)', opacity: 1, offset: 0.44 }, { transform: 'translateX(0px) rotate(0deg) scale(1)', opacity: 1, offset: 0.78 },
          { transform: 'translateX(0px) rotate(0deg) scale(0.8)', opacity: 0, offset: 0.9 }, { transform: 'translateX(0px) rotate(0deg) scale(0.8)', opacity: 0, offset: 1 },
        ], { duration: 1200, fill: 'none', easing: 'linear' });
        await wait(520);
      },
      // whoops: out of the dish, across the room and onto the scales
      'soap-slip-1': async () => {
        tween(dish, rot(0, -7, 5, -3, 0), { duration: 380, fill: 'none' });
        tween(needle, [REST, REST, WEIGHED + 62, WEIGHED - 26, WEIGHED + 14, WEIGHED].map((a, i) => ({ transform: `rotate(${a}deg)`, offset: [0, 0.5, 0.62, 0.76, 0.9, 1][i] })), { duration: 1240, fill: 'none', easing: 'linear' });
        await fly(SOAP_SPOT[0], SOAP_SPOT[1], 168, 2);
        tween(plate, lift(0, 7, 0, 3, 0), { duration: 380, fill: 'none' });
      },
      // whoops again: off the scales and into the towel basket
      'soap-slip-2': async () => {
        tween(needle, rot(WEIGHED, REST - 22, REST + 14, REST - 6, REST), { duration: 620, fill: 'none' });
        tween(plate, lift(0, -7, 2, 0), { duration: 300, fill: 'none' });
        await fly(SOAP_SPOT[1], SOAP_SPOT[2], 352, -2);
        tween(towels, squash([1, 1], [1.04, 0.86], [0.98, 1.08], [1, 1]), { duration: 380, fill: 'none' });
        tween(flop, rot(0, -9, 6, -3, 0), { duration: 460, fill: 'none' });
      },
    },
  };
}
