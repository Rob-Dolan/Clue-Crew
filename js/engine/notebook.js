// The Notebook: every clue card and creature sticker the player has found.
// It records what was seen and never solves anything.

import { el, clear, label, flash, W, H } from './svg.js';
import { UI, OUT } from './art/palette.js';
import { C, R, G, Ln } from './art/kit.js';

export function initNotebook(game) {
  const layer = game.layers.notebook;
  const level = game.level;

  /** A sticker drawn around (0, 0); size is the side of its square. */
  function drawSticker(parent, entry, size, big) {
    const s = size / 2;
    R(parent, -s, -s, size, size, '#ffffff', { rx: size * 0.14, 'stroke-width': big ? 5 : 3 });
    el('rect', { x: -s + 7, y: -s + 7, width: size - 14, height: size - 14, rx: size * 0.1, fill: entry.tint || '#dff3ff' }, parent);
    game.icon(parent, entry.icon, big ? 0 : -4, -size * 0.1, size / (big ? 150 : 135));
    const numbered = entry.num != null;          // a sticker may carry a number (a clue) or just a name
    if (numbered) {
      const r = size * (big ? 0.15 : 0.19);
      C(parent, s - r * 0.9, -s + r * 0.9, r, UI.gold);
      label(parent, String(entry.num), s - r * 0.9, -s + r * 0.9 + r * 0.42, r * 1.25);
    }
    if (big) label(parent, numbered ? `${entry.name} ${entry.num}` : entry.name, 0, s - 22, 36);
    else label(parent, entry.name, 0, s - 9, 15);
  }

  const showSticker = id => {
    const e = level.notebook[id];
    return game.popup(g => drawSticker(g, e, 340, true), { kind: 'sticker' });
  };

  /** Show a clue card full size. Tap anywhere (or its X) to close. */
  game.showCard = id => game.popup(g => {
    level.notebook[id].draw(game, g);
    const x = G(g, 300, -200);
    C(x, 0, 0, 34, UI.red, { 'stroke-width': 4 });
    Ln(x, 'M-12,-12 L12,12 M12,-12 L-12,12', '#fff', 8);
  }, { kind: 'card' });

  /** Add an entry. Returns true when it is new. */
  game.addNote = id => {
    const nb = game.state.notebook;
    if (nb.includes(id)) return false;
    nb.push(id);
    game.commit();
    return true;
  };
  game.noted = id => game.state.notebook.includes(id);

  /** A creature sticker pops up, then goes into the Notebook. */
  game.sticker = async (id, from) => {
    const isNew = game.addNote(id);
    if (isNew) game.sfx.sticker(); else game.sfx.bloop();
    await showSticker(id);
    if (isNew) {
      const r = game.hud.rect('notebook');
      await game.hud.fly(level.notebook[id].icon, { x: W / 2, y: 372 }, { x: r.x + r.w / 2, y: r.y + r.h / 2 });
      game.hud.pulse('notebook');
    }
  };

  function draw() {
    clear(layer);
    const s = game.state;
    const back = el('rect', { width: W, height: H, fill: '#050a25', opacity: 0.7, 'data-ui': 'notebook-back' }, layer);
    game.tap(back, () => game.notebook.close());
    const book = el('g', { class: 'popin', 'data-overlay': 'notebook' }, layer);
    const cover = R(book, 56, 70, 912, 590, '#ff8a6b', { rx: 26, 'stroke-width': 5 });
    game.tap(cover, () => {});
    R(book, 74, 86, 432, 558, '#fffdf2', { rx: 14 });
    R(book, 518, 86, 432, 558, '#fffdf2', { rx: 14 });
    Ln(book, 'M512,86 V644', UI.redDark, 5);
    for (let i = 0; i < 7; i++) el('circle', { cx: 512, cy: 126 + i * 80, r: 7, fill: '#fff', ...OUT }, book);

    // left page: clue cards
    const cards = Object.keys(level.notebook).filter(id => level.notebook[id].kind === 'card');
    cards.forEach((id, i) => {
      const cx = 290, cy = 232 + i * 268;
      if (s.notebook.includes(id)) {
        const g = G(book, cx, cy, 1, { 'data-ui': 'note-' + id });
        level.notebook[id].draw(game, el('g', { transform: 'scale(0.58)' }, g));
        el('rect', { x: -190, y: -122, width: 380, height: 244, fill: 'transparent' }, g);
        game.tap(g, () => { game.sfx.bloop(); game.run(() => game.showCard(id)); });
      } else {
        el('rect', { x: cx - 174, y: cy - 116, width: 348, height: 232, rx: 16, fill: 'none', stroke: '#cdc6e6', 'stroke-width': 4, 'stroke-dasharray': '12 10' }, book);
      }
    });

    // right page: stickers, in the order found
    const total = Object.keys(level.notebook).filter(id => level.notebook[id].kind === 'sticker').length;
    const found = s.notebook.filter(id => level.notebook[id]?.kind === 'sticker');
    const cols = 3, cell = 134, x0 = 734 - cell, y0 = 180;
    for (let i = 0; i < total; i++) {
      const cx = x0 + (i % cols) * cell, cy = y0 + Math.floor(i / cols) * (cell + 16);
      const id = found[i];
      if (id) {
        const g = G(book, cx, cy, 1, { 'data-ui': 'note-' + id });
        drawSticker(g, level.notebook[id], 122, false);
        game.tap(g, () => { game.sfx.bloop(); game.run(() => showSticker(id)); });
      } else {
        el('rect', { x: cx - 58, y: cy - 58, width: 116, height: 116, rx: 16, fill: 'none', stroke: '#cdc6e6', 'stroke-width': 4, 'stroke-dasharray': '12 10' }, book);
      }
    }

    const x = G(book, 962, 78, 1, { 'data-ui': 'notebook-x' });
    C(x, 0, 0, 37, UI.red, { 'stroke-width': 4 });
    Ln(x, 'M-13,-13 L13,13 M13,-13 L-13,13', '#fff', 9);
    game.tap(x, () => { game.sfx.bloop(); game.notebook.close(); });
  }

  game.notebook = {
    open() { game.overlay = 'notebook'; draw(); game.sfx.sticker(); },
    close() { clear(layer); if (game.overlay === 'notebook') game.overlay = null; },
  };
}
