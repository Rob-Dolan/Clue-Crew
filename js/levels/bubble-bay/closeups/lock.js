// Close-up: the three-dial number lock on Tuck's travel tank. Code 6-9-8.

import { el, label, flash } from '../../../engine/svg.js';
import { UI } from '../../../engine/art/palette.js';
import { P, C, R, G, Ln, patch } from '../../../engine/art/kit.js';
import { uiIcon } from '../../../engine/art/ui.js';
import { LOCK } from '../puzzles.js';

export function lock(game, g, panel) {
  const s = game.state;
  const digits = [];
  const body = el('g', null, g);

  // brass lock body
  R(body, panel.x + 34, panel.y + 34, 566, panel.h - 68, '#dba63f', { rx: 30, 'stroke-width': 4 });
  patch(body, `M${panel.x + 48},${panel.y + 48} h538 v26 h-538Z`, '#f2c766', 0.9);
  [[52, 52], [582, 52], [52, panel.h - 52], [582, panel.h - 52]].forEach(([x, y]) => C(body, panel.x + x, panel.y + y, 7, '#b07a22'));

  const button = (name, cx, cy, icon, fn) => {
    const b = G(body, cx, cy, 1, { 'data-ui': name });
    const inner = el('g', null, b);
    R(inner, -58, -38, 116, 76, UI.paper, { rx: 20 });
    uiIcon(inner, icon, 0, 0, 0.95);
    game.tap(b, () => { fn(); flash(inner, 'pop', 300); });
  };

  LOCK.shadows.forEach((sh, i) => {
    const cx = panel.x + 136 + i * 178;
    // the same three shadows, engraved above the dials
    R(body, cx - 64, panel.y + 56, 128, 108, '#b98628', { rx: 16 });
    game.icon(body, sh.creature, cx, panel.y + 110, 0.98, { class: 'shadow' });
    button(`dial-up-${i}`, cx, panel.y + 216, 'up', () => turn(i, 1));
    R(body, cx - 58, panel.y + 266, 116, 124, '#fffdf2', { rx: 18, 'stroke-width': 4 });
    patch(body, `M${cx - 52},${panel.y + 272} h104 v18 h-104Z`, '#d9d2bb', 0.7);
    digits[i] = label(body, '0', cx, panel.y + 362, 96);
    digits[i].setAttribute('data-ui', `dial-${i}`);
    button(`dial-down-${i}`, cx, panel.y + 440, 'down', () => turn(i, -1));
  });

  // round Open button
  const open = G(body, panel.x + 668, panel.y + 300, 1, { 'data-ui': 'lock-open' });
  const openIn = el('g', { class: 'pulse-loop' }, open);
  C(openIn, 0, 0, 62, UI.green, { 'stroke-width': 5 });
  Ln(openIn, 'M-14,-8 V-22 C-14,-44 20,-44 20,-22', '#fff', 9);
  R(openIn, -24, -8, 48, 40, '#fff', { rx: 9 });
  C(openIn, 0, 10, 6, UI.greenDark);
  game.tap(open, () => {
    const code = s.puzzles.lock;
    if (LOCK.code.every((d, i) => code[i] === d)) {
      game.closeCloseup();
      game.run(() => game.rescue('tuck'));
    } else {
      game.sfx.bwomp();
      flash(body, 'shake', 500);   // a gentle wobble, nothing is lost
    }
  });

  function turn(i, d) {
    const v = (s.puzzles.lock[i] + d + 10) % 10;
    s.puzzles.lock[i] = v;
    game.sfx.dial(v);
    game.commit();
  }

  return {
    sync() { digits.forEach((t, i) => { t.textContent = String(s.puzzles.lock[i]); }); },
  };
}
