// Hints from Pip. The first tap gives a gentle nudge. A second tap, with nothing
// changed in between, gives a clear instruction and makes the right thing sparkle.

import { el, wait } from './svg.js';
import { sparkleStar } from './art/ui.js';

const PIP_MOUTH = { x: 928, y: 652 };

export function initHints(game) {
  let last = null;   // { room, id, version }

  /** Twinkling stars around a rectangle, drawn above the dark. */
  function sparkleRect(r) {
    const g = el('g', { 'data-sparkle': '1' }, game.layers.fx);
    const pts = [[0.08, 0.1], [0.92, 0.14], [0.5, -0.04], [0.04, 0.82], [0.96, 0.8], [0.5, 1.02], [0.28, 0.5], [0.74, 0.44]];
    pts.forEach(([u, v], i) => {
      const s = el('g', { transform: `translate(${r.x + r.w * u} ${r.y + r.h * v})` }, g);
      const star = el('g', { class: 'twinkle', style: `animation-delay:${(i % 4) * 0.16}s` }, s);
      sparkleStar(star, 11 + (i % 3) * 4);
    });
    wait(3000).then(() => g.remove());
  }

  /** Sparkle a room object, a HUD part ('map', 'notebook', 'pip'), a rect, or a list of them. */
  game.sparkle = target => {
    if (!target) return;
    if (Array.isArray(target)) { target.forEach(game.sparkle); return; }
    if (typeof target === 'object') { sparkleRect(target); return; }
    if (target.startsWith('item:')) {
      const p = game.hud.slot(target.slice(5));
      if (p) sparkleRect({ x: p.x - 40, y: p.y - 36, w: 80, h: 72 });
      return;
    }
    const hudRect = game.hud.rect(target);
    if (hudRect) { sparkleRect(hudRect); game.hud.pulse(target); return; }
    const box = game.objBox(target);
    if (box) sparkleRect(box);
  };

  /** A burst of stars for a notable find. */
  game.burst = pt => {
    const g = el('g', null, game.layers.fx);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, d = 46 + (i % 2) * 22;
      const s = el('g', { transform: `translate(${pt.x + Math.cos(a) * d} ${pt.y + Math.sin(a) * d})` }, g);
      const star = el('g', { class: 'twinkle', style: `animation-iteration-count:1;animation-duration:.9s;animation-delay:${(i % 3) * 0.06}s` }, s);
      sparkleStar(star, 12 + (i % 3) * 3);
    }
    wait(1200).then(() => g.remove());
  };

  game.hints = {
    async ask() {
      if (game.busy > 0 || !game.state || !game.room) return;
      const s = game.state;
      const T = game.T;
      const h = s.ended ? null : game.room.hint?.(s, game);
      game.sfx.hint();
      await game.run(async () => {
        if (!h) {
          last = null;
          game.hud.pulse('map');
          await game.say(PIP_MOUTH, T.ui.allDone, { tint: '#fff7cf', kind: 'hint' });
          return;
        }
        const same = last && last.room === s.room && last.id === h.id && last.version === game.version;
        const clearLevel = same || !h.clear;
        last = { room: s.room, id: h.id, version: game.version };
        if (clearLevel) {
          if (h.inCloseup && game.closeup?.id === h.inCloseup.id) game.closeup.api.sparkle?.(h.inCloseup.what);
          else game.sparkle(h.sparkle);
        }
        await game.say(PIP_MOUTH, clearLevel ? (h.clear || h.nudge) : h.nudge, { tint: '#fff7cf', kind: 'hint' });
      });
    },
    reset() { last = null; },
  };
}
