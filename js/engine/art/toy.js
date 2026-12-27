// The Toy character style shared by every Clue Crew level: a huge round head, dot
// eyes, rosy cheeks, a small bean body and stubby arms. Every person in every level
// is built from these parts so they all look like one family.
// A person is drawn around the base of the neck at (0, 18); the head is about 130 wide.

import { el } from '../svg.js';
import { INK } from './palette.js';
import { P, C, E, Ln, NO, patch } from './kit.js';

export const SKIN = { fair: ['#f5bc8e', '#e09a6c'], tan: ['#d99a6c', '#b97a4e'], deep: ['#9a623e', '#7a4a2c'], pale: ['#fbd3b0', '#e8a98a'] };
const BLUSH = '#ff8f85';

/** Dot eyes that blink, rosy cheeks and a small smile: the face every character shares. */
export function toyFace(g, { eyeY = -22, gap = 27, blush = true, mouth = 'smile' } = {}) {
  if (blush) {
    el('ellipse', { cx: -gap - 16, cy: eyeY + 16, rx: 11, ry: 7, fill: BLUSH, opacity: 0.65 }, g);
    el('ellipse', { cx: gap + 16, cy: eyeY + 16, rx: 11, ry: 7, fill: BLUSH, opacity: 0.65 }, g);
  }
  const eyes = el('g', { class: 'blink' }, g);
  E(eyes, -gap, eyeY, 7, 10, INK, NO); E(eyes, gap, eyeY, 7, 10, INK, NO);
  C(eyes, -gap + 2, eyeY - 4, 2.8, '#fff', NO); C(eyes, gap + 2, eyeY - 4, 2.8, '#fff', NO);
  if (mouth === 'smile') Ln(g, `M-8,${eyeY + 16} Q0,${eyeY + 25} 8,${eyeY + 16}`, INK, 3.6);
  if (mouth === 'open') {
    P(g, `M-9,${eyeY + 15} Q0,${eyeY + 19} 9,${eyeY + 15} Q6,${eyeY + 29} 0,${eyeY + 29} Q-6,${eyeY + 29} -9,${eyeY + 15}Z`, '#8a2f3a');
    patch(g, `M-4,${eyeY + 26} Q0,${eyeY + 22} 4,${eyeY + 26} Q2,${eyeY + 28.5} 0,${eyeY + 28.5} Q-2,${eyeY + 28.5} -4,${eyeY + 26}Z`, BLUSH);
  }
  return eyes;
}

/** The big round head, with its soft shade down one side. */
export function toyHead(g, skin) {
  P(g, 'M-64,-42 C-64,-106 64,-106 64,-42 C64,6 32,18 0,18 C-32,18 -64,6 -64,-42Z', skin[0]);
  patch(g, 'M62,-46 C62,4 32,17 0,17 C-10,17 -20,15 -30,11 C8,12 46,-2 50,-46Z', skin[1], 0.45);
}

/** The small bean body in three flat tones, with a collar. */
export function toyBody(g, col, colDk, collar = '#fdf6e3') {
  P(g, 'M-42,98 C-48,42 -32,18 0,18 C32,18 48,42 42,98Z', col);
  patch(g, 'M18,22 C38,30 46,50 42,98 H24 C28,62 28,40 18,22Z', colDk);
  if (collar) P(g, 'M-14,18 L0,34 L14,18Z', collar);
}

// ---------------------------------------------------------------- arms
// side: 1 = screen right, -1 = screen left.  pose: 'down' | 'up' | 'fwd' | 'out'
const ARM = {
  down: ['M34,34 C56,40 62,62 56,74 C46,76 40,62 32,52Z', 56, 78],
  up: ['M34,34 C58,24 76,6 78,-12 L64,-16 C60,0 48,12 30,18Z', 73, -20],
  fwd: ['M30,30 C52,32 68,46 70,64 L55,70 C53,58 46,50 28,48Z', 64, 70],
  out: ['M32,28 C52,24 72,28 86,38 L80,53 C66,45 50,43 32,47Z', 88, 46],
};
export function toyArm(g, side, pose, col, skin, wave = false) {
  const flip = el('g', side < 0 ? { transform: 'scale(-1 1)' } : null, g);
  const a = el('g', wave ? { style: `transform-box:fill-box;transform-origin:0% 100%;animation:sway ${side < 0 ? 1.1 : 0.95}s ease-in-out infinite` } : null, flip);
  const [d, hx, hy] = ARM[pose];
  P(a, d, col);
  C(a, hx, hy, 10.5, skin[0]);
  return a;
}

/** Both arms up and waving: the cheer pose. */
export const cheerArms = (g, col, skin) => { toyArm(g, 1, 'up', col, skin, true); toyArm(g, -1, 'up', col, skin, true); };
