// The stage: three stacked SVGs that share one 1024 x 768 viewBox.
//   depth     the room's art: one SVG per depth layer, each its own compositor layer,
//             so the slow depth sway moves them without repainting anything
//   room-svg  the room's tappable areas and tap effects (and grey-box rooms)
//   dark-svg  the power-cut overlay (its own layer, so it is never repainted by room animation)
//   ui-svg    HUD, close-ups, bubbles, map and screens
// One pointerdown listener turns touches and mouse clicks into taps.

import { el, W, H } from './svg.js';

export function initStage(game) {
  const host = document.getElementById('stage');
  const mk = id => {
    const s = el('svg', { id, viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet' });
    host.appendChild(s);
    return s;
  };
  const depth = document.createElement('div');
  depth.id = 'depth';
  host.appendChild(depth);
  const room = mk('room-svg'), dark = mk('dark-svg'), ui = mk('ui-svg');
  game.depthHost = depth;
  const L = id => el('g', { id }, ui);
  game.host = host;
  game.svg = { room, dark, ui };
  game.layers = {
    room: el('g', { id: 'room' }, room),
    bag: L('bag'), closeup: L('closeup'), hud: L('hud'), notebook: L('notebook'),
    bubbles: L('bubbles'), map: L('map'), screens: L('screens'), fx: L('fx'),
  };

  function fit() {
    const s = Math.min(window.innerWidth / W, window.innerHeight / H);
    host.style.width = Math.floor(W * s) + 'px';
    host.style.height = Math.floor(H * s) + 'px';
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 250));

  /** Make a node tappable. */
  game.tap = (node, fn) => {
    node.setAttribute('data-tap', '');
    node.__tap = fn;
    return node;
  };

  game.toStage = e => {
    const r = host.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  };

  host.addEventListener('pointerdown', e => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    game.audio.unlock();
    const pt = game.toStage(e);
    if (game.bubbles.modal()) { game.bubbles.advance(); return; }
    game.bubbles.dismissSoft();
    if (game.busy > 0) return;
    let n = e.target;
    while (n && n !== host && !n.__tap) n = n.parentNode;
    if (n && n.__tap) n.__tap(pt);
    else if (game.bgTap) game.bgTap(pt);
  });

  // Browser behaviour: no zoom, scroll, selection, long-press menu.
  const stop = e => e.preventDefault();
  for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) {
    document.addEventListener(type, stop, { passive: false });
  }
  document.addEventListener('touchmove', stop, { passive: false });
  document.addEventListener('touchend', () => game.audio.unlock(), { passive: true });
  document.addEventListener('click', () => game.audio.unlock());
}
