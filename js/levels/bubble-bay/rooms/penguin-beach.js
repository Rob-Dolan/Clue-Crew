// Penguin Beach: a sleepy penguin sits on the fish bucket until the red ball rolls.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, Far, NO, patch, bandsV, shadow, glints, water, distant, pattern, dither } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { RECIPE, food } from '../puzzles.js';

const ID = 'penguin-beach';
const H = T.hints[ID];

// Where everyone is: [x, y, scale]. y is the feet on the ice, or the waterline in the pool.
const ON_ICE = { waddlerB: [668, 392, 0.8], slider: [330, 398, 0.9], waddler: [566, 446, 1], sleepy: [843, 378, 1], ball: [176, 428] };
const IN_POOL = { waddlerB: [384, 548, 0.85], waddler: [478, 536, 0.85], swimmer: [572, 548, 0.85], slider: [318, 596, 1], sleepy: [640, 596, 1], ball: [478, 586] };
const rolled = s => !!s.flags.ballRolled;

// six silver fish standing in the ice of the open bucket, two rows of three
const FISH_AT = i => [775 + (i % 3) * 68, i < 3 ? 293 : 357];
const FISH = [0, 1, 2, 3, 4, 5].map(i => {
  const id = 'fish-' + i;
  return {
    id, label: 'fish', box: [742 + (i % 3) * 68, i < 3 ? 250 : 318, 66, 66],
    show: s => !!s.flags.bucketOpen && !s.flags['took-' + id],
    tap: g => {
      g.flags['took-' + id] = true;
      g.give('fish', id);
    },
  };
});

const honk = async g => {
  g.sfx.honk();
  g.react('sleepy-penguin');                 // opens one eye...
  await g.say('sleepy-penguin', T.penguin);
  g.react('sleepy-doze');                    // ...and goes back to sleep
};

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#5aa7c9',

  // the emergency lamp on its pole: a bright head and a cone of light spreading over the ice
  lights: () => [
    { x: 596, y: 414, rx: 468, ry: 284 },
    { x: 250, y: 380, rx: 200, ry: 170, a: 0.6 },
    { x: 213, y: 148, r: 84, a: 0.8 },
  ],

  objects: [
    { id: 'iceberg', label: 'painted iceberg', box: [420, 124, 176, 146], fun: true, sound: 'boing', tap: g => g.react('iceberg', 'pop') },
    {
      id: 'slider', label: 'belly-sliding\npenguin', fun: true, sound: 'squeak',
      box: s => rolled(s) ? [270, 528, 96, 86] : [260, 334, 156, 76],
      tap: g => g.react('slider', 'shake'),
    },
    {
      id: 'waddler', label: 'waddling\npenguin', fun: true, sound: 'squeak',
      box: s => rolled(s) ? [340, 476, 284, 72] : [524, 304, 196, 146],
      tap: g => g.react('waddler', 'spin', 900),
    },
    {
      id: 'pool', label: 'pool', fun: true, sound: 'splash',
      box: s => rolled(s) ? [372, 556, 340, 100] : [250, 520, 430, 136],
      tap: (g, pt) => { g.rings(pt); return g.react('pool', 'pop'); },
    },
    {
      id: 'bucket', box: [752, 382, 184, 124],
      label: s => s.flags.bucketOpen ? 'fish bucket\n(open)' : 'fish bucket',
      show: s => !s.flags.bucketOpen,
      // The bucket cannot be opened while the penguin is on it.
      tap: g => {
        if (!g.flags.ballRolled) return honk(g);
        g.set('bucketOpen');
        return g.react('bucket', 'pop');
      },
    },
    { id: 'sleepy-penguin', label: 'sleepy penguin\nzzz', box: [762, 262, 162, 122], mouth: [843, 274], show: s => !s.flags.ballRolled, tap: honk },
    {
      id: 'ball', label: 'red ball', box: s => rolled(s) ? [436, 552, 84, 74] : [130, 382, 92, 92],
      fun: false,
      // The ball rolls into the pool and all five penguins dive in after it.
      tap: async g => {
        if (g.flags.ballRolled) { g.sfx.fun('splash'); return g.react('ball', 'pop'); }
        await g.react('ball', 'spin', 700);    // rolls down the ice and plops into the pool
        g.sfx.fun('splash');
        await g.react('dive');                 // every penguin dives in after it
        g.set('ballRolled');
        g.find('bucket');                      // notable find: the fish bucket is free
      },
    },
    ...FISH,
  ],

  hint(s) {
    if (s.rescued.includes('inky')) return null;
    if (!s.flags.ballRolled) return { id: 'penguin', nudge: H.penguin[0], clear: H.penguin[1], sparkle: 'ball' };
    if (food(s, 'fish') < RECIPE.fish) {
      return { id: 'fish', nudge: H.fish[0], clear: H.fish[1], sparkle: s.flags.bucketOpen ? FISH.filter(o => o.show(s)).map(o => o.id) : 'bucket' };
    }
    return null;
  },

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (512, 250): the ice runs back to a
// painted wall (x 96 to 928, y 56 to 300) between two narrow side walls.
// ============================================================================

const K = {
  sky1: '#7cc4ee', sky2: '#9fd8f5', sky3: '#c3ebfa', sky4: '#e6f8fd',
  sea: '#3f8fd0', seaDk: '#2c6cb2',
  berg: '#f6fcff', bergSh: '#b3dbf3', bergDk: '#7ab4de',
  ice: '#f3fbff', iceLo: '#e2f1fb', iceSh: '#d0e9f8', iceDk: '#9dcbe9', iceDeep: '#6a9fcd',
  rock: '#8e92ab', rockLt: '#b5b9cc', rockDk: '#63677f', rockDeep: '#45485f',
  water1: '#86e0f2', water3: '#1a66a8',
  wall: '#3a6c9c', wallDk: '#2b527e', wallDeep: '#1e3a60', ceil: '#18243f', ceilLt: '#2a3b63',
  pen: '#2f3460', penLt: '#525a8c', penDk: '#1d2145', belly: '#ffffff', bellySh: '#dbe6f4',
  orange: '#ff9a3c', orangeDk: '#e0761c',
  red: '#e9483f', redLt: '#ff8d7e', redDk: '#b02a3a',
  metal: '#b7c3d6', metalLt: '#e8eef6', metalDk: '#7d89a3',
  lamp: '#ffd98a', gold: '#f0c040', blush: '#ff8f85',
};

const VP = { x: 512, y: 250 };
const ORIGIN = 'transform-box:fill-box;transform-origin:';

// ---- Toy-style penguins: one big round shape, dot eyes, rosy cheeks, orange beak and feet ----

/** The face every penguin shares. eyes: 'open' or 'shut' (shut also draws one eye that can open). */
function face(g, eyes) {
  for (const x of [-22, 22]) el('ellipse', { cx: x, cy: -60, rx: 7.5, ry: 5, fill: K.blush, opacity: 0.7 }, g);
  const out = {};
  if (eyes === 'shut') {
    out.shutL = Ln(g, 'M-19,-72 q5.5,6 11,0', INK, 3.2);
    Ln(g, 'M8,-72 q5.5,6 11,0', INK, 3.2);
    out.openL = el('g', { style: 'display:none' }, g);
    E(out.openL, -13.5, -72, 5, 6.8, INK, NO); C(out.openL, -12, -74.8, 2, '#fff', NO);
  } else {
    const e = el('g', { class: 'blink' }, g);
    for (const x of [-13.5, 13.5]) { E(e, x, -72, 4.8, 6.6, INK, NO); C(e, x + 1.5, -74.8, 1.9, '#fff', NO); }
    out.eyes = e;
  }
  P(g, 'M-8,-65 Q0,-71 8,-65 Q5,-55 0,-54 Q-5,-55 -8,-65Z', K.orange, { 'stroke-width': 2.5 });
  patch(g, 'M-5,-60 Q0,-58 5,-60 Q3,-55.5 0,-55 Q-3,-55.5 -5,-60Z', K.orangeDk);
  return out;
}

/**
 * A penguin standing on the ice, seen from the front. Feet at (0, 0), about 90 x 110.
 * Returns the groups to animate: walk (shadow and all), mv (the body, for jumps and dives),
 * idle (the looping motion), flL and flR (flippers).
 */
function standing(parent, [x, y, s], { eyes = 'open', tilt = 0, shade = true } = {}) {
  const root = G(parent, x, y, s);
  const walk = el('g', null, root);
  const shade_ = el('g', null, walk);
  if (shade) shadow(shade_, 0, 0, 40, 8);
  const mv = el('g', { style: ORIGIN + 'center' }, walk);
  const turn = tilt ? el('g', { transform: `rotate(${tilt} 0 -8)` }, mv) : mv;
  const idle = el('g', { style: ORIGIN + '50% 100%' }, turn);
  E(idle, -16, -3, 13.5, 6.5, K.orange); E(idle, 16, -3, 13.5, 6.5, K.orange);
  const flL = el('g', { style: ORIGIN + '100% 0%' }, idle);
  P(flL, 'M-38,-72 C-58,-64 -63,-40 -54,-25 C-46,-32 -40,-44 -34,-56Z', K.pen);
  const flR = el('g', { style: ORIGIN + '0% 0%' }, idle);
  P(flR, 'M38,-72 C58,-64 63,-40 54,-25 C46,-32 40,-44 34,-56Z', K.penDk);
  P(idle, 'M0,-110 C30,-110 44,-86 44,-58 C44,-24 30,-4 0,-4 C-30,-4 -44,-24 -44,-58 C-44,-86 -30,-110 0,-110Z', K.pen);
  patch(idle, 'M14,-108 C36,-100 43,-80 43,-58 C43,-26 31,-7 6,-5 C24,-14 33,-34 33,-58 C33,-80 28,-98 14,-108Z', K.penDk, 0.75);
  patch(idle, 'M-33,-87 C-27,-101 -13,-107 -2,-107 C-14,-102 -25,-96 -33,-87Z', K.penLt);
  patch(idle, 'M0,-87 C7,-97 29,-94 31,-75 C32,-64 27,-56 30,-45 C34,-27 22,-9 0,-9 C-22,-9 -34,-27 -30,-45 C-27,-56 -32,-64 -31,-75 C-29,-94 -7,-97 0,-87Z', K.belly);
  patch(idle, 'M30,-45 C34,-27 22,-9 0,-9 C-8,-9 -15,-11 -21,-15 C4,-13 22,-25 24,-47Z', K.bellySh);
  return { root, walk, shade: shade_, mv, idle, flL, flR, ...face(idle, eyes) };
}

/** A penguin bobbing in the pool: head, shoulders and two raised flippers. Waterline at (0, 0). */
function bobbing(parent, [x, y, s], delay = 0) {
  const root = G(parent, x, y, s);
  const all = el('g', { style: ORIGIN + 'center' }, root);          // zooms across the pool, ripple and all
  const mv = el('g', { style: ORIGIN + '50% 100%' }, all);          // pops up, ducks, spins
  const bob = el('g', { class: 'bob', style: `animation-duration:${2.2 + delay * 0.4}s;animation-delay:${-delay * 0.7}s` }, mv);
  const body = el('g', { transform: 'translate(0 46)' }, bob);
  const flL = el('g', { style: ORIGIN + '100% 100%' }, body);
  P(flL, 'M-37,-58 C-55,-64 -67,-79 -65,-95 C-53,-89 -43,-80 -34,-72Z', K.pen);
  const flR = el('g', { style: ORIGIN + '0% 100%' }, body);
  P(flR, 'M37,-58 C55,-64 67,-79 65,-95 C53,-89 43,-80 34,-72Z', K.penDk);
  P(body, 'M0,-110 C30,-110 44,-86 44,-58 L44,-42 L-44,-42 L-44,-58 C-44,-86 -30,-110 0,-110Z', K.pen);
  patch(body, 'M14,-108 C36,-100 43,-80 43,-58 L43,-43 L33,-43 L33,-58 C33,-80 28,-98 14,-108Z', K.penDk, 0.75);
  patch(body, 'M-33,-87 C-27,-101 -13,-107 -2,-107 C-14,-102 -25,-96 -33,-87Z', K.penLt);
  patch(body, 'M0,-87 C7,-97 29,-94 31,-75 C32,-64 27,-56 30,-45 L30,-43.5 L-30,-43.5 L-30,-45 C-27,-56 -32,-64 -31,-75 C-29,-94 -7,-97 0,-87Z', K.belly);
  const f = face(body, 'open');
  // the water closes round it
  el('ellipse', { cx: 0, cy: 3, rx: 56, ry: 10, fill: '#eafaff', opacity: 0.85 }, all);
  Ln(all, 'M-74,4 q9,-6 18,0 M56,4 q9,-6 18,0 M-30,13 q30,7 60,0', '#ffffff', 2.5, { opacity: 0.85 });
  return { root, all, mv, flL, flR, ...f };
}

/** The belly-sliding penguin, seen from the side and facing right. Belly on the ice at (0, 0). */
function sliding(parent, [x, y, s]) {
  const root = G(parent, x, y, s);
  const mv = el('g', { style: 'transform-origin:3px -30px' }, root);
  const shade_ = el('g', null, mv);
  shadow(shade_, 4, 0, 62, 8);
  const body = el('g', null, mv);
  const idle = el('g', { class: 'swim', style: '--sx:7px;--sy:0px;--t:2.4s' }, body);
  // speed lines, shown while it zooms
  const zip = Ln(idle, 'M-84,-46 h-34 M-92,-30 h-46 M-84,-14 h-30', '#ffffff', 5, { opacity: 0 });
  P(idle, 'M-56,-34 L-76,-46 Q-84,-37 -77,-29 L-82,-18 Q-72,-10 -58,-18Z', K.orange);
  P(idle, 'M-64,-25 C-64,-51 -24,-63 20,-61 C52,-59 70,-47 70,-31 C70,-11 46,-2 4,-2 C-36,-2 -64,-7 -64,-25Z', K.pen);
  patch(idle, 'M-44,-50 C-22,-58 4,-60 24,-58 C2,-56 -24,-52 -44,-45Z', K.penLt);
  patch(idle, 'M69,-31 C69,-11 46,-3 4,-3 C-30,-3 -54,-6 -62,-17 C-34,-11 -4,-13 18,-19 C30,-23 30,-37 40,-45 C52,-53 68,-45 69,-31Z', K.belly);
  patch(idle, 'M66,-20 C58,-8 36,-3 4,-3 C-22,-3 -42,-5 -54,-10 C-20,-8 30,-8 66,-20Z', K.bellySh);
  const fl = el('g', { style: ORIGIN + '100% 60%' }, idle);
  P(fl, 'M6,-34 C-16,-46 -42,-42 -58,-27 C-40,-23 -18,-25 4,-28Z', K.penLt);
  el('ellipse', { cx: 43, cy: -24, rx: 7, ry: 4.6, fill: K.blush, opacity: 0.7 }, idle);
  const eye = el('g', { class: 'blink' }, idle);
  E(eye, 51, -37, 4.8, 6.6, INK, NO); C(eye, 52.5, -39.8, 1.9, '#fff', NO);
  P(idle, 'M66,-38 Q82,-34 85,-29 Q80,-23 65,-25Z', K.orange, { 'stroke-width': 2.5 });
  return { root, mv, shade: shade_, body, fl, zip };
}

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const wall = game.depth('back-wall', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  const parts = {};
  const timers = [];

  const tile = (id, base, line, lt, skew) => pattern(defs, id, 30, 30, p => {
    el('rect', { width: 30, height: 30, fill: base }, p);
    el('path', { d: 'M0,0 H30 M0,0 V30', stroke: line, 'stroke-width': 2.5, fill: 'none' }, p);
    el('rect', { x: 4, y: 4, width: 9, height: 3, fill: lt, opacity: 0.6 }, p);
  }, { patternTransform: `skewY(${skew})` });
  const tex = {
    tileL: tile('pb-tile-l', K.wall, K.wallDk, '#6a9ac6', 13),
    tileR: tile('pb-tile-r', K.wallDk, K.wallDeep, K.wall, -13),
    sky: [[K.sky1, K.sky2], [K.sky2, K.sky3], [K.sky3, K.sky4]].map(([a, b], i) => dither(defs, 'pb-sky-' + i, a, b, 4)),
  };

  // ----------------------------------------------------- far: the painted sky
  // the back wall is a mural: stepped sky, flat clouds, a cold sea and icebergs
  bandsV(far, 40, 20, 944, 250, [K.sky1, K.sky2, K.sky3, K.sky4]);
  tex.sky.forEach((fill, i) => el('rect', { x: 40, y: 78 + i * 62.5, width: 944, height: 8, fill }, far));
  el('circle', { cx: 770, cy: 118, r: 40, fill: '#fff6c4', opacity: 0.45 }, far);
  el('circle', { cx: 770, cy: 118, r: 25, fill: '#fff3b0' }, far);
  el('path', { d: 'M150,112 q14,-22 40,-14 q16,-20 44,-6 q30,-6 34,20Z M596,92 q12,-16 32,-10 q18,-16 40,0 q20,-2 22,14Z M250,196 q10,-12 26,-8 q14,-12 30,2 q14,0 14,10Z', fill: '#ffffff', opacity: 0.85 }, far);
  el('rect', { x: 40, y: 262, width: 944, height: 70, fill: K.sea }, far);
  el('rect', { x: 40, y: 262, width: 944, height: 9, fill: '#6fb2e4' }, far);
  Ln(far, 'M130,282 q10,-5 20,0 t20,0 M306,276 q10,-5 20,0 t20,0 M640,280 q10,-5 20,0 t20,0 M800,274 q10,-5 20,0 t20,0 M690,160 q7,-7 13,0 q7,-7 13,0 M330,120 q6,-6 11,0 q6,-6 11,0', '#eaf8ff', 2.2, { opacity: 0.8 });
  // distant painted icebergs: paler, thin outlines
  Far(far, 'M150,266 L176,222 L204,238 L226,206 L262,266Z', distant(K.berg, 0.25));
  patch(far, 'M204,238 L226,206 L262,266 L214,266Z', distant(K.bergSh, 0.3));
  Far(far, 'M664,266 L690,228 L716,214 L742,240 L770,232 L792,266Z', distant(K.berg, 0.25));
  patch(far, 'M716,214 L742,240 L770,232 L792,266 L730,266Z', distant(K.bergSh, 0.3));
  Far(far, 'M330,266 L346,246 L362,254 L374,266Z M610,266 L622,250 L640,266Z', distant(K.berg, 0.3));
  // the big painted iceberg (it bobs when tapped)
  const bergBob = el('g', { style: ORIGIN + '50% 100%' }, far);
  P(bergBob, 'M426,266 L448,206 L474,188 L496,134 L528,160 L548,150 L572,206 L592,266Z', K.berg);
  patch(bergBob, 'M496,134 L528,160 L548,150 L572,206 L592,266 L520,266 L508,206Z', K.bergSh);
  patch(bergBob, 'M548,150 L572,206 L592,266 L562,266 L552,206Z', K.bergDk, 0.8);
  patch(bergBob, 'M448,206 L474,188 L496,134 L486,196 L462,214 L450,266 L430,266Z', '#ffffff');
  Ln(bergBob, 'M496,134 L508,206 L520,266 M474,188 L486,196', K.bergDk, 2);
  el('path', { d: 'M436,270 H584 L566,288 H452Z', fill: '#8cc6ec', opacity: 0.7 }, far);
  const bergRipple = Ln(far, 'M410,272 q12,-6 24,0 M586,272 q12,-6 24,0 M446,290 q14,-5 28,0 M540,292 q14,-5 28,0', '#ffffff', 3, { opacity: 0.5 });
  // the seams of the painted panels
  Ln(far, 'M304,40 V300 M512,40 V300 M720,40 V300', '#4f8cc0', 1.5, { opacity: 0.35 });

  // -------------------------------------------- back wall: the room round the mural
  // ceiling, with ribs running to the vanishing point
  el('path', { d: 'M-30,-10 H1054 L928,56 H96Z', fill: K.ceil }, wall);
  Ln(wall, 'M304,56 L233,-10 M512,56 V-10 M720,56 L791,-10', K.ceilLt, 6);
  el('path', { d: 'M360,8 H470 L462,30 H374Z M560,8 H670 L656,30 H568Z', fill: '#4a5c86' }, wall);          // ceiling lamps, dark in the power cut
  // side walls: blue tiles, the right one in shade
  el('path', { d: 'M-30,-10 L96,56 V300 L-30,316Z', fill: tex.tileL }, wall);
  el('path', { d: 'M1054,-10 L928,56 V300 L1054,316Z', fill: tex.tileR }, wall);
  // corner posts and the pipe that runs along the top of the mural
  R(wall, 88, 52, 14, 252, K.wallDk, { 'stroke-width': 2 });
  R(wall, 922, 52, 14, 252, K.wallDeep, { 'stroke-width': 2 });
  R(wall, 80, 46, 864, 14, K.metalDk, { rx: 6, 'stroke-width': 2 });
  patch(wall, 'M86,49 h852 v3 h-852Z', K.metal, 0.9);
  Ln(wall, 'M250,46 v14 M512,46 v14 M774,46 v14', INK, 2);
  // the snow machine, and its slow snow
  const snower = G(wall, 300, 60);
  R(snower, -30, 0, 60, 22, K.metal, { rx: 5, 'stroke-width': 2 });
  patch(snower, 'M-27,3 h54 v5 h-54Z', K.metalLt);
  P(snower, 'M-16,22 h32 l8,14 h-48Z', K.metalDk, { 'stroke-width': 2 });
  for (let i = 0; i < 12; i++) {
    el('circle', { cx: 150 + ((i * 197) % 730), cy: 70 + ((i * 53) % 60), r: 2.4 + (i % 3) * 0.8, fill: '#ffffff', class: 'rise', style: `--rise:${170 + (i % 4) * 22}px;--t:${5 + (i % 5) * 0.9}s;--dl:${-i * 0.83}s` }, wall);
  }
  // the keepers' door, painted to match the sky, with a fish picture over it
  const door = G(wall, 640, 170);
  R(door, 0, 0, 64, 130, '#b9e3f7', { rx: 5, 'stroke-width': 2, opacity: 0.6 });
  C(door, 32, 34, 12, '#3f6f9f', { 'stroke-width': 2 });
  patch(door, 'M24,30 q6,-8 14,-4 q-8,0 -14,4Z', '#9fd0ee');
  R(door, 48, 70, 9, 18, K.metal, { rx: 3, 'stroke-width': 2 });
  R(door, 14, -24, 36, 20, '#fdf6e3', { rx: 4, 'stroke-width': 2 });
  game.icon(door, 'fish', 32, -14, 0.34);
  // picture signs on the side walls: snowflake (cold room) and a thermometer
  const flake = G(wall, 34, 176);
  C(flake, 0, 0, 21, '#fdf6e3', { 'stroke-width': 2.5 });
  Ln(flake, 'M0,-14 V14 M-12,-7 L12,7 M-12,7 L12,-7 M-4,-12 l4,4 l4,-4 M-4,12 l4,-4 l4,4', '#3f8fd0', 3);
  const thermo = G(wall, 990, 178);
  R(thermo, -13, -34, 26, 68, '#fdf6e3', { rx: 6, 'stroke-width': 2.5 });
  Ln(thermo, 'M0,-24 V12', K.metalDk, 6); Ln(thermo, 'M0,2 V12', '#3f8fd0', 4);
  C(thermo, 0, 18, 7, '#3f8fd0', { 'stroke-width': 2 });
  // a coiled hose on the left wall, a life ring on the right
  C(wall, 42, 250, 19, 'none', { stroke: INK, 'stroke-width': 11, class: 'ln' });
  C(wall, 42, 250, 19, 'none', { stroke: '#49b86b', 'stroke-width': 6, class: 'ln' });
  Ln(wall, 'M42,269 q-4,22 -26,30', '#49b86b', 5);
  C(wall, 988, 256, 17, 'none', { stroke: INK, 'stroke-width': 14, class: 'ln' });
  C(wall, 988, 256, 17, 'none', { stroke: K.red, 'stroke-width': 9, class: 'ln' });
  C(wall, 988, 256, 17, 'none', { stroke: '#ffffff', 'stroke-width': 9, 'stroke-dasharray': '13.4 13.3', class: 'ln' });
  // snow bank and rocks along the foot of the mural
  const back = el('g', null, wall);
  [[120, 300, 1], [176, 304, 0.7], [700, 302, 0.9], [884, 300, 1.1], [826, 306, 0.6]].forEach(([x, y, s], i) => {
    const r = G(back, x, y, s);
    Far(r, 'M-44,6 L-36,-22 L-12,-40 L18,-34 L40,-12 L46,6Z', distant(i % 2 ? K.rockDk : K.rock, 0.45));
    patch(r, 'M-36,-22 L-12,-40 L18,-34 L4,-24 L-18,-22Z', distant(K.rockLt, 0.4));
  });
  el('path', { d: 'M-30,318 V300 Q40,284 96,296 Q170,280 250,296 Q330,286 420,298 Q520,288 610,298 Q700,286 780,298 Q860,284 930,296 Q1000,286 1054,300 V318Z', fill: K.ice }, back);
  el('path', { d: 'M-30,318 V308 Q60,298 150,306 Q260,298 380,308 Q520,300 640,308 Q780,298 900,306 Q990,300 1054,308 V318Z', fill: distant(K.iceSh, 0.3) }, back);

  // ------------------------------------------------------------- middle stage
  // the ice, sloping down from the wall to the pool
  // (the beam of the emergency lamp shows against the wall behind)
  el('path', { d: 'M204,162 L200,440 H880 L716,359 L224,140Z', fill: K.lamp, opacity: 0.13 }, mid);
  el('rect', { x: -30, y: 312, width: 1084, height: 420, fill: K.iceLo }, mid);
  // the pool of lamp light on the ice, in two flat steps
  el('ellipse', { cx: 540, cy: 440, rx: 344, ry: 98, fill: K.ice }, mid);
  el('ellipse', { cx: 548, cy: 442, rx: 262, ry: 70, fill: '#ffffff', class: 'flicker' }, mid);
  // cracks and sledge marks running to the vanishing point
  let rays = '';
  for (const x of [-160, 20, 190, 350, 512, 674, 834, 1004, 1184]) {
    const t0 = (322 - VP.y) / (700 - VP.y);
    rays += `M${(VP.x + (x - VP.x) * t0).toFixed(1)},322 L${x},700 `;
  }
  Ln(mid, rays, K.iceSh, 3);
  // further back is bluer, in flat steps; shade pools in the dips
  el('rect', { x: -30, y: 312, width: 1084, height: 40, fill: '#5d7fc4', opacity: 0.2 }, mid);
  el('rect', { x: -30, y: 352, width: 1084, height: 36, fill: '#5d7fc4', opacity: 0.09 }, mid);
  patch(mid, 'M-30,436 C60,420 150,438 240,426 C330,414 420,436 520,424 C610,414 680,430 740,424 L740,440 C680,446 610,432 520,440 C420,452 330,432 240,442 C150,454 60,438 -30,452Z', K.iceSh);
  Ln(mid, 'M-30,436 C60,420 150,438 240,426 C330,414 420,436 520,424 C610,414 680,430 740,424', K.iceDk, 2);
  patch(mid, 'M610,348 q40,-10 84,2 q-40,8 -84,-2Z M400,340 q30,-8 70,0 q-34,8 -70,0Z M30,372 q40,-10 80,0 q-40,10 -80,0Z', K.iceSh);
  // the worn chute the ball will roll down, and a trail of penguin footprints
  Ln(mid, 'M168,458 C226,470 282,488 332,512', K.iceSh, 30);
  Ln(mid, 'M168,458 C226,470 282,488 332,512', '#f1f9fe', 14);
  Ln(mid, 'M452,470 l5,-7 l5,7 M476,480 l5,-7 l5,7 M448,494 l5,-7 l5,7 M474,504 l5,-7 l5,7 M690,404 l4,-6 l4,6 M708,396 l4,-6 l4,6', K.iceDk, 2.5);
  Ln(mid, 'M236,476 l20,8 l-6,13 l14,8 M632,468 l-16,10 l8,12 M560,376 l18,-4 l10,8 M130,500 l16,10 l-4,12 M320,440 l14,-6', K.iceDk, 2);

  // the pool: an icy lip, then water in stepped bands
  const POOL = 'M88,712 C92,640 116,560 178,532 C232,508 300,524 362,514 C432,504 500,522 572,512 C640,504 690,518 734,512 L1054,512 V712Z';
  el('path', { d: POOL }, el('clipPath', { id: 'pb-pool' }, defs));
  el('path', { d: POOL, fill: K.iceDk }, mid);
  Ln(mid, 'M88,712 C92,640 116,560 178,532 C232,508 300,524 362,514 C432,504 500,522 572,512 C640,504 690,518 734,512', K.iceDeep, 2.5);
  const pool = el('g', { transform: 'translate(5 14)', 'clip-path': 'url(#pb-pool)' }, mid);
  water(pool, -40, 500, 1100, 220, K.water1, K.water3, 5);
  patch(pool, 'M300,560 q110,-22 240,-6 q90,12 150,34 q-140,-22 -260,-20 q-80,2 -130,-8Z', '#c9f4fb', 0.4);
  [[214, 548, 40], [330, 536, 50], [470, 548, 44], [640, 536, 46], [250, 606, 52], [420, 624, 60], [560, 610, 48], [690, 584, 40]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-6 ${w / 2},0 t${w / 2},0`, stroke: '#e6fbff', 'stroke-width': 3.5, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.6}s` }, pool);
  });

  // small rocks and snow heaps on the ice
  const bits = el('g', null, mid);
  [[60, 398, 1.2, 0], [470, 350, 0.6, 1]].forEach(([x, y, s, k]) => {
    const r = G(bits, x, y, s);
    shadow(r, 0, 4, 44, 8);
    P(r, 'M-40,6 L-34,-20 L-10,-36 L20,-30 L38,-10 L42,6Z', k ? K.rockDk : K.rock);
    patch(r, 'M-33,-19 L-10,-34 L18,-29 L4,-18 L-16,-18Z', K.rockLt);
    patch(r, 'M38,-10 L41,5 L8,5 L22,-10Z', K.rockDeep, 0.6);
  });
  patch(bits, 'M10,404 q26,-16 54,-4 q22,-10 40,6Z', '#ffffff');
  // somebody has built an ice castle
  const castle = G(bits, 228, 354);
  shadow(castle, 4, 2, 34, 6);
  Ln(castle, 'M0,-34 V-58', INK, 3); P(castle, 'M0,-58 L18,-51 L0,-44Z', K.red, { 'stroke-width': 2 });
  P(castle, 'M-18,2 V-28 h7 v-7 h7 v7 h8 v-7 h7 v7 h7 V2Z', K.ice, { 'stroke-width': 2.5 });
  patch(castle, 'M6,0 V-27 h4 v-7 h5 v7 h1.5 V0Z', K.iceSh);
  P(castle, 'M-5,2 V-10 Q0,-16 5,-10 V2Z', K.iceDk, { 'stroke-width': 2 });
  C(castle, 30, -4, 8, K.ice, { 'stroke-width': 2.5 }); C(castle, -30, -2, 6, K.ice, { 'stroke-width': 2.5 });
  Ln(castle, 'M-54,0 L-62,-28', INK, 6); Ln(castle, 'M-54,0 L-62,-28', K.gold, 2.5);
  P(castle, 'M-62,0 Q-54,-10 -46,0 Q-52,10 -60,8Z', '#3f8fd0', { 'stroke-width': 2.5 });

  // the emergency lamp on its pole, with battery box and cable
  const pole = el('g', null, mid);
  shadow(pole, 112, 340, 34, 7);
  Ln(pole, 'M92,334 C60,330 30,346 -30,338', INK, 6); Ln(pole, 'M92,334 C60,330 30,346 -30,338', K.gold, 2.5);
  R(pole, 78, 312, 34, 26, K.gold, { rx: 4 });
  patch(pole, 'M81,315 h28 v6 h-28Z', '#ffe59a');
  C(pole, 88, 330, 3, '#49b86b', NO);
  Ln(pole, 'M116,338 V112 Q116,96 134,98 L162,106', INK, 11); Ln(pole, 'M116,338 V112 Q116,96 134,98 L162,106', K.metal, 5.5);
  Ln(pole, 'M114,336 V118', K.metalLt, 1.6);
  R(pole, 98, 334, 36, 9, K.metalDk, { rx: 4 });
  const head = el('g', { transform: 'rotate(38)' }, G(pole, 160, 106));
  el('circle', { cx: 68, cy: 0, r: 72, fill: K.lamp, opacity: 0.16 }, head);
  el('circle', { cx: 68, cy: 0, r: 44, fill: K.lamp, opacity: 0.2, class: 'flicker' }, head);
  R(head, -6, -9, 18, 18, K.metalDk, { rx: 3 });
  P(head, 'M8,-21 H42 L60,-31 V31 L42,21 H8Z', K.gold);
  patch(head, 'M11,-18 H41 V-11 H11Z', '#ffe59a');
  patch(head, 'M11,11 H41 V18 H11Z', '#c9962a');
  P(head, 'M60,-31 Q78,0 60,31Z', '#fffbe0');
  Ln(head, 'M20,-21 V21 M31,-21 V21', INK, 2);

  // the land penguins, back to front
  const waddlerB = standing(mid, ON_ICE.waddlerB);
  const slider = sliding(mid, ON_ICE.slider);
  const waddler = standing(mid, ON_ICE.waddler);
  waddlerB.walk.setAttribute('class', 'swim'); waddlerB.walk.setAttribute('style', '--sx:18px;--sy:2px;--t:9s');
  waddler.walk.setAttribute('class', 'swim'); waddler.walk.setAttribute('style', '--sx:-18px;--sy:0px;--t:7s;--dl:-2s');
  const loop = (node, frames, ms, delay = 0) => node.animate && node.animate(frames, { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay });
  [waddlerB, waddler].forEach((p, i) => {
    loop(p.idle, [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }], 520 + i * 90, -i * 300);
    loop(p.flL, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(14deg)' }], 520 + i * 90);
    loop(p.flR, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-14deg)' }], 520 + i * 90);
  });
  loop(slider.fl, [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(10deg)' }], 600);

  // the big rock on the right, standing in the edge of the pool
  const rock = el('g', null, mid);
  shadow(rock, 860, 612, 160, 16);
  P(rock, 'M706,566 C698,524 724,500 760,496 L932,492 C972,494 1006,510 1020,548 C1034,592 1012,618 962,622 L762,620 C726,618 708,596 706,566Z', K.rock);
  patch(rock, 'M714,548 C716,520 736,504 762,500 L932,496 C962,498 990,508 1006,530 C960,516 800,516 714,548Z', K.rockLt);
  patch(rock, 'M1012,540 C1030,588 1010,616 962,619 L762,617 C740,616 724,608 714,592 C800,606 960,604 1012,540Z', K.rockDk);
  Ln(rock, 'M770,540 l26,34 l-10,30 M880,536 l-18,30 l22,28 M960,544 l14,26', K.rockDk, 2.5);
  patch(rock, 'M716,500 q22,-12 46,-6 q20,-8 36,4 q-40,6 -82,2Z M940,494 q24,-8 50,6 q-26,2 -50,-6Z', '#ffffff');

  // the silver fish bucket on the rock
  const bucket = el('g', null, mid);
  shadow(bucket, 843, 498, 82, 9);
  Ln(bucket, 'M752,404 C736,420 740,452 764,462 M934,404 C950,420 946,452 922,462', INK, 7); Ln(bucket, 'M752,404 C736,420 740,452 764,462 M934,404 C950,420 946,452 922,462', K.metalDk, 3);
  P(bucket, 'M751,396 L770,490 Q843,508 916,490 L935,396Z', K.metal);
  patch(bucket, 'M754,398 L772,488 Q782,492 792,494 L776,398Z', K.metalLt);
  patch(bucket, 'M932,398 L914,488 Q896,496 876,498 L896,398Z', K.metalDk, 0.75);
  Ln(bucket, 'M756,424 Q843,442 930,424 M764,464 Q843,482 922,464', K.metalDk, 3);
  const plate = G(bucket, 843, 452);
  R(plate, -30, -17, 60, 34, '#fdf6e3', { rx: 6, 'stroke-width': 2.5 });
  game.icon(plate, 'fish', 0, 0, 0.5);
  // open: crushed ice heaped inside, the fish standing in it
  const openG = el('g', null, bucket);
  E(openG, 843, 396, 92, 13, '#4d5876');
  P(openG, 'M762,396 Q778,352 812,340 Q843,318 874,340 Q908,352 924,396Z', K.ice);
  patch(openG, 'M874,340 Q908,352 924,396 H884 Q890,362 874,340Z', K.iceSh);
  const fish = [];
  const fishAt = i => {
    const [x, y] = FISH_AT(i);
    const f = el('g', { style: ORIGIN + '50% 100%' }, G(openG, x, y));
    game.icon(el('g', { transform: `rotate(${90 + (i % 3 - 1) * 13})` }, f), 'fish', 0, 0, 1.05);
    fish[i] = f;
    parts['fish-' + i] = f;
  };
  [0, 1, 2].forEach(fishAt);
  P(openG, 'M758,396 Q770,370 800,362 Q822,340 843,352 Q866,338 888,362 Q916,370 928,396Z', K.ice);
  patch(openG, 'M888,362 Q916,370 928,396 H896 Q900,376 888,362Z', K.iceSh);
  Ln(openG, 'M792,372 l10,8 M850,360 l10,6 M884,380 l8,6', K.iceDk, 2.5);
  [3, 4, 5].forEach(fishAt);
  P(openG, 'M751,396 Q766,382 790,388 Q812,376 843,386 Q872,374 896,388 Q920,382 935,396 Q843,418 751,396Z', '#ffffff');
  patch(openG, 'M790,392 l10,-5 l8,7 l-10,5Z M852,394 l10,-6 l9,6 l-9,6Z M900,394 l8,-4 l6,5 l-8,4Z', K.iceSh);
  Ln(bucket, 'M751,396 Q843,422 935,396', INK, 3);
  // the lid: shut under the penguin, or flipped up on its hinge
  R(bucket, 929, 387, 12, 13, K.metalDk, { rx: 3, 'stroke-width': 2.5 });
  const lidUp = el('g', { transform: 'rotate(15 935 396)' }, bucket);
  const lidUpIn = el('g', { style: ORIGIN + '50% 100%' }, lidUp);
  E(lidUpIn, 935, 310, 28, 86, K.metalLt);
  el('ellipse', { cx: 932, cy: 311, rx: 19, ry: 75, fill: K.metal }, lidUpIn);
  patch(lidUpIn, 'M940,242 C950,280 950,342 940,380 C956,350 958,272 940,242Z', K.metalDk, 0.6);
  Ln(lidUpIn, 'M924,262 q-5,48 1,96', '#ffffff', 3, { opacity: 0.8 });
  const lid = el('g', null, bucket);
  const lidIn = el('g', { style: 'transform-origin:935px 396px' }, lid);
  P(lidIn, 'M745,398 C760,366 926,366 941,398 Q843,412 745,398Z', K.metalLt);
  patch(lidIn, 'M745,398 Q843,412 941,398 L938,391 Q843,404 748,391Z', K.metal);
  patch(lidIn, 'M880,376 C910,380 932,388 938,394 Q916,400 890,402 Q900,388 880,376Z', K.metalDk, 0.6);
  R(lidIn, 829, 360, 28, 12, K.metalDk, { rx: 5 });
  parts.bucket = bucket;

  // the sleepy penguin on the lid, and its little z marks
  const sleepy = standing(mid, ON_ICE.sleepy, { eyes: 'shut', tilt: -5, shade: false });
  sleepy.idle.setAttribute('class', 'breathe');
  const zs = el('g', null, sleepy.root);
  [[42, -102, 0.9, 0], [60, -124, 1.2, 1.1], [82, -150, 1.5, 2.2]].forEach(([x, y, s, dl]) => {
    const z = el('g', { class: 'rise', style: `--rise:-24px;--t:3.3s;--dl:${-dl}s` }, G(zs, x, y, s));
    Ln(z, 'M-6,-7 H6 L-6,7 H6', '#3d4b9a', 4.2);
  });
  parts['sleepy-penguin'] = sleepy.root;

  // in the pool: the swimmer (always there), the others after the dive, and the ball
  const tub = el('g', null, mid);
  const floe = el('g', { class: 'bob', style: 'animation-duration:3.6s' }, tub);
  P(floe, 'M168,590 L186,578 L224,576 L240,588 L228,600 L182,602Z', K.ice, { 'stroke-width': 2.5 });
  patch(floe, 'M170,591 L182,601 L228,599 L239,589 L226,593 L184,595Z', K.iceDk);
  const inPool = {
    waddlerB: bobbing(tub, IN_POOL.waddlerB, 1),
    waddler: bobbing(tub, IN_POOL.waddler, 2),
    swimmer: bobbing(tub, IN_POOL.swimmer, 0),
  };
  const ball = (parent, [x, y], floating) => {
    const root = G(parent, x, y);
    const mv = el('g', null, root);
    const bob = el('g', floating ? { class: 'bob', style: 'animation-duration:2.9s' } : null, mv);
    const spin = el('g', { style: ORIGIN + 'center' }, bob);
    C(spin, 0, 0, 30, K.red);
    patch(spin, 'M27,-9 C32,10 16,29 -8,28 C12,23 24,10 27,-9Z', K.redDk);
    Ln(spin, 'M-27,-10 Q0,8 27,-10', '#ffffff', 6);
    patch(spin, 'M-21,-11 C-17,-22 -5,-26 5,-25 C-6,-21 -15,-16 -21,-11Z', K.redLt);
    if (floating) {
      el('ellipse', { cx: 0, cy: 24, rx: 38, ry: 9, fill: '#eafaff', opacity: 0.85 }, root);
      Ln(root, 'M-54,25 q8,-5 16,0 M38,25 q8,-5 16,0', '#ffffff', 2.5, { opacity: 0.85 });
    }
    return { root, mv, spin };
  };
  const ballSwim = ball(tub, IN_POOL.ball, true);
  inPool.slider = bobbing(tub, IN_POOL.slider, 3);
  inPool.sleepy = bobbing(tub, IN_POOL.sleepy, 4);
  // the ball on the ice (drawn over the pool so it can roll in)
  const ballShade = el('g', null, mid);
  shadow(ballShade, ON_ICE.ball[0], ON_ICE.ball[1] + 30, 30, 7);
  const ballRoll = ball(mid, ON_ICE.ball, false);
  parts.ball = ballRoll.root;
  // water where the rock stands in the pool
  Ln(mid, 'M700,600 q12,-7 24,0 t24,0 M790,628 q12,-7 24,0 t24,0', '#ffffff', 3, { opacity: 0.7 });
  const fx = el('g', null, mid);

  // --------------------------------------------------------------- foreground
  // the low glass wall across the front, with its rail and posts
  const glass = el('g', null, fg);
  el('rect', { x: -30, y: 634, width: 1084, height: 150, fill: '#c9f0ff', opacity: 0.2 }, glass);
  [[70, 0.3], [410, 0.24], [742, 0.3]].forEach(([x, o]) => glints(glass, x, 636, 250, 80, 2, o));
  R(glass, -30, 624, 1084, 11, K.metal, { rx: 5 });
  patch(glass, 'M-30,626 h1084 v3.5 h-1084Z', K.metalLt);
  [234, 546, 858].forEach(x => {
    R(glass, x - 7, 612, 14, 172, K.metalDk, { rx: 4 });
    patch(glass, `M${x - 4},616 h3.5 v160 h-3.5Z`, K.metal);
    R(glass, x - 10, 606, 20, 10, K.metal, { rx: 4 });
  });
  // a dark rock and a snowy tuft at the left edge, a picture sign at the right
  const edge = el('g', null, fg);
  P(edge, 'M-30,540 L10,520 L52,548 L74,600 L66,700 H-30Z', K.rockDeep);
  patch(edge, 'M-30,540 L10,520 L52,548 L20,556 L-30,566Z', K.rockDk);
  patch(edge, 'M-30,536 q20,-22 44,-14 q16,4 22,18 q-30,-10 -66,6Z', '#e6f5fd');
  const sign = G(fg, 992, 566);
  Ln(sign, 'M0,24 V60', INK, 9); Ln(sign, 'M0,24 V60', K.metal, 4);
  C(sign, 0, 0, 29, '#fdf6e3');
  game.icon(sign, 'fish', 0, 0, 0.5);
  C(sign, 0, 0, 29, 'none', { stroke: K.red, 'stroke-width': 5, class: 'ln' });
  Ln(sign, 'M-20,-20 L20,20', K.red, 5);

  // ------------------------------------------------------------- animation
  // one-off animations are tracked so the dive can stop whatever is still playing
  const live = new Set(), held = new Set();
  const anim = (node, frames, opts = {}) => {
    if (!node.animate) return wait(opts.duration || 400);
    const a = node.animate(frames, { duration: 400, easing: 'ease-in-out', fill: 'none', ...opts });
    (opts.fill === 'forwards' ? held : live).add(a);
    const done = () => { live.delete(a); };
    return a.finished.then(done, done);
  };
  const stopAll = () => { live.forEach(a => a.cancel()); live.clear(); };
  const running = {};
  /** Play a flourish once at a time; the player waits only for the first part of it. */
  const flourish = (key, waitMs, fn) => {
    if (!running[key]) running[key] = Promise.resolve(fn()).finally(() => { running[key] = null; });
    return wait(waitMs);
  };

  const splash = (x, y, n = 5, size = 1) => {
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i - (n - 1) / 2) * 0.44, d = (30 + (i % 2) * 18) * size;
      const c = el('circle', { cx: x, cy: y, r: 3.5 + (i % 3) * 1.2, fill: '#effcff', stroke: '#7fc8ea', 'stroke-width': 1.5 }, fx);
      anim(c, [
        { transform: 'translate(0px,0px)', opacity: 1 },
        { transform: `translate(${Math.cos(ang) * d}px,${Math.sin(ang) * d - 12}px)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${Math.cos(ang) * d * 1.5}px,6px)`, opacity: 0 },
      ], { duration: 560, easing: 'ease-out' }).then(() => c.remove());
    }
    const ring = el('ellipse', { cx: x, cy: y, rx: 34 * size, ry: 9 * size, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, style: ORIGIN + 'center' }, fx);
    anim(ring, [{ transform: 'scale(0.3)', opacity: 0.95 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 620, easing: 'ease-out' }).then(() => ring.remove());
  };
  const duck = (p, delay = 0) => anim(p.mv, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.25)', offset: 0.3 }, { transform: 'scaleY(1.14)', offset: 0.7 }, { transform: 'scaleY(1)' }], { duration: 620, delay });
  const flap = (p, ms, n = 3) => {
    anim(p.flL, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(58deg)' }], { duration: ms / n / 2, iterations: n * 2, direction: 'alternate' });
    anim(p.flR, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-58deg)' }], { duration: ms / n / 2, iterations: n * 2, direction: 'alternate' });
  };
  /** Flap and spin on the spot: a hop, a pirouette, and down again. */
  const pirouette = (p, hop) => anim(p.mv, [
    { transform: 'translateY(0px) scaleX(1)' },
    { transform: `translateY(${-hop}px) scaleX(0.1)`, offset: 0.2 },
    { transform: `translateY(${-hop * 1.2}px) scaleX(-1)`, offset: 0.4 },
    { transform: `translateY(${-hop * 1.2}px) scaleX(-0.1)`, offset: 0.6 },
    { transform: `translateY(${-hop}px) scaleX(1)`, offset: 0.8 },
    { transform: 'translateY(0px) scaleX(1)' },
  ], { duration: 900, easing: 'linear' });
  /** There and back: zoom away, turn round, zoom home, turn again. */
  const zoom = (node, dx, ms) => anim(node, [
    { transform: 'translateX(0px) scaleX(1)' },
    { transform: `translateX(${dx}px) scaleX(1)`, offset: 0.42, easing: 'steps(1, end)' },
    { transform: `translateX(${dx}px) scaleX(-1)`, offset: 0.5 },
    { transform: 'translateX(0px) scaleX(-1)', offset: 0.92, easing: 'steps(1, end)' },
    { transform: 'translateX(0px) scaleX(1)' },
  ], { duration: ms, easing: 'ease-in-out' });

  // who dives where, in the order they go
  const divers = [
    { p: waddlerB, from: ON_ICE.waddlerB, to: 'waddlerB' },
    { p: slider, from: ON_ICE.slider, to: 'slider' },
    { p: waddler, from: ON_ICE.waddler, to: 'waddler' },
    { p: sleepy, from: ON_ICE.sleepy, to: 'sleepy' },
  ];
  const gone = {};            // penguins already in the water during the dive
  let ballIn = false;         // the ball is already in the water during the dive
  let eyeTimer = 0;
  const show = (node, on) => { node.style.display = on ? '' : 'none'; };
  const wake = on => { show(sleepy.openL, on); show(sleepy.shutL, !on); };

  const place = s => {
    const wet = rolled(s);
    for (const d of divers) {
      show(d.p.root, !(wet || gone[d.to]));
      show(inPool[d.to].root, wet || !!gone[d.to]);
    }
    show(ballRoll.root, !(wet || ballIn));
    show(ballShade, !(wet || ballIn));
    show(ballSwim.root, wet || ballIn);
  };

  return {
    parts,
    destroy() { timers.forEach(clearTimeout); clearTimeout(eyeTimer); stopAll(); },
    sync(s) {
      const open = !!s.flags.bucketOpen;
      if (rolled(s) && held.size) { held.forEach(a => a.cancel()); held.clear(); }
      place(s);
      show(openG, open);
      show(lid, !open); show(lidUp, open);
      fish.forEach((f, i) => show(f, open && !s.flags['took-fish-' + i]));
    },
    react: {
      // the painted iceberg bobs in its painted sea
      iceberg: () => flourish('iceberg', 350, () => {
        anim(bergRipple, [{ opacity: 0.5 }, { opacity: 1 }, { opacity: 0.5 }], { duration: 1300 });
        return anim(bergBob, [
          { transform: 'translateY(0px) rotate(0deg)' }, { transform: 'translateY(-12px) rotate(-3deg)' }, { transform: 'translateY(7px) rotate(2.5deg)' },
          { transform: 'translateY(-6px) rotate(-1.5deg)' }, { transform: 'translateY(3px) rotate(1deg)' }, { transform: 'translateY(0px) rotate(0deg)' },
        ], { duration: 1300 });
      }),
      // the belly slider zooms across the ice (or the pool) and back
      slider: () => flourish('slider', 450, () => {
        if (rolled(game.state)) {
          const p = inPool.slider;
          splash(IN_POOL.slider[0], IN_POOL.slider[1], 5);
          timers.push(setTimeout(() => splash(IN_POOL.slider[0] + 214, IN_POOL.slider[1], 4, 0.8), 420));
          return zoom(p.all, 214, 1050);
        }
        anim(slider.zip, [{ opacity: 0 }, { opacity: 0.9, offset: 0.1 }, { opacity: 0.9, offset: 0.36 }, { opacity: 0, offset: 0.44 }, { opacity: 0, offset: 0.52 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0.9, offset: 0.86 }, { opacity: 0 }], { duration: 1050 });
        return zoom(slider.mv, 204 / ON_ICE.slider[2], 1050);
      }),
      // the waddling penguins flap and spin, one after the other
      waddler: () => flourish('waddler', 450, async () => {
        const wet = rolled(game.state);
        const who = wet ? ['waddler', 'waddlerB', 'swimmer'].map(k => inPool[k]) : [waddler, waddlerB];
        if (wet) splash(IN_POOL.waddler[0], IN_POOL.waddler[1], 6);
        await Promise.all(who.map(async (p, i) => {
          await wait(i * 140);
          flap(p, 900, 4);
          await pirouette(p, wet ? 16 : 26);
        }));
      }),
      // the pool splashes and whoever is in it ducks under
      pool: () => flourish('pool', 300, () => {
        const wet = rolled(game.state);
        splash(wet ? 600 : 420, wet ? 618 : 600, 6, 1.2);
        splash(wet ? 404 : 300, wet ? 630 : 566, 4, 0.8);
        if (!wet) return duck(inPool.swimmer, 80);
        Object.values(inPool).forEach((p, i) => duck(p, 60 + i * 70));
        return wait(900);
      }),
      // the lid flips right over and the fish pop up out of the ice
      bucket: async () => {
        if (!game.flags.bucketOpen) return;
        fish.forEach((f, i) => anim(f, [{ transform: 'scale(0.2)' }, { transform: 'scale(0.2)', offset: 0.3 }, { transform: 'scale(1.18)', offset: 0.75 }, { transform: 'scale(1)' }], { duration: 520 + i * 50, easing: 'ease-out' }));
        show(lid, true); show(lidUp, false);
        await anim(lidIn, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(102deg)' }], { duration: 300, easing: 'ease-in' });
        show(lid, false); show(lidUp, true);
        await anim(lidUpIn, [{ transform: 'rotate(8deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0deg)' }], { duration: 220, easing: 'ease-out' });
      },
      // one eye opens...
      'sleepy-penguin': async () => {
        clearTimeout(eyeTimer);
        wake(true);
        eyeTimer = setTimeout(() => wake(false), 6000);     // in case nobody says goodnight
        await anim(sleepy.mv, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.07,0.94)' }, { transform: 'scale(0.97,1.05)' }, { transform: 'scale(1,1)' }], { duration: 360 });
      },
      // ...and it goes back to sleep
      'sleepy-doze': async () => {
        clearTimeout(eyeTimer);
        wake(false);
      },
      // the red ball: rolls down the chute and plops into the pool; later it just spins in the water
      ball: async () => {
        if (rolled(game.state)) {
          splash(IN_POOL.ball[0], IN_POOL.ball[1] + 22, 5);
          anim(ballSwim.spin, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 700 });
          anim(ballSwim.mv, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-24px)', offset: 0.4 }, { transform: 'translateY(4px)', offset: 0.8 }, { transform: 'translateY(0px)' }], { duration: 700 });
          return wait(350);
        }
        stopAll();
        const dx = IN_POOL.ball[0] - ON_ICE.ball[0], dy = IN_POOL.ball[1] - ON_ICE.ball[1];
        anim(ballShade, [{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
        anim(ballRoll.spin, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(900deg)' }], { duration: 900, easing: 'ease-in', fill: 'forwards' });
        await anim(ballRoll.mv, [
          { transform: 'translate(0px,0px)', easing: 'ease-in' },
          { transform: 'translate(86px,44px)', offset: 0.36, easing: 'linear' },
          { transform: 'translate(170px,86px)', offset: 0.58, easing: 'ease-out' },
          { transform: `translate(${dx * 0.82}px,${dy * 0.62}px)`, offset: 0.78, easing: 'ease-in' },
          { transform: `translate(${dx}px,${dy + 6}px)` },
        ], { duration: 900, easing: 'linear', fill: 'forwards' });
        ballIn = true;
        place(game.state);
        splash(IN_POOL.ball[0], IN_POOL.ball[1] + 20, 8, 1.4);
        duck(inPool.swimmer, 120);
      },
      // all the penguins on the ice dive in after it, the sleepy one last
      dive: async () => {
        wake(true); show(zs, false);
        await Promise.all(divers.map(async (d, i) => {
          await wait(i * 150);
          const [x0, y0, s] = d.from, [x1, y1] = IN_POOL[d.to];
          const dx = (x1 - x0) / s, dy = (y1 + 26 - y0) / s, dir = dx < 0 ? -1 : 1;
          anim(d.p.shade, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
          if (d.p.flL) flap(d.p, 600, 3);
          await anim(d.p.mv, [
            { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1, easing: 'ease-out' },
            { transform: `translate(${dx * 0.08}px,-36px) rotate(${dir * -10}deg)`, opacity: 1, offset: 0.24, easing: 'ease-in-out' },
            { transform: `translate(${dx * 0.62}px,${Math.min(0, dy * 0.5) - 58}px) rotate(${dir * 70}deg)`, opacity: 1, offset: 0.62, easing: 'ease-in' },
            { transform: `translate(${dx}px,${dy}px) rotate(${dir * 150}deg)`, opacity: 1, offset: 0.94 },
            { transform: `translate(${dx}px,${dy + 10}px) rotate(${dir * 160}deg)`, opacity: 0 },
          ], { duration: 640, easing: 'linear', fill: 'forwards' });
          gone[d.to] = true;
          place(game.state);
          splash(x1, y1 + 4, 6, 1.1);
          const b = inPool[d.to];
          await anim(b.mv, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.22)', offset: 0.6 }, { transform: 'scaleY(1)' }], { duration: 300, easing: 'ease-out' });
        }));
        await wait(120);
      },
    },
  };
}
