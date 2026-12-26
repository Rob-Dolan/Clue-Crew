// Grey-box room renderer (build stage 1). A room without art is drawn as plain
// labelled rectangles, one per tappable thing, so all the logic can be played
// and tested before any pictures exist.

import { el, label, W, H } from './svg.js';
import { INK } from './art/palette.js';

export function greybox(game, room, layer) {
  const parts = {};
  const recs = [];
  el('rect', { width: W, height: H, fill: room.color || '#44506e' }, layer);
  el('rect', { y: 540, width: W, height: 228, fill: '#000', opacity: 0.16 }, layer);
  label(layer, room.name, 512, 640, 54, { fill: '#ffffff' }).setAttribute('opacity', '0.28');

  for (const o of room.objects) {
    const g = el('g', { 'data-part': o.id }, layer);
    const inner = el('g', null, g);
    const rect = el('rect', { rx: 12, fill: '#cfd6e6', stroke: INK, 'stroke-width': 3 }, inner);
    const text = el('g', null, inner);
    parts[o.id] = inner;
    recs.push({ o, g, rect, text });
  }

  return {
    parts,
    sync(s) {
      for (const { o, g, rect, text } of recs) {
        const on = !o.show || !!o.show(s);
        g.style.display = on ? '' : 'none';
        if (!on) continue;
        const [x, y, w, h] = typeof o.box === 'function' ? o.box(s) : o.box;
        rect.setAttribute('x', x); rect.setAttribute('y', y); rect.setAttribute('width', w); rect.setAttribute('height', h);
        const str = typeof o.label === 'function' ? o.label(s) : (o.label || o.id);
        if (text.dataset.str !== str) {
          text.dataset.str = str;
          while (text.firstChild) text.removeChild(text.firstChild);
          const lines = str.split('\n');
          lines.forEach((l, i) => label(text, l, 0, (i - (lines.length - 1) / 2) * 20 + 6, 17));
        }
        text.setAttribute('transform', `translate(${x + w / 2} ${y + h / 2})`);
      }
    },
  };
}
