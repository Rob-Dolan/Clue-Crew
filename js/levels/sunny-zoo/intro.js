// The three opening picture panels: the windy night, the friends blown from home,
// and Zara waving the player in at the zoo gate next morning.
// Each draws on the full 1024 x 768 stage; the engine adds the caption (below y 590).

import { el } from '../../engine/svg.js';
import { INK } from '../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, bandsV } from '../../engine/art/kit.js';
import { ZOO, sky, hills, tree, bush, bunting, windLeaves, tufts, flower, fence } from './scenery.js';
import { zara as drawZara } from './cast.js';

const NIGHT = { sky: ['#1f2a66', '#2b3880', '#3b4a9c', '#5261b4', '#6f7dc8'], hillFar: '#3f6f8a', hillMid: '#2f6a5e', grass: '#2f7a52', grassDk: '#235f44', leaf: '#2a7a4e', leafLt: '#3f9a62', leafDk: '#1e5a3c' };

/** The zoo gate: two striped posts, an arch with coloured lamps, and a flag. Foot of the gate at (x, y). */
function gate(g, x, y, s = 1, night = false) {
  const n = G(g, x, y, s);
  const wood = night ? '#8a6a5a' : ZOO.wood, arch = night ? '#c9a23c' : '#ffc93c';
  for (const sx of [-1, 1]) {
    R(n, sx * 150 - 24, -210, 48, 212, wood, { rx: 6 });
    for (let i = 0; i < 4; i++) patch(n, `M${sx * 150 - 22},${-190 + i * 50} h44 v22 h-44Z`, night ? '#a98a78' : ZOO.woodLt, 0.9);
    C(n, sx * 150, -222, 22, arch);
  }
  P(n, 'M-176,-200 C-176,-380 176,-380 176,-200 H126 C126,-316 -126,-316 -126,-200Z', arch);
  patch(n, 'M-160,-214 C-150,-350 150,-350 160,-214 C140,-336 -140,-336 -160,-214Z', '#ffe9a0', night ? 0.25 : 0.7);
  ['#e9483f', '#49b86b', '#4f8fe8', '#a86cf0', '#ff8ac8'].forEach((c, i) => {
    const a = (-150 + i * 30) * Math.PI / 180;
    C(n, Math.cos(a) * 152, -200 + Math.sin(a) * 148 + 8, 11, c, { 'stroke-width': 2.5 });
  });
  Ln(n, 'M0,-336 V-404', INK, 4);
  const flag = el('g', { class: 'grass', style: 'transform-origin:0% 50%;animation-duration:.8s' }, G(n, 0, -404));
  P(flag, 'M0,0 L44,12 L0,26Z', '#e9483f');
  return n;
}

/** Curly lines of wind. */
function gusts(g, list, color = '#ffffff', opacity = 0.75) {
  list.forEach(([x, y, s], i) => {
    const n = G(g, x, y, s);
    const m = el('g', { class: 'swim', style: `--sx:70px;--sy:0px;--t:${1.6 + (i % 3) * 0.5}s;--dl:${-i * 0.4}s` }, n);
    Ln(m, 'M0,0 C40,-18 90,-18 120,0 C140,12 136,34 116,34 C102,34 98,20 110,16', color, 6, { opacity });
    Ln(m, 'M10,26 C36,16 60,18 80,26', color, 5, { opacity: opacity * 0.8 });
  });
}

function nightScene(g) {
  bandsV(g, 0, 0, 1024, 600, NIGHT.sky);
  C(g, 820, 120, 52, '#fff6c9', NO);
  C(g, 800, 106, 44, NIGHT.sky[0], { stroke: 'none', opacity: 0.0 });
  for (const [x, y, r] of [[120, 80, 3], [260, 150, 2.4], [420, 60, 3], [560, 130, 2.2], [680, 60, 2.6], [950, 220, 2.4], [60, 220, 2.2]]) C(g, x, y, r, '#ffffff', { stroke: 'none', class: 'shimmer', style: `--dl:${-(x % 7) * 0.4}s` });
  hills(g, 400, NIGHT.hillFar, 56, 2);
  hills(g, 450, NIGHT.hillMid, 40, 5);
  el('rect', { y: 470, width: 1024, height: 300, fill: NIGHT.grass }, g);
  el('path', { d: 'M392,470 H632 L760,768 H264Z', fill: '#7a7fa8' }, g);
}

export const introPanels = [
  // 1. Night: the wind howls round the sleeping zoo
  (game, g) => {
    nightScene(g);
    const night = { leaf: NIGHT.leaf, leafLt: NIGHT.leafLt, leafDk: NIGHT.leafDk };
    // trees bent over by the wind
    for (const [x, y, s, a] of [[150, 520, 1.1, 10], [900, 500, 0.95, 12], [330, 470, 0.6, 8], [730, 468, 0.6, 9]]) {
      tree(el('g', { transform: `rotate(${a} ${x} ${y})` }, g), x, y, s, night);
    }
    gate(g, 512, 560, 0.9, true);
    gusts(g, [[60, 170, 1.3], [380, 240, 1], [640, 150, 1.2], [200, 360, 0.9], [760, 330, 1]], '#dfe6ff', 0.7);
    windLeaves(g, 9, 120, 520, ['#3f9a62', '#c9a23c', '#2a7a4e', '#e0b84a']);
  },
  // 2. Whoosh! Three little friends are blown far from home
  (game, g) => {
    nightScene(g);
    gusts(g, [[40, 120, 1.4], [520, 90, 1.2], [300, 300, 1.1], [700, 380, 1], [80, 440, 0.9]], '#dfe6ff', 0.8);
    // Kiki tumbling through the air, Peanut rolling, Bao clinging to a bamboo stalk
    const kiki = el('g', { class: 'swim', style: '--sx:40px;--sy:-26px;--t:1.8s' }, G(g, 250, 210));
    game.icon(el('g', { transform: 'rotate(-18)' }, kiki), 'kiki', 0, 0, 1.7);
    const pea = el('g', { class: 'swim', style: '--sx:34px;--sy:-10px;--t:2.2s' }, G(g, 540, 440));
    game.icon(el('g', { transform: 'rotate(14)' }, pea), 'peanut', 0, 0, 1.8);
    R(g, 800, 190, 20, 390, '#3f9a62', { rx: 8 });
    Ln(g, 'M800,280 H820 M800,380 H820 M800,480 H820', INK, 3);
    const bao = el('g', { class: 'swim', style: '--sx:18px;--sy:-6px;--t:1.5s' }, G(g, 800, 300));
    game.icon(el('g', { transform: 'rotate(10)' }, bao), 'bao', 0, 0, 1.7);
    for (const [x, y] of [[150, 330], [420, 180], [650, 250], [930, 150]]) Ln(g, `M${x},${y} l22,-8 M${x + 6},${y + 14} l26,-6`, '#ffffff', 5, { opacity: 0.7 });
    windLeaves(g, 12, 100, 540, ['#3f9a62', '#c9a23c', '#2a7a4e', '#e0b84a']);
  },
  // 3. Morning: Zara waves the Clue Crew in at the gate
  (game, g) => {
    sky(g, 470, { sun: [840, 120], clouds: [[170, 100, 1], [520, 70, 0.8]] });
    hills(g, 410, ZOO.hillFar, 54, 2);
    hills(g, 450, ZOO.hillMid, 38, 5);
    el('rect', { y: 470, width: 1024, height: 300, fill: ZOO.grass }, g);
    el('path', { d: 'M490,470 H730 L860,768 H360Z', fill: ZOO.path }, g);
    el('path', { d: 'M570,470 H650 L700,768 H520Z', fill: ZOO.pathLt, opacity: 0.7 }, g);
    tree(g, 130, 520, 1.1); tree(g, 910, 506, 0.95, { fruit: '#e9483f' });
    tree(g, 400, 470, 0.5, { far: true }); tree(g, 790, 468, 0.55, { far: true });
    fence(g, 30, 440, 560, 56); fence(g, 780, 994, 560, 56);
    gate(g, 610, 560, 0.9);
    bunting(g, 40, 240, 460, 296, 9, 30); bunting(g, 760, 296, 990, 250, 5, 24);
    bush(g, 120, 590, 0.8, { flowers: '#ff8ac8' }); bush(g, 880, 590, 0.8, { flowers: '#ffc93c' });
    tufts(g, [[80, 590], [960, 590], [200, 540], [840, 540]]);
    flower(g, 200, 588, '#ff8ac8'); flower(g, 810, 588, '#a86cf0');
    // Zara waving, with boots under her hem
    const z = G(g, 300, 400, 1.45);
    E(z, -16, 104, 15, 9, '#6a4028'); E(z, 16, 104, 15, 9, '#6a4028');
    drawZara(z, 'wave');
    windLeaves(g, 6, 140, 520);
  },
];
