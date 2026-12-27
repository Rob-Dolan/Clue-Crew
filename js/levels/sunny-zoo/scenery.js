// Shared outdoor scenery for the zoo rooms, so that all nine rooms look like one
// sunny, windy morning: the same sky, clouds, hills, trees, fences, bunting and
// blowing leaves. Built on the engine's drawing kit (flat tones, one outline weight).
//
// Everything here is drawn in stage units. Depth layers drift sideways, so anything
// that fills a layer is drawn 30 units wider than the stage on both sides.

import { el } from '../../engine/svg.js';
import { INK } from '../../engine/art/palette.js';
import { P, C, E, R, Ln, G, NO, patch, bandsV, shadow } from '../../engine/art/kit.js';

/** The colours every outdoor zoo room shares. A room adds its own on top. */
export const ZOO = {
  sky: ['#62bff0', '#7fccf4', '#9fdaf7', '#bfe7fa', '#dcf2fc'],
  cloud: '#ffffff', cloudDk: '#dceefa',
  sun: '#ffd23f', sunGlow: '#ffe98a',
  hillFar: '#a9dcb4', hillMid: '#86cf8a', hillNear: '#6cc070',
  grass: '#6fc15c', grassLt: '#8fd672', grassDk: '#4fa04a', grassDeep: '#3a8440',
  path: '#ecd9a0', pathLt: '#f6e9bf', pathDk: '#d4bb7a', pathDeep: '#b79a5c',
  leaf: '#49a84e', leafLt: '#7ccf6a', leafDk: '#2f7f43',
  trunk: '#8a5a3c', trunkLt: '#a9744a', trunkDk: '#6a4028',
  wood: '#c98a4c', woodLt: '#e3aa64', woodDk: '#9a5f2c', woodDeep: '#6f4320',
  flags: ['#e9483f', '#ffc93c', '#49b86b', '#4f8fe8', '#a86cf0', '#ff8ac8'],
};

/**
 * The sky: stepped blue bands, the sun, and clouds that drift slowly on the wind.
 * Draw it first, on the far-background layer. horizon is the y where the sky ends.
 */
export function sky(g, horizon = 420, opts = {}) {
  bandsV(g, -30, -10, 1084, horizon + 10, ZOO.sky);
  if (opts.sun !== false) {
    const [sx, sy] = opts.sun || [860, 96];
    C(g, sx, sy, 70, ZOO.sunGlow, { stroke: 'none', opacity: 0.4 });
    C(g, sx, sy, 46, ZOO.sun, NO);
  }
  const clouds = opts.clouds || [[150, 90, 1], [470, 150, 0.7], [700, 70, 0.85]];
  clouds.forEach(([x, y, s], i) => {
    const drift = el('g', { class: 'swim', style: `--sx:${60 + i * 25}px;--sy:0px;--t:${22 + i * 7}s;--dl:${-i * 5}s` }, g);
    cloud(drift, x, y, s);
  });
}

/** One puffy cloud, flat white with a pale underside. */
export function cloud(g, x, y, s = 1) {
  const n = G(g, x, y, s);
  el('path', { d: 'M-70,14 C-88,14 -90,-10 -68,-12 C-66,-34 -34,-40 -22,-22 C-10,-46 30,-44 34,-18 C56,-26 78,-6 64,14Z', fill: ZOO.cloud }, n);
  el('path', { d: 'M-70,14 C-80,14 -84,6 -82,0 C-60,8 40,10 70,2 C72,8 70,12 64,14Z', fill: ZOO.cloudDk }, n);
  return n;
}

/** A band of rolling hills across the layer. Far hills are paler and bluer. */
export function hills(g, y, color, amp = 40, seed = 0) {
  let d = `M-30,${y + 400} V${y}`;
  const step = 181;
  for (let x = -30, i = 0; x < 1054; x += step, i++) {
    const up = amp * (0.55 + (((i * 7 + seed * 3) % 5) / 5) * 0.6);
    d += ` C${x + step * 0.3},${y - up} ${x + step * 0.7},${y - up} ${x + step},${y + (((i + seed) % 2) ? 8 : -6)}`;
  }
  return el('path', { d: d + ` V${y + 400}Z`, fill: color }, g);
}

/**
 * A round toy tree: a short trunk and a puffy canopy, in three flat tones.
 * (x, y) is the foot of the trunk. The canopy sways gently in the wind.
 * opts: far (thin outline, for the background), leaf / leafLt / leafDk colours, fruit colour.
 */
export function tree(g, x, y, s = 1, opts = {}) {
  const n = G(g, x, y, s);
  const sw = opts.far ? { 'stroke-width': 1.5, 'stroke-opacity': 0.55 } : null;
  const leaf = opts.leaf || ZOO.leaf, lt = opts.leafLt || ZOO.leafLt, dk = opts.leafDk || ZOO.leafDk;
  if (!opts.far) shadow(n, 0, 2, 54, 10);
  P(n, 'M-12,2 C-8,-30 -10,-56 -14,-84 H14 C10,-56 8,-30 12,2Z', ZOO.trunk, sw);
  patch(n, 'M2,0 C4,-30 4,-56 0,-84 H14 C10,-56 8,-30 12,2Z', ZOO.trunkDk, 0.6);
  const top = el('g', { class: 'sway-s', style: `animation-duration:${5 + ((x * 7) % 4)}s;transform-origin:50% 100%` }, n);
  P(top, 'M-80,-96 C-94,-128 -70,-154 -46,-148 C-52,-186 -16,-206 10,-192 C38,-206 68,-178 54,-148 C82,-150 96,-114 78,-92 C66,-64 22,-60 0,-70 C-22,-60 -68,-64 -80,-96Z', leaf, sw);
  patch(top, 'M-36,-176 C-22,-194 6,-196 22,-186 C4,-188 -18,-184 -36,-176Z', lt);
  patch(top, 'M-72,-116 C-72,-132 -58,-142 -46,-140 C-58,-134 -66,-126 -72,-116Z', lt);
  patch(top, 'M78,-94 C68,-68 24,-62 0,-72 C-20,-62 -58,-66 -72,-84 C-48,-76 -18,-78 0,-86 C22,-78 58,-80 78,-94Z', dk, 0.7);
  if (opts.fruit) for (const [fx, fy] of [[-40, -112], [6, -156], [40, -118], [-2, -104]]) C(top, fx, fy, 7, opts.fruit, { 'stroke-width': 2 });
  return n;
}

/** A low bush: three green balls. (x, y) is the middle of its base. */
export function bush(g, x, y, s = 1, opts = {}) {
  const n = G(g, x, y, s);
  const sw = opts.far ? { 'stroke-width': 1.5, 'stroke-opacity': 0.55 } : null;
  const leaf = opts.leaf || ZOO.leaf;
  P(n, 'M-58,0 C-70,-24 -50,-44 -30,-36 C-28,-64 14,-68 24,-42 C46,-52 70,-28 56,0Z', leaf, sw);
  patch(n, 'M-22,-40 C-16,-56 8,-58 18,-46 C6,-50 -10,-48 -22,-40Z', opts.leafLt || ZOO.leafLt);
  patch(n, 'M56,0 C62,-12 58,-24 50,-30 C52,-16 44,-6 26,-2Z', opts.leafDk || ZOO.leafDk, 0.6);
  if (opts.flowers) for (const [fx, fy] of [[-34, -18], [0, -30], [30, -16], [-8, -8]]) { C(n, fx, fy, 6, opts.flowers, { 'stroke-width': 2 }); C(n, fx, fy, 2.2, '#ffd23f', NO); }
  return n;
}

/**
 * A wooden post-and-rail fence from x1 to x2 at ground level y, h high.
 * Posts are about every 80 units. Flat front view (use it parallel to the picture).
 */
export function fence(g, x1, x2, y, h = 60, opts = {}) {
  const n = el('g', null, g);
  const wood = opts.wood || ZOO.wood, lt = opts.woodLt || ZOO.woodLt, dk = opts.woodDk || ZOO.woodDk;
  const sw = opts.far ? { 'stroke-width': 1.5, 'stroke-opacity': 0.55 } : null;
  for (const ry of [0.3, 0.68]) {
    R(n, x1, y - h * (1 - ry) - 5, x2 - x1, 10, wood, { rx: 4, ...sw });
    el('rect', { x: x1 + 3, y: y - h * (1 - ry) - 3.5, width: x2 - x1 - 6, height: 3, fill: lt }, n);
  }
  const count = Math.max(2, Math.round((x2 - x1) / 80) + 1);
  for (let i = 0; i < count; i++) {
    const x = x1 + (x2 - x1) * i / (count - 1);
    P(n, `M${x - 8},${y} V${y - h + 8} L${x},${y - h} L${x + 8},${y - h + 8} V${y}Z`, wood, sw);
    el('path', { d: `M${x + 2},${y} V${y - h + 4} L${x + 8},${y - h + 8} V${y}Z`, fill: dk, opacity: 0.6 }, n);
  }
  return n;
}

/**
 * Bunting: a sagging string of little coloured flags from (x1, y1) to (x2, y2),
 * fluttering in the wind. sag is how far the middle hangs.
 */
export function bunting(g, x1, y1, x2, y2, n = 8, sag = 26) {
  const grp = el('g', null, g);
  const pt = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag];
  let d = '';
  for (let i = 0; i <= 20; i++) { const [x, y] = pt(i / 20); d += (i ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }
  Ln(grp, d, INK, 2.5);
  for (let i = 0; i < n; i++) {
    const [x, y] = pt((i + 0.5) / n);
    const f = G(grp, x, y);
    const flap = el('g', { class: 'grass', style: `transform-origin:50% 0%;animation-duration:${0.9 + (i % 3) * 0.25}s;animation-delay:${-(i % 4) * 0.2}s` }, f);
    P(flap, 'M-11,0 H11 L0,24Z', ZOO.flags[i % ZOO.flags.length], { 'stroke-width': 2.2 });
  }
  return grp;
}

/**
 * Leaves blowing across the picture, left to right: the sign of the windy day.
 * Put it on the foreground layer. n leaves, spread over the given band of y.
 */
export function windLeaves(g, n = 6, y1 = 140, y2 = 560, colors = ['#7ccf6a', '#f0a31e', '#49a84e', '#ffc93c']) {
  const grp = el('g', { 'pointer-events': 'none' }, g);
  for (let i = 0; i < n; i++) {
    const y = y1 + ((i * 137) % Math.max(1, y2 - y1));
    const dur = 5200 + ((i * 911) % 3600);
    const leaf = el('g', null, grp);
    const spin = el('g', null, leaf);
    el('path', { d: 'M-9,0 C-5,-8 5,-8 10,0 C5,7 -5,7 -9,0Z', fill: colors[i % colors.length], stroke: INK, 'stroke-width': 1.6 }, spin);
    el('path', { d: 'M-7,0 H8', stroke: INK, 'stroke-width': 1, fill: 'none' }, spin);
    if (leaf.animate) {
      leaf.animate([
        { transform: `translate(-60px, ${y}px)` },
        { transform: `translate(300px, ${y - 46}px)`, offset: 0.3 },
        { transform: `translate(700px, ${y + 30}px)`, offset: 0.65 },
        { transform: `translate(1100px, ${y - 20}px)` },
      ], { duration: dur, iterations: Infinity, delay: -((i * 1700) % dur) });
      spin.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 900 + (i % 3) * 300, iterations: Infinity });
    } else {
      leaf.setAttribute('transform', `translate(${120 + i * 150} ${y})`);
    }
  }
  return grp;
}

/** Tufts of grass that bend in the wind. pts: [[x, y, scale?], ...] */
export function tufts(g, pts, color = ZOO.grassDk) {
  for (const [x, y, s = 1] of pts) {
    const n = G(g, x, y, s);
    const t = el('g', { class: 'grass', style: `animation-duration:${2.2 + ((x * 3) % 5) * 0.3}s;animation-delay:${-((x * 7) % 9) * 0.2}s` }, n);
    el('path', { d: 'M-9,0 Q-11,-12 -6,-18 Q-5,-8 -2,0Z M-2,0 Q-1,-18 4,-26 Q5,-12 6,0Z M6,0 Q10,-10 14,-14 Q12,-6 12,0Z', fill: color }, t);
  }
}

/** A flower on a stalk. (x, y) is where it meets the ground. */
export function flower(g, x, y, color = '#ff8ac8', s = 1) {
  const n = G(g, x, y, s);
  const t = el('g', { class: 'grass', style: `animation-duration:${2.6 + ((x * 5) % 4) * 0.3}s` }, n);
  Ln(t, 'M0,0 Q-2,-12 0,-22', ZOO.leafDk, 3);
  for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; C(t, Math.cos(a) * 6, -24 + Math.sin(a) * 6, 5, color, { 'stroke-width': 1.6 }); }
  C(t, 0, -24, 3.6, '#ffd23f', NO);
  return n;
}

/**
 * A sandy path or yard floor in one-point perspective: a trapezium from the horizon
 * line to the bottom of the stage, with lighter bands that converge on (vpx, horizon).
 */
export function yard(g, horizon, vpx = 512, opts = {}) {
  const base = opts.base || ZOO.path, lt = opts.lt || ZOO.pathLt, dk = opts.dk || ZOO.pathDk;
  el('rect', { x: -30, y: horizon, width: 1084, height: 778 - horizon, fill: base }, g);
  // converging stripes
  const n = opts.stripes || 7;
  for (let i = 0; i < n; i++) {
    const t0 = (i - n / 2) / n, t1 = t0 + 0.5 / n;
    const xb0 = 512 + t0 * 2200, xb1 = 512 + t1 * 2200;
    el('path', { d: `M${vpx + t0 * 300},${horizon} L${vpx + t1 * 300},${horizon} L${xb1},778 L${xb0},778Z`, fill: lt, opacity: 0.55 }, g);
  }
  // a darker band where the ground meets the horizon, and a deeper one at the very front
  el('rect', { x: -30, y: horizon, width: 1084, height: 14, fill: dk, opacity: 0.7 }, g);
  el('rect', { x: -30, y: 700, width: 1084, height: 78, fill: dk, opacity: 0.35 }, g);
}

/** A picture signpost: a post with a round board showing one of the level's icons (no words). */
export function signpost(game, g, x, y, icon, s = 1, board = '#fff6de') {
  const n = G(g, x, y, s);
  shadow(n, 0, 2, 22, 5);
  R(n, -5, -70, 10, 72, ZOO.wood, { rx: 3 });
  C(n, 0, -96, 34, board);
  C(n, 0, -96, 28, 'none', { stroke: ZOO.woodDk, 'stroke-width': 3, class: 'ln' });
  game.icon(n, icon, 0, -96, 0.5);
  return n;
}
