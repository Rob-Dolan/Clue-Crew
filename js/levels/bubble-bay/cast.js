// The human cast of Bubble Bay, in the game's character style: toy-like, with a
// huge round head, dot eyes, rosy cheeks, a small bean body and stubby arms.
// Every person is built from the same parts so they all look like one family.
// Each is drawn around the base of the neck at (0, 18); the head is about 130 wide.

import { el } from '../../engine/svg.js';
import { INK } from '../../engine/art/palette.js';
import { P, C, E, Ln, NO, patch } from '../../engine/art/kit.js';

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

/**
 * Keeper Marina. pose: 'crank' (turning the lamp), 'wave' or 'cheer'.
 * Idle loop: a breath, a slow head bob and a blink.
 */
export function marina(g, pose = 'crank') {
  const skin = SKIN.fair, hair = '#6b3526', hairLt = '#9a563a', teal = '#2caba4', tealDk = '#1f807b', gold = '#ecbb4c';
  const body = el('g', { class: 'breathe' }, g);
  // arms sit behind the body
  const arm = el('g', pose === 'crank' ? { class: 'nod' } : { style: 'transform-box:fill-box;transform-origin:0% 100%;animation:sway 1s ease-in-out infinite' }, body);
  if (pose === 'crank') {
    P(arm, 'M30,30 C52,32 68,46 70,64 L55,70 C53,58 46,50 28,48Z', teal);
    C(arm, 64, 70, 10.5, skin[0]);
  } else {
    P(arm, 'M34,34 C58,24 76,6 78,-12 L64,-16 C60,0 48,12 30,18Z', teal);
    C(arm, 73, -20, 11, skin[0]);
  }
  if (pose === 'cheer') {
    const arm2 = el('g', { style: 'transform-box:fill-box;transform-origin:100% 100%;animation:sway 1s ease-in-out infinite reverse' }, body);
    P(arm2, 'M-34,34 C-58,24 -76,6 -78,-12 L-64,-16 C-60,0 -48,12 -30,18Z', teal);
    C(arm2, -73, -20, 11, skin[0]);
  } else {
    P(body, 'M-34,34 C-56,40 -62,62 -56,74 C-46,76 -40,62 -32,52Z', teal);
    C(body, -56, 78, 10, skin[0]);
  }
  toyBody(body, teal, tealDk);
  C(body, 0, 50, 6.5, gold);
  // head: hair bun behind, helmet of hair, keeper's cap
  const head = el('g', { class: 'bob', style: 'animation-duration:4.2s' }, g);
  C(head, 54, -92, 17, hair);
  patch(head, 'M46,-100 C52,-106 60,-106 64,-100 C58,-102 52,-102 46,-100Z', hairLt);
  toyHead(head, skin);
  P(head, 'M-66,-38 C-74,-116 74,-116 66,-38 C54,-70 22,-80 0,-72 C-22,-80 -54,-70 -66,-38Z', hair);
  patch(head, 'M-44,-84 C-22,-98 20,-98 42,-86 C18,-91 -18,-91 -44,-84Z', hairLt);
  P(head, 'M-40,-86 C-34,-120 34,-120 40,-86 C18,-95 -18,-95 -40,-86Z', tealDk);
  patch(head, 'M-26,-104 C-12,-114 12,-114 26,-104 C10,-109 -10,-109 -26,-104Z', teal);
  P(head, 'M-46,-82 C-26,-72 20,-70 42,-78 L40,-90 C18,-83 -24,-84 -42,-93Z', teal);
  C(head, 0, -103, 7.5, gold, { 'stroke-width': 2 });
  toyFace(head, { mouth: pose === 'cheer' ? 'open' : 'smile' });
  return { body, head, arm };
}

// ---------------------------------------------------------------- shared arms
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
const cheerArms = (g, col, skin) => { toyArm(g, 1, 'up', col, skin, true); toyArm(g, -1, 'up', col, skin, true); };

/** Mo the engineer. pose: 'wheel' (both hands forward and down, on the hand wheel) or 'cheer'. */
export function mo(g, pose = 'wheel') {
  const skin = SKIN.tan, shirt = '#ffb23f', shirtDk = '#e08a1c', navy = '#3d5a9a', hat = '#ffd23f', hatDk = '#e0a81e';
  const body = el('g', { class: 'breathe' }, g);
  if (pose === 'cheer') cheerArms(body, shirt, skin);
  else { toyArm(body, 1, 'fwd', shirt, skin); toyArm(body, -1, 'fwd', shirt, skin); }
  toyBody(body, shirt, shirtDk, null);
  P(body, 'M-26,50 H26 V98 H-26Z', navy);                       // overall bib
  Ln(body, 'M-20,50 L-14,22 M20,50 L14,22', INK, 9); Ln(body, 'M-20,50 L-14,22 M20,50 L14,22', navy, 5);
  C(body, -17, 56, 3.5, hat, { 'stroke-width': 2 }); C(body, 17, 56, 3.5, hat, { 'stroke-width': 2 });
  const head = el('g', { class: 'bob', style: 'animation-duration:3.8s' }, g);
  toyHead(head, skin);
  P(head, 'M-65,-40 C-66,-62 -60,-76 -52,-80 C-52,-64 -56,-50 -65,-40Z', '#3a2a22');
  P(head, 'M65,-40 C66,-62 60,-76 52,-80 C52,-64 56,-50 65,-40Z', '#3a2a22');
  P(head, 'M-58,-72 C-56,-128 56,-128 58,-72Z', hat);            // hard hat
  patch(head, 'M-40,-98 C-24,-118 24,-118 40,-98 C20,-110 -20,-110 -40,-98Z', '#ffec9a');
  P(head, 'M-8,-122 H8 V-74 H-8Z', hatDk, { 'stroke-width': 2 });
  P(head, 'M-70,-76 H70 C74,-76 74,-64 70,-64 H-70 C-74,-64 -74,-76 -70,-76Z', hatDk);
  toyFace(head, { mouth: pose === 'cheer' ? 'open' : 'none' });
  if (pose !== 'cheer') P(head, 'M-17,-3 C-10,-12 -3,-10 0,-6 C3,-10 10,-12 17,-3 C10,2 4,1 0,-1 C-4,1 -10,2 -17,-3Z', '#3a2a22', { 'stroke-width': 2 });
  return { body, head };
}

/** Otto the diver, floating. pose: 'float' (one arm out with the shears) or 'cheer'. Includes legs and fins. */
export function otto(g, pose = 'float') {
  const skin = SKIN.deep, suit = '#2c4a8a', suitDk = '#1f3566', yellow = '#ffd23f';
  const body = el('g', { class: 'breathe' }, g);
  R0(body, 16, 24, 30, 62, '#b9c1d6', 12);                        // air tank on his back
  // legs and fins
  [-1, 1].forEach(sd => {
    const leg = el('g', { transform: `scale(${sd} 1)` }, body);
    P(leg, 'M8,90 L10,120 L26,120 L26,92Z', suit);
    P(leg, 'M6,118 L-6,152 L34,150 L30,118Z', yellow);
    Ln(leg, 'M10,128 L6,146 M22,128 L24,146', '#e0a81e', 2.5);
  });
  if (pose === 'cheer') cheerArms(body, suit, skin);
  else { toyArm(body, 1, 'out', suit, skin); toyArm(body, -1, 'down', suit, skin); }
  toyBody(body, suit, suitDk, null);
  Ln(body, 'M-30,40 C-34,60 -34,80 -32,96', yellow, 6);
  const head = el('g', { class: 'bob', style: 'animation-duration:3.4s' }, g);
  Ln(head, 'M58,-30 C80,-40 76,-96 72,-118', INK, 12); Ln(head, 'M58,-30 C80,-40 76,-96 72,-118', yellow, 7);   // snorkel
  toyHead(head, skin);
  P(head, 'M-66,-30 C-76,-118 76,-118 66,-30 C60,-52 56,-60 50,-64 C20,-74 -20,-74 -50,-64 C-56,-60 -60,-52 -66,-30Z', suit);   // hood
  patch(head, 'M-44,-88 C-22,-102 20,-102 42,-90 C18,-95 -18,-95 -44,-88Z', '#4a6ab0');
  P(head, 'M-54,-46 C-54,-58 -44,-60 -30,-60 H30 C44,-60 54,-58 54,-46 V-18 C54,-4 44,-2 30,-2 H12 L0,-10 L-12,-2 H-30 C-44,-2 -54,-4 -54,-18Z', yellow);   // mask frame
  P(head, 'M-46,-44 C-46,-52 -40,-53 -30,-53 H30 C40,-53 46,-52 46,-44 V-20 C46,-11 40,-9 30,-9 H14 L0,-18 L-14,-9 H-30 C-40,-9 -46,-11 -46,-20Z', '#bfe9ff', { 'stroke-width': 2 });
  patch(head, 'M-38,-46 l14,0 l-12,22 l-8,0Z', '#ffffff', 0.7);
  toyFace(head, { eyeY: -31, gap: 25, blush: false, mouth: 'none' });
  Ln(head, 'M-8,5 Q0,13 8,5', INK, 3.6);
  return { body, head };
}

/** Nan the shopkeeper. pose: 'torch' (one arm out holding her torch) or 'cheer'. */
export function nan(g, pose = 'torch') {
  const skin = SKIN.pale, cardi = '#a070d0', cardiDk = '#7d52ac', grey = '#d3d3e0', greyDk = '#a9a9bd';
  const body = el('g', { class: 'breathe' }, g);
  if (pose === 'cheer') cheerArms(body, cardi, skin);
  else {
    const a = toyArm(body, 1, 'out', cardi, skin);
    P(a, 'M82,30 L110,24 L114,44 L86,52Z', '#ffd23f');           // her torch
    P(a, 'M108,18 L122,16 L128,46 L114,50Z', '#e0a81e');
    toyArm(body, -1, 'down', cardi, skin);
  }
  toyBody(body, cardi, cardiDk);
  Ln(body, 'M0,34 V98', cardiDk, 4);
  C(body, -18, 56, 6, '#ff8ac8');
  const head = el('g', { class: 'bob', style: 'animation-duration:4.6s' }, g);
  C(head, 0, -108, 19, grey);
  patch(head, 'M-10,-118 C-4,-124 6,-124 12,-118 C4,-120 -4,-120 -10,-118Z', '#ffffff');
  toyHead(head, skin);
  P(head, 'M-66,-36 C-76,-118 76,-118 66,-36 C58,-66 30,-84 0,-84 C-30,-84 -58,-66 -66,-36Z', grey);
  patch(head, 'M-46,-86 C-24,-102 22,-102 44,-88 C18,-94 -18,-94 -46,-86Z', '#ffffff');
  patch(head, 'M60,-52 C56,-64 46,-76 30,-82 C46,-80 60,-70 66,-36Z', greyDk);
  toyFace(head, {});
  C(head, -27, -22, 16, 'none', { class: 'ln', 'stroke-width': 3 }); C(head, 27, -22, 16, 'none', { class: 'ln', 'stroke-width': 3 });
  Ln(head, 'M-11,-24 Q0,-29 11,-24 M-43,-24 L-62,-30 M43,-24 L62,-30', INK, 3);
  return { body, head };
}

function R0(g, x, y, w, h, fillCol, rx) {
  return el('rect', { x, y, width: w, height: h, rx, fill: fillCol, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
}
