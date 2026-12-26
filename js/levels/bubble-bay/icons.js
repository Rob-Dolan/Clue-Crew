// Small pictures for Bubble Bay: creatures, food, items, badges, map icons.
// Each is drawn around (0, 0) in a box of about 100 units, with the shared outline.
// The same creature drawing is used in its room, on its sticker and (filled black)
// as its shadow on the Shadow Card, so a shadow always matches its creature.

import { INK } from '../../engine/art/palette.js';
import { P, C, E, R, Ln, NO, patch } from '../../engine/art/kit.js';

const dot = (g, x, y, r, c) => C(g, x, y, r, c, NO);
const eye = (g, x, y, r = 4) => { C(g, x, y, r, '#fff', { 'stroke-width': 2 }); dot(g, x - r * 0.15, y, r * 0.5, INK); };
// toy-style face parts shared by the three friends
const cheeks = (g, x1, x2, y) => { for (const x of [x1, x2]) fillEl(g, 'ellipse', { cx: x, cy: y, rx: 6.5, ry: 4.5, fill: '#ff8f85', opacity: 0.65 }); };
const toyEyes = (g, x1, x2, y, rx = 4.2, ry = 6) => { for (const x of [x1, x2]) { E(g, x, y, rx, ry, INK, NO); C(g, x + rx * 0.3, y - ry * 0.42, rx * 0.4, '#fff', NO); } };
function fillEl(g, tag, attrs) { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) n.setAttribute(k, attrs[k]); g.appendChild(n); return n; }
// An octopus must never be mistaken for a jellyfish: its eight arms curl and spread out
// sideways (a jelly's hang straight down), two of them wave in the air, and they have suckers.
const OCTO_ARMS = [
  'M-22,-3 C-38,-3 -49,-14 -45,-27 C-42,-35 -32,-32 -34,-24',   // waving in the air
  'M-21,7 C-35,9 -47,17 -46,29 C-45,39 -34,39 -34,31',
  'M-13,12 C-21,22 -28,33 -21,41 C-15,47 -7,42 -12,35',
  'M-4,13 C-5,24 -9,33 -4,42',
];
function octopus(g, col, dk, lt, happy) {
  for (const side of [1, -1]) {
    const arms = fillEl(g, 'g', { transform: `scale(${side} 1)` });
    const d = OCTO_ARMS.join(' ');
    Ln(arms, d, INK, 13.5);
    Ln(arms, d, dk, 8, { class: 'ln ln2' });
    for (const [x, y] of [[-44, -22], [-40, -10], [-44, 24], [-39, 14], [-23, 37], [-19, 26]]) dot(arms, x, y, 1.9, lt);
  }
  P(g, 'M-28,-2 C-32,-47 32,-47 28,-2 C28,10 17,16 0,16 C-17,16 -28,10 -28,-2Z', col);
  patch(g, 'M-20,-20 C-13,-35 4,-37 13,-33 C0,-33 -12,-29 -20,-20Z', lt);
  patch(g, 'M26,-6 C27,9 16,15 0,15 C-5,15 -10,14 -15,12 C4,12 19,5 20,-6Z', dk, 0.5);
  if (happy) cheeks(g, -20, 20, 4);
  toyEyes(g, -11, 11, -8, 4.4, 6.4);
  if (happy) Ln(g, 'M-5,5 Q0,10 5,5', INK, 2.8);
  else { Ln(g, 'M-18,-18 L-6,-14 M18,-18 L6,-14', INK, 3); Ln(g, 'M-5,8 Q0,4 5,8', INK, 2.8); }
}

export const I = {
  // ---------------- Shark Bay creatures (seen from above, facing left) ------
  hammerhead(g) {
    P(g, 'M-12,-7 L2,-29 L7,-7Z', '#6c82a3'); P(g, 'M-12,7 L2,29 L7,7Z', '#6c82a3');
    P(g, 'M-30,0 C-22,-11 8,-10 36,-2 L48,-15 L43,0 L48,15 L36,2 C8,10 -22,11 -30,0Z', '#8a9fbd');
    patch(g, 'M-26,2 C-10,9 12,8 34,3 C12,5 -10,5 -26,2Z', '#6c82a3');
    P(g, 'M-42,-26 Q-29,-25 -29,-8 L-29,8 Q-29,25 -42,26 Q-47,0 -42,-26Z', '#8a9fbd');
    dot(g, -41, -21, 2.4, INK); dot(g, -41, 21, 2.4, INK);
    P(g, 'M4,-3 L16,-9 L17,-2Z', '#6c82a3');
  },
  manta(g) {
    Ln(g, 'M24,0 Q38,4 50,-2', INK, 3.5);
    P(g, 'M-30,0 C-22,-12 -8,-36 6,-46 C9,-26 14,-10 26,0 C14,10 9,26 6,46 C-8,36 -22,12 -30,0Z', '#3a4585');
    P(g, 'M-27,-6 L-45,-12 L-36,-1Z', '#3a4585'); P(g, 'M-27,6 L-45,12 L-36,1Z', '#3a4585');
    patch(g, 'M-6,-30 Q4,-18 2,-6 Q-6,-14 -6,-30Z', '#56639f'); patch(g, 'M-6,30 Q4,18 2,6 Q-6,14 -6,30Z', '#56639f');
    patch(g, 'M-16,-6 Q-6,0 -16,6 Q-22,0 -16,-6Z', '#e9eefc');
    dot(g, -25, -5, 2, '#fff'); dot(g, -25, 5, 2, '#fff');
  },
  sawfish(g) {
    P(g, 'M-48,-3 l2.6,-6 2.6,6 2.6,-6 2.6,6 2.6,-6 2.6,6 2.6,-6 2.6,6 2.6,-6 2.6,6Z', '#ded3a0');
    P(g, 'M-48,3 l2.6,6 2.6,-6 2.6,6 2.6,-6 2.6,6 2.6,-6 2.6,6 2.6,-6 2.6,6 2.6,-6Z', '#ded3a0');
    P(g, 'M-50,-3 L-20,-4 L-20,4 L-50,3Z', '#b9ab70');
    P(g, 'M-14,-6 L0,-25 L9,-6Z', '#93874f'); P(g, 'M-14,6 L0,25 L9,6Z', '#93874f');
    P(g, 'M-22,0 C-16,-11 10,-10 36,-2 L48,-13 L43,0 L48,13 L36,2 C10,10 -16,11 -22,0Z', '#b9ab70');
    patch(g, 'M-18,2 C-4,9 14,8 34,3 C14,5 -4,5 -18,2Z', '#93874f');
    dot(g, -15, -4, 2, INK); dot(g, -15, 4, 2, INK);
  },
  'whale-shark'(g) {
    P(g, 'M-14,-12 L0,-33 L9,-10Z', '#3f5f92'); P(g, 'M-14,12 L0,33 L9,10Z', '#3f5f92');
    P(g, 'M-40,-13 Q-46,0 -40,13 C-10,20 18,10 34,3 L48,15 L43,0 L48,-15 L34,-3 C18,-10 -10,-20 -40,-13Z', '#5278b3');
    patch(g, 'M-38,6 C-10,16 16,9 32,3 C14,6 -10,11 -38,6Z', '#3f5f92');
    [[-30, -6], [-30, 5], [-19, -9], [-18, 2], [-7, -6], [-5, 6], [6, -3], [16, 3], [24, -1]].forEach(([x, y]) => dot(g, x, y, 2.3, '#fff'));
    dot(g, -39, -8, 1.8, INK); dot(g, -39, 8, 1.8, INK);
  },
  'zebra-shark'(g) {
    P(g, 'M-18,-7 Q-10,-24 2,-19 Q5,-11 0,-6Z', '#c9a258'); P(g, 'M-18,7 Q-10,24 2,19 Q5,11 0,6Z', '#c9a258');
    P(g, 'M-38,0 C-32,-10 -8,-10 8,-5 L50,-10 L50,-3 L10,5 C-8,10 -32,10 -38,0Z', '#e8c77c');
    patch(g, 'M-34,2 C-20,8 -6,8 8,4 C-6,5 -20,5 -34,2Z', '#c9a258');
    [[-28, -3], [-20, 3], [-12, -4], [-3, 2], [8, -2], [20, -3], [32, -5], [42, -6]].forEach(([x, y]) => dot(g, x, y, 2.3, '#6e4f26'));
    dot(g, -34, -4, 1.6, INK); dot(g, -34, 4, 1.6, INK);
  },

  // ---------------- Jelly Glow Room jellyfish --------------------------------
  nettle(g) {
    Ln(g, 'M-17,-10 C-27,6 -8,18 -17,32 C-21,40 -13,44 -16,49', '#e8842c', 4);
    Ln(g, 'M17,-10 C27,6 8,18 17,32 C21,40 13,44 16,49', '#e8842c', 4);
    Ln(g, 'M-6,-10 C-13,8 2,20 -6,36 C-9,42 -4,46 -6,50', '#ffd08a', 6);
    Ln(g, 'M6,-10 C13,8 -2,20 6,36 C9,42 4,46 6,50', '#ffd08a', 6);
    P(g, 'M-25,-10 C-25,-43 25,-43 25,-10 Q17,-3 8,-10 Q0,-3 -8,-10 Q-17,-3 -25,-10Z', '#f6ae46');
    patch(g, 'M-18,-24 Q-10,-36 4,-37 Q-8,-31 -13,-21Z', '#ffd79a');
    Ln(g, 'M0,-35 V-14 M-11,-31 L-14,-14 M11,-31 L14,-14', '#c56a1c', 2);
  },
  moon(g) {
    Ln(g, 'M-30,6 v7 M-22,6 v9 M-14,6 v8 M-6,6 v10 M2,6 v9 M10,6 v8 M18,6 v9 M26,6 v7', '#7fb3ee', 3);
    P(g, 'M-37,6 C-37,-25 37,-25 37,6Z', '#c4e3ff');
    patch(g, 'M-28,-4 Q-18,-16 -2,-17 Q-16,-12 -22,-2Z', '#ffffff');
    [[-10, -5], [10, -5], [0, -12], [0, 1]].forEach(([x, y]) => C(g, x, y, 4.5, 'none', { stroke: '#7a9fe0', 'stroke-width': 2.5, class: 'ln' }));
  },
  spotted(g) {
    [[-22, 32], [-11, 38], [1, 38], [12, 32]].forEach(([x, len]) => R(g, x, -2, 10, len, '#ee86b4', { rx: 5 }));
    P(g, 'M-27,2 C-29,-38 29,-38 27,2 Q0,10 -27,2Z', '#f8a8cb');
    patch(g, 'M-21,-10 Q-15,-27 0,-29 Q-12,-22 -15,-8Z', '#ffd3e6');
    [[-12, -16], [6, -22], [15, -8], [-3, -6], [-18, -3]].forEach(([x, y]) => dot(g, x, y, 3, '#fff'));
  },
  comb(g) {
    E(g, 0, 0, 20, 33, '#baf3cc');
    patch(g, 'M-12,-18 Q-6,-28 2,-29 Q-6,-22 -9,-12Z', '#e9fff0');
    Ln(g, 'M-10,-27 Q-16,0 -10,27', '#ff5d5d', 3); Ln(g, 'M-3,-31 Q-5,0 -3,31', '#ffc93c', 3);
    Ln(g, 'M3,-31 Q5,0 3,31', '#4fc3f7', 3); Ln(g, 'M10,-27 Q16,0 10,27', '#b06cf0', 3);
  },
  // a plain glowing jelly for the map icon
  jelly(g) {
    Ln(g, 'M-12,2 q-6,12 0,24 M0,2 q6,14 0,28 M12,2 q6,12 0,24', '#ffb3dc', 5);
    P(g, 'M-24,4 C-24,-32 24,-32 24,4 Q12,10 0,4 Q-12,10 -24,4Z', '#ff8ac8');
    patch(g, 'M-16,-8 Q-10,-22 2,-23 Q-8,-17 -11,-6Z', '#ffd3ec');
  },

  // ---------------- food ------------------------------------------------------
  fish(g) {
    P(g, 'M-36,0 C-22,-19 10,-19 24,-2 L39,-15 L37,0 L39,15 L24,2 C10,19 -22,19 -36,0Z', '#cdd9ea');
    patch(g, 'M-32,3 C-18,16 8,16 22,4 C6,10 -16,10 -32,3Z', '#9db1cc');
    patch(g, 'M-24,-7 Q-8,-15 10,-10 Q-8,-11 -24,-7Z', '#ffffff');
    dot(g, -22, -3, 3.2, INK);
    Ln(g, 'M-9,-9 Q-3,0 -9,9', '#7f93b0', 2.5);
  },
  seaweed(g) {
    P(g, 'M0,42 C-24,24 14,8 -8,-10 C-22,-24 -4,-36 3,-44 C13,-31 19,-18 9,-6 C1,6 26,22 0,42Z', '#44b560');
    patch(g, 'M2,36 C14,22 6,10 2,2 C8,12 20,22 2,36Z', '#2f8f4a');
    Ln(g, 'M0,36 C-8,18 10,6 0,-12 C-6,-24 0,-32 3,-39', '#27773d', 2.5);
  },
  shrimp(g) {
    Ln(g, 'M-24,-12 Q-38,-22 -44,-10 M-24,-9 Q-36,-6 -40,4', '#d95a4a', 2.5);
    P(g, 'M10,20 L-4,31 L3,18 L-8,20 L6,11Z', '#ff7d6e');
    P(g, 'M-27,-6 C-23,-29 14,-31 27,-10 C33,2 25,19 10,21 L13,10 C20,6 20,-4 12,-10 C0,-18 -14,-14 -17,-2Z', '#ffa093');
    Ln(g, 'M-5,-21 L-3,-13 M8,-20 L7,-11 M19,-12 L13,-6 M22,2 L15,3', '#d95a4a', 2.5);
    dot(g, -19, -9, 2.8, INK);
  },

  // ---------------- items -----------------------------------------------------
  'spiral-shell'(g) {
    P(g, 'M-32,14 C-36,-16 -10,-36 14,-30 C36,-24 40,2 27,17 C17,29 -22,31 -32,14Z', '#f5cba2');
    patch(g, 'M-24,-6 Q-12,-26 10,-26 Q-10,-20 -18,-2Z', '#fde6cc');
    Ln(g, 'M23,10 C29,-9 12,-23 -4,-17 C-17,-11 -15,6 -2,8 C8,9 10,-2 4,-5', '#b6774a', 3.5);
    P(g, 'M-32,14 Q-10,7 -5,22 Q-22,29 -32,14Z', '#8a5a3c');
  },
  'bent-pipe'(g) {
    Ln(g, 'M-34,20 H-4 Q20,20 20,-4 V-34', INK, 28, { 'stroke-linecap': 'butt' });
    Ln(g, 'M-34,20 H-4 Q20,20 20,-4 V-34', '#c5cedb', 22, { 'stroke-linecap': 'butt' });
    Ln(g, 'M-34,14 H-4 Q14,14 14,-4 V-34', '#eef3f9', 5, { 'stroke-linecap': 'butt' });
    R(g, -40, 4, 9, 32, '#96a3b6', { rx: 2 }); R(g, 4, -40, 32, 9, '#96a3b6', { rx: 2 });
  },
  'straight-pipe'(g) {
    Ln(g, 'M-34,0 H34', INK, 28, { 'stroke-linecap': 'butt' });
    Ln(g, 'M-34,0 H34', '#c5cedb', 22, { 'stroke-linecap': 'butt' });
    Ln(g, 'M-34,-6 H34', '#eef3f9', 5, { 'stroke-linecap': 'butt' });
    R(g, -41, -16, 9, 32, '#96a3b6', { rx: 2 }); R(g, 32, -16, 9, 32, '#96a3b6', { rx: 2 });
  },

  // ---------------- the three friends (badges, stars, cards, and in the rooms) -
  // Toy style, like the human cast: a big round head, dot eyes and rosy cheeks.
  tuck(g) {
    E(g, -6, 30, 9, 7, '#72c24e'); E(g, 28, 30, 9, 7, '#72c24e');
    P(g, 'M-26,24 C-26,-28 48,-28 48,24Z', '#3f9e58');
    patch(g, 'M-12,-4 C-2,-20 24,-20 36,-6 C22,-13 2,-13 -12,-4Z', '#6cc47c');
    patch(g, 'M-26,24 C-26,16 -24,8 -22,4 C-10,18 30,18 44,4 C46,10 48,18 48,24Z', '#2c7a44');
    C(g, 2, 4, 6, '#57b56a', { 'stroke-width': 2 }); C(g, 22, 4, 6, '#57b56a', { 'stroke-width': 2 }); C(g, 12, -10, 6, '#57b56a', { 'stroke-width': 2 });
    R(g, -30, 20, 82, 9, '#f0dc8a', { rx: 4.5 });
    C(g, -36, -2, 27, '#9be072');
    patch(g, 'M-58,8 C-50,24 -24,24 -14,10 C-24,18 -48,18 -58,8Z', '#72c24e');
    cheeks(g, -54, -18, 6);
    toyEyes(g, -47, -25, -4, 4.2, 6);
    Ln(g, 'M-41,8 Q-36,13 -31,8', INK, 2.8);
  },
  inky(g) { octopus(g, '#ff8a3c', '#e86a1c', '#ffc08a', true); },
  'inky-grey'(g) { octopus(g, '#a3a9bd', '#858ba3', '#c4c9d8', false); },
  coral(g) {
    Ln(g, 'M6,26 C10,44 -12,46 -10,34 C-9,28 -1,29 -1,35', INK, 12); Ln(g, 'M6,26 C10,44 -12,46 -10,34 C-9,28 -1,29 -1,35', '#ffb83f', 6.5, { class: 'ln ln2' });
    P(g, 'M16,2 L32,6 L20,20Z', '#ff7fa8');
    E(g, 4, 16, 15, 19, '#ffb83f');
    patch(g, 'M10,2 C18,10 18,24 10,32 C14,22 14,12 10,2Z', '#f09a2c');
    Ln(g, 'M-6,12 H4 M-7,20 H4', '#f09a2c', 2.5);
    P(g, 'M-8,-36 L-2,-48 L6,-38 L14,-46 L16,-32Z', '#ff7fa8');
    R(g, -44, -19, 30, 13, '#ffb83f', { rx: 6.5 });
    C(g, 0, -16, 24, '#ffb83f');
    patch(g, 'M-18,-28 C-12,-38 2,-39 10,-34 C0,-35 -10,-33 -18,-28Z', '#ffd98a');
    cheeks(g, -9, -9, 5.5);
    E(g, 0, -19, 4.4, 6.4, INK, NO); C(g, 1.3, -21.6, 1.8, '#fff', NO);
  },

  // ---------------- lost property ---------------------------------------------
  mitten(g) {
    P(g, 'M-18,26 V-2 C-18,-31 18,-31 18,-2 V0 C21,-9 35,-6 33,6 C31,16 23,20 18,22 V26Z', '#e9483f');
    patch(g, 'M-12,-6 Q-10,-22 2,-24 Q-6,-18 -6,-4Z', '#ff8a7c');
    R(g, -21, 24, 42, 14, '#fff6de', { rx: 5 });
    Ln(g, 'M-12,25 V37 M-3,25 V37 M6,25 V37 M15,25 V37', '#d9c9a0', 2);
  },
  teddy(g) {
    C(g, -17, -31, 9, '#b9793f'); C(g, 17, -31, 9, '#b9793f');
    E(g, -22, 10, 9, 13, '#b9793f'); E(g, 22, 10, 9, 13, '#b9793f');
    E(g, 0, 18, 21, 23, '#c98a4c');
    E(g, 0, 22, 11, 13, '#ecc590', NO);
    C(g, 0, -17, 20, '#c98a4c');
    E(g, 0, -10, 9, 7, '#ecc590');
    dot(g, -8, -21, 2.6, INK); dot(g, 8, -21, 2.6, INK); dot(g, 0, -13, 2.6, INK);
  },
  umbrella(g) {
    Ln(g, 'M0,-4 V30 Q0,40 -9,38', INK, 7); Ln(g, 'M0,-4 V30 Q0,40 -9,38', '#8a5a3c', 3);
    P(g, 'M-38,-2 C-38,-40 38,-40 38,-2 Q28,-11 19,-2 Q9,-11 0,-2 Q-9,-11 -19,-2 Q-28,-11 -38,-2Z', '#4f8fe8');
    patch(g, 'M-19,-2 Q-17,-26 0,-31 Q0,-12 0,-2 Q-9,-11 -19,-2Z', '#86b6f5');
    Ln(g, 'M0,-31 V-37', INK, 4);
  },
  hat(g) {
    E(g, 0, 12, 40, 14, '#f3d27a');
    P(g, 'M-21,10 C-21,-27 21,-27 21,10 Q0,18 -21,10Z', '#ffe59a');
    P(g, 'M-21,3 Q0,11 21,3 L21,10 Q0,18 -21,10Z', '#e9483f');
    patch(g, 'M-14,-6 Q-10,-18 0,-19 Q-8,-14 -9,-4Z', '#fff5cc');
  },

  // ---------------- little helpers for bubbles and cards ----------------------
  bowl(g) {
    P(g, 'M-38,-8 H38 C38,18 20,30 0,30 C-20,30 -38,18 -38,-8Z', '#4f8fe8');
    patch(g, 'M-34,0 C-28,20 -12,27 0,27 C-16,22 -26,12 -30,0Z', '#86b6f5');
    E(g, 0, -8, 38, 9, '#2c5fb5');
  },
  qmark(g) {
    Ln(g, 'M-12,-14 C-12,-34 16,-34 16,-14 C16,-2 0,0 0,12', INK, 12); Ln(g, 'M-12,-14 C-12,-34 16,-34 16,-14 C16,-2 0,0 0,12', '#ffc93c', 7);
    C(g, 0, 28, 6, '#ffc93c');
  },
  heart(g) { P(g, 'M0,26 C-34,2 -30,-26 -12,-26 C-4,-26 0,-18 0,-14 C0,-18 4,-26 12,-26 C30,-26 34,2 0,26Z', '#ff5d7a'); },
  cross(g) { Ln(g, 'M-26,-26 L26,26 M26,-26 L-26,26', INK, 14); Ln(g, 'M-26,-26 L26,26 M26,-26 L-26,26', '#e9483f', 8); },
  bell(g) {
    R(g, -30, 18, 60, 10, '#8a6a3c', { rx: 4 });
    P(g, 'M-26,18 C-26,-18 26,-18 26,18Z', '#ffc93c');
    patch(g, 'M-18,6 Q-14,-10 0,-12 Q-10,-6 -11,8Z', '#ffe9a0');
    R(g, -4, -26, 8, 10, '#e09a1f', { rx: 3 }); C(g, 0, -28, 5, '#e9483f');
  },
  coral_piece(g) {
    P(g, 'M-6,34 C-10,10 -30,6 -28,-16 C-18,-12 -14,-2 -10,2 C-12,-14 -8,-30 2,-38 C8,-28 6,-12 6,0 C10,-8 18,-14 28,-14 C28,4 12,10 8,34Z', '#ff7fa8');
  },
  seafan(g) {
    Ln(g, 'M0,36 V8 M0,8 L-24,-24 M0,8 L-8,-34 M0,8 L10,-34 M0,8 L26,-22 M-12,-8 L-28,-6 M12,-8 L30,-4', '#b06cf0', 6);
  },
  anemone(g) {
    Ln(g, 'M-20,10 Q-30,-14 -22,-26 M-10,8 Q-14,-18 -8,-32 M0,8 V-34 M10,8 Q14,-18 8,-32 M20,10 Q30,-14 22,-26', '#ff9a3c', 7);
    P(g, 'M-26,30 C-26,4 26,4 26,30Z', '#e9603c');
  },

  // ---------------- map icons, one per room ------------------------------------
  'room:welcome-hall'(g) {
    P(g, 'M-30,34 V-8 C-30,-44 30,-44 30,-8 V34Z', '#ffd27a');
    patch(g, 'M-22,34 V-8 C-22,-34 22,-34 22,-8 V34Z', '#7a4a8a');
    Ln(g, 'M0,-28 V34', '#ffd27a', 4);
    dot(g, -7, 6, 3.5, '#ffd27a'); dot(g, 7, 6, 3.5, '#ffd27a');
    P(g, 'M0,-52 l4,8 9,1 -7,6 2,9 -8,-5 -8,5 2,-9 -7,-6 9,-1Z', '#ffc93c', { 'stroke-width': 2 });
  },
  'room:shark-bay'(g) {
    P(g, 'M-22,14 C-12,-12 4,-32 22,-38 C16,-16 20,2 28,14Z', '#8a9fbd');
    patch(g, 'M6,-22 C6,-6 10,4 16,14 H28 C20,2 16,-16 22,-38 C14,-34 9,-28 6,-22Z', '#6c82a3');
    Ln(g, 'M-42,18 Q-31,8 -21,18 T0,18 T21,18 T42,18', '#bfe9ff', 6);
    Ln(g, 'M-36,32 Q-27,24 -18,32 T0,32 T18,32 T36,32', '#bfe9ff', 5);
  },
  'room:jelly-glow'(g) { I.jelly(g); dot(g, -34, -24, 3, '#fff'); dot(g, 34, -12, 2.5, '#fff'); dot(g, 30, -34, 2, '#fff'); },
  'room:touch-pool'(g) {
    P(g, 'M0,-38 L10,-12 L38,-10 L16,8 L24,36 L0,20 L-24,36 L-16,8 L-38,-10 L-10,-12Z', '#ff9a3c');
    [[0, -18], [0, 0], [-16, -4], [16, -4], [-10, 16], [10, 16]].forEach(([x, y]) => dot(g, x, y, 3, '#ffd79a'));
  },
  'room:reef-tunnel'(g) {
    Ln(g, 'M-38,30 V0 C-38,-50 38,-50 38,0 V30', '#e9483f', 9);
    Ln(g, 'M-27,30 V0 C-27,-36 27,-36 27,0 V30', '#ffc93c', 9);
    Ln(g, 'M-16,30 V0 C-16,-22 16,-22 16,0 V30', '#4fc3f7', 9);
    Ln(g, 'M-43,30 V0 C-43,-57 43,-57 43,0 V30', INK, 2.5); Ln(g, 'M-11,30 V0 C-11,-15 11,-15 11,0 V30', INK, 2.5);
  },
  'room:penguin-beach'(g) {
    P(g, 'M-10,34 L-22,38 L-8,28Z', '#ff9a3c'); P(g, 'M10,34 L22,38 L8,28Z', '#ff9a3c');
    P(g, 'M-22,-2 L-34,16 L-20,12Z', '#2a2f4a'); P(g, 'M22,-2 L34,16 L20,12Z', '#2a2f4a');
    E(g, 0, 2, 23, 34, '#2a2f4a');
    E(g, 0, 10, 15, 24, '#fff', NO);
    eye(g, -8, -16, 4); eye(g, 8, -16, 4);
    P(g, 'M-6,-9 L6,-9 L0,0Z', '#ff9a3c');
  },
  'room:pump-room'(g) {
    C(g, 0, 0, 30, 'none', { stroke: INK, 'stroke-width': 15, class: 'ln' });
    C(g, 0, 0, 30, 'none', { stroke: '#e9483f', 'stroke-width': 9, class: 'ln' });
    Ln(g, 'M-30,0 H30 M0,-30 V30', INK, 9); Ln(g, 'M-30,0 H30 M0,-30 V30', '#e9483f', 4);
    C(g, 0, 0, 9, '#c5cedb');
  },
  'room:fish-kitchen'(g) {
    G0(g, 4, -20, 0.62, I.fish);
    P(g, 'M-38,-2 H38 C38,24 20,34 0,34 C-20,34 -38,24 -38,-2Z', '#4f8fe8');
    patch(g, 'M-34,6 C-28,24 -12,31 0,31 C-16,26 -26,18 -30,6Z', '#86b6f5');
  },
  'room:gift-shop'(g) {
    R(g, -30, -8, 60, 42, '#49b86b', { rx: 4 });
    R(g, -34, -20, 68, 16, '#6fd38c', { rx: 4 });
    R(g, -6, -20, 12, 54, '#ffc93c');
    P(g, 'M0,-20 C-22,-44 -34,-22 0,-20 C34,-22 22,-44 0,-20Z', '#ffc93c');
  },
};

function G0(parent, x, y, s, draw) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  n.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
  parent.appendChild(n);
  draw(n);
  return n;
}
