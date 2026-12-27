// Close-up: Peanut's bath in Elephant Splash. Wet him, soap him, scrub him, rinse him.
// The hose is always there; the soap and the brush come from other rooms.

import { el, flash, wait } from '../../../engine/svg.js';
import { UI, INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch } from '../../../engine/art/kit.js';
import { TOOLS, BATH } from '../puzzles.js';

// three zones on Peanut, in icon units: head, one ear and cheek, tummy and feet
const MUD_ZONES = [
  'M-30,-14 C-28,-36 -8,-42 12,-38 C24,-34 26,-24 16,-18 C6,-14 2,-6 -8,-2 C-20,2 -30,-4 -30,-14Z',
  'M20,-20 C34,-34 52,-28 50,-10 C48,6 34,12 22,6 C14,2 14,-12 20,-20Z',
  'M-24,22 C-20,10 -4,12 2,18 C12,12 26,18 24,32 C22,44 6,46 -2,42 C-12,46 -28,38 -24,22Z',
];
const BUBBLE_ZONES = [
  [[-16, -30, 9], [-2, -38, 11], [12, -30, 8], [-8, -22, 7]],
  [[30, -22, 9], [42, -10, 10], [32, -2, 7], [-36, -12, 8], [-44, -24, 7]],
  [[-14, 26, 10], [0, 34, 11], [14, 26, 9], [4, 20, 7]],
];
const DRIPS = [[-20, -4], [4, -14], [36, 10], [-40, 0], [-10, 44], [16, 42]];

export function bath(game, g, panel) {
  const s = game.state;
  const b = s.puzzles.bath;
  const X = panel.x, Y = panel.y;

  // soap and brush leave the bag for the shelf as soon as the bath is opened
  for (const t of ['soap', 'brush']) {
    if (!b[t] && game.count(t) > 0) { b[t] = true; game.spend(t); }
  }

  // ---- the wash place: a wooden tub on wet sand --------------------------------
  const scene = el('g', null, g);
  R(scene, X + 30, Y + 30, 500, 496, '#9fdcf2', { rx: 22, 'stroke-width': 4 });
  patch(scene, `M${X + 32},${Y + 360} h496 v144 q0,20 -20,20 h-456 q-20,0 -20,-20Z`, '#e8cf8a');
  // far hills, a log fence and a rubber duck, so it is clearly the elephants' yard
  patch(scene, `M${X + 32},${Y + 362} v-52 c60,-34 130,-30 190,-4 c70,-36 170,-34 240,0 c30,-10 50,-8 66,-2 v58Z`, '#86cf8a');
  for (let i = 0; i < 6; i++) R(scene, X + 52 + i * 92, Y + 322, 14, 44, '#c98a4c', { rx: 4, 'stroke-width': 2.5 });
  R(scene, X + 34, Y + 334, 492, 10, '#c98a4c', { rx: 4, 'stroke-width': 2.5 });
  E(scene, X + 76, Y + 404, 24, 16, '#ffd23f'); C(scene, X + 92, Y + 386, 12, '#ffd23f');
  P(scene, `M${X + 102},${Y + 384} l13,3 l-12,6Z`, '#ff8a3c', { 'stroke-width': 2 }); C(scene, X + 95, Y + 383, 2.4, INK, NO);
  E(scene, X + 280, Y + 452, 200, 46, '#8a6242');
  E(scene, X + 280, Y + 446, 176, 34, '#6c4a30', NO);

  // ---- Peanut -------------------------------------------------------------------
  const pe = G(scene, X + 280, Y + 290, 1, { 'data-ui': 'peanut' });
  const peIn = el('g', null, pe);
  const look = el('g', null, peIn);
  el('rect', { x: -190, y: -190, width: 380, height: 370, fill: 'transparent' }, pe);
  game.tap(pe, () => use());

  // ---- the tool shelf -------------------------------------------------------------
  const toolG = {};
  const toolRect = {};
  TOOLS.forEach((t, i) => {
    const cx = X + 640, cy = Y + 136 + i * 144;
    const grp = G(g, cx, cy, 1, { 'data-ui': 'tool-' + t });
    toolG[t] = el('g', null, grp);
    el('rect', { x: -66, y: -66, width: 132, height: 132, fill: 'transparent' }, grp);
    game.tap(grp, () => pick(t));
    toolRect[t] = { x: cx - 62, y: cy - 62, w: 124, h: 124 };
  });

  const have = t => t === 'hose' || !!b[t];

  function pick(t) {
    if (!have(t)) { game.sfx.bwomp(); flash(toolG[t], 'wobble', 500); return; }
    b.tool = b.tool === t ? null : t;
    game.sfx.select();
    game.commit();
  }

  let busy = false;
  function use() {
    if (busy || b.stage >= BATH.steps.length) return;
    const t = b.tool;
    if (!t) {                                         // nothing in hand: the tools ask to be picked
      game.sfx.fun('toot');
      flash(peIn, 'wobble', 500);
      TOOLS.filter(have).forEach(x => flash(toolG[x], 'pulse', 1200));
      return;
    }
    if (t !== BATH.steps[b.stage]) {                  // funny and harmless
      game.sfx.fun(t === 'soap' ? 'slip' : t === 'brush' ? 'scrub' : 'spray');
      game.sfx.bwomp();
      flash(peIn, 'shake', 500);
      return;
    }
    game.sfx.fun(t === 'hose' ? 'spray' : t === 'soap' ? 'plop' : 'scrub');
    flash(peIn, 'pop', 320);
    b.taps++;
    if (b.taps >= BATH.taps) { b.taps = 0; b.stage++; b.tool = null; game.sfx.useOk(); }
    game.commit();
    if (b.stage >= BATH.steps.length) finish();
  }
  function finish() {
    busy = true;
    game.run(async () => {
      game.sfx.twinkle();
      await wait(900);
      game.closeCloseup();
      await game.rescue('peanut');
    });
  }
  // a bath that was finished just as the game was closed ends now
  if (b.stage >= BATH.steps.length && !game.isHome('peanut')) finish();

  function drawPeanut() {
    while (look.firstChild) look.removeChild(look.firstChild);
    const st = b.stage, n = b.taps;
    const p = G(look, 0, 0, 3.5);
    game.icon(p, 'peanut', 0, 0, 1);
    // mud: three patches; the brush takes them off one at a time
    MUD_ZONES.forEach((d, j) => {
      const on = st < 2 || (st === 2 && j >= n);
      if (!on) return;
      const wet = st >= 1 || j < n;
      P(p, d, wet ? '#5a3a24' : '#8a6242', { 'stroke-width': 1.2, 'data-mud': j });
      patch(p, d, wet ? '#6c4a30' : '#a57c58', 0.35).setAttribute('transform', 'translate(-2 -2) scale(0.9)');
    });
    if (st < 3) Ln(p, 'M-20,-18 L-8,-13 M20,-18 L8,-13', INK, 1.4);       // worried brows until he is nearly clean
    // water drops while he is being made wet
    if (st === 0) DRIPS.slice(0, n * 2).forEach(([x, y]) => P(p, `M${x},${y - 5} C${x + 4},${y} ${x + 3},${y + 4} ${x},${y + 4} C${x - 3},${y + 4} ${x - 4},${y} ${x},${y - 5}Z`, '#6fd3f2', { 'stroke-width': 0.9 }));
    // bubbles: put on with the soap, washed off with the hose
    BUBBLE_ZONES.forEach((list, j) => {
      const on = (st === 1 && j < n) || st === 2 || (st === 3 && j >= n);
      if (!on) return;
      list.forEach(([x, y, r]) => { C(p, x, y, r, '#f4fbff', { 'stroke-width': 0.9, 'data-bubble-zone': j }); C(p, x - r * 0.3, y - r * 0.3, r * 0.25, '#ffffff', NO); });
    });
    if (st >= 4) [[-52, -40], [48, -44], [56, 20], [-56, 26]].forEach(([x, y]) => P(p, `M${x},${y - 9} Q${x + 2},${y - 2} ${x + 9},${y} Q${x + 2},${y + 2} ${x},${y + 9} Q${x - 2},${y + 2} ${x - 9},${y} Q${x - 2},${y - 2} ${x},${y - 9}Z`, '#fff7b0', { 'stroke-width': 0.9 }));
  }

  function drawTools() {
    TOOLS.forEach(t => {
      const n = toolG[t];
      while (n.firstChild) n.removeChild(n.firstChild);
      const sel = b.tool === t;
      n.parentNode.setAttribute('data-have', have(t) ? '1' : '0');
      n.parentNode.setAttribute('data-sel', sel ? '1' : '0');
      if (!have(t)) {
        el('rect', { x: -60, y: -60, width: 120, height: 120, rx: 24, fill: '#f3e3b8', stroke: UI.panelDark, 'stroke-width': 4, 'stroke-dasharray': '12 10' }, n);
        game.icon(n, t, 0, 2, 0.95, { class: 'sil', opacity: 0.4 });
        return;
      }
      if (sel) el('rect', { x: -68, y: -68, width: 136, height: 136, rx: 30, fill: UI.gold, opacity: 0.6 }, n);
      R(n, -60, -60, 120, 120, sel ? '#fff2a8' : UI.paper, { rx: 24, 'stroke-width': 4 });
      game.icon(n, t, 0, 2, 0.95);
    });
  }

  return {
    sync() { drawPeanut(); drawTools(); },
    /** Pip's clear hint: the tool for this step, or Peanut once it is in hand. */
    sparkle() {
      const t = BATH.steps[b.stage];
      if (!t) return;
      if (b.tool === t) game.sparkle({ x: X + 130, y: Y + 130, w: 300, h: 320 });
      else game.sparkle(toolRect[t]);
    },
  };
}
