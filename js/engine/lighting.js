// Power-cut lighting. Rooms are drawn fully lit; this lays one dark blue sheet
// over them with stepped pools of light cut out for lamps, glowing creatures and
// Pip's headlamp. The sheet lives in its own SVG so the mask is painted once and
// never redrawn while the room animates. A daytime level (theme.dark false) never shows it.

import { el, clear, wait, W, H } from './svg.js';
import { NIGHT } from './art/palette.js';

const PIP_LAMP = { x: 868, y: 604, r: 150 };

export function initLighting(game) {
  const svg = game.svg.dark;
  const defs = el('defs', null, svg);
  const mask = el('mask', { id: 'light-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, defs);
  el('rect', { width: W, height: H, fill: NIGHT.color, opacity: NIGHT.opacity, mask: 'url(#light-mask)' }, svg);
  let key = '';

  game.light = {
    /** lights: [{ x, y, r | rx+ry, a }]  a = strength, 1 is brightest. */
    set(lights) {
      const all = [...(lights || []), PIP_LAMP];
      const k = JSON.stringify(all);
      if (k === key) return;
      key = k;
      clear(mask);
      el('rect', { width: W, height: H, fill: '#fff' }, mask);
      for (const l of all) {
        const rx = l.rx ?? l.r, ry = l.ry ?? l.r, a = l.a ?? 1;
        for (const [scale, o] of NIGHT.steps) {
          el('ellipse', { cx: l.x, cy: l.y, rx: rx * scale, ry: ry * scale, fill: '#000', opacity: o * a }, mask);
        }
      }
    },
    /** Dark on or off. Off is the bright look used after the ending. */
    show(on) {
      svg.style.display = on && game.theme.dark ? '' : 'none';
      svg.style.opacity = '';
    },
    /** A flash of lightning: the whole sheet thins for a moment. */
    flash() {
      if (svg.animate) svg.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 0.8 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' });
    },
    /** The power comes back: flicker, then the dark fades away. */
    async powerOn() {
      for (const o of [0.5, 1, 0.3, 0.9, 0.15]) { svg.style.opacity = o; await wait(130); }
      if (svg.animate) await svg.animate([{ opacity: 0.15 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }).finished.catch(() => {});
      svg.getAnimations?.().forEach(a => a.cancel());
      game.light.show(false);
    },
  };
}
