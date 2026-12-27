// The people of Sunny Hill Zoo, in the game's Toy character style. Every person is
// built from the shared Toy parts (js/engine/art/toy.js), so they look like one family
// with the cast of level 1.
// Each is drawn around the base of the neck at (0, 18); the head is about 130 wide.
// Each returns { body, head } (groups you may animate further).

import { el } from '../../engine/svg.js';
import { INK } from '../../engine/art/palette.js';
import { P, C, Ln, patch } from '../../engine/art/kit.js';
import { SKIN, toyFace, toyHead, toyBody, toyArm, cheerArms } from '../../engine/art/toy.js';

export { SKIN, toyFace, toyHead, toyBody, toyArm };

/**
 * Zara the zookeeper: wide safari hat, green shirt, a whistle round her neck.
 * pose: 'wave' (one arm up, waving), 'stand' (arms down) or 'cheer'.
 */
export function zara(g, pose = 'wave') {
  const skin = SKIN.deep, shirt = '#8fbf4f', shirtDk = '#6a9a36', hat = '#e8c987', hatLt = '#f6e0a8', hatDk = '#c9a45e', hair = '#2e1f1a', band = '#e9483f';
  const body = el('g', { class: 'breathe' }, g);
  if (pose === 'cheer') cheerArms(body, shirt, skin);
  else {
    toyArm(body, 1, pose === 'wave' ? 'up' : 'down', shirt, skin, pose === 'wave');
    toyArm(body, -1, 'down', shirt, skin);
  }
  toyBody(body, shirt, shirtDk);
  P(body, 'M-30,58 h17 v15 h-17Z', shirtDk, { 'stroke-width': 2 });
  Ln(body, 'M-13,24 C-12,42 12,42 13,24', INK, 2.5);
  P(body, 'M-7,40 h14 v9 h-14Z', '#ffd23f', { 'stroke-width': 2 });        // her whistle
  const head = el('g', { class: 'bob', style: 'animation-duration:4.2s' }, g);
  for (const [x, y, r] of [[-60, -18, 19], [-68, -44, 17], [60, -18, 19], [68, -44, 17], [-50, 2, 13], [50, 2, 13]]) C(head, x, y, r, hair);
  toyHead(head, skin);
  P(head, 'M-62,-50 C-58,-96 58,-96 62,-50 C40,-70 -40,-70 -62,-50Z', hair);
  P(head, 'M-44,-78 C-40,-126 40,-126 44,-78Z', hat);
  patch(head, 'M-30,-102 C-16,-118 16,-118 30,-102 C12,-110 -12,-110 -30,-102Z', hatLt);
  P(head, 'M-45,-90 C-20,-84 20,-84 45,-90 L45,-78 C20,-72 -20,-72 -45,-78Z', band);
  P(head, 'M-94,-70 C-60,-88 60,-88 94,-70 C98,-62 92,-57 86,-59 C50,-73 -50,-73 -86,-59 C-92,-57 -98,-62 -94,-70Z', hat);
  patch(head, 'M-80,-63 C-50,-76 50,-76 80,-63 C50,-71 -50,-71 -80,-63Z', hatDk, 0.7);
  toyFace(head, { mouth: pose === 'cheer' ? 'open' : 'smile' });
  return { body, head };
}

/**
 * Dee the animal doctor: white coat, teal top, stethoscope, a dark bob.
 * pose: 'point' (one arm out), 'stand' or 'cheer'.
 */
export function dee(g, pose = 'point') {
  const skin = SKIN.tan, coat = '#ffffff', coatDk = '#d3e0ee', scrub = '#2caba4', hair = '#241d38', hairLt = '#4a4070';
  const body = el('g', { class: 'breathe' }, g);
  if (pose === 'cheer') cheerArms(body, coat, skin);
  else {
    toyArm(body, 1, pose === 'point' ? 'out' : 'down', coat, skin);
    toyArm(body, -1, 'down', coat, skin);
  }
  toyBody(body, coat, coatDk, null);
  P(body, 'M-16,18 L0,46 L16,18Z', scrub);
  Ln(body, 'M-17,22 C-26,50 -10,68 4,62', INK, 7); Ln(body, 'M-17,22 C-26,50 -10,68 4,62', '#5d6380', 3.4);
  C(body, 8, 62, 7.5, '#b9c1d6');
  P(body, 'M14,64 h17 v17 h-17Z', coatDk, { 'stroke-width': 2 });
  Ln(body, 'M20,64 V55', '#e9483f', 3.4);
  const head = el('g', { class: 'bob', style: 'animation-duration:3.9s' }, g);
  P(head, 'M-68,-40 C-80,-122 80,-122 68,-40 C76,-12 72,8 60,14 H-60 C-72,8 -76,-12 -68,-40Z', hair);
  toyHead(head, skin);
  P(head, 'M-66,-36 C-74,-114 74,-114 66,-36 C56,-62 34,-80 -8,-78 C-36,-76 -56,-62 -66,-36Z', hair);
  patch(head, 'M-44,-86 C-22,-102 22,-102 44,-88 C18,-94 -18,-94 -44,-86Z', hairLt);
  toyFace(head, { mouth: pose === 'cheer' ? 'open' : 'smile' });
  return { body, head };
}

/**
 * Gus the train driver: striped engine driver's cap, red neckerchief, blue overalls,
 * a big grey moustache. pose: 'wave', 'stand' or 'cheer'.
 */
export function gus(g, pose = 'wave') {
  const skin = SKIN.fair, shirt = '#fdf6e3', blue = '#3f6fc0', blueDk = '#2c5296', scarf = '#e9483f', grey = '#c9c9d6';
  const body = el('g', { class: 'breathe' }, g);
  if (pose === 'cheer') cheerArms(body, shirt, skin);
  else {
    toyArm(body, 1, pose === 'wave' ? 'up' : 'down', shirt, skin, pose === 'wave');
    toyArm(body, -1, 'down', shirt, skin);
  }
  toyBody(body, blue, blueDk, null);
  P(body, 'M-24,20 C-8,30 8,30 24,20 L0,50Z', scarf);
  C(body, -18, 62, 3.6, '#ffd23f', { 'stroke-width': 2 }); C(body, 18, 62, 3.6, '#ffd23f', { 'stroke-width': 2 });
  const head = el('g', { class: 'bob', style: 'animation-duration:4.4s' }, g);
  P(head, 'M-65,-36 C-68,-60 -62,-74 -54,-78 C-54,-62 -56,-48 -65,-36Z', grey);
  P(head, 'M65,-36 C68,-60 62,-74 54,-78 C54,-62 56,-48 65,-36Z', grey);
  toyHead(head, skin);
  // the cap: a soft striped crown and a short peak
  P(head, 'M-58,-74 C-62,-132 62,-132 58,-74Z', '#ffffff');
  for (const [x, top] of [[-42, -99], [-17, -114], [8, -115], [32, -103]]) patch(head, `M${x},-76 V${top} h9 V-76Z`, blue);
  Ln(head, 'M-58,-74 C-62,-132 62,-132 58,-74', INK, 3);
  P(head, 'M-62,-80 H62 C80,-78 88,-64 74,-60 C44,-70 -40,-70 -62,-66Z', blue);
  patch(head, 'M-56,-76 H58 C68,-75 74,-70 76,-66 C50,-73 -30,-73 -56,-71Z', '#6b95dd', 0.8);
  toyFace(head, { mouth: pose === 'cheer' ? 'open' : 'none' });
  if (pose !== 'cheer') P(head, 'M-20,-3 C-12,-13 -4,-11 0,-6 C4,-11 12,-13 20,-3 C12,3 4,1 0,-1 C-4,1 -12,3 -20,-3Z', grey, { 'stroke-width': 2 });
  return { body, head };
}

/**
 * Pop the popcorn seller: red and white striped shirt, a paper hat, a blue bow tie,
 * tufts of ginger hair. pose: 'serve' (one arm out), 'stand' or 'cheer'.
 */
export function pop(g, pose = 'serve') {
  const skin = SKIN.pale, white = '#ffffff', red = '#e9483f', hair = '#e0823c', bow = '#4f8fe8';
  const body = el('g', { class: 'breathe' }, g);
  if (pose === 'cheer') cheerArms(body, white, skin);
  else {
    toyArm(body, 1, pose === 'serve' ? 'out' : 'down', white, skin);
    toyArm(body, -1, 'down', white, skin);
  }
  toyBody(body, white, '#e3e3ee', null);
  for (const [x, y] of [[-30, 42], [-12, 24], [6, 24], [24, 36]]) patch(body, `M${x},${y} h8 V97 h-8Z`, red);
  Ln(body, 'M-42,98 C-48,42 -32,18 0,18 C32,18 48,42 42,98Z', INK, 3);
  P(body, 'M-16,22 L0,29 L16,22 L16,40 L0,33 L-16,40Z', bow);
  C(body, 0, 31, 4, '#2c5fb5', { 'stroke-width': 2 });
  const head = el('g', { class: 'bob', style: 'animation-duration:3.6s' }, g);
  for (const [x, y, r] of [[-62, -26, 15], [-66, -48, 12], [62, -26, 15], [66, -48, 12]]) C(head, x, y, r, hair);
  toyHead(head, skin);
  P(head, 'M-52,-76 L-40,-122 H40 L52,-76Z', white);
  patch(head, 'M22,-120 H40 L52,-78 H34Z', '#e3e3ee');
  P(head, 'M-52,-76 L-48,-92 H48 L52,-76Z', red);
  toyFace(head, { mouth: pose === 'stand' ? 'smile' : 'open' });
  Ln(head, 'M-37,-40 Q-27,-47 -17,-40 M17,-40 Q27,-47 37,-40', hair, 4.5);
  return { body, head };
}
