// Train Stop: Gus the train driver. Hook the three cars on in order 1, 2, 3 and
// the plank cart is free.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, shadow, lighten, darken, distant } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { stickerTap, takeItem } from '../common.js';
import { ZOO, sky, hills, tree, bush, fence, bunting, windLeaves, tufts } from '../scenery.js';
import { gus as drawGus } from '../cast.js';

const ID = 'train-stop';
const H = T.hints[ID];

// The cars wait on the back siding, mixed up: 3, 1, 2. A car that is hooked on
// sits on the front track behind the engine, in number order.
// (The numbers are the middle of each car; the art below uses the same ones.)
const SIDING = { 3: 400, 1: 560, 2: 720 };       // on the siding, left to right: 3, 1, 2
const HOOK = k => 363 + (k - 1) * 142;           // behind the engine: 1, 2, 3
const SIDE_Y = 446, RAIL_Y = 626;                // where the wheels stand on each track
const SIDE_S = 0.84;                             // cars on the siding are a little further away
const hooked = (s, k) => (s.flags.cars || 0) >= k;

const car = k => ({
  id: 'car-' + k,
  box: s => hooked(s, k) ? [HOOK(k) - 70, 476, 140, 154] : [SIDING[k] - 62, 318, 124, 132],
  label: s => `car ${k}` + (hooked(s, k) ? '\n(hooked on)' : ''),
  tap: async g => {
    const n = g.flags.cars || 0;
    // (if the game was closed after the last car hooked on but before the train moved, any car tap sets it off)
    const stalled = n >= 3 && !g.flags.trainDone;
    if (hooked(g.state, k) && !stalled) { g.sfx.fun('boing'); return g.react('car-' + k); }
    if (!stalled) {
      if (k !== n + 1) {                         // not this one yet: a gentle wobble, nothing is lost
        g.sfx.bwomp();
        return g.react('car-no-' + k, 'shake');
      }
      g.sfx.clank();
      g.set('cars', k);
      await g.react('car-hook-' + k, 'pop');
      if (k < 3) return;
    }
    // the train is whole: a whistle, it pulls forward and the barrier lifts
    g.sfx.whistle();
    await g.react('train-go');
    g.sfx.chug();
    g.set('trainDone');
    await g.say('gus', T.gus.after);
  },
});

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#e2604e',
  wind: 0.4,

  objects: [
    { id: 'bell', label: 'station bell', box: [320, 150, 100, 124], fun: true, sound: 'bell', tap: g => g.react('bell', 'wobble', 800) },
    { id: 'signal', label: 'signal', box: [862, 152, 108, 252], fun: true, sound: 'knock', tap: g => g.react('signal') },
    {
      id: 'zebra', label: 'zebra', box: [588, 160, 108, 152], fun: true, sound: 'neigh',
      tap: stickerTap('sticker-zebra', 'zebra'),
    },
    {
      id: 'gus', label: 'Gus\n(in his engine)', box: [96, 398, 196, 232], mouth: [264, 440],
      tap: async g => {
        await g.say('gus', g.flags.trainDone ? T.gus.after : T.gus.before);
        if (!g.flags.metGus) g.set('metGus');
      },
    },
    car(1), car(2), car(3),
    {
      id: 'cart', label: 'plank cart\n(behind the barrier)', box: [804, 498, 162, 134], fun: true, sound: 'knock',
      show: s => !s.flags.trainDone || !!s.flags.plankTaken,
      tap: g => g.react('cart'),
    },
    {
      id: 'plank', label: 'plank', box: [804, 498, 162, 134],
      show: s => !!s.flags.trainDone && !s.flags.plankTaken,
      tap: takeItem('plank', 'plank', 'plankTaken'),
    },
  ],

  hint(s) {
    if (s.flags.plankTaken) return null;
    if (s.flags.trainDone) return { id: 'take', nudge: H.take, sparkle: 'plank' };
    if (!s.flags.metGus && !s.flags.cars) return { id: 'gus', nudge: H.gus[0], clear: H.gus[1], sparkle: 'gus' };
    return { id: 'cars-' + (s.flags.cars || 0), nudge: H.cars[0], clear: H.cars[1], sparkle: 'car-' + Math.min(3, (s.flags.cars || 0) + 1) };
  },

  art,
};

// ============================================================================
// Art. A bright, windy morning at a toy-sized railway station. One-point
// perspective, vanishing point (512, 300): the sleepers of both tracks, the mown
// stripes and the platform's paving all run to it. The two tracks themselves lie
// across the picture, the siding behind and smaller, the front track close to.
// ============================================================================

const K = {
  red: '#e9483f', redLt: '#ff7d6c', redDk: '#b8323a',
  gold: '#ffc93c', goldDk: '#e09a1f',
  navy: '#3a2f4a', steel: '#8d96b3', steelLt: '#d5dbea',
  cream: '#fff3d6', creamDk: '#ecd9a8', white: '#ffffff',
  teal: '#2caba4', tealDk: '#1f807b',
  orange: '#f5923e', orangeDk: '#cf6a26',
  blue: '#4f8fe8', purple: '#a86cf0',
  glass: '#bfe9ff', ballast: '#d2c0a0', ballastDk: '#a99672',
  stripe: '#2a2f4a', muzzle: '#4a4f6a', blush: '#ff8f85', rose: '#ff8ac8',
  hay: '#f2cd72', melon: '#49b86b',
};
const CAR = { 1: K.gold, 2: K.blue, 3: K.purple };
// The only writing in the picture: the three digits, drawn as fat round strokes around (0, 0).
const DIGIT = {
  1: 'M-11,-12 L3,-25 V25 M-11,25 H17',
  2: 'M-15,-12 C-15,-30 16,-30 15,-10 C14,2 -9,12 -16,25 H17',
  3: 'M-14,-19 C-5,-30 16,-27 14,-12 C13,-3 5,0 -3,0 C7,0 17,5 16,14 C15,28 -6,30 -16,19',
};
const DOTS = { 1: [-87], 2: [-103, -71], 3: [-110, -87, -64] };

const VP = { x: 512, y: 300 };
const f = v => v.toFixed(1);
/** Many small circles as one path. pts: [x, y, r?]. */
const dots = (pts, r) => pts.map(([x, y, q = r]) => `M${f(x - q)},${f(y)}a${q},${q} 0 1,0 ${q * 2},0a${q},${q} 0 1,0 ${-q * 2},0`).join('');
/** Where the line from the vanishing point through (x, y) is when it reaches height y2. */
const ray = (x, y, y2) => VP.x + (x - VP.x) * (y2 - VP.y) / (y - VP.y);

function art(game, layer) {
  // five depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const back = game.depth('paddock', 4);
  const mid = game.depth('station', 7);
  const near = game.depth('tracks', 9.5);
  const fg = game.depth('foreground', 12);
  const parts = {};
  const loops = [];
  const loop = (node, frames, ms, opts) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', ...opts })); };
  const show = (n, on) => { n.style.display = on ? '' : 'none'; };
  const rot = (...a) => a.map(d => ({ transform: `rotate(${d}deg)` }));
  const slide = (...a) => a.map(x => ({ transform: `translateX(${x}px)` }));
  const pivot = (parent, at = '50% 100%') => el('g', { style: `transform-box:fill-box;transform-origin:${at}` }, parent);
  const THIN = { 'stroke-width': 2 };
  /** A little flower that bends in the wind. (x, y) is where it meets the ground. */
  const posy = (g, x, y, col, s = 1) => {
    const t = el('g', { class: 'grass', style: `animation-duration:${2.6 + (x % 4) * 0.3}s` }, G(g, x, y, s));
    Ln(t, 'M0,0 Q-2,-12 0,-20', ZOO.leafDk, 3);
    el('path', { d: dots([[6, -24], [1.9, -18.3], [-4.9, -20.5], [-4.9, -27.5], [1.9, -29.7]], 5), fill: col, stroke: INK, 'stroke-width': 1.6 }, t);
    C(t, 0, -24, 3.4, col === K.gold ? K.orange : K.gold, NO);
  };
  const BUTT = { 'stroke-linecap': 'butt' };
  /** A line with the dark outline round it: rods, rails, chains. */
  const bar = (g, d, col, w = 4, x) => { Ln(g, d, INK, w + 4, x); return Ln(g, d, col, w, { class: 'ln ln2', ...x }); };

  // ------------------------------------------------------- far: sky and hills
  sky(far, 300, { sun: [806, 146], clouds: [[196, 116, 0.8], [520, 158, 0.6], [984, 236, 0.5]] });
  hills(far, 262, ZOO.hillFar, 46, 1);
  hills(far, 282, ZOO.hillMid, 30, 2);
  const birds = el('g', { class: 'swim', style: '--sx:110px;--sy:-12px;--t:17s' }, far);
  Ln(birds, 'M430,128 q7,-8 13,0 q6,-8 13,0 M478,106 q5,-6 10,0 q5,-6 10,0 M900,196 q5,-6 10,0 q5,-6 10,0', INK, 2.5, { opacity: 0.55 });

  // ------------------------------------- back: the zebra's paddock, behind the station
  hills(back, 302, ZOO.grass, 16, 3);
  const pale = (d, o) => ({ far: true, leaf: distant(ZOO.leaf, d), leafLt: distant(ZOO.leafLt, d), leafDk: distant(ZOO.leafDk, d), ...o });
  tree(back, 530, 316, 0.4, pale(0.4)); tree(back, 456, 320, 0.5, pale(0.3));
  tree(back, 780, 324, 0.6, pale(0.2, { fruit: K.red })); tree(back, 1040, 334, 0.72, pale(0.1));
  tree(back, 322, 330, 0.62, pale(0.15));
  bush(back, 880, 340, 0.5, pale(0.15));
  el('path', { d: dots([[432, 330], [452, 344], [560, 326], [716, 338], [742, 328], [852, 350], [918, 332], [986, 346]], 2.6), fill: K.white }, back);

  // the zebra looks over the fence: her body shows between the rails
  const zeb = G(back, 642, 252, 0.84);
  const zTail = el('g', { class: 'sway', style: 'transform-box:view-box;transform-origin:128px 84px;animation-duration:2.4s' }, zeb);
  bar(zTail, 'M128,84 C144,90 148,108 142,122', K.white, 4);
  P(zTail, 'M138,118 C134,128 138,138 146,140 C150,132 150,124 146,118Z', K.stripe, THIN);
  E(zeb, 58, 96, 74, 36, K.white);
  Ln(zeb, 'M20,69 L27,123 M44,63 L50,129 M68,62 L72,130 M92,66 L94,126 M112,75 L112,117', K.stripe, 8, BUTT);
  P(zeb, 'M-24,10 L-30,112 H34 L26,10Z', K.white);
  Ln(zeb, 'M-25,44 L-3,52 M-27,70 L-1,78 M-29,96 L1,104 M26,40 L10,46 M28,66 L12,72 M31,92 L14,98', K.stripe, 8, BUTT);
  const zHead = el('g', { style: 'transform-origin:0px 62px' }, zeb);
  const zEars = [-1, 1].map(sx => {
    const ear = el('g', { style: `transform-origin:${sx * 30}px -64px` }, zHead);
    P(ear, `M${sx * 40},-56 L${sx * 53},-93 L${sx * 18},-72Z`, K.white);
    patch(ear, `M${sx * 38},-63 L${sx * 46},-82 L${sx * 27},-71Z`, K.rose, 0.8);
    return ear;
  });
  P(zHead, 'M-11,-70 L-6,-97 L0,-77 L6,-97 L11,-70Z', K.stripe);
  P(zHead, 'M-42,-42 C-42,-84 42,-84 42,-42 C42,-8 34,30 0,30 C-34,30 -42,-8 -42,-42Z', K.white);
  Ln(zHead, 'M-39,-50 L-18,-42 M-41,-30 L-23,-25 M39,-50 L18,-42 M41,-30 L23,-25 M-10,-70 L0,-55 L10,-70', K.stripe, 8, BUTT);
  E(zHead, 0, 11, 30, 21, K.muzzle);
  el('path', { d: dots([[-11, 8], [11, 8]], 4), fill: INK }, zHead);
  Ln(zHead, 'M-7,20 Q0,26 7,20', INK, 2.8);
  for (const sx of [-1, 1]) E(zHead, sx * 33, -5, 10, 7, K.blush, { stroke: 'none', opacity: 0.65 });
  const zEyes = el('g', { class: 'blink' }, zHead);
  for (const x of [-19, 19]) { E(zEyes, x, -20, 7.5, 10.5, INK, NO); C(zEyes, x + 2.2, -24.5, 3, K.white, NO); }
  loop(zHead, rot(-2.5, 3), 2300);
  parts.zebra = zHead;
  fence(back, 300, 1062, 376, 74);

  // ------------------------------------------------- middle: the ground and the station
  // grass, with mown stripes that run to the vanishing point
  el('rect', { x: -30, y: 414, width: 1084, height: 370, fill: ZOO.grass }, mid);
  let d = '';
  for (let i = -6; i <= 6; i++) { const a = VP.x + i * 200 - 50, b = a + 100; d += `M${f(ray(a, 778, 428))},428L${f(ray(b, 778, 428))},428L${b},778L${a},778Z`; }
  el('path', { d, fill: ZOO.grassLt, opacity: 0.5 }, mid);
  el('rect', { x: -30, y: 664, width: 1084, height: 120, fill: ZOO.grassDk, opacity: 0.35 }, mid);

  // the platform: sandy paving whose seams run to the vanishing point
  el('rect', { x: -30, y: 372, width: 1084, height: 46, fill: ZOO.path }, mid);
  let slabs = '', seams = 'M-30,391H1054';
  for (let i = -13; i <= 13; i++) {
    const x0 = VP.x + i * 66, x1 = x0 + 66;
    seams += `M${f(ray(x0, 416, 372))},372L${x0},416`;
    const [ya, yb] = i & 1 ? [372, 391] : [391, 416];
    slabs += `M${f(ray(x0, 416, ya))},${ya}L${f(ray(x1, 416, ya))},${ya}L${f(ray(x1, 416, yb))},${yb}L${f(ray(x0, 416, yb))},${yb}Z`;
  }
  el('path', { d: slabs, fill: ZOO.pathLt, opacity: 0.8 }, mid);
  el('path', { d: seams, stroke: ZOO.pathDk, 'stroke-width': 1.6, fill: 'none', opacity: 0.6 }, mid);
  el('rect', { x: -30, y: 372, width: 1084, height: 9, fill: '#5d7fc4', opacity: 0.14 }, mid);
  el('rect', { x: -30, y: 407, width: 1084, height: 4.5, fill: K.gold }, mid);
  el('rect', { x: -30, y: 416, width: 1084, height: 16, fill: ZOO.pathDk }, mid);
  el('rect', { x: -30, y: 427, width: 1084, height: 5, fill: ZOO.pathDeep, opacity: 0.7 }, mid);
  Ln(mid, 'M-30,416 H1054', INK, 2.5, { opacity: 0.7 });

  // a railway track: ballast, sleepers that point at the vanishing point, two steel rails
  const track = (x0, x1, y, k, bed) => {
    const yt = y - 13 * k, yb = y + 19 * k;
    el('path', { d: bed, fill: K.ballast }, mid);
    el('path', { d: bed, fill: 'none', stroke: K.ballastDk, 'stroke-width': 2 }, mid);
    let sl = '', peb = [];
    for (let x = x0 + 16, i = 0; x < x1 - 8; x += 44 * k, i++) {
      const w = 9 * k, ft = (yt - VP.y) / (y - VP.y), fb = (yb - VP.y) / (y - VP.y);
      const xt = VP.x + (x - VP.x) * ft, xb = VP.x + (x - VP.x) * fb;
      sl += `M${f(xt - w * ft)},${f(yt)}L${f(xt + w * ft)},${f(yt)}L${f(xb + w * fb)},${f(yb)}L${f(xb - w * fb)},${f(yb)}Z`;
      peb.push([x + 20 * k, y + (i % 3 ? -6 : 9) * k, 2.2 * k], [x + 26 * k, y + (i % 2 ? 15 : 4) * k, 1.6 * k]);
    }
    el('path', { d: dots(peb.filter(p => p[0] < x1 - 10), 2), fill: K.ballastDk }, mid);
    el('path', { d: sl, fill: ZOO.woodDk, stroke: INK, 'stroke-width': 1.6, 'stroke-opacity': 0.7, 'stroke-linejoin': 'round' }, mid);
    const rails = `M${x0},${f(y - 9 * k)}H${x1} M${x0},${y + 2}H${x1}`;
    Ln(mid, rails, INK, 3.5 + 4 * k); Ln(mid, rails, K.steelLt, 3 * k, { class: 'ln ln2' });
  };
  track(-30, 1054, SIDE_Y, 0.8, 'M-30,432 H1054 V464 H-30Z');
  // the loading yard at the end of the front track, where the plank cart stands
  const padX = y => ray(772, 588, y);
  el('path', { d: `M772,588 H1054 V676 H${f(padX(676))}Z`, fill: ZOO.path }, mid);
  d = 'M778,612 H1054 M792,642 H1054';
  for (const x of [840, 916, 994]) d += `M${x},588 L${f(ray(x, 588, 676))},676`;
  el('path', { d: `M840,588 H916 L${f(ray(916, 588, 612))},612 H${f(ray(840, 588, 612))}Z M${f(ray(916, 588, 612))},612 H${f(ray(994, 588, 612))} L${f(ray(994, 588, 642))},642 H${f(ray(916, 588, 642))}Z M${f(ray(840, 588, 642))},642 H${f(ray(916, 588, 642))} L${f(ray(916, 588, 676))},676 H${f(ray(840, 588, 676))}Z`, fill: ZOO.pathLt, opacity: 0.8 }, mid);
  el('path', { d, stroke: ZOO.pathDk, 'stroke-width': 1.6, fill: 'none', opacity: 0.6 }, mid);
  Ln(mid, `M772,588 H1054 M772,588 L${f(padX(676))},676`, ZOO.pathDeep, 3);
  track(-30, 748, RAIL_Y, 1, 'M-30,604 H752 q16,0 16,16 V638 q0,16 -16,16 H-30Z');

  // things growing between the tracks
  bush(mid, 892, 532, 0.85, { flowers: K.rose });
  tufts(mid, [[310, 500, 1], [452, 560, 1.1], [600, 508, 0.9], [706, 566, 1]]);
  posy(mid, 520, 532, K.rose, 0.9); posy(mid, 660, 548, K.white, 0.9); posy(mid, 380, 574, K.gold, 0.9);
  el('path', { d: dots([[330, 540], [348, 552], [470, 500], [570, 578], [640, 488], [740, 540], [800, 560], [426, 520]], 2.8), fill: K.white }, mid);

  // ---- the station house, with its striped canopy ---------------------------------
  el('ellipse', { cx: 162, cy: 396, rx: 160, ry: 8, fill: '#141038', opacity: 0.2 }, mid);
  R(mid, 44, 240, 232, 154, K.cream);
  patch(mid, 'M238,241.5 H274.5 V392.5 H238Z', K.creamDk, 0.75);
  patch(mid, 'M45.5,354 H274.5 V392.5 H45.5Z', K.teal);
  Ln(mid, 'M45.5,354 H274.5', INK, 2.5);
  Ln(mid, 'M136,357 V391 M156,357 V391 M176,357 V391 M196,357 V391 M216,357 V391 M236,357 V391 M256,357 V391 M52,357 V391', K.tealDk, 2);
  // the door
  R(mid, 66, 288, 58, 106, K.red, { rx: 7 });
  patch(mid, 'M73,332 h44 v54 h-44Z', K.redDk, 0.55);
  C(mid, 95, 312, 13, K.glass, THIN);
  patch(mid, 'M86,308 q4,-8 12,-8 q-6,4 -8,10Z', K.white, 0.8);
  C(mid, 113, 344, 4.2, K.gold, THIN);
  // the window, with a box of flowers
  R(mid, 146, 280, 106, 62, K.glass, { rx: 5 });
  patch(mid, 'M160,283 h18 l-24,56 h-6 v-30Z M188,283 h8 l-24,56 h-8Z', K.white, 0.55);
  bar(mid, 'M199,282 V340', K.cream, 3.5);
  const posies = el('g', { class: 'grass', style: 'animation-duration:3.1s' }, mid);
  Ln(posies, 'M158,346 q-2,-8 0,-12 M178,346 v-14 M198,346 q2,-8 0,-13 M218,346 v-13 M238,346 q2,-8 0,-12', ZOO.leafDk, 3);
  el('path', { d: dots([[158, 331], [198, 330], [238, 331]], 6.5), fill: K.red, stroke: INK, 'stroke-width': 2 }, posies);
  el('path', { d: dots([[178, 329], [218, 330]], 6.5), fill: K.gold, stroke: INK, 'stroke-width': 2 }, posies);
  R(mid, 140, 343, 118, 14, K.orange, { rx: 4 });
  // a bench and somebody's luggage
  bar(mid, 'M158,380 V392 M240,380 V392', K.tealDk, 4);
  R(mid, 146, 370, 106, 10, ZOO.woodLt, { rx: 4 });
  R(mid, 26, 366, 30, 28, K.blue, { rx: 5 });
  Ln(mid, 'M34,366 v-6 h14 v6 M26,376 h30', INK, 2.5);
  // the roof
  P(mid, 'M18,246 L62,170 H258 L302,246Z', K.orange);
  patch(mid, 'M63,171.5 H257 L264,184 H56Z', lighten(K.orange, 0.35));
  Ln(mid, 'M50,196 H270 M39,214 H281 M29,232 H291 M84,172 V196 M130,172 V196 M190,172 V196 M236,172 V196 M62,196 V214 M108,196 V214 M212,196 V214 M258,196 V214 M84,214 V232 M130,214 V232 M190,214 V232 M236,214 V232', K.orangeDk, 2.2);
  R(mid, 56, 162, 208, 11, K.orangeDk, { rx: 5.5 });
  // a round picture sign on the roof: this is the train stop
  C(mid, 160, 204, 30, K.cream);
  C(mid, 160, 204, 24.5, 'none', { stroke: K.red, 'stroke-width': 3, class: 'ln' });
  game.icon(mid, 'room:train-stop', 160, 205, 0.4);
  // a flag on the roof, flapping
  Ln(mid, 'M160,162 V122', INK, 3.5);
  const flag = el('g', { style: 'transform-origin:160px 132px' }, mid);
  P(flag, 'M160,123 L196,132 L160,142Z', K.red, THIN);
  loop(flag, [{ transform: 'scaleX(1) skewY(-6deg)' }, { transform: 'scaleX(0.7) skewY(8deg)' }], 420);
  // the canopy: a striped valance on two white posts
  d = ''; let scal = '';
  for (let i = 0; i < 12; i++) { const x = 306 - i * 24.5; scal += 'q-12.25,13 -24.5,0'; if (i & 1) d += `M${x},245.5 v13 q-12.25,13 -24.5,0 v-13Z`; }
  P(mid, `M12,244 H306 V258 ${scal} Z`, K.cream);
  patch(mid, d, K.teal);
  Ln(mid, `M12,244 H306 V258 ${scal} Z`, INK, 3);
  for (const x of [20, 292]) { R(mid, x, 264, 10, 130, K.white, { rx: 3 }); patch(mid, `M${x + 5.5},266 h3 v126 h-3Z`, K.steelLt); }
  const basket = el('g', { class: 'sway', style: 'transform-box:view-box;transform-origin:270px 262px;animation-duration:2.9s' }, mid);
  Ln(basket, 'M270,264 L258,288 M270,264 L282,288', INK, 2);
  el('path', { d: dots([[260, 284], [270, 280], [280, 285]], 6), fill: K.rose, stroke: INK, 'stroke-width': 2 }, basket);
  P(basket, 'M254,288 H286 C286,302 278,308 270,308 C262,308 254,302 254,288Z', ZOO.wood, THIN);

  // ---- the station bell on its post ----------------------------------------------
  shadow(mid, 340, 400, 20, 4.5);
  R(mid, 334, 180, 12, 220, K.teal, { rx: 3 });
  patch(mid, 'M341,184 h3.5 v214 h-3.5Z', K.tealDk, 0.8);
  R(mid, 328, 392, 24, 10, K.navy, { rx: 3 });
  C(mid, 340, 176, 8, K.gold);
  bar(mid, 'M344,206 C360,206 376,198 376,184', K.navy, 4);
  bar(mid, 'M340,188 H384', K.navy, 4);
  const bell = el('g', { style: 'transform-origin:378px 190px' }, mid);
  const clapper = el('g', { style: 'transform-origin:378px 196px' }, bell);
  Ln(clapper, 'M378,238 V270', INK, 3);
  C(clapper, 378, 248, 6.5, K.navy, THIN);
  P(clapper, 'M373,268 h10 l2,14 h-14Z', K.red, THIN);
  P(bell, 'M372,192 H384 C386,212 402,220 404,244 H352 C354,220 370,212 372,192Z', K.gold);
  patch(bell, 'M362,236 C364,220 372,212 375,198 C377,212 372,224 370,238Z', lighten(K.gold, 0.55));
  patch(bell, 'M392,224 C398,230 401,236 402.5,242.5 H386 C390,238 392,232 392,224Z', K.goldDk, 0.85);
  R(bell, 348, 240, 60, 9, K.goldDk, { rx: 4.5 });
  loop(bell, rot(-3, 3.5), 1500);
  parts.bell = bell;

  // ---- luggage waiting on the platform ---------------------------------------------
  shadow(mid, 876, 404, 30, 5);
  R(mid, 852, 372, 46, 30, K.orange, { rx: 5 });
  R(mid, 860, 350, 34, 22, K.purple, { rx: 5 });
  Ln(mid, 'M852,384 h46 M869,350 v-5 h16 v5 M864,372 v30 M886,372 v30', INK, 2.5);
  // a milk churn
  shadow(mid, 481, 404, 17, 4);
  P(mid, 'M468,402 V380 C468,372 474,372 476,366 H486 C488,372 494,372 494,380 V402Z', K.steelLt);
  patch(mid, 'M484,372 C488,374 492,376 492.5,382 V400.5 H484Z', K.steel, 0.8);
  Ln(mid, 'M474,366 H488 M469,388 H493', INK, 2.5);

  // ---- the signal: a tall mast with a red arm ---------------------------------------
  shadow(mid, 940, 404, 22, 5);
  R(mid, 934, 172, 12, 230, K.white, { rx: 3 });
  patch(mid, 'M935.5,340 h9 v18 h-9Z M935.5,376 h9 v18 h-9Z', K.navy);
  patch(mid, 'M941,174 h3.5 v164 h-3.5Z', K.steelLt);
  Ln(mid, 'M952,400 V236 M946,256 h6 M946,284 h6 M946,312 h6 M946,340 h6 M946,368 h6', INK, 2.5);
  R(mid, 926, 396, 28, 10, K.navy, { rx: 3 });
  C(mid, 940, 168, 7.5, K.gold);
  const sem = el('g', { style: 'transform-origin:940px 198px' }, mid);
  P(sem, 'M946,187 H872 L880,198 L872,209 H946Z', K.red);
  patch(sem, 'M890,188.5 h13 v19 h-13Z', K.white);
  P(sem, 'M946,184 H972 C980,184 980,212 972,212 H946Z', K.navy);
  C(sem, 962, 198, 7, K.melon, THIN);
  C(mid, 940, 198, 5, K.gold, THIN);
  parts.signal = sem;

  // ----------------------------------------------- near: the train, the cart, the barrier
  // the buffer stop at the end of the front track
  for (const x of [742, 758]) R(near, x, 590, 9, 40, ZOO.wood, { rx: 2 });
  R(near, 736, 580, 36, 17, K.red, { rx: 4 });
  patch(near, 'M747,581.5 h7 l-6,14 h-7Z M761,581.5 h7 l-6,14 h-7Z', K.white);

  // wheels turn when the train rolls: [the turning part, its radius]
  const wheels = [];
  const wheel = (g, x, y, r, col, turns = true) => {
    C(g, x, y, r, K.navy);
    const spin = pivot(g, 'center');
    C(spin, x, y, r - 5.5, col, THIN);
    Ln(spin, `M${x - r + 7},${y} H${x + r - 7} M${x},${y - r + 7} V${y + r - 7}`, INK, 2.6);
    C(g, x, y, r * 0.24, K.steelLt, THIN);
    if (turns) wheels.push([spin, r]);
  };

  // ---- the little red engine, facing left, with Gus leaning out of the cab ----------
  const train = el('g', null, near);              // the part that rolls
  const engine = G(train, 12, 0);
  el('ellipse', { cx: 150, cy: 631, rx: 146, ry: 8, fill: '#141038', opacity: 0.25 }, engine);
  bar(engine, 'M270,588 H280', K.steel, 5);
  // the cow-catcher and the frame
  P(engine, 'M36,588 L6,623 H48 L50,588Z', K.gold);
  Ln(engine, 'M40,592 L19,621 M45,592 L34,621', K.goldDk, 2.5);
  // the chimney, with a gold rim
  P(engine, 'M48,498 L51,464 L43,450 H77 L69,464 L72,498Z', K.navy);
  patch(engine, 'M53,464 L47,452 h7 l5,12 l-1,32 h-6Z', K.steel, 0.55);
  R(engine, 40, 441, 40, 11, K.gold, { rx: 5 });
  // the dome and the whistle
  R(engine, 118, 452, 9, 22, K.gold, { rx: 3 });
  C(engine, 122.5, 450, 6, K.gold);
  P(engine, 'M102,498 C102,464 142,464 142,498Z', K.gold);
  patch(engine, 'M109,490 C110,476 118,470 126,471 C118,476 115,482 114,492Z', lighten(K.gold, 0.6));
  // the boiler: red, with a dark smoke box at the front and two gold bands
  P(engine, 'M44,576 V514 C44,502 52,496 62,496 H170 V576Z', K.red);
  patch(engine, 'M78,497.5 H168.5 V509 H78Z', K.redLt);
  patch(engine, 'M78,556 H168.5 V574.5 H78Z', K.redDk, 0.8);
  P(engine, 'M44,576 V514 C44,502 52,496 62,496 H78 V576Z', K.navy);
  patch(engine, 'M49,516 C49,506 55,501 62,501 H74 V508 H62 C57,508 53,511 49,520Z', K.steel, 0.6);
  patch(engine, 'M88,497.5 h9 v77 h-9Z M150,497.5 h9 v77 h-9Z', K.gold);
  Ln(engine, 'M88,497 v78 M97,497 v78 M150,497 v78 M159,497 v78', INK, 2);
  // the lamp
  R(engine, 24, 510, 22, 22, K.gold, { rx: 6 });
  C(engine, 30, 521, 6, '#fff6c8', THIN);
  // the cab
  P(engine, 'M162,590 V424 H270 V590Z', K.red);
  patch(engine, 'M163.5,425.5 H173 V588.5 H163.5Z', K.redLt);
  R(engine, 178, 432, 78, 92, K.navy, { rx: 8 });
  P(engine, 'M146,426 C150,404 172,400 216,400 C260,400 282,404 286,426Z', K.navy);
  patch(engine, 'M157,417 C164,408 190,404.5 216,404.5 C198,407 176,410 157,421Z', K.steel, 0.7);
  // Gus leans out of the cab window
  const gusG = el('g', null, G(engine, 216, 503, 0.58));
  drawGus(gusG, 'wave');
  parts.gus = gusG;
  // the cab side below the window hides the rest of him
  patch(engine, 'M163.5,524 H268.5 V588.5 H163.5Z', K.red);
  patch(engine, 'M163.5,525 H173 V588.5 H163.5Z', K.redLt);
  patch(engine, 'M252,524 H268.5 V588.5 H252Z', K.redDk, 0.6);
  R(engine, 170, 517, 92, 11, K.gold, { rx: 5.5 });
  P(engine, 'M216,540 l4.6,10.6 l11.4,1 l-8.7,7.5 l2.7,11.2 l-10,-6 l-10,6 l2.7,-11.2 l-8.7,-7.5 l11.4,-1Z', K.gold, THIN);
  // the frame, the buffer beam and the wheels
  R(engine, 30, 572, 246, 18, K.navy, { rx: 4 });
  patch(engine, 'M34,574.5 h238 v4 h-238Z', K.steel, 0.5);
  R(engine, 24, 566, 16, 30, K.red, { rx: 4 });
  wheel(engine, 60, 607, 19, K.gold);
  wheel(engine, 122, 598, 28, K.gold);
  wheel(engine, 212, 598, 28, K.gold);
  const rod = el('g', null, engine);
  bar(rod, 'M122,608 H212', K.steelLt, 5);
  el('path', { d: dots([[122, 608], [212, 608]], 3.4), fill: K.navy }, rod);
  // steam drifts from the chimney, blown sideways by the wind
  const STEAM = 'M-11,5 C-18,5 -18,-6 -10,-7 C-9,-15 4,-16 7,-8 C15,-10 18,3 10,5Z';
  for (let i = 0; i < 3; i++) {
    const puff = el('path', { d: STEAM, fill: K.white, opacity: 0, transform: 'translate(60 430)' }, engine);
    const drift = el('g', null, engine);
    drift.appendChild(puff);
    loop(drift, [
      { transform: 'translate(0px,6px)', opacity: 0 },
      { transform: 'translate(4px,-14px)', opacity: 0.95, offset: 0.25 },
      { transform: 'translate(30px,-66px)', opacity: 0 },
    ], 2700, { direction: 'normal', easing: 'ease-out', delay: -i * 900 });
    puff.setAttribute('opacity', 1);
  }

  // ---- the three cars --------------------------------------------------------------
  const LOAD = {
    // apples
    1: g => { el('path', { d: dots([[-36, -138, 11], [-13, -141, 12], [11, -139, 11], [34, -137, 10]]), fill: K.red, stroke: INK, 'stroke-width': 2.4 }, g); el('path', { d: 'M-13,-153 q6,-8 12,-4 q-6,6 -12,4Z M34,-147 q6,-7 11,-3 q-6,5 -11,3Z', fill: ZOO.leafLt, stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g); },
    // bales of hay
    2: g => { R(g, -48, -154, 44, 24, K.hay, { rx: 4, 'stroke-width': 2.4 }); R(g, 0, -152, 46, 22, K.hay, { rx: 4, 'stroke-width': 2.4 }); Ln(g, 'M-34,-154 v22 M-18,-154 v22 M14,-152 v20 M32,-152 v20', K.goldDk, 2.4); },
    // melons
    3: g => { E(g, -26, -139, 24, 15, K.melon, { 'stroke-width': 2.4 }); E(g, 22, -138, 24, 15, K.melon, { 'stroke-width': 2.4 }); Ln(g, 'M-38,-149 q-4,10 0,18 M-26,-153 v24 M-14,-149 q4,10 0,18 M10,-148 q-4,10 0,18 M22,-152 v24 M34,-148 q4,10 0,18', ZOO.leafDk, 2.4); },
  };
  const carsG = el('g', null, near);
  const cars = {};
  for (const k of [3, 2, 1]) {
    const col = CAR[k];
    const pos = el('g', null, carsG);
    const hop = el('g', null, pos);
    el('ellipse', { cx: 0, cy: 4, rx: 68, ry: 6, fill: '#141038', opacity: 0.25 }, hop);
    bar(hop, 'M-69,-37 H69', K.steel, 5);
    R(hop, -58, -47, 116, 15, K.navy, { rx: 4 });
    wheel(hop, -36, -18, 18, K.cream);
    wheel(hop, 36, -18, 18, K.cream);
    const body = pivot(hop, '50% 100%');
    LOAD[k](body);
    P(body, 'M-60,-44 V-126 Q-60,-134 -52,-134 H52 Q60,-134 60,-126 V-44Z', col);
    patch(body, 'M-58.5,-122 V-126 Q-58.5,-132.5 -52,-132.5 H52 Q58.5,-132.5 58.5,-126 V-122Z', lighten(col, 0.45));
    patch(body, 'M-58.5,-56 H58.5 V-45.5 H-58.5Z', darken(col, 0.3), 0.85);
    R(body, -53, -120, 63, 66, K.cream, { rx: 11 });
    Ln(body, DIGIT[k], INK, 10, { transform: 'translate(-21.5 -87)' });
    el('path', { d: dots(DOTS[k].map(y => [34, y]), 9.5), fill: K.white, stroke: INK, 'stroke-width': 3 }, body);
    cars[k] = { pos, hop, body };
    parts['car-' + k] = body;
  }

  // ---- the plank cart ----------------------------------------------------------------
  const cart = el('g', null, near);
  shadow(cart, 884, 621, 80, 8);
  bar(cart, 'M940,570 L970,540', K.tealDk, 5);
  C(cart, 972, 538, 6.5, K.red, THIN);
  const plank = (g, x, y, w) => {
    R(g, x, y, w, 13.5, ZOO.woodLt, { rx: 2.5 });
    patch(g, `M${x + 1.5},${y + 1.5} h7 v10.5 h-7Z`, ZOO.wood);
    Ln(g, `M${x + 22},${y + 5} q${w * 0.2},-3 ${w * 0.42},0 M${x + w * 0.56},${y + 9} q${w * 0.14},3 ${w * 0.3},0`, ZOO.woodDk, 1.6);
  };
  plank(cart, 806, 548, 148); plank(cart, 814, 534.5, 142); plank(cart, 804, 521, 146);
  const topPlank = el('g', null, cart);
  plank(el('g', { transform: 'rotate(-3 880 514)' }, topPlank), 812, 507.5, 142);
  parts.plank = topPlank;
  for (const x of [820, 932]) R(cart, x, 526, 9, 40, K.tealDk, { rx: 2 });
  R(cart, 814, 561.5, 132, 17, K.teal, { rx: 4 });
  patch(cart, 'M818,564 h124 v4 h-124Z', lighten(K.teal, 0.45));
  wheel(cart, 848, 600, 18, K.cream, false);
  wheel(cart, 914, 600, 18, K.cream, false);
  parts.cart = cart;

  // ---- the barrier: a red and white arm on a post ------------------------------------
  shadow(near, 790, 631, 20, 4.5);
  R(near, 782, 548, 16, 80, K.white, { rx: 3 });
  patch(near, 'M783.5,572 h13 v13 h-13Z M783.5,600 h13 v13 h-13Z', K.red);
  R(near, 776, 622, 28, 10, K.navy, { rx: 3 });
  R(near, 988, 566, 10, 64, K.white, { rx: 3 });
  patch(near, 'M989.5,584 h7 v12 h-7Z M989.5,608 h7 v12 h-7Z', K.red);
  Ln(near, 'M984,568 v-9 M1002,568 v-9', INK, 3.5);
  const arm = el('g', { style: 'transform-origin:790px 555px' }, near);
  R(arm, 764, 545, 240, 20, K.white, { rx: 10 });
  d = '';
  for (let x = 810; x < 980; x += 46) d += `M${x},546.5 h24 l-10,17 h-24Z`;
  patch(arm, d, K.red);
  R(arm, 756, 541, 26, 28, K.navy, { rx: 5 });
  C(arm, 994, 555, 9, K.red, THIN);
  C(near, 790, 555, 6, K.gold, THIN);
  const steamFx = el('g', { 'pointer-events': 'none' }, train);
  const fx = el('g', { 'pointer-events': 'none' }, near);

  // ----------------------------------------------------------------- foreground
  // flowers at the front edge, and leaves blowing across on the wind
  bush(fg, 26, 700, 1.05);
  tufts(fg, [[136, 676, 1.2], [560, 678, 1.1], [868, 672, 1]]);
  posy(fg, 300, 676, K.white, 1.1); posy(fg, 780, 674, K.gold, 1.1);
  windLeaves(fg, 5, 130, 560);

  // the ending: flags across the sky and balloons. Built the first time the level is finished.
  let festive = null;
  const balloon = (x, y, col, tx, ty, i) => {
    const b = el('g', { class: 'sway', style: `transform-box:view-box;transform-origin:${tx}px ${ty}px;animation-duration:${2.2 + (i % 3) * 0.5}s;animation-delay:${-i * 0.7}s` }, festive);
    Ln(b, `M${tx},${ty} Q${(x + tx) / 2 + 8},${(y + ty) / 2 + 12} ${x},${y + 24}`, K.white, 2, { opacity: 0.9 });
    P(b, `M${x - 5},${y + 27} L${x},${y + 19} L${x + 5},${y + 27}Z`, col, THIN);
    E(b, x, y, 18, 22, col);
    el('ellipse', { cx: x - 7, cy: y - 8, rx: 4, ry: 7, fill: K.white, opacity: 0.5 }, b);
  };
  const buildFestive = () => {
    festive = el('g', { 'pointer-events': 'none' }, fg);
    bunting(festive, -30, 98, 1054, 98, 11, 30);
    [[462, 216, K.blue], [498, 234, K.gold], [474, 260, K.red]].forEach(([x, y, c], i) => balloon(x, y, c, 481, 368, i));
    [[744, 470, K.purple], [772, 494, K.melon]].forEach(([x, y, c], i) => balloon(x, y, c, 754, 580, i + 1));
  };

  // ---- states and small animations ---------------------------------------------------
  let lifted = false;
  const UP = 'rotate(-80deg)';
  const place = (k, on) => cars[k].pos.setAttribute('transform', on ? `translate(${HOOK(k)} ${RAIL_Y})` : `translate(${SIDING[k]} ${SIDE_Y}) scale(${SIDE_S})`);
  const sync = s => {
    const n = s.flags.cars || 0;
    for (const k of [1, 2, 3]) place(k, n >= k);
    if (n < 3) lifted = false;
    arm.style.transform = s.flags.trainDone || lifted ? UP : '';
    show(topPlank, !s.flags.plankTaken);
    if (s.ended && !festive) buildFestive();
    if (festive) show(festive, !!s.ended);
  };

  const bounce = (node, up = 9, ms = 420) => tween(node, [0, -up, 0, -up * 0.45, 0].map(y => ({ transform: `translateY(${y}px)` })), { duration: ms, fill: 'none', easing: 'ease-out' });
  const squash = node => tween(node, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.06,0.9)' }, { transform: 'scale(0.98,1.04)' }, { transform: 'scale(1,1)' }], { duration: 240, fill: 'none' });
  /** A little star flashes at (x, y): something has clicked together. */
  const spark = (x, y) => {
    const s = el('g', { transform: `translate(${x} ${y})` }, fx);
    const in1 = el('g', null, s);
    P(in1, 'M0,-17 L5,-5 L17,0 L5,5 L0,17 L-5,5 L-17,0 L-5,-5Z', K.gold, THIN);
    tween(in1, [{ transform: 'scale(0.2) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.3) rotate(40deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(0.6) rotate(80deg)', opacity: 0 }], { duration: 420 }).then(() => s.remove());
  };
  /** Puffs of steam burst from (x, y) on the engine and blow away. */
  const puffs = (x, y, n, big = 1) => {
    for (let i = 0; i < n; i++) {
      const p = el('g', { opacity: 0 }, G(steamFx, x, y, big));
      el('path', { d: STEAM, fill: K.white, stroke: INK, 'stroke-width': 1.4, 'stroke-opacity': 0.35 }, p);
      tween(p, [
        { transform: 'translate(0px,0px) scale(0.5)', opacity: 1 },
        { transform: `translate(${8 + i * 8}px,${-28 - i * 6}px) scale(1.5)`, opacity: 0.95, offset: 0.35 },
        { transform: `translate(${50 + i * 20}px,${-80 - i * 12}px) scale(2.6)`, opacity: 0 },
      ], { duration: 900, delay: i * 110, easing: 'ease-out' }).then(() => p.parentNode.remove());
    }
  };
  /** Car k leaves the siding, hops over to its place behind the engine and clicks on. */
  const hook = async k => {
    const c = cars[k];
    carsG.appendChild(c.pos);                    // in front of the cars still waiting
    const dx = SIDING[k] - HOOK(k), dy = SIDE_Y - RAIL_Y, sm = (1 + SIDE_S) / 2;
    await tween(c.hop, [
      { transform: `translate(${dx}px,${dy}px) scale(${SIDE_S}) rotate(0deg)`, easing: 'ease-out' },
      { transform: `translate(${dx * 0.56}px,${dy * 0.62 - 64}px) scale(${sm}) rotate(-7deg)`, offset: 0.42, easing: 'ease-in' },
      { transform: 'translate(10px,0px) scale(1) rotate(0deg)', offset: 0.82, easing: 'ease-out' },
      { transform: 'translate(0px,0px) scale(1) rotate(0deg)' },
    ], { duration: 500, fill: 'none', easing: 'linear' });
    // click: a star at the coupling, and everything already hooked on gets a nudge
    spark(HOOK(k) - 71, RAIL_Y - 37);
    squash(c.body);
    const nudge = slide(0, -5, 2, 0);
    tween(train, nudge, { duration: 260, fill: 'none' });
    for (let j = 1; j < k; j++) tween(cars[j].hop, nudge, { duration: 260, fill: 'none' });
  };
  const carReact = {};
  for (const k of [1, 2, 3]) {
    // a little bounce on its wheels
    carReact['car-' + k] = async () => { bounce(cars[k].body); await wait(380); };
    // "not yet": it shakes from side to side and stays where it is
    carReact['car-no-' + k] = async () => { tween(cars[k].body, rot(0, -5, 4, -3, 2, 0), { duration: 460, fill: 'none' }); await wait(400); };
    carReact['car-hook-' + k] = () => hook(k);
  }

  return {
    parts,
    sync,
    destroy() { loops.forEach(a => a.cancel()); },
    react: {
      ...carReact,
      // the bell swings and its clapper knocks from side to side
      bell: async () => {
        tween(bell, rot(0, 24, -20, 15, -10, 5, 0), { duration: 1000, fill: 'none' });
        tween(clapper, rot(0, -22, 20, -15, 10, -5, 0), { duration: 1000, fill: 'none' });
        await wait(480);
      },
      // the arm drops and lifts again
      signal: async () => {
        tween(sem, rot(0, -50, -44, -50, -50, 6, 0), { duration: 1100, fill: 'none' });
        await wait(500);
      },
      // she tosses her head and flicks her ears
      zebra: async () => {
        tween(zHead, rot(0, -15, 11, -9, 5, 0), { duration: 900, fill: 'none' });
        zEars.forEach((e, i) => tween(e, rot(0, i ? 20 : -20, 0, i ? 14 : -14, 0), { duration: 620, delay: 120, fill: 'none' }));
        await wait(480);
      },
      // a puff of steam and a whistle, the whole train rolls forward a little way and back,
      // and the barrier arm swings up
      'train-go': async () => {
        puffs(72, 436, 5, 1.1);
        puffs(134, 446, 3, 0.6);
        const roll = [{ transform: 'translateX(0px)', easing: 'ease-in-out' }, { transform: 'translateX(-54px)', offset: 0.48, easing: 'ease-in-out' }, { transform: 'translateX(-54px)', offset: 0.56, easing: 'ease-in-out' }, { transform: 'translateX(0px)' }];
        for (const m of [train, cars[1].hop, cars[2].hop, cars[3].hop]) tween(m, roll, { duration: 1050, fill: 'none', easing: 'linear' });
        for (const [w, r] of wheels) {
          const turn = -54 / r * 180 / Math.PI;
          tween(w, [{ transform: 'rotate(0deg)', easing: 'ease-in-out' }, { transform: `rotate(${turn}deg)`, offset: 0.48, easing: 'ease-in-out' }, { transform: `rotate(${turn}deg)`, offset: 0.56, easing: 'ease-in-out' }, { transform: 'rotate(0deg)' }], { duration: 1050, fill: 'none', easing: 'linear' });
        }
        tween(rod, [[0, 0], [-5, -7], [0, -12], [5, -7], [0, 0], [5, -7], [0, -12], [-5, -7], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: 1050, fill: 'none', easing: 'linear' });
        lifted = true;
        arm.style.transform = UP;
        await tween(arm, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: 0.5, easing: 'ease-in-out' }, { transform: 'rotate(-88deg)', offset: 0.86, easing: 'ease-in-out' }, { transform: UP }], { duration: 1080, fill: 'none', easing: 'linear' });
      },
      // the cart rocks on its wheels, and the barrier (if it is down) rattles
      cart: async () => {
        tween(cart, slide(0, -5, 5, -3, 2, 0), { duration: 460, fill: 'none' });
        if (!game.flags.trainDone) tween(arm, rot(0, -5, 0, -3.5, 0, -1.5, 0), { duration: 520, fill: 'none' });
        await wait(420);
      },
    },
  };
}
