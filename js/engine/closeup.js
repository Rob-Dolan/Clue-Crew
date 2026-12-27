// Close-up panels that open over the room (lock, pipe board, feeding bowl, lost box).
// A close-up shuts with its large X button or a tap outside it.

import { el, clear, W, H } from './svg.js';
import { UI, OUT } from './art/palette.js';
import { C, Ln } from './art/kit.js';

export const PANEL = { x: 132, y: 104, w: 750, h: 556 };

export function initCloseups(game) {
  const layer = game.layers.closeup;
  game.closeup = null;

  // While a close-up is open the room behind it stands still, so that the puzzle
  // gets the whole frame rate. CSS animations stop with the "paused" class; script
  // animations (Web Animations) are paused here and set going again on close.
  let held = [];
  function holdRoom(on) {
    game.depthHost.classList.toggle('paused', on);
    game.svg.room.classList.toggle('paused', on);
    try {
      if (on) {
        const css = window.CSSAnimation;
        held = document.getAnimations().filter(a => {
          const t = a.effect && a.effect.target;
          return t && a.playState === 'running' && !(css && a instanceof css) && (game.depthHost.contains(t) || game.svg.room.contains(t));
        });
        held.forEach(a => a.pause());
      } else {
        held.forEach(a => { if (a.playState === 'paused') a.play(); });
        held = [];
      }
    } catch { held = []; }
  }

  game.openCloseup = (id, arg) => {
    game.closeCloseup();
    if (game.selected) game.select(null, true);
    const back = el('rect', { width: W, height: H, fill: '#050a25', opacity: 0.66, 'data-ui': 'closeup-back' }, layer);
    game.tap(back, () => game.closeCloseup());
    const root = el('g', { 'data-closeup': id }, layer);
    const pop = el('g', { class: 'popin' }, root);
    const panel = el('rect', { x: PANEL.x, y: PANEL.y, width: PANEL.w, height: PANEL.h, rx: 30, fill: UI.panel, ...OUT, 'stroke-width': 5 }, pop);
    el('rect', { x: PANEL.x + 10, y: PANEL.y + 10, width: PANEL.w - 20, height: PANEL.h - 20, rx: 22, fill: 'none', stroke: UI.panelDark, 'stroke-width': 4 }, pop);
    game.tap(panel, () => {});
    const body = el('g', null, pop);
    const api = game.level.closeups[id](game, body, PANEL, arg) || {};
    const x = el('g', { transform: `translate(${PANEL.x + PANEL.w - 8} ${PANEL.y + 8})`, 'data-ui': 'closeup-x' }, pop);
    C(x, 0, 0, 37, UI.red, { 'stroke-width': 4 });
    Ln(x, 'M-13,-13 L13,13 M13,-13 L-13,13', '#fff', 9);
    game.tap(x, () => { game.sfx.bloop(); game.closeCloseup(); });
    game.closeup = { id, api, root: pop };
    api.sync?.();
    game.audio.setCloseup(true);
    game.sfx.swoosh();
    holdRoom(true);
  };

  game.closeCloseup = () => {
    if (!game.closeup) return;
    const c = game.closeup;
    game.closeup = null;
    clear(layer);
    holdRoom(false);
    c.api.onClose?.();
    game.audio.setCloseup(false);
  };
}
