// Close-up: the glass pipe board, four squares wide and three high.
// Fit the two missing pieces, then turn pieces until water reaches Coral's home.

import { el, clear, flash, tween, wait } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { C, R, G, Ln, NO, patch } from '../../../engine/art/kit.js';
import { PIPES, flow, firstWrong, openings } from '../puzzles.js';

const CELL = 124;
const HALF = CELL / 2;
const BUTT = { 'stroke-linecap': 'butt' };
const STEP = 170;      // milliseconds the water takes to fill one piece
// piece shapes at turn 0, around the square's centre
const SHAPE = {
  straight: `M${-HALF},0 H${HALF}`,
  bend: `M0,${-HALF} V-16 Q0,0 16,0 H${HALF}`,
};
// a glint along the glass wall, and the metal collars at the two open ends
const GLINT = {
  straight: `M${-HALF + 16},-15 H${HALF - 16}`,
  bend: `M-15,${-HALF + 16} V-14 Q-15,15 14,15 H${HALF - 16}`,
};
const COLLAR = {
  straight: `M${-HALF + 6},-26 V26 M${HALF - 6},-26 V26`,
  bend: `M-26,${-HALF + 6} H26 M${HALF - 6},-26 V26`,
};
const K = {
  board: '#3b4468', boardLt: '#56618c', slot: '#4b5786', slotDk: '#3b4572',
  steel: '#8d96b3', steelLt: '#bcc4da', steelDk: '#5d6380', cream: '#fdf6e3',
  glass: '#d6efff', dry: '#f4fbff', water: '#2f9bf0', waterLt: '#9fd8ff',
  brass: '#ecbb4c', brassLt: '#f7d680', brassDk: '#b8862a', red: '#e9483f', green: '#2f8f4a',
};

const circ = (r) => `M${-r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
const dots = pts => pts.map(([x, y]) => `M${x},${y} h0.01`).join(' ');
/** The part of a circle (radius r, centre 0,0) below the line y. */
const seg = (r, y) => { const w = Math.sqrt(r * r - y * y).toFixed(1); return `M${-w},${y} A${r},${r} 0 ${y < 0 ? 1 : 0} 0 ${w},${y}Z`; };

/** A glass pipe. Returns the group holding its water (empty when dry). */
function tube(g, d, wet, glint, collar) {
  Ln(g, d, INK, 44, BUTT);
  Ln(g, d, K.glass, 36, BUTT);
  Ln(g, d, K.dry, 24, { ...BUTT, 'data-water': wet ? '1' : '0' });
  const waterG = el('g', null, g);
  if (wet) {
    Ln(waterG, d, K.water, 24, BUTT);
    Ln(waterG, d, K.waterLt, 6, { ...BUTT, 'stroke-dasharray': '10 14', class: 'ln shimmer' });
  }
  if (glint) Ln(g, glint, '#ffffff', 3.5, { opacity: 0.85 });
  if (collar) { Ln(g, collar, INK, 15, BUTT); Ln(g, collar, K.steelLt, 9, BUTT); }
  return waterG;
}

export function pipes(game, g, panel) {
  const s = game.state;
  const x0 = panel.x + 126, y0 = panel.y + (panel.h - PIPES.rows * CELL) / 2 + 8;
  const center = (c, r) => ({ x: x0 + c * CELL + HALF, y: y0 + r * CELL + HALF });
  const rects = {};
  let lastTurned = null;
  const wetAt = {};       // when each wet piece starts to fill (page time); 0 = already full
  let opened = false;

  // backing board
  R(g, x0 - 14, y0 - 14, PIPES.cols * CELL + 28, PIPES.rows * CELL + 28, K.board, { rx: 18, 'stroke-width': 4 });
  patch(g, `M${x0 - 6},${y0 - 9} h${PIPES.cols * CELL + 12} v5 h${-PIPES.cols * CELL - 12}Z`, K.boardLt);
  const inY = center(PIPES.enter.c, PIPES.enter.r).y, outY = center(PIPES.exit.c, PIPES.exit.r).y;
  const stubs = el('g', null, g);

  // Coral's holding tank on the left: a round glass bowl with her plastic plant
  const left = G(g, panel.x + 64, inY);
  el('circle', { r: 46, fill: '#d9f3fb' }, left);
  el('path', { d: seg(46, -28), fill: '#8fe0f0' }, left);
  el('path', { d: seg(46, -2), fill: '#62c6e4' }, left);
  el('path', { d: seg(46, 24), fill: '#42aad4' }, left);
  const plant = el('g', { class: 'grass', style: 'animation-duration:6s' }, left);
  Ln(plant, 'M-2,40 C-8,20 6,2 -2,-24', INK, 8); Ln(plant, 'M-2,40 C-8,20 6,2 -2,-24', '#8fe04a', 4);
  el('path', { d: 'M-3,22 C-18,20 -26,8 -27,-2 C-14,2 -6,10 -3,22Z M1,6 C15,4 24,-6 25,-17 C13,-14 5,-6 1,6Z M-2,-10 C-14,-14 -19,-22 -19,-31 C-9,-27 -3,-20 -2,-10Z', fill: '#8fe04a', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, plant);
  const coralIn = el('g', { class: 'bob', style: 'animation-duration:3.1s' }, left);
  game.icon(coralIn, 'coral', 6, 3, 0.66);
  patch(left, 'M24,-39 A46,46 0 0 1 24,39 A60,60 0 0 0 24,-39Z', '#0e3f73', 0.22);
  patch(left, 'M-30,-22 l10,0 l-14,30 l-6,0 q0,-18 10,-30Z', '#ffffff', 0.36);
  C(left, 0, 0, 46, 'none', { 'stroke-width': 4 });
  R(left, -17, -56, 34, 13, K.brass, { rx: 5 });
  patch(left, 'M-14,-53 h28 v4 h-28Z', K.brassLt);

  // her home on the right: a brass porthole full of sea grass
  const right = G(g, panel.x + panel.w - 64, outY);
  el('circle', { r: 46, fill: '#74d9ec' }, right);
  el('path', { d: seg(46, -20), fill: '#52b6dd' }, right);
  el('path', { d: seg(46, 4), fill: '#3594c8' }, right);
  el('path', { d: seg(46, 30), fill: '#e6cd8c' }, right);
  [[-22, 34, 54, '#1f8a6c'], [-6, 36, 70, '#37b088'], [12, 36, 60, '#27a07a'], [26, 32, 44, '#37b088']].forEach(([x, y, h, col], i) => {
    const blade = el('g', { class: 'grass', style: `animation-delay:${-i * 1.3}s` }, right);
    el('path', { d: `M${x - 5},${y} q-8,${-h / 2} 3,${-h} q10,${h / 2} 7,${h}Z`, fill: col }, blade);
  });
  const coralHome = el('g', { class: 'bob', style: 'animation-duration:3s' }, right);
  game.icon(coralHome, 'coral', 2, 0, 0.6);
  patch(right, 'M-28,-22 l10,0 l-14,30 l-6,0 q0,-18 10,-30Z', '#ffffff', 0.3);
  el('path', { d: `${circ(54)} ${circ(44)}`, fill: K.brass, 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': 3.5 }, right);
  Ln(right, 'M-42,-25 A49,49 0 0 1 -8,-48', K.brassLt, 4);
  Ln(right, dots([0, 1, 2, 3, 4, 5, 6, 7].map(i => [+(49 * Math.cos(i * Math.PI / 4 + 0.39)).toFixed(1), +(49 * Math.sin(i * Math.PI / 4 + 0.39)).toFixed(1)])), K.brassDk, 5);

  const dyn = el('g', null, g);

  function fit(key, cell) {
    if (!game.count(cell.needs)) {
      game.sfx.bwomp();
      flash(rects[key].inner, 'wobble', 400);
      return;
    }
    s.puzzles.pipes.fitted[cell.slot] = true;
    s.bag[cell.needs] = game.count(cell.needs) - 1;
    if (!s.bag[cell.needs]) delete s.bag[cell.needs];
    game.sfx.clank();
    lastTurned = key;
    game.commit();
    check();
  }

  function turn(key) {
    if (s.flags.pipesDone) return;
    s.puzzles.pipes.rot[key] = (s.puzzles.pipes.rot[key] + 1) % 4;
    game.sfx.ratchet();
    lastTurned = key;
    game.commit();
    check();
  }

  /** The puzzle is solved when the path connects, and nothing else is checked. */
  function check() {
    if (s.flags.pipesDone || !flow(s.puzzles.pipes).done) return;
    game.run(async () => {
      game.sfx.gurgle();
      game.set('pipesDone');
      game.sfx.tada();
      await wait(1500);
      game.closeCloseup();
      game.sparkle('wheel');        // the red hand wheel glows
    });
  }

  /** Water that has just arrived fades in, one piece after another. Taps are never blocked. */
  function fill(node, key, now) {
    const since = now - wetAt[key];
    if (since >= STEP) return;
    const from = Math.max(0, since) / STEP;
    tween(node, [{ opacity: from }, { opacity: 1 }], { duration: STEP - Math.max(0, since), delay: Math.max(0, -since), fill: 'backwards', easing: 'linear' });
  }

  function sync() {
    clear(dyn); clear(stubs);
    const { wet, done } = flow(s.puzzles.pipes);
    const home = s.rescued.includes('coral');
    coralIn.style.display = home ? 'none' : '';
    coralHome.style.display = home ? '' : 'none';

    // work out when each newly wet piece fills: in order along the water's way, after any still filling
    const now = performance.now();
    const order = done ? [...wet, 'out'] : wet;
    for (const key in wetAt) if (!order.includes(key)) delete wetAt[key];
    let at = now, fresh = 0;
    for (const key of order) {
      if (key in wetAt) { at = Math.max(at, wetAt[key] + STEP); continue; }
      wetAt[key] = opened ? at : 0;
      if (opened) { at += STEP; fresh++; }
    }
    if (fresh) game.sfx.gurgle(Math.max(0.5, (at - now) / 1000 + 0.15));   // gurgles for as long as the water advances
    opened = true;

    tube(stubs, `M${x0 - 22},${inY} H${x0 + 2}`, true);
    Ln(stubs, `M${x0 - 12},${inY - 27} V${inY + 27}`, INK, 15, BUTT); Ln(stubs, `M${x0 - 12},${inY - 27} V${inY + 27}`, K.brass, 9, BUTT);
    const xr = x0 + PIPES.cols * CELL;
    const outWater = tube(stubs, `M${xr - 2},${outY} H${xr + 22}`, done);
    if (done) fill(outWater, 'out', now);
    Ln(stubs, `M${xr + 12},${outY - 27} V${outY + 27}`, INK, 15, BUTT); Ln(stubs, `M${xr + 12},${outY - 27} V${outY + 27}`, K.brass, 9, BUTT);

    for (let r = 0; r < PIPES.rows; r++) for (let c = 0; c < PIPES.cols; c++) {
      const key = `${c},${r}`;
      const cell = PIPES.cells[key];
      const { x, y } = center(c, r);
      const sq = G(dyn, x, y);
      if (!cell) {
        // a solid concrete block: plain and heavy, clearly not something that turns or can be tapped
        const B = HALF - 4, bev = 11, flip = (c + r) % 2 ? -1 : 1;
        R(sq, -B, -B, B * 2, B * 2, '#a9a9a1', { rx: 4 });
        patch(sq, `M${-B + 3},${-B + 3} h${B * 2 - 6} l${-bev},${bev} h${-(B * 2 - 6 - bev * 2)}Z`, '#d2d2c9');
        patch(sq, `M${-B + 3},${-B + 3} l${bev},${bev} v${B * 2 - 6 - bev * 2} l${-bev},${bev}Z`, '#bfbfb6');
        patch(sq, `M${B - 3},${-B + 3} l${-bev},${bev} v${B * 2 - 6 - bev * 2} l${bev},${bev}Z`, '#8a8a84');
        patch(sq, `M${-B + 3},${B - 3} h${B * 2 - 6} l${-bev},${-bev} h${-(B * 2 - 6 - bev * 2)}Z`, '#787873');
        Ln(sq, dots([[-26, -18], [8, -30], [30, -8], [-12, 6], [22, 20], [-30, 28], [2, 34], [-34, -34], [36, -34]].map(([u, v]) => [u * flip, v])), '#8d8d86', 4.5);
        Ln(sq, `M${-30 * flip},-6 l${9 * flip},7 l${-3 * flip},9 l${8 * flip},6 M${14 * flip},-20 l${8 * flip},-5`, '#6c6c67', 2.5);
        continue;
      }
      const inner = el('g', null, sq);
      R(inner, -HALF + 4, -HALF + 4, CELL - 8, CELL - 8, K.slot, { rx: 10 });
      patch(inner, `M${-HALF + 9},${-HALF + 8} h${CELL - 18} v8 h${-CELL + 18}Z`, K.slotDk);
      const rot = s.puzzles.pipes.rot[key];
      const fitted = !cell.slot || s.puzzles.pipes.fitted[cell.slot];
      const isWet = wet.includes(key);
      const hit = el('rect', {
        x: -HALF + 2, y: -HALF + 2, width: CELL - 4, height: CELL - 4, fill: 'transparent',
        'data-ui': `cell-${c}-${r}`, 'data-rot': rot, 'data-wet': isWet ? '1' : '0', 'data-empty': fitted ? '0' : '1',
        'data-open': openings(cell.type, rot).join(''),
      }, sq);
      const turned = el('g', { transform: `rotate(${rot * 90})` }, inner);
      if (fitted) {
        const spinner = el('g', { style: 'transform-origin:0px 0px' }, turned);
        const waterG = tube(spinner, SHAPE[cell.type], isWet, GLINT[cell.type], COLLAR[cell.type]);
        if (isWet) fill(waterG, key, now);
        if (lastTurned === key) tween(spinner, [{ transform: 'rotate(-90deg)' }, { transform: 'rotate(0deg)' }], { duration: 150, fill: 'none', easing: 'ease-out' });
        game.tap(hit, () => turn(key));
      } else {
        // an empty square: dotted outline of the piece that belongs here
        Ln(turned, SHAPE[cell.type], '#cfd6ee', 40, { 'stroke-linecap': 'butt', 'stroke-opacity': 0.25 });
        Ln(turned, cell.type === 'straight' ? `M${-HALF + 6},-20 H${HALF - 6} M${-HALF + 6},20 H${HALF - 6}` : `M-20,${-HALF + 6} V-16 Q-20,20 16,20 H${HALF - 6} M20,${-HALF + 6} V-18 Q20,-20 22,-20 H${HALF - 6}`, '#ffffff', 4, { 'stroke-dasharray': '9 9' });
        game.tap(hit, () => fit(key, cell));
      }
      rects[key] = { inner, box: { x: x - HALF, y: y - HALF, w: CELL, h: CELL } };
    }
    lastTurned = null;
  }

  return {
    sync,
    /** Pip's clear hint: sparkle the gaps, or the piece where the water stops. */
    sparkle(what) {
      if (what === 'gaps') {
        for (const key in PIPES.cells) {
          const cell = PIPES.cells[key];
          if (cell.slot && !s.puzzles.pipes.fitted[cell.slot]) game.sparkle(rects[key].box);
        }
      } else {
        const key = firstWrong(s.puzzles.pipes);
        if (key && rects[key]) game.sparkle(rects[key].box);
      }
    },
  };
}
