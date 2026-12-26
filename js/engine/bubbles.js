// Speech bubbles, picture thought bubbles and pop-up cards.
// Text bubbles are modal: any tap moves to the next bubble.

import { el, wrapLines, textWidth, label, W, H } from './svg.js';
import { OUT, UI } from './art/palette.js';

const SIZE = 34;        // bubble text size in stage units
const LINE = 44;
const MAX_W = 520;

export function initBubbles(game) {
  const layer = game.layers.bubbles;
  let modal = null;       // { done }
  let soft = null;        // picture bubble that goes away on the next tap
  let softTimer = 0;
  let shownAt = 0;

  function place(anchor, w, h) {
    let side = 'down';
    let y = anchor.y - 34 - h;
    if (y < 100) { side = 'up'; y = Math.min(anchor.y + 34, H - 104 - h); }
    const x = Math.max(18, Math.min(W - 18 - w, anchor.x - w / 2));
    return { x, y, side };
  }

  function outline(x, y, w, h, side, ax, ay) {
    const r = 26;
    const tx = Math.max(x + r + 22, Math.min(x + w - r - 22, ax));
    const top = side === 'up' ? `H${tx - 18} L${ax},${ay + 8} L${tx + 18},${y}` : '';
    const bot = side === 'down' ? `H${tx + 18} L${ax},${ay - 8} L${tx - 18},${y + h}` : '';
    return `M${x + r},${y} ${top} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} ${bot} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y}Z`;
  }

  function showLine(anchor, line, opts) {
    return new Promise(resolve => {
      const lines = wrapLines(line, SIZE, MAX_W);
      const tw = Math.max(...lines.map(l => textWidth(l, SIZE)));
      const w = Math.max(190, tw + 68), h = lines.length * LINE + 46;
      const { x, y, side } = place(anchor, w, h);
      const node = el('g', { 'data-bubble': opts.kind || 'say' }, layer);
      const inner = el('g', { class: 'popin' }, node);
      el('path', { d: outline(x, y, w, h, side, anchor.x, anchor.y), fill: opts.tint || '#ffffff', ...OUT, 'stroke-width': 4 }, inner);
      lines.forEach((l, i) => label(inner, l, x + w / 2, y + 23 + LINE * i + SIZE * 0.82, SIZE));
      const next = el('g', { transform: `translate(${x + w - 24} ${y + h - 17})` }, inner);
      el('path', { d: 'M-9,-6 L9,-6 L0,8Z', fill: UI.goldDark, class: 'bob' }, next);
      shownAt = performance.now();
      game.sfx.bubble();
      modal = { done() { node.remove(); modal = null; resolve(); } };
    });
  }

  game.bubbles = {
    modal: () => !!modal,
    /** Tap while a modal bubble is up. A short guard stops a double tap skipping a line. */
    advance() {
      if (!modal || performance.now() - shownAt < 220) return;
      game.sfx.bloop();
      modal.done();
    },
    dismissSoft() {
      if (!soft) return;
      clearTimeout(softTimer);
      soft.remove();
      soft = null;
    },
  };

  /** Speak one or more bubbles from a room object (id) or a point. */
  game.say = async (who, lines, opts = {}) => {
    game.bubbles.dismissSoft();
    for (const line of [].concat(lines)) await showLine(game.anchor(who), line, opts);
  };

  /** Picture-only thought bubble. draw(g) draws around (0, 0) in about 110 x 80. */
  game.think = (who, draw, opts = {}) => {
    game.bubbles.dismissSoft();
    const a = game.anchor(who);
    const w = opts.w || 150, h = opts.h || 110;
    let y = a.y - 50 - h, up = false;
    if (y < 100) { y = a.y + 50; up = true; }
    const x = Math.max(18, Math.min(W - 18 - w, a.x - w / 2 + (opts.dx || 0)));
    const node = el('g', { 'data-bubble': 'think' }, layer);
    const inner = el('g', { class: 'popin' }, node);
    const cx = Math.max(x + 30, Math.min(x + w - 30, a.x));
    el('circle', { cx: a.x, cy: a.y + (up ? 10 : -10), r: 6, fill: '#fff', ...OUT }, inner);
    el('circle', { cx: (a.x + cx) / 2, cy: a.y + (up ? 30 : -30), r: 10, fill: '#fff', ...OUT }, inner);
    el('rect', { x, y, width: w, height: h, rx: 46, fill: '#fff', ...OUT, 'stroke-width': 4 }, inner);
    draw(el('g', { transform: `translate(${x + w / 2} ${y + h / 2})` }, inner));
    game.sfx.bubble();
    soft = node;
    softTimer = setTimeout(() => { if (soft === node) game.bubbles.dismissSoft(); }, opts.ms || 3200);
    return node;
  };

  /** A modal pop-up (sticker, clue card). draw(g) draws around the stage centre. Tap closes it. */
  game.popup = (draw, opts = {}) => new Promise(resolve => {
    game.bubbles.dismissSoft();
    const node = el('g', { 'data-bubble': opts.kind || 'popup' }, layer);
    el('rect', { width: W, height: H, fill: '#050a25', opacity: 0.6 }, node);
    const inner = el('g', { class: 'popin' }, node);
    draw(el('g', { transform: `translate(${W / 2} ${opts.cy || 372})` }, inner));
    shownAt = performance.now();
    modal = { done() { node.remove(); modal = null; resolve(); } };
  });
}
