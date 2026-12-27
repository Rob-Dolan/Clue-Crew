// Close-up: the five song bells in Zoo Square. Play Kiki's six-note song.
// The halves of the Song Card that have been found are pinned along the top.

import { el, flash, wait } from '../../../engine/svg.js';
import { UI, INK } from '../../../engine/art/palette.js';
import { P, C, R, G, Ln, NO, patch } from '../../../engine/art/kit.js';
import { BELLS, SONG, songRight } from '../puzzles.js';
import { drawNotes } from '../cards.js';
import { shape } from '../icons.js';

export function bells(game, g, panel) {
  const s = game.state;
  const X = panel.x, Y = panel.y, CX = panel.x + 375;
  const body = el('g', null, g);

  // ---- the card halves found so far ------------------------------------------
  [['song-a', X + 36], ['song-b', X + 352]].forEach(([id, x]) => {
    if (s.notebook.includes(id)) {
      R(body, x, Y + 26, 300, 92, '#fffdf2', { rx: 14, 'stroke-width': 4 });
      for (let i = 0; i < 3; i++) Ln(body, `M${x + 16},${Y + 54 + i * 18} H${x + 284}`, '#d9d2bb', 3);
      drawNotes(game, G(body, x + 150, Y + 72), id, 88, 0.84);
    } else {
      el('rect', { x, y: Y + 26, width: 300, height: 92, rx: 14, fill: 'none', stroke: UI.panelDark, 'stroke-width': 4, 'stroke-dasharray': '12 10' }, body);
      game.icon(body, 'qmark', x + 150, Y + 72, 0.62);
    }
  });

  // ---- the notes played so far ------------------------------------------------
  const slotX = i => CX + (i - 2.5) * 78 + (i > 2 ? 18 : -18);
  R(body, X + 96, Y + 136, 558, 76, '#fff6de', { rx: 26, 'stroke-width': 4 });
  const slots = el('g', null, body);

  // ---- the bells, hung from a beam --------------------------------------------
  R(body, X + 36, Y + 232, 678, 26, '#a5673a', { rx: 10, 'stroke-width': 4 });
  patch(body, `M${X + 46},${Y + 238} h658 v6 h-658Z`, '#c98a4c', 0.9);
  const rects = [];
  BELLS.forEach((b, i) => {
    const cx = CX + (i - 2) * 134;
    const size = 1 - i * 0.045;                        // lower bells are bigger
    const grp = G(body, cx, Y + 258, 1, { 'data-ui': `bell-${i}` });
    const swing = el('g', { style: 'transform-box:fill-box;transform-origin:50% 0%' }, grp);
    const inner = G(swing, 0, 0, size);
    Ln(inner, 'M0,0 V34', INK, 7); Ln(inner, 'M0,0 V34', '#8a6a3c', 3);
    C(inner, 0, 224, 15, b.dark);
    P(inner, 'M-18,34 H18 C22,74 52,110 58,186 C60,204 46,212 0,212 C-46,212 -60,204 -58,186 C-52,110 -22,74 -18,34Z', b.color);
    patch(inner, 'M-12,44 C-20,84 -40,120 -46,180 C-30,130 -12,96 -4,44Z', '#ffffff', 0.32);
    patch(inner, 'M30,100 C44,136 52,170 54,192 C54,200 42,206 20,208 C40,196 40,150 30,100Z', b.dark, 0.55);
    shape(G(inner, 0, 144), b.id, 1.9);
    el('rect', { x: -64, y: 0, width: 128, height: 250, fill: 'transparent' }, grp);
    game.tap(grp, () => ring(i, swing));
    rects[i] = { x: cx - 62, y: Y + 262, w: 124, h: 236 };
  });

  let checking = false;
  function ring(i, swing) {
    if (checking) return;
    game.sfx.note(i);
    flash(swing, 'sway-s', 500);
    s.puzzles.song.push(i);
    game.commit();
    if (s.puzzles.song.length < SONG.length) return;
    check();
  }
  function check() {
    checking = true;
    game.run(async () => {
      await wait(450);
      if (songRight(s.puzzles.song)) {
        game.closeCloseup();
        await game.rescue('kiki');
      } else {
        game.sfx.bwomp();
        await flash(slots, 'shake', 500);     // a gentle wobble, then the row clears
        s.puzzles.song = [];
        game.commit();
        checking = false;
      }
    });
  }

  // a full row left from a game that was closed mid-check is checked now
  if (s.puzzles.song.length >= SONG.length) check();

  return {
    sync() {
      while (slots.firstChild) slots.removeChild(slots.firstChild);
      for (let i = 0; i < SONG.length; i++) {
        const n = s.puzzles.song[i];
        const x = slotX(i);
        if (n == null) el('circle', { cx: x, cy: Y + 174, r: 26, fill: '#f3e3b8', stroke: UI.panelDark, 'stroke-width': 4, 'stroke-dasharray': '7 7', 'data-ui': `song-slot-${i}`, 'data-note': '' }, slots);
        else game.icon(slots, 'note:' + BELLS[n].id, x, Y + 174, 0.8, { 'data-ui': `song-slot-${i}`, 'data-note': n });
      }
    },
    /** Pip's clear hint: the next bell of the song. */
    sparkle() {
      const played = s.puzzles.song;
      const ok = played.every((n, i) => n === SONG[i]);
      const next = ok ? SONG[played.length] : null;
      if (next != null) game.sparkle(rects[next]);
    },
  };
}
