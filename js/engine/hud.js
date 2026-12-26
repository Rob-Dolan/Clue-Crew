// The HUD on every room screen: Map and Sound buttons, the three creature badges,
// Pip, and the bag tray with its Notebook button.

import { el, clear, flash, label, tween, wait } from './svg.js';
import { INK, UI, OUT } from './art/palette.js';
import { C, R, G } from './art/kit.js';
import { drawPip, uiIcon } from './art/ui.js';

const SLOT_X = 110, SLOT_Y = 682, SLOT_W = 80, SLOT_H = 72, SLOT_GAP = 8;
const BADGE_Y = 52, BADGE_R = 36;

export function initHud(game) {
  const { hud, bag } = game.layers;
  const level = game.level;
  const rects = {};
  const inners = {};

  // ---- bag tray ------------------------------------------------------------
  R(bag, 10, 674, 872, 88, UI.tray, { rx: 20 });
  el('rect', { x: 16, y: 680, width: 860, height: 10, rx: 5, fill: UI.trayLight, opacity: 0.8 }, bag);
  const slotsG = el('g', { id: 'bag-slots' }, bag);
  let slotPos = {};

  function button(name, x, y, w, h, icon, scale, fn, fill = UI.paper) {
    const grp = G(hud, x, y, 1, { 'data-ui': name });
    const inner = el('g', null, grp);
    R(inner, 0, 0, w, h, fill, { rx: 18 });
    el('rect', { x: 5, y: h - 13, width: w - 10, height: 8, rx: 4, fill: UI.paperDark, opacity: 0.9 }, inner);
    uiIcon(inner, icon, w / 2, h / 2 - 2, scale);
    game.tap(grp, () => {
      if (game.selected) game.select(null, true);
      game.sfx.bloop();
      fn();
    });
    rects[name] = { x, y, w, h };
    inners[name] = inner;
    return grp;
  }

  button('notebook', 18, SLOT_Y, SLOT_W, SLOT_H, 'book', 0.86, () => game.notebook.open());
  button('map', 12, 12, 82, 80, 'map', 0.92, () => { game.closeCloseup(); game.map.open(); });
  button('sound', 930, 12, 82, 80, 'sound', 0.8, () => game.screens.soundPanel());

  // ---- creature badges -----------------------------------------------------
  const badges = {};
  const n = level.creatures.length;
  level.creatures.forEach((c, i) => {
    const x = 512 + (i - (n - 1) / 2) * 84;
    const grp = G(hud, x, BADGE_Y, 1, { 'data-badge': c.id });
    const inner = el('g', null, grp);
    C(inner, 0, 0, BADGE_R, '#cfd4e3', { 'stroke-width': 4 });
    const face = game.icon(inner, c.icon, 0, 1, 0.56);
    badges[c.id] = { grp, inner, ring: inner.firstChild, face };
    rects['badge-' + c.id] = { x: x - BADGE_R, y: BADGE_Y - BADGE_R, w: BADGE_R * 2, h: BADGE_R * 2 };
  });

  // ---- Pip -----------------------------------------------------------------
  const pip = G(hud, 950, 702, 1, { 'data-ui': 'pip' });
  const pipMid = el('g', null, pip);
  const pipIn = el('g', { class: 'bob' }, pipMid);
  drawPip(pipIn);
  el('rect', { x: -62, y: -62, width: 124, height: 120, fill: 'transparent' }, pip);
  game.tap(pip, () => {
    if (game.selected) game.select(null, true);
    game.hints.ask();
  });
  rects.pip = { x: 890, y: 642, w: 122, h: 118 };
  inners.pip = pipMid;

  // ---- bag slots -----------------------------------------------------------
  function renderBag() {
    clear(slotsG);
    slotPos = {};
    if (!game.state) return;
    let i = 0;
    for (const id of Object.keys(level.items)) {
      const count = game.state.bag[id] || 0;
      if (!count) continue;
      const x = SLOT_X + i * (SLOT_W + SLOT_GAP);
      const sel = game.selected === id;
      const sg = el('g', { transform: `translate(${x} ${SLOT_Y - (sel ? 18 : 0)})`, 'data-item': id, 'data-count': count, class: sel ? 'slot sel' : 'slot' }, slotsG);
      const inner = el('g', { class: 'slot-in' }, sg);
      if (sel) el('rect', { x: -7, y: -7, width: SLOT_W + 14, height: SLOT_H + 14, rx: 20, fill: UI.gold, opacity: 0.55 }, inner);
      R(inner, 0, 0, SLOT_W, SLOT_H, sel ? '#fff2a8' : UI.paper, { rx: 14 });
      game.icon(inner, level.items[id].icon, SLOT_W / 2 - 4, SLOT_H / 2 + 3, 0.56);
      C(inner, SLOT_W - 12, 12, 15, UI.gold);
      label(inner, String(count), SLOT_W - 12, 20, 22);
      game.tap(sg, () => game.select(sel ? null : id));
      slotPos[id] = { x: x + SLOT_W / 2, y: SLOT_Y + SLOT_H / 2, node: inner };
      i++;
    }
  }

  /** Select an item in the bag (or null to put it down). */
  game.select = (id, quiet) => {
    game.selected = id && game.count(id) > 0 ? id : null;
    if (!quiet) game.sfx.select();
    renderBag();
  };
  /** The pairing did nothing: the item drops back with a small wobble. */
  game.dropBack = item => {
    game.selected = null;
    renderBag();
    game.sfx.bwomp();
    flash(slotPos[item]?.node, 'wobble', 500);
  };

  game.hud = {
    rect: name => rects[name],
    sync() {
      const s = game.state;
      for (const c of level.creatures) {
        const b = badges[c.id];
        const on = !!s && s.rescued.includes(c.id);
        b.grp.setAttribute('data-on', on ? '1' : '0');
        b.face.setAttribute('class', on ? '' : 'sil');
        b.ring.setAttribute('fill', on ? UI.gold : '#cfd4e3');
      }
      renderBag();
    },
    show(on) {
      hud.style.display = on ? '' : 'none';
      bag.style.display = on ? '' : 'none';
    },
    slot: id => slotPos[id],
    pulse(name) { return flash(inners[name], 'pulse', 2400); },
    pulseBadges() { for (const c of level.creatures) flash(badges[c.id].inner, 'pulse', 2400); },
    /** A creature is home: its badge lights up. */
    async lightBadge(id) {
      game.hud.sync();
      game.sfx.fanfare();
      game.burst({ x: rects['badge-' + id].x + BADGE_R, y: BADGE_Y });
      await flash(badges[id].inner, 'pulse', 1600);
    },
    /** A small picture flies from a point in the room into the bag or Notebook. */
    fly(iconName, from, to) {
      const node = el('g', null, game.layers.fx);
      game.icon(node, iconName, 0, 0, 0.6);
      tween(node, [
        { transform: `translate(${from.x}px, ${from.y}px) scale(1.3)` },
        { transform: `translate(${(from.x + to.x) / 2}px, ${Math.min(from.y, to.y) - 60}px) scale(1.1)`, offset: 0.5 },
        { transform: `translate(${to.x}px, ${to.y}px) scale(0.8)` },
      ], { duration: 420, easing: 'ease-in' }).then(() => node.remove());
      return wait(420);
    },
  };

  // ---- bag helpers ---------------------------------------------------------
  game.count = item => (game.state.bag[item] || 0);
  /** Put items in the bag. from = room object id or a point, for the flying picture. */
  game.give = (item, from, nItems = 1) => {
    game.state.bag[item] = game.count(item) + nItems;
    game.sfx.itemGet();
    game.commit();
    const to = slotPos[item];
    if (from && to) {
      const a = typeof from === 'string' ? game.center(from) : from;
      game.hud.fly(level.items[item].icon, a, to).then(() => flash(slotPos[item]?.node, 'pop', 450));
    }
  };
  game.spend = (item, nItems = 1) => {
    game.state.bag[item] = Math.max(0, game.count(item) - nItems);
    if (!game.state.bag[item]) delete game.state.bag[item];
    if (game.selected === item && !game.state.bag[item]) game.selected = null;
    game.commit();
  };
}
