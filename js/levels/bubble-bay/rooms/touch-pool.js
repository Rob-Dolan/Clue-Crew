// Touch Pool: a hermit crab whose shell is a bent piece of silver pipe.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, bandsV, bandsH, shadow, bubbles, dither, planks, mix } from '../../../engine/art/kit.js';
import { T } from '../text.js';

const ID = 'touch-pool';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#c9a86a',
  rain: true,

  // soft grey light from the skylight: the least dark room
  lights: () => [
    { x: 512, y: 400, rx: 540, ry: 320, a: 0.8 },      // the pool of daylight under the skylight
    { x: 512, y: 62, rx: 440, ry: 110, a: 0.6 },       // the skylight itself
  ],

  objects: [
    { id: 'starfish', label: 'starfish', box: [196, 326, 150, 124], fun: true, sound: 'squeak', tap: g => g.react('starfish') },
    { id: 'anemone', label: 'anemone', box: [450, 352, 124, 80], fun: true, sound: 'boing', tap: g => g.react('anemone', 'pop') },
    { id: 'urchin', label: 'urchin', box: [748, 320, 130, 112], fun: true, sound: 'twinkle', tap: g => g.react('urchin', 'shake') },
    // three small sand mounds
    { id: 'mound-left', label: 'sand\nmound', box: [200, 494, 108, 76], fun: true, sound: 'splash', tap: g => g.react('mound-left', 'pop') },          // puffs out a bubble
    { id: 'mound-middle', label: 'sand\nmound', box: [458, 530, 108, 76], fun: true, sound: 'squeak', tap: g => g.react('mound-middle', 'shake') },     // a startled shrimp darts away
    {
      id: 'mound-right', label: 'sand\nmound', box: [716, 494, 108, 76],
      show: s => !s.flags.shellUncovered,
      tap: g => { g.set('shellUncovered'); return g.react('shell', 'pop'); },   // uncovers a big spiral shell
    },
    {
      id: 'shell', label: 'spiral shell', box: [714, 488, 112, 88],
      show: s => !!s.flags.shellUncovered && !s.flags.shellTaken,
      tap: g => {
        g.flags.shellTaken = true;
        g.find('shell');
        g.give('spiral-shell', 'shell');
      },
    },
    {
      id: 'pipe', label: 'bent pipe\n(on the sand)', box: [656, 388, 110, 102],
      show: s => !!s.flags.crabMoved && !s.flags.bentTaken,
      tap: g => {
        g.flags.bentTaken = true;
        g.find('pipe');
        g.give('bent-pipe', 'pipe');
      },
    },
    {
      id: 'crab',
      box: s => s.flags.crabMoved ? [336, 416, 136, 110] : [598, 388, 166, 106],
      mouth: s => s.flags.crabMoved ? [392, 430] : [648, 420],
      label: s => s.flags.crabMoved ? 'happy crab\n(spiral shell)' : 'hermit crab\n(pipe shell)',
      tap: async g => {
        if (g.flags.crabMoved) { g.sfx.fun('squeak'); return g.react('crab', 'wobble', 700); }
        // It tucks into the pipe and peeks out, thinking of a spiral shell with a heart.
        g.think('crab', b => { g.icon(b, 'spiral-shell', -22, 4, 0.8); g.icon(b, 'heart', 36, -8, 0.6); });
        await g.react('crab');
      },
      use: {
        // The crab hops out of the pipe into the shell and does a happy dance.
        'spiral-shell': async g => {
          g.spend('spiral-shell');
          g.set('crabMoved');
          await g.react('crab-hop');
        },
      },
    },
  ],

  bgSound: 'splash',
  bgTap: (g, pt) => { if (pt.y > 180 && pt.y < 640) g.rings(pt); },

  hint(s) {
    if (s.flags.bentTaken) return null;
    if (s.flags.crabMoved) return { id: 'pipe', nudge: H.pipe, sparkle: 'pipe' };
    if (s.bag['spiral-shell']) return { id: 'give', nudge: H.give[0], clear: H.give[1], sparkle: ['item:spiral-shell', 'crab'] };
    return {
      id: 'shell', nudge: H.shell[0], clear: H.shell[1],
      sparkle: s.flags.shellUncovered ? 'shell' : ['mound-left', 'mound-middle', 'mound-right'],
    };
  },

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (512, 185): the eye is at child height,
// looking down into the low rock pool.
// ============================================================================

const K = {
  sky1: '#8792b6', sky2: '#a9b3d0', sky3: '#cbd3e6',
  wall: '#6d70b2', wallLt: '#878bc9', wallDk: '#54579a', wallDeep: '#3c3f78',
  cream: '#f2e6c8', creamDk: '#cdb88c',
  deck: '#c98744', deckLt: '#e3aa64', deckDk: '#9a5f2c', deckDeep: '#643a1f',
  rock: '#7f8dab', rockLt: '#adbad2', rockDk: '#566383', rockDeep: '#343e63',
  moss: '#6cc05a', mossDk: '#3b8a48',
  sand: '#f2cd72', sandLt: '#f9eab2', sandDk: '#cc9f4e',
  aqua1: '#c6ecd2', aqua2: '#98e0d8', aqua3: '#70cfde', aquaDk: '#3d87a6',
  crab: '#ff6f5e', crabLt: '#ffa693', crabDk: '#d5483f',
  star: '#ffa23c', urchin: '#7d58cc', pink: '#ff8fbe', red: '#e9483f', yellow: '#ffd23f',
};

const VP = { x: 512, y: 185 };
const SKIN = '#f5bc8e';

// the kidney-shaped pool: the water's edge and the outside of the rock rim
const WAT = 'M140,470 C140,390 200,326 300,322 C380,318 410,372 512,376 C614,372 644,318 724,322 C824,326 884,390 884,470 C884,560 760,624 512,624 C264,624 140,560 140,470Z';
const RIM = 'M92,474 C88,380 150,296 300,286 C372,280 398,300 430,292 C470,270 556,270 596,292 C628,300 654,280 724,286 C874,296 936,380 932,474 C928,580 800,664 512,664 C224,664 96,580 92,474Z';

const f = v => v.toFixed(1);
const pol = (a, r) => [Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r];
/** Many small circles as one path. pts: [x, y, r?]. */
const dots = (pts, r) => pts.map(([x, y, q = r]) => `M${f(x - q)},${f(y)}a${q},${q} 0 1,0 ${q * 2},0a${q},${q} 0 1,0 ${-q * 2},0`).join('');
/** One chubby starfish arm, from the valley before it to the valley after it. */
const armSeg = (a, R0, r) => {
  const t1 = pol(a - 10, R0 * 0.9), c = pol(a, R0 * 1.14), t2 = pol(a + 10, R0 * 0.9), v = pol(a + 36, r);
  return `L${f(t1[0])},${f(t1[1])} Q${f(c[0])},${f(c[1])} ${f(t2[0])},${f(t2[1])} L${f(v[0])},${f(v[1])}`;
};
const starPath = (R0, r, arms) => { const v = pol(arms[0] - 36, r); return `M${f(v[0])},${f(v[1])}` + arms.map(a => armSeg(a, R0, r)).join('') + 'Z'; };
const FIVE = [-90, -18, 54, 126, 198];

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const wall = game.depth('back-wall', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  const parts = {};
  const timers = [];
  const loops = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const loop = (node, frames, ms, delay = 0) => { if (node.animate) loops.push(node.animate(frames, { duration: ms, delay, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' })); };
  const THIN = { 'stroke-width': 2 };

  const tex = {
    board: planks(defs, 'tp-board', K.cream, K.creamDk, 24, 70),
    crate: planks(defs, 'tp-crate', K.deckLt, K.deckDk, 16, 40),
    ditherW: dither(defs, 'tp-dither-w', K.wall, K.wallLt, 4),
  };

  // ---------------------------------------------------------- far: the storm sky
  bandsV(far, -40, -20, 1104, 200, [K.sky1, K.sky2, K.sky3, K.sky2]);
  el('path', { d: 'M-40,-20 H1064 V40 q-50,24 -110,6 q-60,26 -130,4 q-60,24 -140,-2 q-70,26 -150,2 q-60,22 -130,0 q-70,24 -150,-4 q-60,26 -140,2 q-70,20 -154,-8Z', fill: '#6f7aa3' }, far);
  el('path', { d: 'M-40,104 q60,-22 130,-6 q50,-24 130,-4 q60,-20 130,2 q70,-24 150,0 q70,-22 140,2 q60,-22 130,0 q70,-20 150,4 q50,-14 104,-2 V150 H-40Z', fill: K.sky2 }, far);
  // rain falling past the glass
  const rainD = (n, dx, len) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const x = -30 + i * dx + (i % 3) * 17, y0 = (i * 37) % 80;
      for (let k = -1; k < 3; k++) d += `M${x},${y0 + k * 80 - 20}l-3,${len}`;
    }
    return d;
  };
  Ln(el('g', { class: 'rain' }, far), rainD(18, 62, 15), '#eef3ff', 2.5, { opacity: 0.75 });
  Ln(el('g', { class: 'rain', style: 'animation-duration:.8s' }, far), rainD(13, 86, 10), '#ffffff', 2, { opacity: 0.5 });
  // wet leaves stuck to the glass
  el('path', { d: 'M196,70 q10,-12 24,-6 q-6,14 -24,6Z M664,22 q14,-6 22,6 q-14,8 -22,-6Z M860,84 q4,-14 18,-14 q0,14 -18,14Z M404,104 q12,-8 22,2 q-12,8 -22,-2Z', fill: '#b8793a', stroke: INK, 'stroke-width': 1.5, 'stroke-opacity': 0.55 }, far);
  // and pattering on it: little splash rings that come and go
  [[150, 40], [330, 98], [452, 34], [606, 76], [716, 106], [880, 46], [246, 112], [822, 114], [560, 112], [70, 84], [960, 100]].forEach(([x, y], i) => {
    el('ellipse', { cx: x, cy: y, rx: 9 + (i % 3) * 3, ry: 3 + (i % 3), fill: 'none', stroke: '#ffffff', 'stroke-width': 2, class: 'shimmer', style: `--dl:${-i * 0.43}s;animation-duration:${0.9 + (i % 3) * 0.3}s` }, far);
  });

  // ------------------------------------------------------------------ back wall
  // side walls run to the vanishing point; the back wall is lightest in the middle
  el('path', { d: 'M-40,98 L150,128 V310 H-40Z M1064,98 L874,128 V310 H1064Z', fill: K.wallDk }, wall);
  bandsH(wall, 150, 128, 724, 180, [K.wall, K.wallLt, K.wall], [1, 1.6, 1]);
  el('rect', { x: 345, y: 128, width: 12, height: 80, fill: tex.ditherW }, wall);
  el('rect', { x: 667, y: 128, width: 12, height: 80, fill: tex.ditherW }, wall);
  // a painted sea along the wall
  el('path', { d: 'M150,184 q22.6,-13 45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 t45.25,0 V204 H150Z', fill: mix(K.aquaDk, K.wall, 0.35) }, wall);
  el('path', { d: 'M168,150 q10,-8 22,0 l8,-6 v12 l-8,-6 q-12,8 -22,0Z M474,160 q10,-8 22,0 l8,-6 v12 l-8,-6 q-12,8 -22,0Z M648,146 q10,-8 22,0 l8,-6 v12 l-8,-6 q-12,8 -22,0Z M362,166 q8,-6 16,0 l6,-5 v10 l-6,-5 q-8,6 -16,0Z', fill: K.wallLt, opacity: 0.8 }, wall);
  // cream board wainscot
  el('rect', { x: 150, y: 200, width: 724, height: 110, fill: tex.board }, wall);
  el('path', { d: 'M-40,205.8 L150,200 V310 H-40Z M1064,205.8 L874,200 V310 H1064Z', fill: K.creamDk }, wall);
  Ln(wall, 'M128,201 V310 M102,202 V310 M72,203 V310 M38,204 V310 M0,205 V310 M896,201 V310 M922,202 V310 M952,203 V310 M986,204 V310 M1024,205 V310', mix(K.creamDk, K.deckDk, 0.5), 2);
  Ln(wall, 'M-40,205.8 L150,200 H874 L1064,205.8', INK, 7); Ln(wall, 'M-40,205.8 L150,200 H874 L1064,205.8', K.cream, 3.5);
  Ln(wall, 'M150,134 V310 M874,134 V310', K.wallDeep, 3);

  // the skylight: glazing bars fan out from the vanishing point, over a timber eave
  let bars = 'M-40,58 H1064';
  for (let k = -4; k <= 4; k++) bars += `M${f(512 + k * 72.4)},128 L${f(512 + k * 260.4)},-20`;
  Ln(wall, bars, INK, 10); Ln(wall, bars, K.deckDk, 5.5);
  patch(wall, 'M300,66 h44 l-34,48 h-40Z M700,-10 h50 l22,56 h-48Z M150,10 h40 l-60,40 h-44Z', '#ffffff', 0.16);
  const eave = 'M-40,98 L150,128 H874 L1064,98';
  Ln(wall, eave, INK, 16); Ln(wall, eave, K.deck, 11); Ln(wall, 'M154,124 H870', K.deckLt, 3);
  // drips off the eave
  [[262, 0], [512, 1.1], [760, 2.2]].forEach(([x, dl]) => el('path', { d: `M${x},138 q5,9 0,13 q-5,-4 0,-13Z`, fill: '#cfeaff', class: 'rise', style: `--rise:44px;--t:1.9s;--dl:${-dl}s` }, wall));

  // wall props, far away: thin outlines
  // towels on a rail
  Ln(wall, 'M170,150 H238', INK, 3.5);
  R(wall, 176, 150, 22, 42, K.red, THIN); R(wall, 206, 150, 22, 34, K.yellow, THIN);
  Ln(wall, 'M176,160 h22 M176,182 h22 M206,158 h22 M206,176 h22', '#ffffff', 2.5, { opacity: 0.8 });
  // starfish poster
  R(wall, 392, 138, 58, 54, '#fdf6e3', { rx: 3, ...THIN });
  el('rect', { x: 397, y: 143, width: 48, height: 34, fill: K.aqua3 }, wall);
  el('path', { d: starPath(13, 6, FIVE), fill: K.star, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', transform: 'translate(421 161)' }, wall);
  Ln(wall, 'M402,185 H440', K.creamDk, 3);
  // shelf of buckets, a jar and a dip net
  Ln(wall, 'M584,150 L604,186', INK, 4.5); Ln(wall, 'M584,150 L604,186', K.deckLt, 2);
  C(wall, 578, 142, 10, '#dff3f7', THIN);
  P(wall, 'M532,160 h26 l-4,25 h-18Z', K.red, THIN); patch(wall, 'M535,163 h6 l2,20 h-5Z', '#ff8a7c');
  P(wall, 'M616,164 h22 l-3,21 h-16Z', K.yellow, THIN);
  R(wall, 648, 160, 18, 25, K.aqua2, { rx: 4, ...THIN }); R(wall, 646, 156, 22, 6, K.deckDk, { rx: 2, ...THIN });
  Ln(wall, 'M524,187 H676', INK, 6); Ln(wall, 'M524,187 H676', K.deckLt, 3);
  // hand-wash basin with its picture sign
  R(wall, 714, 140, 40, 40, '#fdf6e3', { rx: 6, ...THIN });
  P(wall, 'M727,150 q8,11 0,17 q-8,-6 0,-17Z', '#3fa9e0', { 'stroke-width': 1.5 });
  P(wall, 'M736,160 h10 q4,0 4,5 v6 q0,4 -5,4 h-9Z', SKIN, { 'stroke-width': 1.5 });
  Ln(wall, 'M734,246 V226', INK, 7); Ln(wall, 'M734,246 V226', '#c5cedb', 3.5);
  P(wall, 'M700,208 h68 q0,22 -34,22 q-34,0 -34,-22Z', '#ffffff', THIN);
  patch(wall, 'M706,212 h56 q-4,8 -28,8 q-24,0 -28,-8Z', '#cfe6f2');
  Ln(wall, 'M734,208 v-14 h12 v7', INK, 5.5); Ln(wall, 'M734,208 v-14 h12 v7', '#c5cedb', 2.5);
  // life ring
  C(wall, 818, 164, 21, 'none', { stroke: INK, 'stroke-width': 15, class: 'ln' });
  C(wall, 818, 164, 21, 'none', { stroke: '#ffffff', 'stroke-width': 11, class: 'ln' });
  C(wall, 818, 164, 21, 'none', { stroke: K.red, 'stroke-width': 11, 'stroke-dasharray': '16.5 16.5', 'stroke-linecap': 'butt', class: 'ln' });
  // left wall: a yellow raincoat dripping on its peg; right wall: a porthole
  const coat = el('g', { class: 'sway-s' }, wall);
  P(coat, 'M84,140 C72,140 64,148 62,158 L48,212 L62,217 L64,238 H104 L106,217 L118,210 L106,158 C104,148 96,140 84,140Z', K.yellow, THIN);
  patch(coat, 'M68,160 l6,0 l-6,54 l-8,-2Z', '#ffe98a');
  Ln(coat, 'M84,150 V238 M72,146 q12,10 24,0', mix(K.yellow, K.deckDk, 0.5), 2.5);
  C(wall, 84, 138, 4.5, K.deckDk, THIN);
  E(wall, 960, 168, 27, 34, K.deck, THIN);
  E(wall, 960, 168, 19, 26, K.sky2, THIN);
  Ln(wall, 'M954,152 l-3,12 M966,164 l-3,12 M957,176 l-3,10', '#eef3ff', 2);
  patch(wall, 'M948,156 q4,-10 12,-12 q-6,6 -8,16Z', '#ffffff', 0.5);

  // ------------------------------------------------------------ middle stage
  // the wooden deck: boards run back to the vanishing point
  const S0 = 65 / 615;
  const px = (i, s) => VP.x + i * 88 * s, py = s => VP.y + 615 * s;
  const sEnd = i => Math.min(1, 560 / Math.max(1, Math.abs(i) * 88));
  const frac = n => (((n % 11) + 11) % 11) / 11;
  let boardsLt = '', seams = '', joints = '';
  const nails = [];
  for (let i = -39; i <= 39; i++) {
    const e = sEnd(i);
    seams += `M${f(px(i, S0))},${f(py(S0))}L${f(px(i, e))},${f(py(e))}`;
    if (i === 39) break;
    const e2 = Math.max(e, sEnd(i + 1));
    if (i & 1) boardsLt += `M${f(px(i, S0))},${f(py(S0))}L${f(px(i + 1, S0))},${f(py(S0))}L${f(px(i + 1, e2))},${f(py(e2))}L${f(px(i, e2))},${f(py(e2))}Z`;
    for (const q of [frac(i * 7), frac(i * 7 + 5)]) {
      const s = S0 + (e2 - S0) * (0.06 + 0.88 * q);
      joints += `M${f(px(i, s))},${f(py(s))}H${f(px(i + 1, s))}`;
      if (s > 0.2) for (const u of [0.28, 0.72]) for (const dv of [-0.012, 0.012]) nails.push([px(i + u, s + dv), py(s + dv), 1 + 1.6 * s]);
    }
  }
  const deck = el('g', null, mid);
  el('path', { d: 'M-40,284 L150,250 H874 L1064,284 V800 H-40Z', fill: K.deck }, deck);
  el('path', { d: boardsLt, fill: mix(K.deck, K.deckLt, 0.55) }, deck);
  el('path', { d: seams + joints, stroke: K.deckDk, 'stroke-width': 2, fill: 'none' }, deck);
  el('path', { d: dots(nails.filter(([x, y]) => x > -40 && x < 1064 && y < 780), 2), fill: K.deckDeep, opacity: 0.7 }, deck);
  // further back is bluer and paler, in two flat steps
  el('path', { d: 'M-40,284 L150,250 H874 L1064,284 V302 H-40Z', fill: '#5d7fc4', opacity: 0.24 }, deck);
  el('path', { d: 'M-40,302 H1064 V344 H-40Z', fill: '#5d7fc4', opacity: 0.1 }, deck);
  // puddles and wet footprints from the rain
  el('path', { d: 'M30,430 q24,-12 50,-2 q16,8 -4,14 q-30,8 -48,0 q-10,-6 2,-12Z M950,620 q20,-8 40,0 q10,8 -10,12 q-24,4 -34,-4 q-4,-4 4,-8Z', fill: '#bfe6f5', opacity: 0.6 }, deck);
  [[54, 372, -14], [80, 356, 10], [50, 338, -14], [74, 322, 10]].forEach(([x, y, r]) => {
    el('ellipse', { cx: x, cy: y, rx: 8, ry: 4, fill: '#bfe6f5', opacity: 0.55, transform: `rotate(${r} ${x} ${y})` }, deck);
  });
  // red wellies under the raincoat, a bucket and spade on the other side
  shadow(deck, 80, 308, 30, 6);
  [[58, 304], [84, 308]].forEach(([x, y]) => P(deck, `M${x},${y} v-24 h12 v15 h9 q6,0 6,9Z`, K.red, { 'stroke-width': 2.5 }));
  shadow(deck, 974, 334, 30, 6);
  Ln(deck, 'M990,334 L1002,286', INK, 6); Ln(deck, 'M990,334 L1002,286', K.red, 3);
  P(deck, 'M954,302 H990 L985,334 H959Z', K.yellow, { 'stroke-width': 2.5 }); patch(deck, 'M958,305 h7 l2,26 h-6Z', '#ffe98a');
  Ln(deck, 'M956,302 C956,282 988,282 988,302', INK, 2.5);

  // the picture sign: two gentle fingers
  const sign = G(mid, 300, 186);
  R(sign, -7, 44, 14, 62, K.deckDk);
  R(sign, -62, -52, 124, 100, '#fdf6e3', { rx: 12 });
  Ln(sign, 'M-53,-43 H53 V39 H-53Z', K.moss, 4);
  // a starfish under little waves, touched by two fingers of a hand reaching in from the corner
  Ln(sign, 'M-50,32 q5,-6 10,0 t10,0 M-2,32 q5,-6 10,0 t10,0 t10,0 t10,0 t10,0', '#3fa9e0', 4);
  el('path', { d: starPath(17, 8, FIVE), fill: K.star, stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round', transform: 'translate(-24 22) rotate(10)' }, sign);
  const S25 = { 'stroke-width': 2.5 };
  const hand = el('g', { transform: 'translate(12 -10) rotate(40)' }, sign);
  R(hand, -13, -45, 26, 22, '#3f8fe0', S25);
  R(hand, -16, -27, 32, 8, '#86bdf5', { rx: 3, ...S25 });
  R(hand, -17, -6, 11, 35, SKIN, { rx: 5.5, ...S25 }); R(hand, -5, -6, 11, 38, SKIN, { rx: 5.5, ...S25 });
  E(hand, -19, -10, 5, 8, SKIN, S25);
  P(hand, 'M-14,-21 H14 Q19,-21 19,-16 V0 Q19,7 12,7 H8 Q5,7 5,3 V-3 H-18 V-17 Q-18,-21 -14,-21Z', SKIN, S25);
  Ln(hand, 'M12,-3 V7', INK, 2);
  Ln(sign, 'M-46,4 q-5,5 -2,11 M-8,-2 q6,-2 9,3', '#3fa9e0', 3);
  game.icon(sign, 'heart', -38, -28, 0.3);

  // the rock pool: contact shadow, the outer face of the rim, then its top
  const pool = el('g', null, mid);
  el('path', { d: RIM, fill: '#141038', opacity: 0.24, transform: 'translate(-20.5 15) scale(1.04)' }, pool);
  P(pool, RIM, K.rockDk, { transform: 'translate(0 20)' });
  P(pool, RIM, K.rock);
  // light on top of each rock, shade toward the outside
  const ringMid = 'M404,316 C380,300 340,302 300,304 C176,310 114,386 116,472 C120,570 244,644 512,644 C780,644 904,570 908,472 C910,386 848,310 724,304 C684,302 644,300 620,316';
  Ln(pool, ringMid, K.rockLt, 14, { 'stroke-dasharray': '40 37.5', 'stroke-dashoffset': 6, transform: 'translate(0 -5)' });
  Ln(pool, ringMid, K.rockDk, 5, { 'stroke-dasharray': '26 51.5', 'stroke-dashoffset': -2, transform: 'translate(-10 5) scale(1.02)', opacity: 0.45 });
  Ln(pool, 'M146,430 L98,418 M166,378 L124,352 M212,340 L186,306 M270,324 L262,290 M340,326 L350,284 M754,324 L762,290 M684,326 L676,284 M812,340 L838,306 M858,378 L900,352 M878,430 L926,418 M882,500 L930,506 M858,556 L900,580 M800,598 L826,634 M712,614 L724,652 M612,622 L616,662 M512,624 L512,664 M412,622 L408,662 M312,614 L300,652 M224,598 L198,634 M166,556 L124,580 M142,500 L94,506', INK, 2.5, { opacity: 0.85 });
  // moss
  [['M120,372 q12,-16 30,-10 q10,8 0,18 q-18,8 -30,-8Z', K.moss], ['M874,338 q18,-10 30,4 q4,12 -10,16 q-18,0 -20,-20Z', K.moss], ['M336,636 q20,-10 42,-2 q8,10 -8,16 q-26,4 -34,-14Z', K.mossDk], ['M660,640 q22,-10 40,0 q4,12 -14,14 q-22,0 -26,-14Z', K.moss]].forEach(([d, c]) => P(pool, d, c, { 'stroke-width': 2 }));

  // a few bigger boulders break the outline of the rim
  [[104, 452, 1.1, -8], [196, 312, 1, 20], [836, 306, 1.05, -24], [924, 452, 1.1, 6], [846, 606, 1, 30], [468, 660, 0.9, 0], [176, 604, 1, -32]].forEach(([x, y, k, r]) => {
    const b = el('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${k})` }, pool);
    P(b, 'M-26,6 C-30,-10 -14,-22 2,-20 C18,-20 30,-8 26,8 C22,18 -18,20 -26,6Z', K.rock);
    patch(b, 'M-18,-4 C-14,-14 -2,-17 8,-15 C-2,-13 -10,-8 -14,0Z', K.rockLt);
    patch(b, 'M25,8 C21,17 -16,19 -25,7 C-8,13 14,12 23,0Z', K.rockDk);
  });

  // clear shallow water over sand: the far inside wall, then stepped bands toward the middle
  el('path', { d: WAT }, el('clipPath', { id: 'tp-water' }, defs));
  const wat = el('g', { 'clip-path': 'url(#tp-water)' }, pool);
  el('rect', { x: 130, y: 310, width: 764, height: 330, fill: K.rockDeep }, wat);
  el('path', { d: WAT, fill: K.aquaDk, transform: 'translate(0 8)' }, wat);
  el('path', { d: WAT, fill: K.sandLt, transform: 'translate(0 22)' }, wat);
  const inset = (k, dy) => `translate(${f(512 * (1 - k))} ${f(478 * (1 - k) + dy)}) scale(${k})`;
  el('path', { d: WAT, fill: K.aqua1, transform: inset(0.9, 18) }, wat);
  el('path', { d: WAT, fill: K.aqua2, transform: inset(0.76, 16) }, wat);
  el('path', { d: WAT, fill: K.aqua3, transform: inset(0.54, 14) }, wat);
  // bars of sand on the bottom, with ripple marks
  el('path', { d: 'M190,548 q60,-22 124,-2 q20,14 -20,22 q-70,10 -104,-6 q-10,-8 0,-14Z M440,586 q70,-22 144,-2 q18,12 -20,20 q-80,10 -124,-6 q-10,-6 0,-12Z M704,550 q64,-22 128,-2 q16,14 -22,22 q-70,8 -106,-8 q-8,-6 0,-12Z M590,470 q90,-26 180,-2 q20,16 -24,26 q-100,10 -156,-10 q-10,-8 0,-14Z M320,494 q70,-24 144,-2 q16,14 -20,22 q-84,8 -124,-8 q-8,-6 0,-12Z M204,386 q50,-20 112,-4 q24,26 30,48 q-40,22 -110,10 q-50,-20 -32,-54Z M746,396 q60,-24 116,4 q10,24 -30,30 q-60,6 -90,-14 q-6,-10 4,-20Z', fill: K.sandLt }, wat);
  Ln(wat, 'M214,574 q16,-6 32,0 t32,0 M470,606 q16,-6 32,0 t32,0 t32,0 M612,490 q18,-6 36,0 t36,0 M338,512 q16,-6 32,0 t32,0 M730,576 q16,-6 32,0 t32,0 M230,440 q14,-6 28,0 t28,0 M770,428 q14,-6 28,0 t28,0', K.sandDk, 2.5, { opacity: 0.7 });
  // the water's edge
  Ln(wat, WAT, '#ffffff', 3, { transform: 'translate(0 8)', opacity: 0.7 });
  P(pool, WAT, 'none');
  // drops of water splashed on the rim
  el('path', { d: dots([[220, 632, 3.5], [232, 640, 2], [560, 652, 3], [574, 646, 2], [776, 626, 3.5], [118, 520, 3], [904, 536, 3], [896, 546, 2], [640, 300, 2.5], [380, 298, 2.5]], 3), fill: '#d9f3ff', stroke: K.aquaDk, 'stroke-width': 1.2 }, pool);

  // the big mossy rocks that push in at the back and make the pool kidney-shaped
  P(pool, 'M404,352 C400,326 426,312 448,322 C462,330 464,360 452,376 C436,386 408,376 404,352Z', K.rock);
  patch(pool, 'M412,340 C418,326 434,322 446,326 C434,328 424,334 418,348Z', K.rockLt);
  P(pool, 'M620,352 C624,326 598,312 576,322 C562,330 560,360 572,376 C588,386 616,376 620,352Z', K.rock);
  patch(pool, 'M580,334 C586,326 600,324 610,330 C600,330 590,334 584,344Z', K.rockLt);
  P(pool, 'M436,366 C420,320 440,256 504,248 C566,242 604,292 590,356 C586,378 556,386 512,386 C478,386 446,384 436,366Z', K.rock);
  patch(pool, 'M452,306 C460,276 498,258 540,262 C506,270 478,286 466,318Z', K.rockLt);
  patch(pool, 'M590,356 C586,378 556,386 512,386 C478,386 446,384 437,368 C472,376 550,374 584,326 C590,336 591,348 590,356Z', K.rockDk);
  Ln(pool, 'M524,268 q-8,30 6,52 q10,18 2,38 M468,332 q16,8 36,2', INK, 2.5, { opacity: 0.7 });
  P(pool, 'M458,276 C478,246 546,240 574,270 C558,282 540,266 520,280 C504,268 484,290 458,276Z', K.moss, { 'stroke-width': 2.5 });
  el('path', { d: dots([[486, 268], [512, 260], [540, 262], [500, 272], [556, 270]], 2.2), fill: K.mossDk }, pool);
  // a trickle of water runs down the rock into the pool
  Ln(pool, 'M556,300 q6,20 0,40 q-4,18 2,40', '#e8fbff', 5, { class: 'ln shimmer', style: 'animation-duration:1.1s' });
  Ln(pool, 'M556,300 q6,20 0,40 q-4,18 2,40', '#ffffff', 2, { opacity: 0.8 });
  [0, 1].forEach(i => {
    const ring = el('ellipse', { cx: 558, cy: 384, rx: 16, ry: 6, fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5, opacity: 0, style: 'transform-box:fill-box;transform-origin:center' }, pool);
    if (ring.animate) loops.push(ring.animate([{ transform: 'scale(0.3)', opacity: 0.9 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 1600, delay: i * 800, iterations: Infinity, easing: 'ease-out' }));
  });

  // ---- things in the water ---------------------------------------------------
  const inw = el('g', null, pool);
  const lyingOn = (x, y, rx, ry) => el('ellipse', { cx: x, cy: y, rx, ry, fill: K.sandDk, opacity: 0.45 }, inw);
  // pebbles and shells
  el('path', { d: dots([[196, 500, 7], [208, 510, 4.5], [420, 598, 6], [433, 604, 4], [690, 600, 7], [677, 606, 4], [852, 462, 6], [596, 420, 5], [340, 556, 5], [160, 440, 5], [640, 540, 4.5]], 5), fill: K.rockLt, stroke: INK, 'stroke-width': 1.8 }, inw);
  const scallop = (x, y, rot, s, col) => {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` }, inw);
    P(g, 'M-16,8 C-24,-8 -12,-22 0,-22 C12,-22 24,-8 16,8 L7,13 H-7Z', col, { 'stroke-width': 2.5 });
    Ln(g, 'M0,10 V-19 M-4,10 L-12,-14 M4,10 L12,-14', mix(col, INK, 0.35), 2);
  };
  scallop(334, 586, -18, 1, '#ffb9c9');
  scallop(626, 596, 24, 0.85, '#fdf6e3');
  scallop(848, 500, -40, 0.7, '#c9b6f2');
  // sea grass
  const tuft = (x, y, s, dl) => {
    const g = el('g', { class: 'grass', style: `animation-delay:${dl}s` }, G(inw, x, y, s));
    P(g, 'M-10,0 C-16,-16 -18,-30 -10,-42 C-6,-28 -4,-14 -2,0Z M-3,0 C-4,-20 0,-38 8,-48 C10,-30 8,-14 5,0Z M4,0 C8,-12 16,-22 24,-28 C22,-14 16,-4 12,0Z', K.moss, { 'stroke-width': 2.5 });
  };
  tuft(176, 476, 1, 0); tuft(366, 394, 0.8, -1.4); tuft(672, 392, 0.8, -2.6); tuft(574, 606, 0.75, -3.4); tuft(160, 520, 0.7, -0.8);
  // minnows
  [[306, 470, 44, 7, '#ffd27a'], [598, 528, -40, 9, '#7fa2e0'], [700, 584, 36, 8, '#ffd27a']].forEach(([x, y, sx, t, c], i) => {
    const sw = el('g', { class: 'swim', style: `--sx:${sx}px;--sy:-8px;--t:${t}s;--dl:${-i * 2.3}s` }, inw);
    el('path', { d: `M${x},${y} q8,-6 16,0 l6,-4 v8 l-6,-4 q-8,6 -16,0Z`, fill: c, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, sw);
  });

  // a shared toy face: rosy cheeks, dot eyes that blink, a small smile
  const face = (g, x, y, k = 1, gap = 8) => {
    for (const sx of [-1, 1]) el('ellipse', { cx: x + sx * (gap + 7) * k, cy: y + 6 * k, rx: 5 * k, ry: 3.4 * k, fill: '#ff4f78', opacity: 0.5 }, g);
    const eyes = el('g', { class: 'blink' }, g);
    for (const sx of [-1, 1]) { E(eyes, x + sx * gap * k, y, 3.6 * k, 5.2 * k, INK, NO); C(eyes, x + sx * gap * k + 1.2 * k, y - 2.2 * k, 1.5 * k, '#ffffff', NO); }
    Ln(g, `M${f(x - 4.5 * k)},${f(y + 6.5 * k)} Q${x},${f(y + 11 * k)} ${f(x + 4.5 * k)},${f(y + 6.5 * k)}`, INK, 2.6);
    return eyes;
  };

  // starfish: the big one waves one arm, the little one spins
  lyingOn(252, 388, 46, 38);
  const sf = el('g', { transform: 'translate(250 380) rotate(6)' }, inw);
  const sfB = el('g', { class: 'breathe' }, sf);
  const sfArm = el('g', null, sfB);
  P(sfArm, `M0,0 L${pol(-54, 22).map(f).join(',')}` + armSeg(-18, 46, 22) + 'Z', K.star);
  el('path', { d: dots([pol(-18, 30), pol(-18, 40)], 2.6), fill: '#ffd79a' }, sfArm);
  P(sfB, starPath(46, 22, [54, 126, 198, 270]), K.star);
  el('circle', { r: 20.5, fill: K.star }, sfB);
  patch(sfB, 'M-8,-40 C-4,-46 2,-47 5,-43 C0,-36 -2,-28 -4,-22Z M-40,-12 C-42,-18 -38,-22 -32,-20 C-28,-14 -22,-10 -18,-8Z', '#ffc06a');
  el('path', { d: dots([pol(-90, 30), pol(-90, 40), pol(54, 30), pol(54, 40), pol(126, 30), pol(126, 40), pol(198, 30), pol(198, 40)], 2.6), fill: '#ffd79a' }, sfB);
  face(sfB, 0, -2, 1.05, 8);
  parts.starfish = sf;
  const baby = el('g', null, el('g', { transform: 'translate(318 426) rotate(-14)' }, inw));
  P(baby, starPath(19, 9, FIVE), K.pink, { 'stroke-width': 2.5 });
  el('path', { d: dots([[-4, -1], [4, -1]], 1.8), fill: INK }, baby);
  loop(baby, [{ transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }], 2400);

  // urchins: spines round a ball with a face
  const urchin = (x, y, s, col, withFace) => {
    lyingOn(x, y + 8 * s, 36 * s, 28 * s);
    const pos = G(inw, x, y, s);
    const sp = el('g', null, pos);
    let d = '';
    for (let i = 0; i < 16; i++) { const a = i * 22.5 + 8, p0 = pol(a, 16), p1 = pol(a, i % 2 ? 35 : 40); d += `M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}`; }
    Ln(sp, d, INK, 8); Ln(sp, d, mix(col, '#ffffff', 0.25), 3.5);
    C(pos, 0, 0, 24, col);
    patch(pos, 'M-16,-9 C-12,-18 -2,-21 8,-19 C-2,-17 -9,-13 -13,-5Z', mix(col, '#ffffff', 0.4));
    patch(pos, 'M23,3 C21,15 11,23 0,23 C-6,23 -11,21 -15,18 C0,19 15,13 18,-2Z', mix(col, INK, 0.3), 0.6);
    if (withFace) face(pos, 0, 0, 1, 8); else el('path', { d: dots([[-7, 0], [7, 0]], 3.4), fill: INK }, pos);
    return sp;
  };
  const spines = [urchin(800, 376, 1.15, K.urchin, true), urchin(852, 410, 0.52, '#c552b8', false)];
  spines.forEach((sp, i) => loop(sp, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }], 2200 + i * 500));

  // anemones at the foot of the big rock: they close up and open again
  const anemone = (x, y, s, col, colLt, base, dl) => {
    const pos = G(inw, x, y, s);
    const close = el('g', { style: 'transform-origin:0px -12px' }, pos);
    const sway = el('g', { class: 'grass', style: `animation-delay:${dl}s;animation-duration:3.6s` }, close);
    let d = ''; const tips = [];
    for (let i = 0; i < 7; i++) {
      const t = (i - 3) / 3, x0 = t * 14, x1 = t * 34, y1 = -46 + Math.abs(t) * 20;
      d += `M${f(x0)},-12 Q${f(x0 + t * 4)},${f(-32 + Math.abs(t) * 6)} ${f(x1)},${f(y1)}`;
      tips.push([x1, y1]);
    }
    Ln(sway, d, INK, 11.5); Ln(sway, d, col, 6.5);
    el('path', { d: dots(tips, 3), fill: colLt }, sway);
    const body = el('g', null, pos);
    P(body, 'M-20,0 C-25,-23 25,-23 20,0 C10,7 -10,7 -20,0Z', base);
    patch(body, 'M-15,-8 C-11,-16 2,-17 9,-15 C0,-14 -8,-12 -14,-4Z', mix(base, '#ffffff', 0.4));
    return { close, body };
  };
  lyingOn(512, 414, 62, 12);
  const anems = [
    anemone(470, 406, 0.72, K.star, '#ffe0a6', '#e9603c', -1.2),
    anemone(554, 408, 0.78, '#8fd46a', '#e6ffc4', K.mossDk, -2.4),
    anemone(512, 414, 1, K.pink, '#ffe0ee', '#d9417f', 0),
  ];
  parts.anemone = anems[2].body;

  // sand mounds, all alike
  const mound = (x, y) => {
    lyingOn(x, y + 4, 54, 12);
    const m = el('g', null, G(inw, x, y));
    P(m, 'M-42,0 C-42,-18 -24,-42 0,-42 C24,-42 42,-18 42,0 C22,9 -22,9 -42,0Z', K.sand);
    patch(m, 'M-28,-16 C-22,-30 -8,-37 4,-36 C-8,-32 -18,-22 -22,-12Z', K.sandLt);
    patch(m, 'M40,-8 C41,-4 41,-2 41,0 C22,8 -22,8 -41,0 C-20,4 22,3 34,-14 C37,-12 39,-10 40,-8Z', K.sandDk, 0.8);
    el('path', { d: dots([[-10, -12], [8, -24], [16, -8], [-22, -4], [2, -3], [-4, -30]], 1.8), fill: K.sandDk }, m);
    return m;
  };
  const mL = mound(254, 548);
  const mM = mound(512, 584);
  // the right-hand mound, and what is under it
  const dug = G(inw, 770, 548);
  el('ellipse', { cx: 0, cy: 4, rx: 58, ry: 14, fill: K.sandDk, opacity: 0.45 }, dug);
  P(dug, 'M-52,-2 C-52,-16 -30,-24 0,-24 C30,-24 52,-16 52,-2 C30,10 -30,10 -52,-2Z', K.sand);
  patch(dug, 'M-36,-4 C-36,-13 -20,-18 0,-18 C20,-18 36,-13 36,-4 C20,3 -20,3 -36,-4Z', K.sandDk);
  patch(dug, 'M-28,-5 C-28,-11 -14,-14 0,-14 C14,-14 28,-11 28,-5 C14,-1 -14,-1 -28,-5Z', mix(K.sandDk, K.deckDk, 0.35));
  el('path', { d: dots([[-58, 8, 4], [-66, -4, 3], [60, 6, 4], [68, -6, 2.5], [-40, 14, 3], [44, 14, 3.5]], 3), fill: K.sand, stroke: INK, 'stroke-width': 1.5 }, dug);
  const shellPop = el('g', null, dug);
  game.icon(shellPop, 'spiral-shell', 2, -16, 1.08);
  const mR = mound(770, 548);
  parts['mound-left'] = mL; parts['mound-middle'] = mM; parts['mound-right'] = mR; parts.shell = shellPop;
  // the shrimp that hides in the middle mound
  const shrimp = el('g', { style: 'display:none' }, G(inw, 512, 562));
  game.icon(shrimp, 'shrimp', 0, 0, 0.68);

  // the hermit crab. Its head is at (0, 0); it sits at A in the pipe, then at B in the shell.
  const S = 1.1, A = [650, 462], B = [380, 482];
  el('ellipse', { cx: A[0] + 54, cy: A[1] + 14, rx: 60, ry: 13, fill: K.sandDk, opacity: 0.45 }, inw);
  const crabAt = el('g', null, inw);
  const crabDance = el('g', null, crabAt);
  const wornShell = game.icon(crabDance, 'spiral-shell', 30, -17, 1.12);
  const crabHop = el('g', null, crabDance);
  const crabIdle = el('g', { class: 'breathe' }, crabHop);
  const tuck = el('g', null, crabIdle);
  const tail = P(tuck, 'M10,-8 C30,-14 42,0 34,12 C28,19 14,15 10,8Z', K.crabLt);
  const legs = 'M-13,15 q-9,6 -11,15 M-1,20 q-3,8 -3,13 M12,18 q5,7 5,13';
  Ln(tuck, legs, INK, 7.5); Ln(tuck, legs, K.crabDk, 3.5);
  const clawR = el('g', null, tuck);
  Ln(clawR, 'M9,15 L16,24', INK, 8.5); Ln(clawR, 'M9,15 L16,24', K.crabDk, 4.5);
  P(clawR, 'M12,24 C9,34 20,41 30,35 L22,31 L31,26 C29,17 16,15 12,24Z', K.crab);
  const clawL = el('g', null, tuck);
  Ln(clawL, 'M-15,8 L-28,10', INK, 8.5); Ln(clawL, 'M-15,8 L-28,10', K.crabDk, 4.5);
  P(clawL, 'M-27,12 C-30,0 -42,-6 -49,2 L-40,5 L-48,11 C-45,20 -32,21 -27,12Z', K.crab);
  const stalks = 'M-9,-17 L-11,-29 M7,-18 L8,-30';
  Ln(tuck, stalks, INK, 7.5); Ln(tuck, stalks, K.crab, 3.5);
  C(tuck, 0, 0, 22, K.crab);
  patch(tuck, 'M-15,-9 C-11,-17 0,-20 8,-18 C-1,-15 -9,-12 -13,-5Z', K.crabLt);
  patch(tuck, 'M21,3 C19,14 10,21 0,21 C-5,21 -9,20 -13,17 C0,18 14,12 16,-2Z', K.crabDk, 0.6);
  el('ellipse', { cx: -15, cy: 5, rx: 5.5, ry: 3.8, fill: '#ff3f7a', opacity: 0.55 }, tuck);
  el('ellipse', { cx: 10, cy: 5, rx: 5.5, ry: 3.8, fill: '#ff3f7a', opacity: 0.55 }, tuck);
  const crabEyes = el('g', { class: 'blink' }, tuck);
  E(crabEyes, -11, -33, 5.6, 7.2, INK, NO); E(crabEyes, 8, -34, 5.6, 7.2, INK, NO);
  C(crabEyes, -9.2, -36, 2.1, '#ffffff', NO); C(crabEyes, 9.8, -37, 2.1, '#ffffff', NO);
  Ln(tuck, 'M-8,8 Q-3,13.5 2,8', INK, 2.8);
  parts.crab = crabAt;
  // the bent pipe: its shell at first, then left lying on the sand
  const pipeG = game.icon(inw, 'bent-pipe', A[0] + 56 * S, A[1] - 20 * S, S);
  parts.pipe = pipeG;

  bubbles(inw, 190, 600, 640, 70, 5, 3);
  // light ripple lines on the surface
  ['M196,452 q10,-7 20,0 t20,0 M330,540 q12,-8 24,0 t24,0 t24,0 M560,440 q10,-7 20,0 t20,0 M742,470 q12,-8 24,0 t24,0 M610,566 q10,-7 20,0 t20,0 t20,0',
    'M270,474 q12,-8 24,0 t24,0 M468,470 q10,-7 20,0 t20,0 t20,0 M690,360 q10,-7 20,0 t20,0 M800,540 q10,-7 20,0 t20,0 M300,596 q12,-8 24,0 t24,0',
    'M300,350 q10,-7 20,0 t20,0 M540,520 q12,-8 24,0 t24,0 M820,448 q10,-7 20,0 t20,0 M410,440 q10,-7 20,0 t20,0 M660,612 q12,-8 24,0 t24,0 M180,400 q8,-6 16,0 t16,0']
    .forEach((d, i) => Ln(pool, d, '#ffffff', 3, { class: 'ln shimmer', style: `--dl:${-i * 1.1}s` }));
  const fx = el('g', null, pool);

  // soft shafts of grey daylight from the skylight
  el('path', { d: 'M336,132 L436,132 L392,650 L150,650Z', fill: '#ffffff', opacity: 0.07 }, mid);
  el('path', { d: 'M548,132 L662,132 L800,650 L560,650Z', fill: '#ffffff', 'fill-opacity': 0.16, class: 'shimmer', style: 'animation-duration:6s' }, mid);
  el('path', { d: 'M716,132 L770,132 L990,560 L880,650Z', fill: '#ffffff', opacity: 0.06 }, mid);

  // ----------------------------------------------------------------- foreground
  // deck posts, a bucket with a dip net and a tub of rushes overlap the edges
  P(fg, 'M-44,-20 H20 V800 H-44Z', K.deckDeep); patch(fg, 'M8,-18 H18 V798 H8Z', K.deckDk);
  P(fg, 'M1004,-20 H1068 V800 H1004Z', K.deckDeep); patch(fg, 'M1006,-18 H1016 V798 H1006Z', K.deckDk);
  const kit = el('g', null, fg);
  shadow(kit, 68, 668, 66, 10);
  Ln(kit, 'M14,700 L112,478', INK, 10); Ln(kit, 'M14,700 L112,478', K.deckLt, 5);
  el('path', { d: 'M96,452 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0', fill: '#ffffff', opacity: 0.22 }, kit);
  Ln(kit, 'M104,440 L140,464 M100,456 L130,476 M114,430 L146,452 M140,436 L106,470 M128,428 L98,458 M146,448 L120,476', '#eef3f9', 1.5, { opacity: 0.8 });
  C(kit, 122, 452, 26, 'none', { stroke: INK, 'stroke-width': 8, class: 'ln' }); C(kit, 122, 452, 26, 'none', { stroke: '#c5cedb', 'stroke-width': 3.5, class: 'ln' });
  Ln(kit, 'M26,598 C26,546 104,546 104,598', INK, 7); Ln(kit, 'M26,598 C26,546 104,546 104,598', '#c5cedb', 3);
  P(kit, 'M24,598 H106 L98,670 H32Z', '#3f8fe0');
  patch(kit, 'M30,606 h12 l4,60 h-10Z', '#86bdf5'); patch(kit, 'M86,606 h16 l-6,60 h-14Z', '#2c6cb8', 0.8);
  R(kit, 19, 590, 92, 12, '#86bdf5', { rx: 5 });
  el('path', { d: starPath(13, 6, FIVE), fill: K.yellow, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', transform: 'translate(66 636)' }, kit);
  const tub = el('g', null, fg);
  shadow(tub, 1010, 652, 60, 9);
  [['M984,572 C976,520 980,470 996,420 C1000,470 1000,520 998,572Z', K.mossDk, 0], ['M996,572 C1000,500 1010,450 1034,404 C1030,460 1022,520 1012,572Z', K.moss, -1.5], ['M1012,572 C1022,530 1038,500 1062,480 C1056,516 1042,548 1026,572Z', K.mossDk, -3]].forEach(([d, c, dl]) => {
    P(el('g', { class: 'grass', style: `animation-delay:${dl}s` }, tub), d, c);
  });
  R(tub, 962, 568, 110, 86, tex.crate, { rx: 6 });
  patch(tub, 'M965,571 h104 v10 h-104Z', K.deckLt); patch(tub, 'M965,636 h104 v15 h-104Z', K.deckDk, 0.7);
  Ln(tub, 'M962,590 H1072 M962,632 H1072', INK, 6); Ln(tub, 'M962,590 H1072 M962,632 H1072', '#96a3b6', 2.5);

  // a rope of fishing floats swings gently across the top
  const floats = el('g', { class: 'sway-s' }, fg);
  Ln(floats, 'M18,84 Q512,130 1006,84', INK, 5); Ln(floats, 'M18,84 Q512,130 1006,84', '#e9dcb8', 2.5);
  const hi = [];
  [0.1, 0.2, 0.31, 0.46, 0.61, 0.71, 0.8, 0.9].forEach((t, i) => {
    const x = 18 + 988 * t, y = 84 + 92 * t * (1 - t) + 9;
    C(floats, x, y, i % 2 ? 9 : 11, [K.red, '#fdf6e3', K.yellow, K.aqua3][i % 4]);
    hi.push([x - 3.5, y - 4, 2.2]);
  });
  el('path', { d: dots(hi, 2), fill: '#ffffff', opacity: 0.85 }, floats);

  // ---- small animations --------------------------------------------------------
  const puff = (x, y, r = 9, rise = 80, delay = 0) => {
    const b = el('circle', { cx: x, cy: y, r, fill: '#ffffff', 'fill-opacity': 0.35, stroke: '#ffffff', 'stroke-width': 2.5, opacity: 0 }, fx);
    return tween(b, [{ transform: 'translate(0px,0px)', opacity: 1 }, { transform: `translate(6px,${-rise * 0.55}px)`, opacity: 1 }, { transform: `translate(-4px,${-rise}px)`, opacity: 0 }], { duration: 1000, delay, easing: 'ease-out' }).then(() => b.remove());
  };
  const sandFly = (x, y, n = 7) => {
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.1 + 0.8 * i / (n - 1)), d = 46 + (i % 3) * 16;
      const c = el('circle', { cx: x, cy: y, r: 4 + (i % 3) * 1.5, fill: K.sand, stroke: INK, 'stroke-width': 1.5 }, fx);
      tween(c, [{ transform: 'translate(0px,0px)', opacity: 1 }, { transform: `translate(${f(Math.cos(a) * d)}px,${f(Math.sin(a) * d)}px)`, opacity: 1, offset: 0.6 }, { transform: `translate(${f(Math.cos(a) * d * 1.2)}px,${f(Math.sin(a) * d * 0.5)}px)`, opacity: 0 }], { duration: 520, easing: 'ease-out' }).then(() => c.remove());
    }
  };
  const squash = m => tween(m, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.14,0.76)' }, { transform: 'scale(0.95,1.1)' }, { transform: 'scale(1,1)' }], { duration: 420, fill: 'none' });
  const dance = () => {
    const hops = [0, -1, 0, 1, 0, -1, 0, 1, 0];
    tween(crabDance, hops.map((k, i) => ({ transform: `translateY(${i % 2 ? -13 : 0}px) rotate(${k * 11}deg)` })), { duration: 950, fill: 'none' });
    tween(clawL, [0, 42, 18, 42, 18, 42, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 950, fill: 'none' });
    tween(clawR, [0, -22, 0, -22, 0, -22, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 950, fill: 'none' });
  };

  let digging = false, hopping = false;
  return {
    parts,
    destroy() { timers.forEach(clearTimeout); loops.forEach(a => a.cancel()); },
    sync(s) {
      const fl = s.flags;
      const uncovered = !!fl.shellUncovered, moved = !!fl.crabMoved;
      mR.style.display = uncovered && !digging ? 'none' : '';
      dug.style.display = uncovered ? '' : 'none';
      shellPop.style.display = fl.shellTaken ? 'none' : '';
      wornShell.style.display = moved ? '' : 'none';
      if (!hopping) tail.style.display = 'none';
      pipeG.style.display = fl.bentTaken ? 'none' : '';
      const at = moved ? B : A;
      crabAt.setAttribute('transform', `translate(${at[0]} ${at[1]}) scale(${S})`);
    },
    react: {
      // the starfish waves one arm (and the little one spins round)
      starfish: async () => {
        tween(sfArm, [0, -24, 6, -24, 6, -20, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 1000, fill: 'none' });
        tween(baby, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 800, fill: 'none' });
        await wait(450);
      },
      // the anemones close up and open again
      anemone: async () => {
        anems.forEach(({ close, body }, i) => {
          tween(close, [{ transform: 'scale(1,1)' }, { transform: 'scale(0.3,0.22)', offset: 0.16 }, { transform: 'scale(0.3,0.22)', offset: 0.6 }, { transform: 'scale(1.1,1.1)', offset: 0.86 }, { transform: 'scale(1,1)' }], { duration: 1300, delay: i * 60, fill: 'none' });
          tween(body, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.12,1.18)', offset: 0.16 }, { transform: 'scale(1.12,1.18)', offset: 0.6 }, { transform: 'scale(1,1)' }], { duration: 1300, delay: i * 60, fill: 'none' });
        });
        await wait(480);
      },
      // the urchins wiggle their spines
      urchin: async () => {
        spines.forEach((sp, i) => tween(sp, [0, 16, -14, 12, -10, 6, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 760, delay: i * 80, fill: 'none', composite: 'replace' }));
        await wait(450);
      },
      // the left mound puffs out a bubble
      'mound-left': async () => {
        squash(mL);
        puff(254, 510, 10, 90); puff(240, 516, 5, 70, 140); puff(268, 514, 6, 78, 260);
        await wait(380);
      },
      // a startled shrimp darts out of the middle mound and away
      'mound-middle': async () => {
        squash(mM);
        shrimp.style.display = '';
        tween(shrimp, [
          { transform: 'translate(0px,0px) scale(0.3)', opacity: 1, easing: 'ease-out' },
          { transform: 'translate(-4px,-40px) scale(1.1)', opacity: 1, offset: 0.2 },
          { transform: 'translate(-4px,-38px) scale(1)', opacity: 1, offset: 0.36, easing: 'ease-in' },
          { transform: 'translate(-104px,-24px) scale(1)', opacity: 1, offset: 0.58, easing: 'ease-out' },
          { transform: 'translate(-120px,-70px) scale(0.9)', opacity: 1, offset: 0.76 },
          { transform: 'translate(-230px,-96px) scale(0.6)', opacity: 0, offset: 1 },
        ], { duration: 1000, fill: 'none' }).then(() => { shrimp.style.display = 'none'; });
        await wait(420);
      },
      'mound-right': () => squash(mR),
      // the right mound is dug away and the big spiral shell shows
      shell: async () => {
        if (!game.flags.shellTaken) {
          digging = true;
          mR.style.display = '';
          sandFly(770, 530);
          tween(mR, [{ transform: 'scale(1,1)', opacity: 1 }, { transform: 'scale(1.15,0.5)', opacity: 1, offset: 0.5 }, { transform: 'scale(1.3,0.1)', opacity: 0 }], { duration: 380, fill: 'none', easing: 'ease-in' }).then(() => { digging = false; mR.style.display = 'none'; });
          tween(shellPop, [{ transform: 'scale(0.4)' }, { transform: 'scale(1.22)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 520, fill: 'none', easing: 'ease-out' });
        }
        await wait(480);
      },
      pipe: () => wait(0),
      // before it has moved the crab tucks into the pipe and peeks out; afterwards it dances
      crab: async () => {
        if (game.flags.crabMoved) { dance(); await wait(520); return; }
        tween(tuck, [
          { transform: 'translate(0px,0px) scale(1)', easing: 'ease-out' },
          { transform: 'translate(27px,5px) scale(0.72)', offset: 0.14 },
          { transform: 'translate(27px,5px) scale(0.72)', offset: 0.34 },
          { transform: 'translate(13px,2px) scale(0.86)', offset: 0.46 },
          { transform: 'translate(13px,2px) scale(0.86)', offset: 0.82 },
          { transform: 'translate(0px,0px) scale(1)' },
        ], { duration: 1900, fill: 'none' });
        await wait(520);
      },
      // given the spiral shell, the crab hops out of the pipe into it, then dances
      'crab-hop': async () => {
        const dx = (A[0] - B[0]) / S, dy = (A[1] - B[1]) / S;
        const at = (u, v, lift = 0) => `translate(${f(dx * u + v)}px,${f(dy * u - lift)}px)`;
        hopping = true;
        tail.style.display = '';
        later(() => game.rings({ x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 + 14 }), 560);
        await tween(crabHop, [
          { transform: at(1, 0), easing: 'ease-in-out' },
          { transform: at(1, -24), offset: 0.16, easing: 'ease-out' },      // wriggles out of the pipe
          { transform: at(0.76, 0, 56), offset: 0.31, easing: 'ease-in' },
          { transform: at(0.5, 0), offset: 0.46, easing: 'ease-out' },
          { transform: at(0.27, 0, 60), offset: 0.62, easing: 'ease-in' },
          { transform: at(0, -18), offset: 0.8, easing: 'ease-in-out' },    // lands in front of the shell
          { transform: at(0, 0), offset: 1 },                               // and backs into it
        ], { duration: 1250, fill: 'none', easing: 'linear' });
        hopping = false;
        tail.style.display = 'none';
        dance();
        puff(B[0] + 30, B[1] - 40, 6, 60); puff(B[0] - 6, B[1] - 46, 4, 50, 160);
        await wait(300);
      },
    },
  };
}
