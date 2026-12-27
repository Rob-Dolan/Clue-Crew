// The map: a full-screen floor plan. Every room is open from the start and
// tapping a tile goes straight there.

import { el, clear, label, W, H } from './svg.js';
import { UI, OUT } from './art/palette.js';
import { C, R, G, Ln, darken, lighten } from './art/kit.js';
import { drawPip, uiIcon } from './art/ui.js';

export function initMap(game) {
  const layer = game.layers.map;
  const level = game.level;

  function draw() {
    clear(layer);
    const s = game.state;
    const root = el('g', { 'data-overlay': 'map' }, layer);
    const mc = game.theme.map;
    const back = el('rect', { width: W, height: H, fill: mc.back }, root);
    game.tap(back, () => {});
    // floor-plan paper
    R(root, 20, 20, W - 40, H - 40, mc.paper, { rx: 30, 'stroke-width': 5 });
    el('path', { d: 'M60,60 H964 M60,708 H964', stroke: mc.line, 'stroke-width': 3, 'stroke-dasharray': '4 12', fill: 'none' }, root);

    const rows = level.map.length, cols = level.map[0].length;
    const gx = 22, gy = 20, x0 = 46, y0 = 100;
    const tw = (W - x0 * 2 - gx * (cols - 1)) / cols, th = (H - y0 - 34 - gy * (rows - 1)) / rows;
    const homes = Object.fromEntries(level.creatures.map(c => [c.home, c.id]));

    // corridors between the rooms
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cx = x0 + c * (tw + gx) + tw / 2, cy = y0 + r * (th + gy) + th / 2;
      if (c < cols - 1) el('rect', { x: cx, y: cy - 16, width: tw + gx, height: 32, fill: mc.path }, root);
      if (r < rows - 1) el('rect', { x: cx - 16, y: cy, width: 32, height: th + gy, fill: mc.path }, root);
    }

    level.map.forEach((row, r) => row.forEach((id, c) => {
      const room = level.rooms[id];
      const x = x0 + c * (tw + gx), y = y0 + r * (th + gy);
      const here = s.room === id;
      const tile = G(root, x, y, 1, { 'data-ui': 'map-' + id, 'data-here': here ? '1' : '0' });
      const col = room.color || '#5577aa';
      R(tile, 0, 0, tw, th, col, { rx: 22, 'stroke-width': here ? 6 : 4, stroke: here ? UI.gold : OUT.stroke });
      el('rect', { x: 6, y: th - 62, width: tw - 12, height: 56, rx: 16, fill: darken(col, 0.3) }, tile);
      el('rect', { x: 8, y: 8, width: tw - 16, height: 16, rx: 8, fill: lighten(col, 0.25), opacity: 0.8 }, tile);
      game.icon(tile, 'room:' + id, tw / 2, th / 2 - 26, 1.12);
      label(tile, room.name, tw / 2, th - 24, 25, { fill: '#fff' });
      if (homes[id] && s.rescued.includes(homes[id])) uiIcon(tile, 'star', tw - 40, 44, 0.9, { 'data-star': homes[id] });
      if (here) {
        const p = G(tile, 52, 52, 0.62, { 'data-pip-here': '1' });
        drawPip(el('g', { class: 'bob' }, p));
      }
      game.tap(tile, () => {
        game.map.close();
        if (id !== s.room) game.enterRoom(id);
        else game.sfx.bloop();
      });
    }));

    // header: map picture, and a close button
    uiIcon(root, 'map', 512, 58, 0.78);
    const x = G(root, 966, 58, 1, { 'data-ui': 'map-x' });
    C(x, 0, 0, 37, UI.red, { 'stroke-width': 4 });
    Ln(x, 'M-13,-13 L13,13 M13,-13 L-13,13', '#fff', 9);
    game.tap(x, () => { game.sfx.bloop(); game.map.close(); });
  }

  game.map = {
    open() { game.overlay = 'map'; draw(); game.sfx.swoosh(); },
    close() { clear(layer); if (game.overlay === 'map') game.overlay = null; },
  };
}
