// Room manager. Only the room on screen exists in the document, so rooms that are
// not on screen cost nothing and their animation is not running.
//
// A room module provides:
//   id, name, color, objects[], hint(state), lights(state), enter(game), bgTap(game, pt)
//   art(game, layer)  -> { parts, sync(state), react, hitParent }   (optional; grey boxes otherwise)
// An object is { id, box | box(state), show(state), fun, tap(game, pt), use: { itemId: fn }, mouth }.

import { el, clear, flash, stageBox, tween } from './svg.js';
import { greybox } from './greybox.js';

const MIN_TAP = 64;   // every tappable thing is at least this wide and high

export function initRooms(game) {
  const layer = game.layers.room;
  const level = game.level;
  let cur = null;   // { room, view, hits }

  function boxOf(o, s) {
    let [x, y, w, h] = typeof o.box === 'function' ? o.box(s) : o.box;
    if (w < MIN_TAP) { x -= (MIN_TAP - w) / 2; w = MIN_TAP; }
    if (h < MIN_TAP) { y -= (MIN_TAP - h) / 2; h = MIN_TAP; }
    return [x, y, w, h];
  }
  const shown = (o, s) => !o.show || !!o.show(s);

  function onObj(o, pt) {
    if (game.selected) {
      const item = game.selected;
      if (o.use && o.use[item]) {
        game.select(null, true);
        game.sfx.useOk();
        game.run(() => o.use[item](game, pt));
      } else {
        game.dropBack(item);
      }
      return;
    }
    if (o.fun) game.sfx.fun(o.sound); else game.sfx.bloop();
    game.run(() => o.tap(game, pt));
  }

  function teardown() {
    try { cur?.view.destroy?.(); } catch (e) { console.error(e); }
    clear(layer);
    game.depthHost.replaceChildren();
    cur = null;
  }

  function build(id) {
    teardown();
    const room = level.rooms[id];
    game.room = room;
    game.host.dataset.room = id;
    const view = room.art ? room.art(game, layer) : greybox(game, room, layer);
    const hitLayer = el('g', { id: 'hits' }, layer);
    const hits = {};
    for (const o of room.objects) {
      const h = el('rect', { 'data-obj': o.id, fill: 'transparent' }, view.hitParent?.[o.id] || hitLayer);
      game.tap(h, pt => onObj(o, pt));
      hits[o.id] = h;
    }
    cur = { room, view, hits };
    game.syncRoom();
    game.audio.setAmbience(room);
    game.audio.setMode(game.state.ended ? 'bright' : (room.music || 'room'));
  }

  /** Bring the room's tappable areas, art and lights in line with the state. */
  game.syncRoom = () => {
    if (!cur || !game.state) return;
    const s = game.state;
    for (const o of cur.room.objects) {
      const h = cur.hits[o.id];
      const on = shown(o, s);
      h.style.display = on ? '' : 'none';
      if (!on) continue;
      const [x, y, w, hh] = boxOf(o, s);
      h.setAttribute('x', x); h.setAttribute('y', y); h.setAttribute('width', w); h.setAttribute('height', hh);
    }
    cur.view.sync?.(s);
    game.light.show(!s.ended);
    if (!s.ended) game.light.set(cur.room.lights ? cur.room.lights(s) : []);
  };

  game.enterRoom = async (id, opts = {}) => {
    const swap = () => {
      game.closeCloseup();
      if (game.selected) game.select(null, true);
      game.state.room = id;
      game.hints.reset();
      build(id);
      game.save();
    };
    game.busy++;
    try {
      if (opts.wipe === false) swap(); else await game.screens.wipe(swap);
    } finally {
      game.busy--;
    }
    if (cur.room.enter) await game.run(() => cur.room.enter(game));
  };

  /**
   * A depth layer for room art. Each is a separate SVG on the same 1024 x 768
   * viewBox; d is how far it drifts (stage units) in the slow automatic sway.
   * Layers are stacked in the order they are made: far background first.
   */
  game.depth = (name, d = 0) => {
    const svg = el('svg', { viewBox: '0 0 1024 768', preserveAspectRatio: 'xMidYMid meet', class: d ? 'depth drift' : 'depth', 'data-layer': name, style: `--d:${d}` });
    game.depthHost.appendChild(svg);
    return svg;
  };

  game.leaveRoom = () => { teardown(); game.room = null; };

  // ---- helpers for room code ----------------------------------------------
  const obj = id => cur?.room.objects.find(o => o.id === id);

  /** Live rectangle of a tappable object in stage units, or null when hidden. */
  game.objBox = id => {
    const h = cur?.hits[id];
    if (!h || h.style.display === 'none') return null;
    return stageBox(h);
  };
  game.center = id => {
    const b = game.objBox(id);
    if (b) return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const o = obj(id);
    if (!o) return { x: 512, y: 384 };
    const [x, y, w, h] = boxOf(o, game.state);
    return { x: x + w / 2, y: y + h / 2 };
  };
  /** Where a bubble's tail points: the object's mouth, or the top of its box. */
  game.anchor = who => {
    if (who && typeof who === 'object') return who;
    const o = obj(who);
    if (o?.mouth) {
      const m = typeof o.mouth === 'function' ? o.mouth(game.state) : o.mouth;
      return { x: m[0], y: m[1] };
    }
    const b = game.objBox(who);
    if (b) return { x: b.x + b.w / 2, y: b.y + 12 };
    const c = game.center(who);
    return { x: c.x, y: c.y - 40 };
  };
  /** The drawn part for an object (for room animations). */
  game.part = id => cur?.view.parts?.[id] || null;
  /** Play an object's reaction: its own animation if the art has one, else a wobble. */
  game.react = (id, anim = 'wobble', ms = 500) => {
    const fn = cur?.view.react?.[id];
    if (fn) return fn(game);
    return flash(game.part(id), anim, ms);
  };
  /** A notable find: sparkle sound and a burst of stars. */
  game.find = id => {
    game.sfx.find();
    game.burst(typeof id === 'string' ? game.center(id) : id);
  };
  /** Rings spreading on glass or water. */
  game.rings = (pt, color = '#ffffff') => {
    for (let i = 0; i < 2; i++) {
      const c = el('circle', { cx: pt.x, cy: pt.y, r: 34, fill: 'none', stroke: color, 'stroke-width': 4, opacity: 0, style: 'transform-box:fill-box;transform-origin:center' }, layer);
      tween(c, [{ transform: 'scale(0.15)', opacity: 0.9 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 700, delay: i * 180, easing: 'ease-out' }).then(() => c.remove());
    }
  };

  game.bgTap = pt => {
    if (game.selected) { game.dropBack(game.selected); return; }
    if (!cur || game.overlay || game.screen || game.closeup) return;
    if (cur.room.bgTap) { game.sfx.fun(cur.room.bgSound); cur.room.bgTap(game, pt); }
  };
}
