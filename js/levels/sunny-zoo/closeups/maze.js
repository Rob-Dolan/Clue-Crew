// Close-up: the bamboo maze in Panda Garden, seen from above. Tap a square next
// to Bao and he hops there. A puddle needs the plank; a peacock wants the popcorn.

import { el, flash, wait, tween } from '../../../engine/svg.js';
import { UI, INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch } from '../../../engine/art/kit.js';
import { MAZE, isPath, blocker, nextTo, atExit, nextStep } from '../puzzles.js';

const TILE = 96;

export function maze(game, g, panel) {
  const s = game.state;
  const m = s.puzzles.maze;
  const OX = panel.x + 29, OY = panel.y + 38;
  const mid = (c, r) => ({ x: OX + c * TILE + TILE / 2, y: OY + r * TILE + TILE / 2 });

  // ---- ground and hedges --------------------------------------------------------
  R(g, OX - 8, OY - 8, MAZE.cols * TILE + 16, MAZE.rows * TILE + 16, '#3f8f4f', { rx: 18, 'stroke-width': 4 });
  for (let r = 0; r < MAZE.rows; r++) for (let c = 0; c < MAZE.cols; c++) {
    const x = OX + c * TILE, y = OY + r * TILE;
    if (isPath(c, r)) {
      el('rect', { x: x - 0.5, y: y - 0.5, width: TILE + 1, height: TILE + 1, fill: (c + r) % 2 ? '#ecd9a0' : '#f2e2b0' }, g);
    } else {
      el('rect', { x: x - 0.5, y: y - 0.5, width: TILE + 1, height: TILE + 1, fill: '#4fa85a' }, g);
      for (const [dx, dy, rr] of [[26, 30, 20], [66, 26, 18], [48, 62, 22], [22, 72, 14], [76, 70, 15]]) el('circle', { cx: x + dx, cy: y + dy, r: rr, fill: (dx + c) % 2 ? '#6cc070' : '#5ab562' }, g);
    }
  }
  // flowers in the dead ends, and paw prints where Bao has been wandering
  for (const [c, r, col] of [[0, 0, '#ff8ac8'], [6, 0, '#ffc93c'], [0, 4, '#a86cf0'], [2, 0, '#ff8ac8'], [3, 4, '#ffc93c']]) {
    const f = mid(c, r);
    for (const [dx, dy] of [[-26, -22], [24, 20], [-18, 26]]) {
      for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; el('circle', { cx: f.x + dx + Math.cos(a) * 5, cy: f.y + dy + Math.sin(a) * 5, r: 4, fill: col, stroke: INK, 'stroke-width': 1.2 }, g); }
      el('circle', { cx: f.x + dx, cy: f.y + dy, r: 3, fill: '#fff7b0' }, g);
    }
  }
  for (const [c, r] of [[1, 2], [3, 2]]) { const f = mid(c === 1 ? 2 : 3, r); for (const [dx, dy] of [[-30, 30], [-18, 36], [28, -30], [36, -22]]) el('ellipse', { cx: f.x + dx, cy: f.y + dy, rx: 4, ry: 5, fill: '#d4bb7a' }, g); }
  // the gate at the exit: an arch with Bao's tree house on it
  const ex = mid(MAZE.exit.c, MAZE.exit.r);
  R(g, ex.x - 40, ex.y - 40, 80, 80, '#ffe9a0', { rx: 16, 'stroke-width': 3 });
  game.icon(g, 'tree-house', ex.x, ex.y + 2, 0.62);

  // ---- the puddle and the plank ----------------------------------------------------
  const pu = mid(MAZE.puddle.c, MAZE.puddle.r);
  P(g, `M${pu.x - 40},${pu.y + 4} C${pu.x - 44},${pu.y - 26} ${pu.x - 8},${pu.y - 38} ${pu.x + 18},${pu.y - 30} C${pu.x + 44},${pu.y - 22} ${pu.x + 46},${pu.y + 14} ${pu.x + 26},${pu.y + 30} C${pu.x + 2},${pu.y + 42} ${pu.x - 36},${pu.y + 32} ${pu.x - 40},${pu.y + 4}Z`, '#6fd3f2');
  patch(g, `M${pu.x - 26},${pu.y - 8} C${pu.x - 18},${pu.y - 22} ${pu.x},${pu.y - 26} ${pu.x + 12},${pu.y - 22} C${pu.x - 4},${pu.y - 20} ${pu.x - 16},${pu.y - 14} ${pu.x - 26},${pu.y - 8}Z`, '#d6f4ff', 0.9);
  const plank = el('g', { 'data-ui': 'maze-plank' }, g);
  const plankIn = el('g', null, G(plank, pu.x, pu.y));
  R(plankIn, -46, -22, 92, 44, '#c98a4c', { rx: 6 });
  patch(plankIn, 'M-40,-16 h80 v8 h-80Z', '#e3aa64');
  Ln(plankIn, 'M-30,2 H-6 M8,10 H32', '#9a5f2c', 2);

  // ---- tap squares -------------------------------------------------------------------
  const rects = {};
  for (let r = 0; r < MAZE.rows; r++) for (let c = 0; c < MAZE.cols; c++) {
    if (!isPath(c, r)) continue;
    const h = el('rect', { x: OX + c * TILE, y: OY + r * TILE, width: TILE, height: TILE, fill: 'transparent', 'data-ui': `maze-${c}-${r}` }, g);
    game.tap(h, () => tapTile(c, r));
    rects[c + ',' + r] = { x: OX + c * TILE + 4, y: OY + r * TILE + 4, w: TILE - 8, h: TILE - 8 };
  }

  // ---- the peacock and Bao (above the tap squares, so they never block a tap) ---------
  const pea = el('g', { 'data-ui': 'maze-peacock', 'pointer-events': 'none' }, g);
  const peaIn = el('g', null, pea);
  game.icon(peaIn, 'peacock', 0, 0, 0.78);
  const corn = game.icon(peaIn, 'popcorn', 34, 20, 0.42);
  const bao = el('g', { 'data-ui': 'maze-bao', 'pointer-events': 'none' }, g);
  const baoIn = el('g', null, bao);
  game.icon(baoIn, 'bao', 0, -2, 0.8);

  let done = false;          // Bao has reached the gate: no more taps
  function tapTile(c, r) {
    if (done) return;
    const what = blocker(m, c, r);
    if (what === 'puddle') {
      if (game.count('plank') > 0) {
        m.plank = true;
        game.spend('plank');
        game.sfx.clank();
        flash(plankIn, 'pop', 400);
      } else {
        game.sfx.fun('splash');
        flash(baoIn, 'shake', 500);
        game.think(mid(m.c, m.r), b => { game.icon(b, 'plank', -26, 2, 0.7); game.icon(b, 'qmark', 34, 0, 0.6); });
      }
      return;
    }
    if (what === 'peacock') {
      if (game.count('popcorn') > 0) {
        m.fed = true;
        game.spend('popcorn');
        game.sfx.useOk();
        flash(peaIn, 'pop', 400);
      } else {
        game.sfx.fun('honk');
        flash(peaIn, 'wobble', 500);
        game.think(mid(c, r), b => { game.icon(b, 'popcorn', -24, 2, 0.66); game.icon(b, 'heart', 34, -6, 0.5); });
      }
      return;
    }
    if (!nextTo(m, c, r)) { game.sfx.bloop(); flash(baoIn, 'wobble', 400); return; }
    // one hop. A tap during a hop counts too: he simply hops on from where he is going.
    const from = mid(m.c, m.r), to = mid(c, r);
    m.c = c; m.r = r;
    game.sfx.fun('boing');
    game.commit();
    tween(baoIn, [
      { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` },
      { transform: `translate(${(from.x - to.x) / 2}px, ${(from.y - to.y) / 2 - 22}px)`, offset: 0.5 },
      { transform: 'translate(0px, 0px)' },
    ], { duration: 240, easing: 'ease-out', fill: 'none' });
    if (atExit(m)) finish();
  }
  function finish() {
    if (done) return;
    done = true;
    return game.run(async () => {
      game.sfx.twinkle();
      await wait(700);
      game.closeCloseup();
      await game.rescue('bao');
    });
  }
  // Bao reached the gate just as the game was closed: he goes home now
  if (atExit(m) && !game.isHome('bao')) finish();

  return {
    sync() {
      plank.style.display = m.plank ? '' : 'none';
      const p = m.fed ? mid(MAZE.perch.c, MAZE.perch.r) : mid(MAZE.peacock.c, MAZE.peacock.r);
      pea.setAttribute('transform', `translate(${p.x} ${p.y})`);
      pea.setAttribute('data-fed', m.fed ? '1' : '0');
      corn.style.display = m.fed ? '' : 'none';
      const b = mid(m.c, m.r);
      bao.setAttribute('transform', `translate(${b.x} ${b.y})`);
      bao.setAttribute('data-at', `${m.c},${m.r}`);
    },
    /** Pip's clear hint: the next square on the way (the puddle, the peacock, or a step). */
    sparkle() {
      const n = nextStep(m);
      if (n) game.sparkle(rects[n.c + ',' + n.r]);
    },
  };
}
