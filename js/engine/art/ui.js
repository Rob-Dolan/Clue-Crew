// Series-wide interface art: Pip the helper and the picture icons on buttons.
// Everything is drawn around (0, 0) in a box of about 100 units.

import { INK, UI } from './palette.js';
import { P, C, E, R, Ln, G, NO, patch } from './kit.js';

/** Pip: a palm-sized yellow robot submarine with a headlamp. Faces left, into the room. */
export function drawPip(g) {
  // propeller at the back
  E(g, 50, -10, 6, 13, UI.aqua); E(g, 50, 12, 6, 13, UI.aqua);
  R(g, 40, -7, 12, 14, UI.goldDark, { rx: 3 });
  // tail fin and belly fin
  P(g, 'M26,-22 L44,-36 L40,-12Z', '#ff8a3c');
  P(g, 'M-8,28 L4,42 L18,27Z', '#ff8a3c');
  // conning tower and headlamp
  R(g, -6, -46, 26, 20, '#ffd23f', { rx: 7 });
  P(g, 'M-34,-40 L-16,-48 L-12,-28 L-30,-24Z', '#8a93b0');
  P(g, 'M-38,-42 L-32,-22 L-27,-25 L-32,-41Z', '#fff7c2');
  Ln(g, 'M8,-46 V-56', INK, 3); C(g, 8, -59, 4, UI.red);
  // body with three flat tones
  E(g, 0, 0, 44, 31, '#ffd23f');
  patch(g, 'M-41,10 Q0,36 41,10 Q30,31 0,31 Q-30,31 -41,10Z', '#f0a31e');
  patch(g, 'M-34,-17 Q-6,-34 26,-22 Q-4,-27 -34,-17Z', '#ffec9a');
  Ln(g, 'M22,-26 Q30,0 22,26', '#c9851a', 2.5);
  C(g, 31, -8, 2, '#c9851a', NO); C(g, 33, 4, 2, '#c9851a', NO);
  // face window
  C(g, -12, 0, 22, '#8a93b0');
  C(g, -12, 0, 17, UI.sky);
  patch(g, 'M-24,-7 Q-18,-15 -8,-15 Q-18,-11 -21,-3Z', '#ffffff', 0.8);
  const eyes = G(g, 0, 0, 1, { class: 'pip-eyes' });
  C(eyes, -19, -1, 4.2, INK, NO); C(eyes, -6, -1, 4.2, INK, NO);
  C(eyes, -20.2, -2.4, 1.3, '#fff', NO); C(eyes, -7.2, -2.4, 1.3, '#fff', NO);
  Ln(g, 'M-18,7 Q-12,12 -6,7', INK, 2.6);
}

const icons = {
  map(g) {
    P(g, 'M-34,-22 L-12,-30 L12,-22 L34,-30 L34,22 L12,30 L-12,22 L-34,30Z', '#bfe9ff');
    patch(g, 'M-12,-30 L12,-22 L12,30 L-12,22Z', '#8fd0f2');
    Ln(g, 'M-12,-30 V22 M12,-22 V30', INK, 2.5);
    Ln(g, 'M-26,6 Q-18,-4 -4,2 T20,-6', UI.red, 4, { 'stroke-dasharray': '5 6' });
    C(g, 22, -8, 5, UI.red);
  },
  sound(g) {
    P(g, 'M-30,-10 H-16 L4,-26 V26 L-16,10 H-30Z', UI.sea);
    Ln(g, 'M14,-12 Q24,0 14,12', INK, 5); Ln(g, 'M24,-22 Q42,0 24,22', INK, 5);
  },
  speaker(g) {
    P(g, 'M-30,-10 H-16 L4,-26 V26 L-16,10 H-30Z', UI.sea);
    Ln(g, 'M14,-12 Q24,0 14,12', INK, 5); Ln(g, 'M24,-22 Q42,0 24,22', INK, 5);
  },
  note(g) {
    Ln(g, 'M-10,22 V-24 L24,-32 V14', INK, 6);
    E(g, -19, 22, 12, 9, UI.sea); E(g, 15, 14, 12, 9, UI.sea);
  },
  off(g) { Ln(g, 'M-34,34 L34,-34', '#fff', 14); Ln(g, 'M-34,34 L34,-34', UI.red, 8); },
  book(g) {
    P(g, 'M-34,-24 Q-16,-32 0,-22 Q16,-32 34,-24 V24 Q16,16 0,26 Q-16,16 -34,24Z', '#ff8a6b');
    P(g, 'M-28,-22 Q-14,-28 0,-19 V22 Q-14,13 -28,19Z', '#fffdf2'); P(g, 'M28,-22 Q14,-28 0,-19 V22 Q14,13 28,19Z', '#fffdf2');
    Ln(g, 'M-21,-12 H-8 M-21,-3 H-8 M8,-12 H21', '#b9b0d6', 3);
    P(g, 'M12,-2 l4,7 8,1 -6,5 2,8 -8,-4 -7,4 2,-8 -6,-5 8,-1Z', UI.gold, { 'stroke-width': 2 });
  },
  x(g) { Ln(g, 'M-14,-14 L14,14 M14,-14 L-14,14', '#fff', 9); },
  up(g) { P(g, 'M0,-20 L26,14 H-26Z', UI.gold); },
  down(g) { P(g, 'M0,20 L26,-14 H-26Z', UI.gold); },
  play(g) { P(g, 'M-16,-24 L26,0 L-16,24Z', '#fff'); },
  next(g) { P(g, 'M-14,-22 L20,0 L-14,22Z', UI.gold); },
  star(g) { P(g, 'M0,-30 l9,19 21,3 -15,14 4,21 -19,-10 -19,10 4,-21 -15,-14 21,-3Z', UI.gold); },
  again(g) {
    Ln(g, 'M22,-8 A24,24 0 1 0 22,10', '#fff', 8);
    P(g, 'M12,-22 L32,-10 L14,2Z', '#fff', NO);
  },
  check(g) { Ln(g, 'M-22,2 L-6,18 L24,-18', '#fff', 10); },
};

export function uiIcon(parent, name, x = 0, y = 0, s = 1, attrs) {
  const g = G(parent, x, y, s, attrs);
  icons[name](g);
  return g;
}

/** A sparkle star for hints and finds. */
export function sparkleStar(g, r = 12, fill = '#fff7b0') {
  return P(g, `M0,${-r} Q${r * 0.18},${-r * 0.18} ${r},0 Q${r * 0.18},${r * 0.18} 0,${r} Q${-r * 0.18},${r * 0.18} ${-r},0 Q${-r * 0.18},${-r * 0.18} 0,${-r}Z`, fill, { 'stroke-width': 2, stroke: UI.goldDark });
}
