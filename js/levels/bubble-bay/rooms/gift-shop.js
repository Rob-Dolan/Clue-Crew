// Gift Shop: Nan, the tall plush rack and the red Lost Box hidden behind it.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, bandsV, shadow, pattern, dither, planks, lighten, darken, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { nan as drawNan } from '../cast.js';

const ID = 'gift-shop';
const H = T.hints[ID];
const ROLL = 164;   // how far the rack rolls aside

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#b0567a',

  lights: () => [
    { x: 292, y: 392, r: 178 },                      // Nan's torch
    { x: 500, y: 436, rx: 170, ry: 80, a: 0.5 },     // its beam across the shop...
    { x: 664, y: 462, r: 142, a: 0.85 },             // ...landing on the plush rack
    { x: 512, y: 176, rx: 500, ry: 124, a: 0.6 },    // battery fairy lights
  ],

  objects: [
    { id: 'plush-shark', label: 'plush shark', box: [258, 114, 126, 86], fun: true, sound: 'boing', tap: g => g.react('plush-shark', 'pop') },
    { id: 'snow-globe', label: 'snow\nglobe', box: [468, 204, 88, 100], fun: true, sound: 'twinkle', tap: g => g.react('snow-globe', 'shake') },
    { id: 'spinner', label: 'postcard\nspinner', box: [432, 388, 110, 222], fun: true, sound: 'squeak', tap: g => g.react('spinner', 'spin', 900) },
    { id: 'till', label: 'old till', box: [32, 340, 118, 108], fun: true, sound: 'twinkle', tap: g => g.react('till', 'pop') },
    {
      id: 'nan', label: 'Nan', box: [170, 254, 134, 176], mouth: [262, 286],
      tap: async g => {
        await g.say('nan', T.nan);
        if (!g.flags.metNan) g.set('metNan');
      },
    },
    {
      id: 'lost-box', label: 'red Lost Box\n?  mitten', box: [548, 474, 184, 114],
      show: s => !!s.flags.rackMoved,
      tap: g => g.openCloseup('lost-box'),
    },
    {
      id: 'rack', label: 'tall plush rack\n(on wheels)',
      box: s => s.flags.rackMoved ? [594 + ROLL, 192, 190, 420] : [594, 192, 190, 420],
      tap: async g => {
        if (g.flags.rackMoved) return g.react('rack');   // the plush toys jiggle
        g.set('rackMoved');
        await g.react('rack', 'shake');                  // the rack rolls aside on its wheels...
        g.find('lost-box');                              // ...and uncovers the red Lost Box
      },
    },
  ],

  hint(s) {
    if (s.flags.straightTaken) return null;
    if (!s.flags.rackMoved) return { id: 'box', nudge: H.box[0], clear: H.box[1], sparkle: 'rack' };
    return { id: 'inside', nudge: H.inside[0], clear: H.inside[1], sparkle: 'lost-box' };
  },

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (512, 300). The back wall runs from
// x 120 to 904 and y 84 to 456; the side walls and floorboards converge on it.
// ============================================================================

const K = {
  wall: '#c2587f', wallLt: '#da7c9f', wallDk: '#9c406a', wallDeep: '#742c56',
  nook: '#84396b', nookDk: '#5e2550', ceil: '#3a2148', ceilLt: '#56336c',
  wood: '#d99a48', woodLt: '#f4c478', woodDk: '#a86e2a',
  floor: '#2f8f93', floorLt: '#44a8a4', floorDk: '#216a73',
  cream: '#fdf3d8', red: '#e9483f', redDk: '#b02a3a', redLt: '#ff8a7c',
  gold: '#ffd23f', goldDk: '#e0a81e', orange: '#ff9a3c',
  blue: '#4f8fe8', blueDk: '#2c5fb5', green: '#49b86b', greenDk: '#2a7f43',
  pink: '#ff8ac8', purple: '#a070d0',
  metal: '#8a9fbd', metalLt: '#c6cde0', metalDk: '#5d6380',
};

const VP = { x: 512, y: 300 };

// circles and ellipses as path data, so many of them can share one element
const circ = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
const ell = (x, y, rx, ry) => `M${x - rx},${y}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0Z`;
const r2 = n => +n.toFixed(2);

/** The face every toy shares: dot eyes with a white highlight, rosy cheeks, a small smile. */
function face(g, x, y, gap, r = 4.4, smile = true) {
  el('path', { d: ell(x - gap - r * 1.9, y + r * 1.8, r * 1.5, r) + ell(x + gap + r * 1.9, y + r * 1.8, r * 1.5, r), fill: '#ff8f85', opacity: 0.65 }, g);
  let d = ell(x - gap, y, r, r * 1.4) + ell(x + gap, y, r, r * 1.4);
  if (smile) d += `M${r2(x - r * 1.1)},${r2(y + r * 1.7)}Q${x},${r2(y + r * 3.4)} ${r2(x + r * 1.1)},${r2(y + r * 1.7)}Q${x},${r2(y + r * 2.5)} ${r2(x - r * 1.1)},${r2(y + r * 1.7)}Z`;
  el('path', { d, fill: INK, stroke: INK, 'stroke-width': 1, 'stroke-linejoin': 'round' }, g);
  el('path', { d: circ(r2(x - gap + r * 0.3), r2(y - r * 0.55), r2(r * 0.42)) + circ(r2(x + gap + r * 0.3), r2(y - r * 0.55), r2(r * 0.42)), fill: '#fff' }, g);
}

// Toys, Toy style: round shapes, dot eyes, rosy cheeks. Each sits on (0, 0) and is
// about 60 to 110 wide; o carries the outline weight for the size it is drawn at.
const TOY = {
  shark(g, o, col = K.metal, dk = K.metalDk) {
    P(g, 'M36,-32 L60,-58 L54,-30 L62,-6 L36,-18Z', dk, o);
    P(g, 'M-10,-52 L8,-74 L18,-50Z', dk, o);
    P(g, 'M-54,-26 C-54,-62 32,-62 46,-26 C36,2 -46,2 -54,-26Z', col, o);
    patch(g, 'M-51,-17 C-40,0 34,0 44,-22 C22,-9 -30,-7 -51,-17Z', '#f1f5fc');
    patch(g, 'M-38,-46 C-26,-57 0,-59 18,-53 C0,-55 -22,-53 -38,-46Z', lighten(col, 0.4));
    P(g, 'M-2,-12 L6,4 L16,-12Z', dk, o);
    face(g, -27, -31, 11, 4.6);
  },
  octo(g, o, col = K.purple) {
    const dk = darken(col, 0.2);
    P(g, ell(-22, -8, 8, 9) + ell(-8, -5, 8, 9) + ell(8, -5, 8, 9) + ell(22, -8, 8, 9), dk, o);
    P(g, 'M-32,-28 C-32,-72 32,-72 32,-28 C32,-12 18,-7 0,-7 C-18,-7 -32,-12 -32,-28Z', col, o);
    patch(g, 'M-22,-46 C-16,-60 2,-64 12,-60 C0,-60 -14,-56 -22,-46Z', lighten(col, 0.4));
    face(g, 0, -34, 12, 4.4);
  },
  whale(g, o, col = K.blue) {
    P(g, 'M30,-34 C40,-48 42,-58 36,-68 C48,-66 54,-60 56,-52 C62,-58 70,-58 76,-54 C70,-40 56,-28 44,-20Z', darken(col, 0.18), o);
    P(g, 'M-40,-24 C-40,-60 30,-60 44,-24 C40,0 -34,2 -40,-24Z', col, o);
    patch(g, 'M-38,-17 C-30,0 34,0 42,-19 C20,-8 -20,-6 -38,-17Z', '#dff1ff');
    Ln(g, 'M-6,-57 C-6,-68 -16,-70 -18,-63 M-6,-57 C-6,-68 4,-70 6,-63', '#bfe9ff', 3.5);
    face(g, -15, -30, 11, 4.4);
  },
  penguin(g, o) {
    P(g, 'M-22,-36 L-35,-14 L-21,-18Z M22,-36 L35,-14 L21,-18Z', '#2a2f4a', o);
    P(g, ell(-9, -2, 9, 4.5) + ell(9, -2, 9, 4.5), K.orange, o);
    E(g, 0, -32, 24, 30, '#2a2f4a', o);
    E(g, 0, -26, 16, 22, '#fff', NO);
    P(g, 'M-5,-37 L5,-37 L0,-29Z', K.orange, o);
    face(g, 0, -45, 9, 3.8, false);
  },
  turtle(g, o) {
    P(g, 'M-35,-4 C-35,-60 35,-60 35,-4Z', '#3f9e58', o);
    patch(g, 'M-23,-32 C-13,-49 13,-49 23,-32 C8,-41 -8,-41 -23,-32Z', '#6cc47c');
    P(g, ell(-27, -3, 9, 6) + ell(27, -3, 9, 6), '#72c24e', o);
    C(g, 0, -22, 20, '#9be072', o);
    face(g, 0, -25, 8, 3.8);
  },
  star(g, o, col = K.pink) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 19 : 36;
      d += `${i ? 'L' : 'M'}${r2(Math.cos(a) * r)},${r2(-33 + Math.sin(a) * r)}`;
    }
    P(g, d + 'Z', col, o);
    face(g, 0, -34, 8, 3.8);
  },
  crab(g, o) {
    Ln(g, 'M-24,-12 L-36,-2 M-18,-8 L-26,2 M24,-12 L36,-2 M18,-8 L26,2', K.redDk, 5);
    P(g, 'M-28,-34 C-46,-38 -50,-58 -38,-64 L-37,-52 L-27,-60 C-22,-50 -24,-42 -28,-34Z M28,-34 C46,-38 50,-58 38,-64 L37,-52 L27,-60 C22,-50 24,-42 28,-34Z', K.red, o);
    E(g, 0, -24, 31, 21, K.red, o);
    patch(g, 'M-20,-34 C-12,-42 6,-44 14,-41 C2,-41 -10,-39 -20,-34Z', K.redLt);
    face(g, 0, -25, 10, 4.2);
  },
  fish(g, o, col = K.orange) {
    P(g, 'M24,-28 L46,-48 L42,-28 L46,-8Z', darken(col, 0.15), o);
    P(g, 'M-36,-28 C-36,-58 20,-58 30,-28 C20,2 -36,2 -36,-28Z', col, o);
    patch(g, 'M-2,-52 C3,-40 3,-16 -2,-4 L8,-5 C13,-16 13,-40 8,-51Z', '#fff');
    face(g, -18, -31, 9, 4.2);
  },
  jelly(g, o, col = K.pink) {
    Ln(g, 'M-16,-22 q-6,10 0,21 M0,-22 q6,10 0,22 M16,-22 q6,10 0,21', darken(col, 0.18), 6);
    P(g, 'M-28,-22 C-28,-68 28,-68 28,-22 Q14,-13 0,-22 Q-14,-13 -28,-22Z', col, o);
    patch(g, 'M-19,-42 C-13,-56 2,-60 11,-56 C0,-56 -12,-52 -19,-42Z', lighten(col, 0.45));
    face(g, 0, -38, 10, 4.2);
  },
  sub(g, o, col = K.gold, dk = K.goldDk) {
    P(g, 'M-3,-40 V-56 H9 V-50 H3 V-40Z', dk, o);
    P(g, 'M34,-32 L46,-38 V-6 L34,-12Z', K.red, o);
    P(g, 'M-38,-22 C-38,-46 38,-46 38,-22 C38,0 -38,0 -38,-22Z', col, o);
    patch(g, 'M-34,-14 C-26,-2 26,-2 34,-14 C20,-7 -20,-7 -34,-14Z', dk);
    P(g, circ(-16, -24, 7.5) + circ(6, -24, 7.5), '#bfe9ff', o);
  },
  bucket(g, o, col = K.red, spade = K.gold) {
    P(g, 'M10,-36 L17,-62 L11,-64 L15,-80 L32,-76 L28,-60 L22,-61 L17,-34Z', spade, o);
    P(g, 'M-21,-38 H21 L16,0 H-16Z', col, o);
    patch(g, 'M-18,-22 H18 L17,-13 H-17Z', lighten(col, 0.45));
    R(g, -24, -43, 48, 9, lighten(col, 0.25), { rx: 3, ...o });
  },
  ball(g, o) {
    C(g, 0, -25, 25, '#fff', o);
    patch(g, 'M0,-50 C-16,-40 -16,-10 0,0 C-28,-2 -32,-46 0,-50Z', K.red);
    patch(g, 'M0,-50 C14,-40 14,-10 0,0 C6,-14 6,-36 0,-50Z', K.blue);
    patch(g, 'M12,-47 C30,-36 30,-14 12,-3 C22,-16 22,-34 12,-47Z', K.gold);
    C(g, 0, -25, 25, 'none', { ...o, class: 'ln' });
  },
  /** Snow globe. Returns the group that holds the snow, so the big one can swirl. */
  globe(g, o, base = K.red) {
    P(g, 'M-19,0 L-15,-15 H15 L19,0Z', base, o);
    C(g, 0, -38, 24, '#c9ecff', o);
    patch(g, 'M-21,-28 C-12,-37 12,-37 21,-28 C17,-17 -17,-17 -21,-28Z', '#ffffff');
    P(g, 'M-7,-31 L0,-52 L7,-31Z', K.green, { 'stroke-width': o['stroke-width'] * 0.7 });
    const snow = el('g', { style: 'transform-origin:0px -38px' }, g);
    el('path', { d: [[-12, -46], [9, -50], [14, -38], [-15, -34], [-3, -56], [3, -40], [-8, -24]].map(([x, y]) => circ(x, y, 1.7)).join(''), fill: '#fff' }, snow);
    patch(g, 'M-16,-50 q6,-8 14,-8 q-8,3 -10,11Z', '#fff', 0.85);
    return snow;
  },
};

function art(game, layer) {
  // five depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const wall = game.depth('back-wall', 4);
  const mid = game.depth('middle-stage', 7);
  const hang = game.depth('fairy-lights', 9.5);
  const fg = game.depth('foreground', 12);
  const wdefs = el('defs', null, wall);
  const defs = el('defs', null, mid);
  const parts = {};
  const loops = [];
  const loop = (node, frames, opts) => { if (node.animate) loops.push(node.animate(frames, { iterations: Infinity, easing: 'ease-in-out', ...opts })); };

  const tex = {
    wood: planks(defs, 'gs-wood', K.wood, K.woodDk, 30, 64),
    cab: planks(wdefs, 'gs-cab', K.wood, K.woodDk, 32, 70),
    ditherL: dither(wdefs, 'gs-dither-l', K.wallDk, K.wallDeep, 4),
    ditherR: dither(wdefs, 'gs-dither-r', K.wall, K.wallDk, 4),
    peg: pattern(defs, 'gs-peg', 18, 18, p => {
      el('rect', { width: 18, height: 18, fill: '#2f9296' }, p);
      el('circle', { cx: 9, cy: 9, r: 2, fill: '#21686f' }, p);
    }),
  };
  /** Draw a toy standing on (x, y), keeping the one outline weight whatever its size. */
  const put = (parent, x, y, s, kind, ...a) => {
    const g = G(parent, x, y, s);
    const out = TOY[kind](g, { 'stroke-width': r2(3 / s) }, ...a);
    return out || g;
  };
  const pivot = (parent, at = '50% 100%') => el('g', { style: `transform-box:fill-box;transform-origin:${at}` }, parent);

  // --------------------------------------------------------- far background
  // the storm outside, seen through the round window: rain and a far lighthouse
  bandsV(far, 440, 80, 152, 150, ['#232a5c', '#39437e', '#4d5894']);
  el('path', { d: 'M440,130 q22,-20 46,-6 q16,-18 42,-4 q24,-12 64,10 v-52 h-152Z', fill: '#1b2150' }, far);
  el('path', { d: 'M534,196 L539,160 H549 L554,196Z M440,186 q19,-8 38,0 t38,0 t38,0 t38,0 v44 h-152Z', fill: '#1b2150' }, far);
  el('circle', { cx: 544, cy: 155, r: 5.5, fill: '#fff3b0', class: 'flicker' }, far);
  for (let i = 0; i < 5; i++) {
    const drop = el('g', { class: 'rise', style: `--rise:${46 + (i % 3) * 14}px;--t:${1.3 + (i % 3) * 0.3}s;--dl:${-i * 0.41}s` }, far);
    Ln(drop, `M${484 + i * 15},${112 + ((i * 37) % 40)} l-3,13`, '#cfe6ff', 2.5);
  }

  // -------------------------------------------------------------- back wall
  // ceiling, with boards running to the vanishing point
  el('path', { d: 'M-40,-20 H1064 V-4 L904,84 H120 L-40,-4Z', fill: K.ceil }, wall);
  Ln(wall, [250, 381, 512, 643, 774].map(x => `M${x},84 L${r2(512 + (x - 512) * 1.5)},-24`).join(' ') + ' M40,40 H984', K.ceilLt, 6);
  // side walls
  el('path', { d: 'M-40,-4 L120,84 V480 L-40,548Z', fill: K.wallDk }, wall);
  el('path', { d: 'M92,68.6 L120,84 V480 L92,491.9Z', fill: tex.ditherL }, wall);
  el('path', { d: 'M-40,-4 L20,29 V514.5 L-40,548Z', fill: K.wall }, wall);
  el('path', { d: 'M1064,-4 L904,84 V480 L1064,548Z', fill: K.wall }, wall);
  el('path', { d: 'M932,68.6 L904,84 V480 L932,491.9Z', fill: tex.ditherR }, wall);
  el('path', { d: 'M1064,-4 L990,36.7 V516.5 L1064,548Z', fill: K.wallLt }, wall);
  // shelves on the side walls, running back in perspective
  const sideShelves = 'M120,196 L-40,153.6 M120,300 L-40,300 M120,404 L-40,446.4 M904,196 L1064,153.6 M904,300 L1064,300 M904,404 L1064,446.4';
  Ln(wall, sideShelves, INK, 9); Ln(wall, sideShelves, K.woodDk, 5);
  [['bucket', 72, 183, 0.72, K.blue, K.red], ['ball', 62, 299, 0.9], ['bucket', 64, 418, 0.8, K.gold, K.green]]
    .forEach(([kind, x, y, s, ...a]) => put(wall, x, y, s, kind, ...a.map(c => distant(c, 0.25))));
  // a picture poster on the right wall
  P(wall, 'M918,314 L986,311 V402 L918,396Z', K.cream, { 'stroke-width': 2 });
  el('path', { d: 'M924,320 L980,318 V372 L924,370Z', fill: '#5fb6e6' }, wall);
  game.icon(wall, 'room:penguin-beach', 952, 345, 0.4);

  // the back of the shelves, with the round window cut out so the storm shows from the layer behind
  el('path', { d: `M120,84 H904 V480 H120Z ${circ(516, 148, 40)}`, fill: K.nook, 'fill-rule': 'evenodd' }, wall);
  // three flat tones in each bay: shade under the board above, light above the board below
  patch(wall, 'M124,98 H900 V114 H124Z M124,205 H900 V221 H124Z M124,309 H900 V325 H124Z', K.nookDk, 0.6);
  patch(wall, 'M124,172 H470 V196 H124Z M562,172 H900 V196 H562Z M124,276 H900 V300 H124Z M124,380 H900 V404 H124Z', K.wallDk, 0.55);

  // round window: brass ring, bolts, glint
  C(wall, 516, 148, 43, 'none', { stroke: INK, 'stroke-width': 14, class: 'ln' });
  C(wall, 516, 148, 43, 'none', { stroke: K.goldDk, 'stroke-width': 8, class: 'ln' });
  el('path', { d: [0, 1, 2, 3, 4, 5].map(i => circ(r2(516 + Math.cos(i * Math.PI / 3 + 0.5) * 43), r2(148 + Math.sin(i * Math.PI / 3 + 0.5) * 43), 2.4)).join(''), fill: K.gold }, wall);
  patch(wall, 'M494,124 l14,0 l-18,34 l-12,0Z', '#ffffff', 0.2);

  // stock on the back shelves: [toy, x, row, size, colours]
  const ROW = [196, 300, 404];
  [
    ['ball', 164, 0, 0.95], ['sub', 222, 0, 0.82], ['star', 428, 0, 0.8, K.gold], ['globe', 602, 0, 0.82, K.blue],
    ['whale', 682, 0, 0.82], ['penguin', 766, 0, 0.92], ['octo', 840, 0, 0.9],
    ['bucket', 162, 1, 0.9, K.green, K.gold], ['turtle', 340, 1, 0.92], ['sub', 434, 1, 0.78, K.red, K.redDk], ['bucket', 588, 1, 0.84, K.blue, K.red],
    ['fish', 686, 1, 0.95], ['jelly', 762, 1, 0.95], ['shark', 838, 1, 0.64, K.pink, '#d95fa4'],
    ['ball', 158, 2, 0.8], ['crab', 338, 2, 0.84], ['bucket', 422, 2, 0.95, K.gold, K.red], ['bucket', 500, 2, 0.95, K.red, K.blue], ['bucket', 574, 2, 0.95, K.green, K.gold],
    ['globe', 676, 2, 0.9, K.purple], ['octo', 746, 2, 0.84, K.orange], ['penguin', 812, 2, 0.8], ['star', 864, 2, 0.62, K.pink],
  ].forEach(([kind, x, r, s, ...a]) => put(wall, x, ROW[r], s, kind, ...a));
  // gift boxes, mostly behind Nan
  R(wall, 190, 238, 58, 62, K.blue); R(wall, 252, 252, 46, 48, K.pink);
  Ln(wall, 'M219,240 V298 M192,266 H246 M275,254 V298', K.cream, 6);

  // the plush shark that squashes
  const sharkW = el('g', { class: 'breathe' }, wall);
  put(sharkW, 320, 196, 1, 'shark');
  parts['plush-shark'] = sharkW;

  // the snow globe that swirls
  const globeW = pivot(wall);
  const snowA = put(globeW, 512, 300, 1.5, 'globe', K.goldDk);
  const snowB = el('g', { style: 'transform-origin:0px -38px' }, snowA.parentNode);
  el('path', { d: [[-6, -44], [12, -44], [6, -28], [-14, -40], [2, -52], [-4, -32], [15, -30]].map(([x, y]) => circ(x, y, 1.4)).join(''), fill: '#fff' }, snowB);
  loop(snowA, [{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }], { duration: 3600, direction: 'alternate' });
  loop(snowB, [{ transform: 'rotate(8deg)' }, { transform: 'rotate(-8deg)' }], { duration: 4700, direction: 'alternate' });
  parts['snow-globe'] = globeW;

  // the shelf frame: crown board, uprights, boards and the cupboards underneath
  R(wall, 124, 84, 776, 14, K.woodLt);
  [127, 383, 631, 887].forEach(x => R(wall, x, 98, 10, 318, K.wood));
  ROW.forEach(y => R(wall, 124, y, 776, 9, K.woodLt));
  patch(wall, ROW.map(y => `M126,${y + 5.5} H898 V${y + 7.5} H126Z`).join(' '), K.woodDk, 0.8);
  R(wall, 124, 413, 776, 70, tex.cab);
  Ln(wall, 'M254,416 V480 M383,416 V480 M510,416 V480 M637,416 V480 M766,416 V480', K.woodDk, 3);
  el('path', { d: [240, 268, 369, 397, 496, 524, 623, 651, 752, 780].map(x => circ(x, 436, 4)).join(''), fill: K.gold, stroke: INK, 'stroke-width': 1.5 }, wall);
  // picture rail where the walls meet the ceiling, and the two corners
  Ln(wall, 'M-40,-4 L120,84 M904,84 L1064,-4', INK, 7); Ln(wall, 'M-40,-4 L120,84 M904,84 L1064,-4', K.gold, 3);
  Ln(wall, 'M120,98 V480 M904,98 V480', INK, 3);

  // ------------------------------------------------------------ middle stage
  // floorboards running back to the vanishing point
  el('path', { d: 'M-40,534 L120,456 H904 L1064,534 V820 H-40Z' }, el('clipPath', { id: 'gs-floor' }, defs));
  const floor = el('g', { 'clip-path': 'url(#gs-floor)' }, mid);
  el('rect', { x: -40, y: 440, width: 1104, height: 380, fill: K.floor }, floor);
  const ray = (i, y) => r2(VP.x + i * 132 * (y - VP.y) / 500);
  let lightBoards = '', seams = '', ends = '';
  for (let i = -16; i < 16; i++) {
    if (i & 1) lightBoards += `M${ray(i, 440)},440 L${ray(i + 1, 440)},440 L${ray(i + 1, 820)},820 L${ray(i, 820)},820Z`;
    seams += `M${ray(i, 440)},440 L${ray(i, 820)},820`;
    for (const k of [0, 1]) {
      const y = 472 + (((i + 16) * 97 + k * 151) % 290);
      ends += `M${ray(i, y)},${y} H${ray(i + 1, y)}`;
    }
  }
  el('path', { d: lightBoards, fill: K.floorLt }, floor);
  Ln(floor, seams + ends, K.floorDk, 2);
  // further back is bluer and paler, in two flat steps
  el('rect', { x: -40, y: 440, width: 1104, height: 48, fill: '#5d7fc4', opacity: 0.3 }, floor);
  el('rect', { x: -40, y: 488, width: 1104, height: 40, fill: '#5d7fc4', opacity: 0.14 }, floor);
  // round rug and scuffs
  E(floor, 482, 630, 176, 40, K.wall);
  E(floor, 482, 630, 146, 31, K.cream, NO);
  E(floor, 482, 630, 112, 22, K.wallLt, NO);
  Ln(floor, 'M700,640 l30,-4 M790,566 l22,3 M392,560 l18,-3 M850,660 l24,-8', '#173f52', 3, { opacity: 0.35 });
  // skirting board
  Ln(mid, 'M-40,534 L120,456 H904 L1064,534', INK, 9); Ln(mid, 'M-40,534 L120,456 H904 L1064,534', K.woodDk, 5);

  // the red Lost Box, tucked against the back wall
  const box = el('g', null, mid);
  shadow(box, 642, 586, 104, 10);
  P(box, 'M566,496 L552,478 V566 L566,584Z', K.redDk);
  P(box, 'M566,496 L552,478 H718 L730,496Z', '#5c1522');
  // lost things poking out of the top, until they are lifted out in the close-up
  const peek = [['teddy', 630, 482, 0.62, 0], ['hat', 678, 484, 0.56, -8], ['umbrella', 706, 470, 0.5, 24]].map(([id, x, y, s, rot]) =>
    [id, game.icon(box, id, x, y, s, { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` })]);
  R(box, 566, 496, 164, 88, K.red, { rx: 3 });
  patch(box, 'M569,499 h158 v9 h-158Z', K.redLt, 0.8);
  patch(box, 'M569,570 h158 v12 h-158Z', K.redDk, 0.7);
  // its label: a question mark and a mitten
  R(box, 606, 514, 88, 52, K.cream, { rx: 8 });
  game.icon(box, 'qmark', 629, 540, 0.46); game.icon(box, 'mitten', 669, 539, 0.46);
  parts['lost-box'] = box;

  // postcard spinner
  const spinner = el('g', null, mid);
  shadow(spinner, 487, 602, 44, 8);
  E(spinner, 487, 599, 28, 8, K.metalDk);
  Ln(spinner, 'M487,596 V406', INK, 9); Ln(spinner, 'M487,596 V406', K.metalLt, 4);
  C(spinner, 487, 400, 8, K.red);
  const cards = pivot(spinner, 'center');
  Ln(cards, 'M440,434 H534 M440,490 H534 M440,546 H534', K.metalDk, 3);
  let pics = '';
  [0, 1, 2].forEach(row => [0, 1, 2].forEach(col => {
    const x = 443 + col * 29, y = 414 + row * 56;
    R(cards, x, y, 30, 42, [K.blue, K.gold, K.pink, K.green, K.redLt, K.purple, K.orange, '#6fd3f2', K.cream][row * 3 + col], { rx: 3, 'stroke-width': 2.5 });
    pics += circ(x + 15, y + 14, 6) + `M${x + 5},${y + 28} h20 v6 h-20Z`;
  }));
  el('path', { d: pics, fill: '#fff', opacity: 0.85 }, cards);
  parts.spinner = spinner;

  // the beam of Nan's torch, reaching across the shop
  const beam = el('g', { class: 'flicker' }, mid);
  el('path', { d: 'M356,390 L650,352 V572 L356,422Z', fill: '#fff3b0', opacity: 0.14 }, beam);
  el('path', { d: 'M356,397 L650,398 V528 L356,415Z', fill: '#fff3b0', opacity: 0.16 }, beam);

  // the tall plush rack on its wheels
  const rackMove = el('g', null, mid);
  const rack = el('g', null, rackMove);
  shadow(rack, 688, 610, 104, 11);
  R(rack, 606, 226, 164, 362, tex.peg, { rx: 4 });
  patch(rack, 'M609,229 h158 v14 h-158Z', '#55b9b6', 0.8);
  P(rack, 'M604,240 V226 C604,184 772,184 772,226 V240Z', K.gold);
  patch(rack, 'M612,224 C616,196 760,196 764,224 C744,204 632,204 612,224Z', '#fff0a8');
  game.icon(rack, 'heart', 688, 218, 0.34);
  const rackToys = [];
  const LIP = [318, 404, 490, 576];
  [
    ['octo', 646, 0, 0.98, K.purple], ['shark', 722, 0, 0.68, K.pink, '#d95fa4'],
    ['turtle', 648, 1, 0.98], ['whale', 714, 1, 0.74],
    ['penguin', 640, 2, 1], ['star', 698, 2, 0.9, K.gold], ['jelly', 748, 2, 0.72, '#6fd3f2'],
    ['crab', 652, 3, 0.92], ['jelly', 732, 3, 1.02],
  ].forEach(([kind, x, r, s, ...a]) => { const w = pivot(rack); put(w, x, LIP[r] + 5, s, kind, ...a); rackToys.push(w); });
  LIP.forEach(y => R(rack, 602, y, 172, 12, K.woodLt, { rx: 4 }));
  R(rack, 598, 236, 11, 354, K.metalLt, { rx: 4 }); R(rack, 767, 236, 11, 354, K.metalLt, { rx: 4 });
  R(rack, 600, 586, 176, 10, K.metalDk, { rx: 4 });
  const wheels = [620, 756].map(x => {
    const w = pivot(rack, 'center');
    C(w, x, 600, 11, '#3a3566');
    Ln(w, `M${x - 6},600 H${x + 6} M${x},594 V606`, K.metalLt, 2.5);
    return w;
  });
  parts.rack = rack;
  // where the beam lands
  const pool = el('g', { class: 'flicker' }, mid);
  el('ellipse', { cx: 664, cy: 462, rx: 92, ry: 112, fill: '#fff3b0', opacity: 0.14 }, pool);
  el('ellipse', { cx: 664, cy: 462, rx: 60, ry: 76, fill: '#fff3b0', opacity: 0.14 }, pool);

  // Nan the shopkeeper, behind her counter with her torch (drawn by the shared cast module)
  const nanG = el('g', null, mid);
  drawNan(G(nanG, 236, 376, 0.92), 'torch');
  el('ellipse', { cx: 356, cy: 406, rx: 7, ry: 16, fill: '#fff9d6', class: 'flicker' }, nanG);
  parts.nan = nanG;

  // wooden counter
  const counter = el('g', null, mid);
  shadow(counter, 190, 614, 196, 15);
  P(counter, 'M338,448 L362,428 V590 L338,612Z', K.woodDk);
  R(counter, 20, 448, 318, 164, tex.wood, { rx: 3 });
  patch(counter, 'M22,450 h314 v14 h-314Z', K.woodLt, 0.8);
  patch(counter, 'M22,578 h314 v32 h-314Z', K.woodDk, 0.75);
  P(counter, 'M20,448 L46,428 H362 L338,448Z', K.woodLt);
  patch(counter, 'M46,428 H362 L355,434 H38Z', '#fbdc9c');
  // picture sign on the counter front
  C(counter, 204, 532, 46, K.cream);
  game.icon(counter, 'room:gift-shop', 204, 534, 0.66);
  // a jar of lollipops
  Ln(counter, 'M158,416 V398 M166,416 V392 M174,416 V400', K.cream, 2.5);
  el('path', { d: circ(158, 394, 6) + circ(174, 396, 6), fill: K.pink, stroke: INK, 'stroke-width': 2 }, counter);
  C(counter, 166, 388, 6.5, K.green, { 'stroke-width': 2 });
  P(counter, 'M152,414 H180 L177,440 H155Z', '#bfe9ff', { 'fill-opacity': 0.75 });

  // the old till: keys, a crank, a pop-up flag and a drawer
  const till = el('g', null, mid);
  R(till, 44, 410, 96, 32, K.greenDk, { rx: 5 });
  el('rect', { x: 50, y: 418, width: 84, height: 19, rx: 3, fill: INK, opacity: 0.7 }, till);
  const coins = el('g', { opacity: 0 }, till);
  el('path', { d: circ(74, 418, 6) + circ(92, 414, 6) + circ(110, 418, 6), fill: K.gold, stroke: INK, 'stroke-width': 2 }, coins);
  const drawer = el('g', null, till);
  R(drawer, 50, 418, 84, 19, K.green, { rx: 3 });
  C(drawer, 92, 427.5, 4.5, K.gold, { 'stroke-width': 2 });
  const flag = el('g', null, till);
  P(flag, 'M80,378 V334 H104 V378Z', K.cream, { 'stroke-width': 2.5 });
  P(flag, 'M92,338 l3,6 6,1 -5,4 2,6 -6,-3 -6,3 2,-6 -5,-4 6,-1Z', K.gold, { 'stroke-width': 1.5 });
  flag.style.transform = 'translateY(22px)';
  R(till, 62, 352, 60, 30, K.greenDk, { rx: 5 });
  R(till, 68, 358, 48, 16, K.cream, { rx: 3, 'stroke-width': 2 });
  el('path', { d: circ(80, 366, 4.5) + circ(92, 366, 4.5) + circ(104, 366, 4.5), fill: K.gold, stroke: INK, 'stroke-width': 1.5 }, till);
  P(till, 'M50,410 L60,380 H124 L134,410Z', K.green);
  patch(till, 'M61,383 H123 L125,389 H59Z', lighten(K.green, 0.35));
  el('path', { d: [70, 84, 98, 112].map(x => circ(x, 393, 4.2) + circ(x + 1, 403, 4.2)).join(''), fill: K.cream, stroke: INK, 'stroke-width': 1.5 }, till);
  Ln(till, 'M134,400 H147 V386', INK, 7); Ln(till, 'M134,400 H147 V386', K.gold, 3);
  C(till, 147, 383, 5.5, K.red, { 'stroke-width': 2 });
  parts.till = till;

  // ------------------------------------------------------- battery fairy lights
  const wire = 'M-40,92 Q150,180 330,110 Q512,184 694,110 Q874,180 1064,92';
  Ln(hang, wire, INK, 4.5); Ln(hang, wire, K.greenDk, 2);
  el('path', { d: circ(330, 108, 5) + circ(694, 108, 5), fill: K.metalLt, stroke: INK, 'stroke-width': 2 }, hang);
  const bulbs = [['#ffd23f', ''], ['#ff8ac8', ''], ['#6fd3f2', ''], ['#8fe07a', '']].map(b => ({ col: b[0], glow: '', bulb: '' }));
  [[-40, 92, 150, 180, 330, 110], [330, 110, 512, 184, 694, 110], [694, 110, 874, 180, 1064, 92]].forEach(([x0, y0, cx, cy, x1, y1], sw) => {
    for (let k = 0; k < 6; k++) {
      const t = (k + 0.5) / 6, u = 1 - t;
      const x = r2(u * u * x0 + 2 * u * t * cx + t * t * x1), y = r2(u * u * y0 + 2 * u * t * cy + t * t * y1);
      const b = bulbs[(sw * 6 + k) % 4];
      b.glow += circ(x, y + 10, 18);
      b.bulb += ell(x, y + 10, 5.5, 8);
    }
  });
  bulbs.forEach((b, i) => {
    const grp = el('g', null, hang);
    el('path', { d: b.glow, fill: b.col, opacity: 0.2 }, grp);
    el('path', { d: b.bulb, fill: lighten(b.col, 0.35), stroke: INK, 'stroke-width': 2 }, grp);
    loop(grp, [{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }, { opacity: 1 }], { duration: 2600, delay: -i * 650 });
  });

  // ---------------------------------------------------------------- foreground
  // the shop doorway, a bin of bouncy balls and a hanging swim ring overlap the edges
  el('path', { d: 'M-30,-10 H26 V800 H-30Z M998,-10 H1054 V800 H998Z', fill: '#2a1636' }, fg);
  el('path', { d: 'M15,-10 H26 V800 H15Z M998,-10 H1009 V800 H998Z', fill: '#44275a' }, fg);
  const bin = el('g', null, fg);
  shadow(bin, 46, 694, 92, 10);
  [[14, 568, 30, K.gold], [74, 556, 33, K.blue], [116, 580, 23, K.pink]].forEach(([x, y, r, col]) => {
    C(bin, x, y, r, col);
    patch(bin, `M${x - r * 0.6},${y - r * 0.3} q${r * 0.2},${-r * 0.5} ${r * 0.7},${-r * 0.5} q${-r * 0.4},${r * 0.2} ${-r * 0.5},${r * 0.6}Z`, '#ffffff', 0.7);
  });
  P(bin, 'M-34,582 H136 L122,704 H-34Z', K.purple);
  patch(bin, 'M-34,585 H133 L131,600 H-34Z', lighten(K.purple, 0.35));
  Ln(bin, 'M10,604 L6,700 M56,604 V700 M100,604 L96,700', darken(K.purple, 0.25), 4);
  const ringHang = el('g', { class: 'sway', style: 'animation-duration:6.5s' }, fg);
  Ln(ringHang, 'M966,-10 V150', INK, 3);
  C(ringHang, 966, 186, 25, 'none', { stroke: INK, 'stroke-width': 26, class: 'ln' });
  C(ringHang, 966, 186, 25, 'none', { stroke: '#fff', 'stroke-width': 20, class: 'ln' });
  C(ringHang, 966, 186, 25, 'none', { stroke: K.red, 'stroke-width': 20, 'stroke-dasharray': '19.6 19.7', 'stroke-linecap': 'butt', class: 'ln' });
  put(pivot(ringHang), 964, 290, 0.9, 'fish', K.gold);
  Ln(ringHang, 'M966,224 V240', INK, 3);

  // --------------------------------------------------------------- animation
  let rackAt = null, rollDue = -1e9;   // rollDue: when sync last saw the rack flag switch on
  const jig = (node, deg, ms, delay = 0, hop = 0) => tween(node, [
    { transform: 'translateY(0px) rotate(0deg)' },
    { transform: `translateY(${-hop}px) rotate(${-deg}deg)`, offset: 0.2 },
    { transform: `translateY(0px) rotate(${deg * 0.8}deg)`, offset: 0.45 },
    { transform: `translateY(${-hop * 0.4}px) rotate(${-deg * 0.5}deg)`, offset: 0.7 },
    { transform: 'translateY(0px) rotate(0deg)' },
  ], { duration: ms, delay, fill: 'none' });

  return {
    parts,
    destroy() { loops.forEach(a => a.cancel()); },
    sync(s) {
      const moved = !!s.flags.rackMoved;
      if (moved !== rackAt) {
        if (rackAt === false && moved) rollDue = performance.now();
        rackAt = moved;
        rackMove.style.transform = moved ? `translateX(${ROLL}px)` : '';
      }
      for (const [id, node] of peek) node.style.display = moved && !s.flags['lost-' + id] ? '' : 'none';
    },
    react: {
      // squashes flat and springs back
      'plush-shark': () => tween(sharkW, [
        { transform: 'scale(1,1)' }, { transform: 'scale(1.28,0.55)', offset: 0.25 }, { transform: 'scale(0.86,1.22)', offset: 0.5 },
        { transform: 'scale(1.08,0.92)', offset: 0.75 }, { transform: 'scale(1,1)' },
      ], { duration: 560, fill: 'none', easing: 'ease-out' }),
      // the snow swirls round and settles
      'snow-globe': async () => {
        jig(globeW, 9, 600);
        tween(snowA, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(720deg)' }], { duration: 1500, fill: 'none', easing: 'cubic-bezier(.2,.6,.3,1)' });
        tween(snowB, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-540deg)' }], { duration: 1700, fill: 'none', easing: 'cubic-bezier(.2,.6,.3,1)' });
        await wait(450);
      },
      // the postcards spin round the pole
      spinner: async () => {
        tween(cards, [1, -1, 1, -1, 1, -1, 1].map(k => ({ transform: `scaleX(${k})` })), { duration: 1100, fill: 'none', easing: 'cubic-bezier(.3,.2,.3,1)' });
        await wait(500);
      },
      // ding: the flag pops up and the drawer shoots open, then shut
      till: async () => {
        tween(flag, [{ transform: 'translateY(22px)' }, { transform: 'translateY(0px)', offset: 0.2 }, { transform: 'translateY(0px)', offset: 0.75 }, { transform: 'translateY(22px)' }], { duration: 800, fill: 'none' });
        tween(coins, [{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'translateY(-16px)', opacity: 1, offset: 0.35 }, { transform: 'translateY(4px)', opacity: 1, offset: 0.7 }, { transform: 'translateY(8px)', opacity: 0 }], { duration: 620, fill: 'none' });
        await tween(drawer, [{ transform: 'translateY(0px)' }, { transform: 'translateY(17px)', offset: 0.22 }, { transform: 'translateY(15px)', offset: 0.7 }, { transform: 'translateY(0px)' }], { duration: 560, fill: 'none', easing: 'ease-out' });
      },
      rack: async () => {
        if (performance.now() - rollDue < 200) {
          // rolls aside on its wheels; the toys lean back, then rock as it stops
          rollDue = -1e9;
          wheels.forEach(w => tween(w, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${Math.round(ROLL / 11 * 57.3)}deg)` }], { duration: 820, fill: 'none', easing: 'cubic-bezier(.45,0,.3,1)' }));
          rackToys.forEach((t, i) => tween(t, [
            { transform: 'rotate(0deg)' }, { transform: 'rotate(-8deg)', offset: 0.22 }, { transform: 'rotate(-4deg)', offset: 0.66 },
            { transform: 'rotate(7deg)', offset: 0.82 }, { transform: 'rotate(-3deg)', offset: 0.92 }, { transform: 'rotate(0deg)' },
          ], { duration: 1050, delay: i * 12, fill: 'none' }));
          await tween(rackMove, [{ transform: 'translateX(0px)' }, { transform: `translateX(${ROLL}px)` }], { duration: 820, fill: 'none', easing: 'cubic-bezier(.45,0,.3,1)' });
        } else if (rackAt) {
          // the plush toys jiggle
          rackToys.forEach((t, i) => jig(t, 11 + (i % 3) * 3, 620, i * 30, 7));
          await wait(460);
        }
      },
      nan: () => wait(0),
    },
  };
}
