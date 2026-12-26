// Shark Bay: five big creatures with numbered tags. Two of them match the first and last shadows on the card.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, mix, lighten, darken, shadow, glints, water, bubbles, dither } from '../../../engine/art/kit.js';
import { T } from '../text.js';

const ID = 'shark-bay';
const H = T.hints[ID];

// Each creature glides back and forth along its own lane behind the glass.
//   num   tag number           y      lane height on the stage
//   a, b  ends of the lane (x) s      size of the drawing        haze  how far away (0 near, bluer when far)
//   t     seconds per lap      p      where in the lap it starts tag   where the tag sits on a fin (drawing units)
//   lit   size when it comes up to the glass                     box   tap area around its middle (travels with it)
const SWIM = {
  'whale-shark': { num: 1, layer: 'far', y: 176, a: 236, b: 566, s: 1.9, haze: 0.4, t: 112, p: 0.33, tag: [-1, -21], lit: 3.3, box: [-135, -68, 270, 136] },
  sawfish: { num: 3, layer: 'mid', y: 324, a: 236, b: 792, s: 1.75, haze: 0.2, t: 104, p: 0.08, tag: [-1, -15], lit: 3.3, box: [-131, -54, 262, 108] },
  hammerhead: { num: 6, layer: 'near', y: 258, a: 300, b: 760, s: 2.6, haze: 0, t: 88, p: 0.7, tag: [0, -17], lit: 3.4, box: [-168, -80, 336, 160] },
  manta: { num: 8, layer: 'near', y: 396, a: 286, b: 600, s: 2.25, haze: 0, t: 92, p: 0.26, tag: [1, -29], lit: 2.9, box: [-148, -104, 296, 208] },
  'zebra-shark': { num: 5, layer: 'near', y: 472, a: 330, b: 660, s: 2.3, haze: 0, t: 100, p: 0.86, tag: [-7, -15], lit: 3.3, box: [-146, -61, 292, 122] },
};

// Pip's headlamp on the creature that has come up to the glass (only while it is there).
let spot = null;
const lights = () => [
  { x: 512, y: 616, rx: 520, ry: 90, a: 0.7 },    // amber strip lights along the carpet
  { x: 512, y: 322, rx: 440, ry: 250, a: 0.42 },  // glow of the big window
  ...(spot ? [spot] : []),
];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#1f4f8f',

  lights,

  objects: [
    ...Object.entries(SWIM).map(([id, c]) => ({
      id, box: c.box, label: T.names[id], num: c.num,
      // The creature comes up to the glass and Pip's headlamp lights it.
      tap: async g => {
        await g.react(id, 'pop', 450);
        await g.sticker('sticker-' + id);
        g.react(id + '-back');          // it eases back into the deep; nobody has to wait for that
      },
    })),
    { id: 'fish-school', label: 'little fish', box: [782, 104, 144, 106], fun: true, sound: 'twinkle', tap: g => g.react('fish-school', 'shake') },
    { id: 'cushion', label: 'bench cushion', box: [96, 558, 204, 78], fun: true, sound: 'boing', tap: g => g.react('cushion', 'pop') },
    { id: 'crab', label: 'crab', box: [780, 430, 96, 84], fun: true, sound: 'squeak', tap: g => g.react('crab') },
  ],

  // Tapping bare glass sends out rings.
  bgSound: 'splash',
  bgTap: (g, pt) => { if (pt.y > 100 && pt.y < 560) g.rings(pt, '#bfe9ff'); },

  hint(s) {
    const has = id => s.notebook.includes(id);
    if (s.rescued.includes('tuck')) return null;
    if (!has('shadow-card')) return { id: 'noCard', nudge: H.noCard[0], clear: H.noCard[1], sparkle: 'map' };
    if (!has('sticker-hammerhead') || !has('sticker-manta')) return { id: 'find', nudge: H.find[0], clear: H.find[1], sparkle: 'notebook' };
    return null;
  },

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (512, 330). The far end of the gallery
// is the curved window: x 112 to 912, y 88 to 566 at its corners.
// ============================================================================

const K = {
  w1: '#4cb5e3', w8: '#0e2b6c',                              // water, top and bottom (stepped between)
  farA: '#4298d0', farB: '#2e78b8',                          // far rock arches, fading into blue
  rock: '#1f5a9f', rockLt: '#3074b8',                        // middle rocks
  near: '#1b3573', nearLt: '#2c5196',                        // near rocks
  sand: '#2e62a2', sandLt: '#4a82bd',
  kelp: '#1f8f7a', kelpLt: '#33b38c',
  coral: '#f0648f', orange: '#ff8a3c',
  wall: '#2a2463', wallLt: '#3b3789', wallDk: '#1c1848',
  ceil: '#16133b', frame: '#100f2c', frameLt: '#5262a6',
  carpet: '#5a2c74', carpetLt: '#70408c', carpetDk: '#421f5b',
  amber: '#ffb637', amberLt: '#ffe9a6',
  steel: '#3c4777', steelLt: '#8797cc',
  bench: '#1d1946', benchLt: '#353070',
  cushion: '#e4525b', crab: '#ff6f4a', fish: '#ffd23f', tag: '#ffe84a',
  paper: '#fdf6e3',
};

const VP = { x: 512, y: 330 };
const hex6 = c => (c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c);

function art(game, layer) {
  spot = null;
  // five depth layers that drift against each other
  const far = game.depth('far-water', 1.5);
  const mid = game.depth('middle-water', 3);
  const near = game.depth('near-water', 5);
  const hall = game.depth('gallery', 8);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, hall);
  const anims = [];
  const loop = (node, frames, opts) => {
    if (!node.animate) return null;
    const a = node.animate(frames, { iterations: Infinity, ...opts });
    anims.push(a);
    return a;
  };

  // The existing creature drawings, unchanged in shape: far ones are tinted bluer,
  // and the outline is thinned so it stays near the one outline weight at this size.
  const dress = (pic, haze, k) => pic.querySelectorAll('*').forEach(n => {
    const f = n.getAttribute('fill'), s = n.getAttribute('stroke');
    if (haze && f && f[0] === '#') n.setAttribute('fill', mix(hex6(f), '#3f93d2', haze));
    if (s && s[0] === '#') {
      if (haze) n.setAttribute('stroke', mix(hex6(s), '#1f5aa6', haze * 1.1));
      if (!n.classList.contains('ln')) n.setAttribute('stroke-width', (+n.getAttribute('stroke-width') || 3) * k);
    }
  });

  // ---------------------------------------------------------------- far water
  // deep water in stepped bands, shafts of light, rock arches fading into blue
  water(far, -40, 40, 1104, 600, K.w1, K.w8, 8);
  [[236, 70], [430, 46], [652, 84], [846, 52]].forEach(([x, w], i) => {
    el('path', { d: `M${x},40 h${w} L${x - 96 + w * 1.6},500 h${-w * 1.6}Z`, fill: '#c9f0ff', 'fill-opacity': 0.24, class: 'shimmer', style: `--dl:${-i * 0.9}s` }, far);
  });
  el('path', { d: 'M150,640 L168,384 C178,304 250,264 330,270 C420,278 470,330 482,424 L492,640Z M240,640 L246,446 C250,384 300,352 340,358 C390,364 404,412 408,640Z', fill: K.farA, 'fill-rule': 'evenodd' }, far);
  el('path', { d: 'M624,640 L640,424 C650,382 690,374 700,412 L712,470 C730,432 770,432 780,472 L800,640Z', fill: K.farA }, far);
  el('path', { d: 'M560,640 L580,334 C600,244 700,202 790,222 C880,242 930,302 940,402 L950,640Z M660,640 L668,424 C676,342 740,312 790,322 C840,332 860,382 862,640Z', fill: K.farB, 'fill-rule': 'evenodd' }, far);
  el('path', { d: 'M-40,640 V300 C0,280 60,290 90,340 L130,424 L150,640Z', fill: K.farB }, far);
  patch(far, 'M590,330 C612,250 700,214 782,230 C700,232 630,268 608,340Z', lighten(K.farB, 0.16));
  // a few tiny fish, far away
  [[300, 420, 30, 12], [330, 436, 30, 12], [742, 300, -34, 15], [700, 372, -26, 13], [470, 250, 24, 17]].forEach(([x, y, sx, t], i) => {
    const f = el('g', { class: 'swim', style: `--sx:${sx}px;--sy:-5px;--t:${t}s;--dl:${-i * 2.3}s` }, far);
    el('path', { d: `M${x},${y} q7,-5 14,0 l5,-4 v8 l-5,-4 q-7,5 -14,0Z`, fill: '#1f5fa8' }, f);
  });
  const shoal = el('g', { class: 'swim', style: '--sx:46px;--sy:6px;--t:26s' }, far);
  el('path', { d: [[520, 150], [540, 142], [546, 160], [566, 150], [562, 134], [588, 144], [584, 162], [606, 154]].map(([x, y]) => `M${x},${y} q5,-4 10,0 l4,-3 v6 l-4,-3 q-5,4 -10,0Z`).join(' '), fill: '#2a6fb4' }, shoal);
  const farSwim = el('g', null, far);

  // ------------------------------------------------------------- middle water
  P(mid, 'M-40,640 V360 C-10,330 40,330 70,362 C100,300 180,272 250,292 C330,314 366,382 372,472 L384,640Z M96,640 L104,474 C110,412 160,386 210,394 C262,402 280,452 284,640Z', K.rock, { 'fill-rule': 'evenodd', 'stroke-width': 2, 'stroke-opacity': 0.5 });
  patch(mid, 'M78,360 C108,306 180,280 248,298 C190,296 128,322 100,372Z', K.rockLt);
  patch(mid, 'M300,640 L296,470 C292,410 262,360 220,340 C290,340 352,392 360,474 L372,640Z', darken(K.rock, 0.2), 0.8);
  P(mid, 'M690,640 L712,474 C722,424 770,404 800,434 C830,384 900,374 940,414 C980,394 1030,404 1064,434 V640Z', K.rock, { 'stroke-width': 2, 'stroke-opacity': 0.5 });
  patch(mid, 'M718,470 C730,430 770,412 798,440 C772,430 742,444 730,480Z M806,436 C836,392 900,382 936,418 C900,400 846,408 818,446Z', K.rockLt);
  Ln(mid, 'M132,318 l-10,22 l12,14 M196,300 l6,20 M318,360 l-12,20 l8,22 M54,372 l-8,26 M760,426 l-8,22 M868,400 l10,18 l-6,16 M990,416 l-8,20', darken(K.rock, 0.3), 2.5, { opacity: 0.7 });
  // weed hanging under the arch, and tall kelp swaying on the bottom
  [[150, 398, 34], [186, 394, 46], [232, 400, 30]].forEach(([x, y, h], i) => {
    const w = el('g', { class: 'sway', style: `animation-duration:${5 + i}s;animation-delay:${-i * 1.4}s;transform-box:fill-box` }, mid);
    el('path', { d: `M${x - 5},${y} q-3,${h * 0.6} 4,${h} q8,${-h * 0.4} 5,${-h}Z`, fill: i % 2 ? K.kelpLt : K.kelp }, w);
  });
  [[430, 548, 150, 0], [452, 552, 104, 1], [612, 550, 128, 0], [636, 552, 84, 1], [694, 548, 160, 0]].forEach(([x, y, h, lt], i) => {
    const blade = el('g', { class: 'grass', style: `animation-delay:${-i * 1.3}s;animation-duration:${6 + i % 3}s` }, mid);
    el('path', { d: `M${x - 7},${y} q-12,${-h / 2} 4,${-h} q14,${h / 2} 9,${h}Z`, fill: lt ? K.kelpLt : K.kelp }, blade);
  });
  const midSwim = el('g', null, mid);

  // --------------------------------------------------------------- near water
  // sandy bottom and the nearest rocks, with coral, a sea fan and a starfish
  el('path', { d: 'M-40,640 V540 C90,522 200,530 330,538 C470,547 600,545 720,533 C840,522 960,524 1064,530 V640Z', fill: K.sand }, near);
  patch(near, 'M-40,540 C90,522 200,530 330,538 C470,547 600,545 720,533 C600,552 470,555 330,547 C200,539 90,532 -40,550Z', K.sandLt);
  Ln(near, 'M352,556 q10,-5 20,0 M520,560 q12,-5 24,0 M596,554 q8,-4 16,0 M438,566 q9,-4 18,0', K.sandLt, 3, { opacity: 0.8 });
  P(near, 'M-40,640 V396 C-6,380 44,388 66,424 C104,420 140,446 156,486 C190,494 220,516 232,552 L240,640Z', K.near, { 'stroke-width': 2, 'stroke-opacity': 0.6 });
  patch(near, 'M70,430 C104,426 136,450 150,490 C128,462 100,446 72,446Z M160,492 C188,498 216,520 226,552 C206,526 184,512 160,508Z', K.nearLt);
  P(near, 'M716,640 L730,566 C742,530 776,512 800,518 C812,494 846,486 872,496 C900,470 950,468 980,490 C1010,484 1044,492 1064,506 V640Z', K.near, { 'stroke-width': 2, 'stroke-opacity': 0.6 });
  patch(near, 'M736,566 C748,536 778,520 800,526 C778,530 758,546 748,572Z M806,520 C818,500 846,494 870,502 C846,502 826,510 816,526Z M878,498 C904,478 948,476 976,496 C946,488 910,490 886,506Z', K.nearLt);
  Ln(near, 'M20,420 l-8,24 l10,16 M112,452 l-6,22 M190,520 l-8,18 M760,540 l-8,22 M846,508 l8,16 M930,494 l-10,20 l8,14 M1010,504 l-6,18', darken(K.near, 0.3), 2.5, { opacity: 0.8 });
  el('path', { d: [[96, 470], [108, 500], [128, 520], [784, 556], [900, 520], [914, 540], [962, 516]].map(([x, y]) => `M${x},${y} a4,3.4 0 1 0 0.1,0Z`).join(' '), fill: K.nearLt, stroke: INK, 'stroke-width': 1.5, 'stroke-opacity': 0.5 }, near);
  // light rippling on the bottom
  [[300, 546, 40], [408, 552, 56], [560, 550, 44], [668, 542, 36], [118, 440, 30], [896, 486, 34]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-6 ${w / 2},0 t${w / 2},0`, stroke: '#bff3ff', 'stroke-width': 3.5, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.8}s` }, near);
  });
  const coralAt = (x, y, s, col) => {
    const g = G(near, x, y, s);
    P(g, 'M-5,0 C-8,-16 -24,-20 -22,-38 C-14,-34 -11,-26 -8,-22 C-10,-36 -6,-50 2,-58 C8,-48 6,-34 5,-22 C9,-30 16,-36 25,-36 C25,-20 10,-14 7,0Z', col, { 'stroke-width': 2 });
    patch(g, 'M-1,-52 C-6,-40 -5,-28 -3,-20 C-1,-32 1,-42 -1,-52Z', lighten(col, 0.35));
  };
  coralAt(140, 452, 0.9, K.coral);
  coralAt(196, 502, 0.66, K.orange);
  coralAt(942, 474, 0.8, K.coral);
  const fan = el('g', { class: 'grass', style: 'animation-duration:7s' }, near);
  Ln(fan, 'M768,516 V490 M768,494 L746,466 M768,494 L760,456 M768,494 L778,458 M768,494 L792,470 M756,478 L744,480 M780,478 L794,484', '#b98cf0', 4.5);
  // an anemone beside the crab, a yellow sponge and a starfish
  const anem = G(near, 890, 492, 0.85);
  [[-13, -20, -8], [-5, -27, -3], [5, -27, 3], [13, -20, 8]].forEach(([x, y, c], i) => {
    const t = el('g', { class: 'grass', style: `animation-duration:${3.6 + i * 0.5}s;animation-delay:${-i}s` }, anem);
    Ln(t, `M${c},0 Q${x * 0.9},${y * 0.5} ${x},${y}`, INK, 8); Ln(t, `M${c},0 Q${x * 0.9},${y * 0.5} ${x},${y}`, '#ffb24f', 4.5);
  });
  P(anem, 'M-15,6 C-15,-8 15,-8 15,6Z', K.coral, { 'stroke-width': 2.5 });
  const sponge = G(near, 96, 420);
  P(sponge, 'M-14,6 C-18,-12 -12,-24 -4,-22 C-2,-32 12,-32 12,-20 C22,-20 22,-4 16,6Z', K.fish, { 'stroke-width': 2 });
  el('path', { d: 'M-6,-12 a3,3 0 1 0 0.1,0Z M6,-18 a3,3 0 1 0 0.1,0Z M8,-6 a2.4,2.4 0 1 0 0.1,0Z', fill: '#c9962a' }, sponge);
  const star = G(near, 468, 556, 0.34);
  P(star, 'M0,-38 L10,-12 L38,-10 L16,8 L24,36 L0,20 L-24,36 L-16,8 L-38,-10 L-10,-12Z', K.orange, { 'stroke-width': 5 });
  P(near, 'M608,560 q8,-14 20,-8 q10,6 6,14Z', K.paper, { 'stroke-width': 2 });   // a shell
  bubbles(near, 150, 540, 560, 400, 6, 3);
  bubbles(near, 760, 500, 130, 360, 3, 8);

  // the crab on its rock (toy style: round, dot eyes, rosy cheeks)
  const crabAt = G(near, 828, 477);
  shadow(crabAt, 0, 19, 30, 6);
  const crabHop = el('g', null, crabAt);
  const crab = el('g', null, crabHop);
  loop(crab, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-3px)' }], { duration: 1500, direction: 'alternate', easing: 'ease-in-out' });
  const legs = 'M-17,9 l-13,8 M-21,3 l-15,4 M-21,-3 l-13,-2 M17,9 l13,8 M21,3 l15,4';
  Ln(crab, legs, INK, 7); Ln(crab, legs, K.crab, 3);
  Ln(crab, 'M-19,-6 L-32,-15', INK, 8); Ln(crab, 'M-19,-6 L-32,-15', K.crab, 4);
  P(crab, 'M-32,-12 C-44,-14 -46,-28 -36,-34 L-35,-25 L-26,-31 C-20,-24 -24,-14 -32,-12Z', K.crab, { 'stroke-width': 2.5 });
  const claw = el('g', { style: 'transform-box:fill-box;transform-origin:0% 100%' }, crab);
  Ln(claw, 'M19,-6 L33,-17', INK, 8); Ln(claw, 'M19,-6 L33,-17', K.crab, 4);
  P(claw, 'M33,-14 C45,-16 49,-31 39,-38 L37,-28 L28,-34 C22,-26 25,-16 33,-14Z', K.crab, { 'stroke-width': 2.5 });
  E(crab, 0, 0, 25, 19, K.crab);
  patch(crab, 'M-17,-8 C-10,-17 6,-18 14,-13 C2,-14 -9,-12 -17,-8Z', lighten(K.crab, 0.4));
  patch(crab, 'M-22,6 C-12,17 12,17 22,6 C12,12 -12,12 -22,6Z', darken(K.crab, 0.25), 0.7);
  el('ellipse', { cx: -15, cy: 5, rx: 5, ry: 3.5, fill: '#ffc2b0', opacity: 0.85 }, crab);
  el('ellipse', { cx: 15, cy: 5, rx: 5, ry: 3.5, fill: '#ffc2b0', opacity: 0.85 }, crab);
  const crabEyes = el('g', { class: 'blink', style: 'animation-delay:-1.7s' }, crab);
  E(crabEyes, -8, -3, 3.6, 5.2, INK, NO); E(crabEyes, 8, -3, 3.6, 5.2, INK, NO);
  el('path', { d: 'M-7.6,-5.4 a1.5,1.5 0 1 0 0.1,0Z M8.4,-5.4 a1.5,1.5 0 1 0 0.1,0Z', fill: '#fff' }, crabEyes);
  Ln(crab, 'M-4,7 Q0,11 4,7', INK, 2.5);

  // the school of little fish
  const schoolSwim = el('g', { class: 'swim', style: '--sx:-22px;--sy:8px;--t:10s' }, near);
  const school = [[-46, -8], [-30, 10], [-26, -24], [-10, -4], [-8, 20], [6, -22], [12, 4], [26, -12], [28, 18], [44, 2], [-50, 16], [48, -20]].map(([dx, dy], i) => {
    const f = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, schoolSwim);
    const x = 842 + dx, y = 158 + dy;
    el('path', { d: `M${x - 11},${y} q9,-8 17,0 l7,-6 v12 l-7,-6 q-8,8 -17,0Z M${x - 6.5},${y - 1.6} a1.3,1.3 0 1 0 0.1,0Z`, fill: i % 4 === 1 ? K.orange : K.fish, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, f);
    return f;
  });

  const nearSwim = el('g', null, near);
  const litLayer = el('g', null, near);

  // the five big creatures, each gliding along its lane with a bright tag on a fin
  const turn = [
    { transform: 'scale(1,1)', offset: 0 }, { transform: 'scale(1,1)', offset: 0.48, easing: 'ease-in-out' },
    { transform: 'scale(-1,1)', offset: 0.5 }, { transform: 'scale(-1,1)', offset: 0.98, easing: 'ease-in-out' },
    { transform: 'scale(1,1)', offset: 1 },
  ];
  const swimmers = {}, hitParent = {};
  const hosts = { far: farSwim, mid: midSwim, near: nearSwim };
  Object.entries(SWIM).forEach(([id, c], i) => {
    const half = (c.b - c.a) / 2;
    const travel = el('g', null, G(hosts[c.layer], (c.a + c.b) / 2, c.y));
    const body = el('g', null, travel);
    const flip = el('g', null, body);
    const k = (c.haze ? 3.4 : 4.6) / (3 * c.s);
    dress(game.icon(flip, id, 0, 0, c.s), c.haze, k);
    const small = c.haze ? 0.85 : 1;
    const tagTurn = el('g', null, G(flip, c.tag[0] * c.s, c.tag[1] * c.s, small));
    // bright, but deliberately too small to read from here: tap to bring it up to the glass
    el('rect', { x: -5, y: -3.8, width: 10, height: 7.6, rx: 2.2, fill: K.tag, stroke: INK, 'stroke-width': 1.5 }, tagTurn);
    // from a distance the tag is too small to read: just a mark. The number shows when the creature comes to the glass.
    el('path', { d: 'M-1.7,-0.6 h3.4 M-1.7,1 h2.2', stroke: INK, 'stroke-width': 0.8, 'stroke-linecap': 'round', fill: 'none' }, tagTurn);
    const opts = { duration: c.t * 1000, delay: -c.p * c.t * 1000 };
    loop(travel, [
      { transform: `translateX(${half}px)`, offset: 0, easing: 'ease-in-out' }, { transform: `translateX(${-half}px)`, offset: 0.48 },
      { transform: `translateX(${-half}px)`, offset: 0.5, easing: 'ease-in-out' }, { transform: `translateX(${half}px)`, offset: 0.98 },
      { transform: `translateX(${half}px)`, offset: 1 },
    ], opts);
    const flipAnim = loop(flip, turn, opts);
    loop(tagTurn, turn, opts);                 // keeps the number the right way round
    loop(body, [{ transform: 'translateY(-5px)' }, { transform: 'translateY(5px)' }], { duration: 3800 + i * 700, direction: 'alternate', easing: 'ease-in-out' });
    swimmers[id] = { ...c, id, body, flipAnim, k };
    hitParent[id] = travel;
  });
  // which way a creature is heading: 1 = left (as drawn), -1 = right
  const facing = c => {
    const p = c.flipAnim?.effect?.getComputedTiming().progress ?? 0;
    return p > 0.49 && p < 0.99 ? -1 : 1;
  };

  // ------------------------------------------------------------------ gallery
  // the glass: streaks of reflection, and the shade of the window head
  const glass = el('g', null, hall);
  glints(glass, 150, 104, 720, 430, 3, 0.1);
  el('path', { d: 'M112,88 Q512,124 912,88 V132 Q512,160 112,132Z', fill: '#0b1d55', opacity: 0.22 }, glass);

  const hy = x => { const t = (x - 112) / 800; return 88 + 72 * t * (1 - t); };       // window head at x
  const sy = x => { const t = (x - 112) / 800; return 566 - 60 * t * (1 - t); };      // window sill at x
  const tex = {
    wallA: dither(defs, 'sb-dither-a', K.wall, K.wallLt, 4),
    wallB: dither(defs, 'sb-dither-b', K.wall, K.wallDk, 4),
  };
  // everything that is not window, so no gap can show between the surfaces
  el('path', { d: 'M-40,-20 H1064 V790 H-40Z M112,88 Q512,124 912,88 V566 Q512,536 112,566Z', fill: K.frame, 'fill-rule': 'evenodd' }, hall);

  // ceiling, with beams running to the vanishing point and round lamps (dark in the power cut)
  el('path', { d: 'M-40,-20 H1064 V-4 L912,88 Q512,124 112,88 L-40,-4Z', fill: K.ceil }, hall);
  patch(hall, 'M112,88 Q512,124 912,88 L966,56 Q512,92 58,56Z', '#232061');
  const beam = x => `M${x},${hy(x)} L${(VP.x + (x - VP.x) * (-20 - VP.y) / (hy(x) - VP.y)).toFixed(1)},-20`;
  Ln(hall, [212, 362, 512, 662, 812].map(beam).join(' '), '#2c2870', 6);
  const lampsOff = el('g', null, hall), lampsOn = el('g', null, hall);
  [[262, 50, 26], [512, 62, 22], [762, 50, 26], [146, 26, 30], [878, 26, 30]].forEach(([x, y, r]) => {
    el('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.3, fill: '#343078', stroke: INK, 'stroke-width': 2 }, lampsOff);
    el('ellipse', { cx: x, cy: y + 4, rx: r * 2.2, ry: r * 0.9, fill: '#fff3c0', opacity: 0.16 }, lampsOn);
    el('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.3, fill: '#fff6d0', stroke: INK, 'stroke-width': 2 }, lampsOn);
  });

  // side walls of the viewing gallery: three flat tones, lighter towards the glow of the tank
  const wallAt = m => {                       // m = 1 left wall, -1 right wall (mirrored about x = 512)
    const g = el('g', m < 0 ? { transform: 'translate(1024 0) scale(-1 1)' } : null, hall);
    el('path', { d: 'M-40,-4 L112,88 V566 L-40,656Z', fill: K.wall }, g);
    el('path', { d: 'M112,88 V566 L66,593 V60Z', fill: K.wallLt }, g);
    el('path', { d: 'M72,64 V590 L60,597 V57Z', fill: tex.wallA }, g);
    el('path', { d: 'M-40,-4 L14,29 V624 L-40,656Z', fill: K.wallDk }, g);
    el('path', { d: 'M14,29 V624 L26,617 V36Z', fill: tex.wallB }, g);
    Ln(g, 'M112,476 L-40,532 M112,484 L-40,543', K.wallDk, 3);                      // dado rail
    Ln(g, 'M40,45 V521 M88,74 V493', K.wallDk, 2, { opacity: 0.7 });                 // panel joins
    patch(g, 'M112,484 L-40,543 V656 L112,566Z', K.wallDk, 0.45);
    Ln(g, 'M108,102 L-40,14', INK, 8); Ln(g, 'M108,102 L-40,14', K.steel, 4);                // pipe under the ceiling
    Ln(g, 'M84,84 v10 M36,55 v10', INK, 5);
    // amber strip light along the foot of the wall, and its glow up the wall
    patch(g, 'M112,566 L-40,656 V606 L112,540Z', K.amber, 0.13);
    el('path', { d: 'M108,566 L-40,654', stroke: K.amber, 'stroke-width': 13, opacity: 0.25, class: 'flicker' }, g);
    Ln(g, 'M108,565 L-40,653', INK, 8, { 'stroke-linecap': 'butt' });
    Ln(g, 'M106,566 L-40,652.5', K.amberLt, 4, { 'stroke-linecap': 'butt', 'stroke-dasharray': '20 9' });
    return g;
  };
  const wallL = wallAt(1), wallR = wallAt(-1);
  // picture signs (no words): the shark poster and the way back to the hall on the left ...
  P(wallL, 'M26,167 L92,189 V317 L26,315Z', K.paper);
  el('path', { d: 'M33,178 L85,196 V286 L33,282Z', fill: '#2f6fb0' }, wallL);
  game.icon(wallL, 'room:shark-bay', 59, 240, 1, { transform: 'translate(59 240) skewY(11) scale(0.52)' });
  Ln(wallL, 'M40,296 L78,299 M46,305 L72,307', '#b9b0d6', 3.5);
  P(wallL, 'M30,381 L96,372 V444 L30,462Z', '#3b8f6a', { 'stroke-width': 2.5 });
  game.icon(wallL, 'room:welcome-hall', 52, 420, 1, { transform: 'translate(50 420) skewY(-9) scale(0.36)' });
  P(wallL, 'M68,410 l12,-2 v-7 l12,8 l-12,12 v-7 l-12,2Z', K.paper, { 'stroke-width': 2 });
  // ... and "no flash" and a fire extinguisher on the right
  P(wallR, 'M34,206 L88,222 V296 L34,291Z', K.paper);
  const cam = el('g', { transform: 'translate(61 254) skewY(11)' }, wallR);
  R(cam, -15, -9, 30, 20, '#5d6380', { rx: 3, 'stroke-width': 2 }); C(cam, 0, 1, 6, '#bfe9ff', { 'stroke-width': 2 });
  P(cam, 'M-11,-9 v-5 h9 v5Z', '#5d6380', { 'stroke-width': 2 });
  P(cam, 'M9,-26 l-7,11 h6 l-5,11 l13,-15 h-6 l4,-7Z', '#ffd23f', { 'stroke-width': 1.5 });
  C(cam, 0, 0, 23, 'none', { stroke: '#e9483f', 'stroke-width': 4, class: 'ln' }); Ln(cam, 'M-16,16 L16,-16', '#e9483f', 4);
  const ext = G(wallR, 58, 430);
  R(ext, -10, -22, 20, 48, '#e9483f', { rx: 7 }); patch(ext, 'M-7,-18 h5 v40 h-5Z', '#ff8a7c');
  R(ext, -5, -31, 10, 10, '#5d6380', { rx: 2 }); Ln(ext, 'M-5,-27 q-11,2 -11,15', INK, 3);

  // carpet: stripes running to the vanishing point, bands across, amber light spilling over it
  el('path', { d: 'M-40,656 L112,566 Q512,536 912,566 L1064,656 V790 H-40Z' }, el('clipPath', { id: 'sb-floor' }, defs));
  const floor = el('g', { 'clip-path': 'url(#sb-floor)' }, hall);
  el('rect', { x: -40, y: 530, width: 1104, height: 260, fill: K.carpet }, floor);
  const ray = (i, y) => (VP.x + i * 86 * (y - VP.y) / 236).toFixed(1);
  let wedges = '';
  for (let i = -8; i < 8; i += 2) wedges += `M${ray(i, 530)},530 L${ray(i + 1, 530)},530 L${ray(i + 1, 790)},790 L${ray(i, 790)},790Z`;
  el('path', { d: wedges, fill: K.carpetLt }, floor);
  Ln(floor, [1.085, 1.2, 1.36, 1.56].map(z => { const y = VP.y + 221 * z; return `M-40,${y + 34} Q512,${y - 34 * 0.55} 1064,${y + 34}`; }).join(' '), K.carpetDk, 4, { opacity: 0.8 });
  el('rect', { x: -40, y: 530, width: 1104, height: 50, fill: '#5d7fc4', opacity: 0.2 }, floor);                 // further back is bluer
  patch(floor, 'M112,566 Q512,536 912,566 L960,594 Q512,562 64,594Z', K.amber, 0.2);                             // light from the strip at the foot of the glass
  const lane = (k, w) => `M${VP.x + k * 236 - w},566 L${VP.x + k * 236 + w},566 L${VP.x + k * 460 + w * 2},790 L${VP.x + k * 460 - w * 2},790Z`;
  patch(floor, lane(-0.56, 30) + lane(0.56, 30), K.amber, 0.14);
  let motif = '';
  [1.085, 1.2, 1.36, 1.56].forEach((z, r) => {
    for (let i = -7; i <= 7; i++) {
      if ((i + r) & 1) continue;
      const y = VP.y + 221 * (z + 0.062 * z) + 0.035 * z * Math.abs(i) * Math.abs(i) * 4, x = VP.x + (i + 0.5) * 86 * z * 0.94, a = 7 * z, b = 3.2 * z;
      motif += `M${(x - a).toFixed(1)},${y.toFixed(1)} l${a.toFixed(1)},${(-b).toFixed(1)} l${a.toFixed(1)},${b.toFixed(1)} l${(-a).toFixed(1)},${b.toFixed(1)}Z`;
    }
  });
  el('path', { d: motif, fill: '#8a55a6', opacity: 0.8 }, floor);
  Ln(floor, 'M230,640 l24,-5 M704,628 l26,5 M452,654 l16,-3 M590,600 l14,2', K.carpetDk, 3, { opacity: 0.7 });  // scuffs
  // the two strip lights set into the carpet, running back to the glass
  const strip = k => {
    let d = '';
    for (let j = 0; j < 8; j++) {
      const z = 1.03 + j * 0.068, y0 = VP.y + 236 * z, y1 = y0 + 8.5 * z, w = 4.6 * z;
      const x0 = VP.x + k * (y0 - VP.y), x1 = VP.x + k * (y1 - VP.y);
      d += `M${(x0 - w).toFixed(1)},${y0.toFixed(1)} L${(x0 + w).toFixed(1)},${y0.toFixed(1)} L${(x1 + w * 1.04).toFixed(1)},${y1.toFixed(1)} L${(x1 - w * 1.04).toFixed(1)},${y1.toFixed(1)}Z`;
    }
    return d;
  };
  const strips = strip(-0.56) + strip(0.56);
  el('path', { d: strips, fill: K.amber, stroke: K.amber, 'stroke-width': 16, 'stroke-linejoin': 'round', opacity: 0.22, class: 'flicker' }, floor);
  el('path', { d: strips, fill: K.amberLt, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, floor);

  // window frame: head, sill with its own row of amber lights, jambs and two mullions
  Ln(hall, 'M112,88 Q512,124 912,88', K.frame, 16, { 'stroke-linecap': 'butt' });
  Ln(hall, 'M112,95 Q512,131 912,95', K.frameLt, 2.5, { opacity: 0.8 });
  const posts = `M372,${hy(372)} V${sy(372)} M652,${hy(652)} V${sy(652)}`;
  Ln(hall, posts, K.frame, 7, { 'stroke-linecap': 'butt' }); Ln(hall, `M374,${hy(374) + 8} V${sy(374) - 8} M654,${hy(654) + 8} V${sy(654) - 8}`, K.frameLt, 1.5, { opacity: 0.7 });
  Ln(hall, 'M112,82 V572 M912,82 V572', K.frame, 14, { 'stroke-linecap': 'butt' });
  Ln(hall, 'M118,98 V556 M906,98 V556', K.frameLt, 2, { opacity: 0.7 });
  el('path', { d: [152, 212, 272, 332, 412, 472, 552, 612, 692, 752, 812, 872].map(x => `M${x},${(hy(x) - 4.5).toFixed(1)} a2.2,2.2 0 1 0 0.1,0Z`).join(' ') + [150, 230, 310, 390, 470].map(y => `M112,${y} a2.2,2.2 0 1 0 0.1,0Z M912,${y} a2.2,2.2 0 1 0 0.1,0Z`).join(' '), fill: K.frameLt, opacity: 0.75 }, hall);   // bolts
  Ln(hall, 'M112,566 Q512,536 912,566', K.frame, 18, { 'stroke-linecap': 'butt' });
  el('path', { d: 'M124,568 Q512,539 900,568', stroke: K.amber, 'stroke-width': 18, fill: 'none', opacity: 0.22, class: 'flicker' }, hall);
  Ln(hall, 'M124,567 Q512,538 900,567', K.amberLt, 5, { 'stroke-linecap': 'butt', 'stroke-dasharray': '16 12' });

  // handrail in front of the glass, lit from below
  const railTop = 'M76,536 Q512,504 948,536', railMid = 'M76,562 Q512,530 948,562';
  const ry = x => { const t = (x - 76) / 872; return 536 - 64 * t * (1 - t); };
  const stands = [78, 252, 426, 598, 772, 946].map(x => `M${x},${ry(x)} V${ry(x) + 58}`).join(' ');
  Ln(hall, stands, INK, 11); Ln(hall, stands, K.steel, 6);
  Ln(hall, railMid, INK, 7); Ln(hall, railMid, K.steel, 3);
  Ln(hall, railTop, INK, 13); Ln(hall, railTop, K.steel, 8);
  Ln(hall, 'M76,533.5 Q512,501.5 948,533.5', K.steelLt, 2.5);
  Ln(hall, 'M76,539 Q512,507 948,539', K.amber, 2, { opacity: 0.85 });
  [78, 252, 426, 598, 772, 946].forEach(x => shadow(hall, x, ry(x) + 60, 15, 4));
  // little picture plates on the rail
  [[165, '#f08a5a'], [339, '#6fd3f2'], [685, '#ffd23f'], [859, '#8fd46a']].forEach(([x, col]) => {
    const g = G(hall, x, ry(x) - 3);
    P(g, 'M-23,-15 H23 L26,3 H-26Z', K.paper, { 'stroke-width': 2.5 });
    el('path', { d: 'M-11,-6 q8,-7 16,0 l6,-5 v10 l-6,-5 q-8,7 -16,0Z', fill: col, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
  });

  // --------------------------------------------------------------- foreground
  // benches in silhouette, rim-lit by the strip lights; a cushion, a cup and a dropped leaflet
  const bench = (x, w) => {
    const g = el('g', null, fg);
    shadow(g, x + w / 2, 670, w * 0.56, 9);
    [x + 24, x + w - 46].forEach(lx => { R(g, lx, 626, 22, 44, K.bench, { rx: 3 }); patch(g, `M${lx + 2},664 h18 v4 h-18Z`, K.amber, 0.7); });
    P(g, `M${x},604 H${x + w} V624 Q${x + w},632 ${x + w - 8},632 H${x + 8} Q${x},632 ${x},624Z`, K.bench);
    P(g, `M${x + 16},590 H${x + w - 16} L${x + w},604 H${x}Z`, K.benchLt);
    patch(g, `M${x + 20},592 H${x + w - 20} l3,3 H${x + 17}Z`, '#5a67b0');
    patch(g, `M${x + 6},626 H${x + w - 6} v4 H${x + 6}Z`, K.amber, 0.7);
    return g;
  };
  const benchL = bench(52, 286);
  const cushionAt = G(benchL, 198, 601);
  const cushion = el('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' }, cushionAt);
  P(cushion, 'M-88,0 C-98,-10 -96,-30 -80,-33 C-40,-39 40,-39 80,-33 C96,-30 98,-10 88,0 C50,4 -50,4 -88,0Z', K.cushion);
  patch(cushion, 'M-82,-27 C-44,-35 44,-35 82,-27 C44,-30 -44,-30 -82,-27Z', lighten(K.cushion, 0.4));
  patch(cushion, 'M-90,-8 C-50,0 50,0 90,-8 C92,-4 90,-1 88,0 C50,4 -50,4 -88,0 C-90,-1 -92,-4 -90,-8Z', darken(K.cushion, 0.3), 0.75);
  Ln(cushion, 'M-30,-17 q30,6 60,0', darken(K.cushion, 0.3), 2.5); C(cushion, 0, -15, 4.5, K.fish, { 'stroke-width': 2 });
  const benchR = bench(668, 250);
  const cup = G(benchR, 742, 590);
  P(cup, 'M-9,-24 H9 L6,0 H-6Z', K.paper, { 'stroke-width': 2.5 }); patch(cup, 'M-8,-17 H8 L7,-9 H-7Z', K.cushion);
  Ln(cup, 'M2,-24 L8,-38', INK, 4); Ln(cup, 'M2,-24 L8,-38', '#6fd3f2', 2);
  const pack = G(fg, 636, 640);
  shadow(pack, 0, 29, 26, 5);
  Ln(pack, 'M-10,-20 C-10,-34 10,-34 10,-20', INK, 6); Ln(pack, 'M-10,-20 C-10,-34 10,-34 10,-20', '#2caba4', 2.5);
  P(pack, 'M-18,28 V-8 C-18,-26 18,-26 18,-8 V28Z', '#2caba4'); patch(pack, 'M-14,-8 C-14,-20 -2,-22 4,-21 C-6,-18 -9,-12 -9,-4Z', '#6fd9cf');
  R(pack, -12, 6, 24, 16, '#1f807b', { rx: 4, 'stroke-width': 2.5 }); Ln(pack, 'M-8,6 H8', K.fish, 3);
  P(fg, 'M470,650 l40,-7 l10,13 l-41,8Z', K.paper, { 'stroke-width': 2.5 });
  el('path', { d: 'M479,651 l14,-2.5 l5,7 l-14,2.6Z', fill: '#2f6fb0' }, fg); Ln(fg, 'M500,648 l9,-1.6 M503,653 l9,-1.6', '#b9b0d6', 2.5);
  // the doorway we are looking through, and a big plant, overlap the edges of the scene
  el('path', { d: 'M-30,-10 H9 V800 H-30Z M1015,-10 H1054 V800 H1015Z', fill: '#0c0b24' }, fg);
  el('path', { d: 'M3,-10 H9 V800 H3Z M1015,-10 H1021 V800 H1015Z', fill: '#1f1b4f' }, fg);
  const plant = el('g', null, fg);
  shadow(plant, 994, 668, 46, 8);
  const fronds = el('g', { class: 'sway', style: 'animation-duration:7s;transform-box:fill-box;transform-origin:50% 100%' }, plant);
  [['M990,618 C962,560 936,540 924,476 C962,506 986,548 996,612Z', '#1c6f58'], ['M996,618 C992,548 1004,498 1036,456 C1034,516 1022,566 1004,618Z', '#249070'], ['M992,618 C978,552 976,506 986,442 C1004,496 1006,552 1002,618Z', '#2aa57c']].forEach(([d, c]) => P(fronds, d, c));
  P(plant, 'M962,618 H1030 L1022,668 H970Z', '#3a3378'); patch(plant, 'M962,618 H1030 L1028,628 H964Z', '#5a67b0');

  // ---- small animations -------------------------------------------------------
  const layerShift = svg => {                // how far a depth layer has drifted, in stage units
    const r = svg.getBoundingClientRect(), h = game.host.getBoundingClientRect();
    return h.width ? (r.left - h.left) * 1024 / h.width : 0;
  };
  let alive = true;
  const setSpot = v => { spot = v; if (alive && !game.state.ended) game.light.set(lights()); };

  // A tapped creature comes up to the glass, lit by Pip's headlamp; afterwards it eases back.
  let lit = null;
  const settle = () => {
    if (!lit) return;
    lit.node.remove();
    lit.c.body.style.opacity = '';
    lit = null;
    setSpot(null);
  };
  const where = c => {                       // the creature's middle right now, in the near layer
    const b = game.objBox(c.id), off = layerShift(near);
    return b ? { x: b.x + b.w / 2 - off, y: b.y + b.h / 2, off } : { x: (c.a + c.b) / 2, y: c.y, off };
  };
  const comeUp = async id => {
    settle();
    const c = swimmers[id], from = where(c), dir = facing(c);
    const to = { x: from.x + (512 - from.x) * 0.36, y: Math.max(236, Math.min(392, from.y + (316 - from.y) * 0.45)) };
    const node = el('g', null, litLayer);
    const glow = el('g', { opacity: 0 }, node);
    const bx = 906 - from.off, by = 600, dx = to.x - bx, dy = to.y - by, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * 150, ny = dx / len * 150;
    el('path', { d: `M${bx - 8},${by} L${to.x + nx},${to.y + ny} L${to.x - nx},${to.y - ny} L${bx + 8},${by}Z`, fill: '#fff3c0', opacity: 0.1 }, glow);
    [[196, 0.12], [152, 0.15], [106, 0.2]].forEach(([r, o]) => el('circle', { cx: to.x, cy: to.y, r, fill: '#fff3c0', opacity: o }, glow));
    const mover = el('g', null, node);
    const flip = el('g', dir < 0 ? { transform: 'scale(-1 1)' } : null, mover);
    dress(game.icon(flip, id, 0, 0, 1), 0, c.k);
    const tag = el('g', null, el('g', { transform: `translate(${c.tag[0]} ${c.tag[1]}) scale(${dir} 1)` }, flip));   // number the right way round
    el('rect', { x: -5, y: -4, width: 10, height: 8, rx: 2, fill: K.tag, stroke: INK, 'stroke-width': 0.8 }, tag);
    el('text', { x: 0, y: 2.3, 'font-size': 6.6, 'font-weight': 800, 'text-anchor': 'middle', fill: INK, class: 'txt', text: String(c.num) }, tag);
    c.body.style.opacity = 0;
    lit = { id, c, node, glow, mover, flip, to };
    setSpot({ x: to.x + from.off, y: to.y, r: 196 });
    tween(glow, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 });
    tween(tag, [{ transform: `scale(${(1.1 / c.s).toFixed(3)})` }, { transform: 'scale(1)' }], { duration: 460 });
    await tween(mover, [
      { transform: `translate(${from.x}px,${from.y}px) scale(${c.s})` },
      { transform: `translate(${to.x}px,${to.y}px) scale(${c.lit})` },
    ], { duration: 460, easing: 'cubic-bezier(.3,1.35,.55,1)' });
  };
  const goBack = async id => {
    const L = lit;
    if (!L || L.id !== id) return;
    const c = L.c, home = where(c);
    if (facing(c) < 0) L.flip.setAttribute('transform', 'scale(-1 1)'); else L.flip.removeAttribute('transform');
    tween(L.glow, [{ opacity: 1 }, { opacity: 0 }], { duration: 600 });
    await tween(L.mover, [
      { transform: `translate(${L.to.x}px,${L.to.y}px) scale(${c.lit})` },
      { transform: `translate(${home.x}px,${home.y}px) scale(${c.s})` },
    ], { duration: 800 });
    if (lit === L) settle();
  };

  const react = {
    // the school scatters and regroups
    'fish-school': async () => {
      school.forEach((f, i) => {
        const a = i * 2.4 + 0.5, d = 70 + (i % 4) * 22;
        tween(f, [
          { transform: 'translate(0px,0px) rotate(0deg)' },
          { transform: `translate(${(Math.cos(a) * d).toFixed(0)}px,${(Math.sin(a) * d * 0.7).toFixed(0)}px) rotate(${i % 2 ? 40 : -40}deg)`, offset: 0.22, easing: 'ease-out' },
          { transform: `translate(${(Math.cos(a) * d * 1.1).toFixed(0)}px,${(Math.sin(a) * d * 0.8).toFixed(0)}px) rotate(0deg)`, offset: 0.5 },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ], { duration: 1700, delay: i * 18, fill: 'none' });
      });
      await wait(420);
    },
    // the cushion bounces
    cushion: () => tween(cushion, [
      { transform: 'translateY(0px) scale(1,1)' },
      { transform: 'translateY(0px) scale(1.07,0.8)', offset: 0.16 },
      { transform: 'translateY(-34px) scale(0.95,1.1)', offset: 0.42, easing: 'ease-in' },
      { transform: 'translateY(0px) scale(1.06,0.86)', offset: 0.68 },
      { transform: 'translateY(-9px) scale(1,1.02)', offset: 0.84 },
      { transform: 'translateY(0px) scale(1,1)' },
    ], { duration: 620, fill: 'none', easing: 'ease-out' }),
    // the crab waves a claw
    crab: async () => {
      tween(claw, [
        { transform: 'rotate(0deg)' }, { transform: 'rotate(-34deg)' }, { transform: 'rotate(14deg)' },
        { transform: 'rotate(-34deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-28deg)' }, { transform: 'rotate(0deg)' },
      ], { duration: 1100, fill: 'none' });
      tween(crabHop, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(0px)' }], { duration: 300, fill: 'none' });
      await wait(480);
    },
  };
  Object.keys(SWIM).forEach(id => {
    react[id] = () => comeUp(id);
    react[id + '-back'] = () => goBack(id);
  });

  return {
    parts: { cushion: cushionAt, crab: crabAt, 'fish-school': schoolSwim },
    hitParent,
    react,
    sync(s) {
      // when the power is back the ceiling lamps are on
      lampsOn.style.display = s.ended ? '' : 'none';
      lampsOff.style.display = s.ended ? 'none' : '';
    },
    destroy() {
      alive = false;
      spot = null;
      anims.forEach(a => { try { a.cancel(); } catch { /* already gone */ } });
    },
  };
}
