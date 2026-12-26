// Shared drawing kit: every room and icon draws through these helpers so that
// outline weight, shading bands, shadows, water and glass look the same everywhere.

import { el } from '../svg.js';
import { INK, OUT, THIN } from './palette.js';

export const NO = { stroke: 'none' };   // flat shape without an outline

// ---- basic outlined shapes -------------------------------------------------
export const P = (g, d, fill, x) => el('path', { d, fill, ...OUT, ...x }, g);
export const C = (g, cx, cy, r, fill, x) => el('circle', { cx, cy, r, fill, ...OUT, ...x }, g);
export const E = (g, cx, cy, rx, ry, fill, x) => el('ellipse', { cx, cy, rx, ry, fill, ...OUT, ...x }, g);
export const R = (g, x, y, w, h, fill, a) => el('rect', { x, y, width: w, height: h, fill, ...OUT, ...a }, g);
/** Stroke-only line. Class "ln" keeps it unfilled in silhouette mode. */
export const Ln = (g, d, color = INK, w = 3, x) => el('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'ln', ...x }, g);
/** Positioned group. Animate an inner group, never this one. */
export const G = (parent, x = 0, y = 0, s = 1, attrs) => el('g', { transform: `translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}`, ...attrs }, parent);
/** Distant-background version of a path: thin, faded outline. */
export const Far = (g, d, fill, x) => el('path', { d, fill, ...THIN, ...x }, g);

// ---- colour maths ----------------------------------------------------------
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Mix two hex colours. t = 0 gives a, t = 1 gives b. */
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
export const lighten = (c, t = 0.25) => mix(c, '#ffffff', t);
export const darken = (c, t = 0.25) => mix(c, '#141038', t);
/** Things further back are slightly bluer and paler. depth 0 = near, 1 = far. */
export const distant = (c, depth = 0.5) => mix(c, '#5d7fc4', depth * 0.55);
/** Four flat tones of one colour: light, base, shade, deep. */
export const tones = c => [lighten(c, 0.3), c, darken(c, 0.22), darken(c, 0.42)];

// ---- cel shading -----------------------------------------------------------
/**
 * Stepped vertical bands instead of a smooth gradient.
 * colors run top to bottom across the box; no outlines.
 */
export function bandsV(g, x, y, w, h, colors) {
  const n = colors.length, step = h / n;
  colors.forEach((c, i) => el('rect', { x, y: y + i * step - (i ? 0.5 : 0), width: w, height: step + (i ? 0.5 : 0) + 0.5, fill: c }, g));
}
/** Stepped horizontal bands, left to right. Used for cylinders and columns. */
export function bandsH(g, x, y, w, h, colors, widths) {
  const total = widths ? widths.reduce((a, b) => a + b, 0) : colors.length;
  let cx = x;
  colors.forEach((c, i) => {
    const bw = w * (widths ? widths[i] : 1) / total;
    el('rect', { x: cx - 0.5, y, width: bw + 1, height: h, fill: c }, g);
    cx += bw;
  });
}
/** A flat highlight or shade patch laid on top of an outlined shape. */
export const patch = (g, d, fill, opacity = 1) => el('path', { d, fill, opacity, stroke: 'none' }, g);

// ---- shadows, glass, water -------------------------------------------------
/** Soft contact shadow: two flat ellipses, no blur. */
export function shadow(g, cx, cy, rx, ry = rx * 0.22) {
  el('ellipse', { cx, cy, rx, ry, fill: '#141038', opacity: 0.22 }, g);
  el('ellipse', { cx, cy, rx: rx * 0.7, ry: ry * 0.62, fill: '#141038', opacity: 0.24 }, g);
}
/** Glass glints: slanted light streaks across a box. */
export function glints(g, x, y, w, h, n = 2, opacity = 0.28) {
  for (let i = 0; i < n; i++) {
    const gx = x + w * (0.16 + i * 0.2), gw = w * (i ? 0.045 : 0.09);
    el('path', { d: `M${gx},${y + h * 0.06} l${gw},0 l${-w * 0.1},${h * 0.5} l${-gw},0Z`, fill: '#ffffff', opacity }, g);
  }
}
/** Deep water built from stepped bands, light at the top. */
export function water(g, x, y, w, h, top = '#3fb7e6', bottom = '#123a7a', steps = 5) {
  const cols = [];
  for (let i = 0; i < steps; i++) cols.push(mix(top, bottom, i / (steps - 1)));
  bandsV(g, x, y, w, h, cols);
}
/** Rising bubbles that loop for ever. */
export function bubbles(g, x, y, w, rise, n = 5, seed = 1) {
  for (let i = 0; i < n; i++) {
    const r = 2.5 + ((i * 7 + seed * 3) % 5);
    const bx = x + ((i * 37 + seed * 53) % 100) / 100 * w;
    const b = el('g', { class: 'rise', style: `--rise:${-rise}px;--t:${4 + ((i * 3 + seed) % 4)}s;--dl:${-((i * 1.7 + seed) % 6)}s` }, g);
    el('circle', { cx: bx, cy: y, r, fill: '#ffffff', 'fill-opacity': 0.25, stroke: '#ffffff', 'stroke-width': 1.5, 'stroke-opacity': 0.8 }, b);
  }
}

// ---- repeating textures ----------------------------------------------------
/** Register a pattern in a <defs> and return its paint reference. */
export function pattern(defs, id, w, h, draw, attrs) {
  const p = el('pattern', { id, width: w, height: h, patternUnits: 'userSpaceOnUse', ...attrs }, defs);
  draw(p);
  return `url(#${id})`;
}
/** Checker dither where two tones meet. */
export const dither = (defs, id, a, b, size = 4) => pattern(defs, id, size * 2, size * 2, p => {
  el('rect', { width: size * 2, height: size * 2, fill: a }, p);
  el('rect', { width: size, height: size, fill: b }, p);
  el('rect', { x: size, y: size, width: size, height: size, fill: b }, p);
});
export const brick = (defs, id, base, line, bw = 36, bh = 16) => pattern(defs, id, bw, bh * 2, p => {
  el('rect', { width: bw, height: bh * 2, fill: base }, p);
  el('path', { d: `M0,${bh} H${bw} M0,${bh * 2} H${bw} M${bw / 2},0 V${bh} M0,${bh} V${bh * 2}`, stroke: line, 'stroke-width': 2, fill: 'none' }, p);
});
export const planks = (defs, id, base, line, w = 28, h = 60) => pattern(defs, id, w, h, p => {
  el('rect', { width: w, height: h, fill: base }, p);
  el('path', { d: `M0,0 V${h} M0,${h * 0.6} H${w}`, stroke: line, 'stroke-width': 2, fill: 'none' }, p);
  el('path', { d: `M${w * 0.4},${h * 0.15} q3,8 0,16 M${w * 0.7},${h * 0.7} q-3,6 0,12`, stroke: line, 'stroke-width': 1.2, fill: 'none', opacity: 0.7 }, p);
});
export const rivets = (defs, id, base, dot, size = 22) => pattern(defs, id, size, size, p => {
  el('rect', { width: size, height: size, fill: base }, p);
  el('circle', { cx: size / 2, cy: size / 2, r: 2.2, fill: dot }, p);
});
