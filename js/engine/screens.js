// Full-screen moments: title (with the level picker), intro panels, the ending
// caption, the Sound panel and the wipe between rooms.

import { el, clear, label, tween, wait, textWidth, W, H } from './svg.js';
import { UI, OUT, INK } from './art/palette.js';
import { C, R, G, Ln } from './art/kit.js';
import { themeOf } from './theme.js';
import { drawPip, uiIcon } from './art/ui.js';
import { loadState, hasProgress } from './state.js';

export function initScreens(game) {
  const layer = game.layers.screens;
  const fx = game.layers.fx;
  const level = game.level;
  const T = game.T;

  function bigButton(parent, name, cx, cy, w, h, text, icon, fill, fn) {
    const grp = G(parent, cx, cy, 1, { 'data-ui': name });
    const inner = el('g', null, grp);
    R(inner, -w / 2, -h / 2, w, h, fill, { rx: h / 2.4, 'stroke-width': 5 });
    el('rect', { x: -w / 2 + 12, y: -h / 2 + 9, width: w - 24, height: h * 0.2, rx: h * 0.1, fill: '#fff', opacity: 0.28 }, inner);
    const size = Math.min(52, h * 0.44);
    const tw = textWidth(text, size);
    uiIcon(inner, icon, -tw / 2 - 10, 0, h / 110);
    label(inner, text, 24, size * 0.35, size, { fill: '#fff', stroke: INK, strokeW: 6 });
    game.tap(grp, () => { game.audioWanted = true; game.audio.unlock(); game.sfx.bloop(); fn(); });
    return grp;
  }

  const theme = game.theme;

  /** One level's card on the title screen: its three friends and its short name. */
  function levelCard(parent, lv, cx, cy, current) {
    const w = 300, h = 178;
    const th = themeOf(lv);
    const grp = G(parent, cx, cy, current ? 1 : 0.9, { 'data-ui': 'level-' + lv.id, 'data-current': current ? '1' : '0' });
    const inner = el('g', current ? null : { opacity: 0.82 }, grp);
    R(inner, -w / 2, -h / 2, w, h, th.card, { rx: 26, 'stroke-width': current ? 7 : 4, stroke: current ? UI.gold : INK });
    el('rect', { x: -w / 2 + 10, y: -h / 2 + 9, width: w - 20, height: 16, rx: 8, fill: '#fff', opacity: 0.22 }, inner);
    lv.creatures.forEach((c, i) => {
      const x = (i - (lv.creatures.length - 1) / 2) * 90;
      C(inner, x, -24, 38, '#ffffff', { 'stroke-width': 3 });
      const draw = lv.icons[c.icon];
      if (draw) draw(G(inner, x, -23, 0.56));
    });
    label(inner, lv.text.ui.short || lv.text.ui.level, 0, 66, 30, { fill: '#fff', stroke: INK, strokeW: 6 });
    const saved = loadState(lv);
    if (saved && saved.ended) uiIcon(inner, 'star', w / 2 - 24, -h / 2 + 22, 0.8, { 'data-star': lv.id });
    game.tap(grp, () => {
      game.sfx.bloop();
      if (!current) game.chooseLevel(lv.id);
    });
    return grp;
  }

  const screens = {
    // ---- title --------------------------------------------------------------
    title() {
      game.screen = 'title';
      game.overlay = null;
      game.hud.show(false);
      game.light.show(false);
      game.leaveRoom();
      clear(layer);
      const root = el('g', { 'data-screen': 'title' }, layer);
      game.tap(el('rect', { width: W, height: H, fill: theme.back }, root), () => {});
      theme.backdrop(root, game);
      level.titleArt?.(game, root);
      label(root, T.ui.title, 482, 136, 112, { fill: UI.gold, stroke: INK, strokeW: 14 });
      const p = G(root, 842, 104, 1.1);
      drawPip(el('g', { class: 'bob' }, p));
      // one card per level; the gold one is the level in play, a tap on another switches to it
      const n = game.levels.length;
      game.levels.forEach((lv, i) => levelCard(root, lv, 512 + (i - (n - 1) / 2) * 330, 282, lv === level));
      label(root, T.ui.level, 512, 436, 42, { fill: '#ffffff', stroke: INK, strokeW: 8 });
      const saved = loadState(level);
      if (hasProgress(saved)) {
        bigButton(root, 'continue', 512, 536, 420, 108, T.ui.cont, 'play', UI.green, () => game.continueGame(saved));
        bigButton(root, 'new-game', 512, 668, 330, 84, T.ui.newGame, 'again', UI.sea, () => game.newGame());
      } else {
        bigButton(root, 'play', 512, 580, 400, 126, T.ui.play, 'play', UI.green, () => game.newGame());
      }
    },

    // ---- intro: three picture panels with one caption each ------------------
    async intro() {
      game.screen = 'intro';
      for (let i = 0; i < level.intro.length; i++) {
        clear(layer);
        const root = el('g', { 'data-screen': 'intro', 'data-panel': i }, layer);
        el('rect', { width: W, height: H, fill: theme.back }, root);
        const pic = el('g', { class: 'popin' }, root);
        level.intro[i](game, pic);
        R(root, 62, 596, 900, 110, '#ffffff', { rx: 30, 'stroke-width': 5 });
        // the caption sits left of the Next button; a long one is set a little smaller to fit
        const size = Math.max(30, Math.min(40, Math.floor(40 * 730 / Math.max(1, textWidth(T.intro[i], 40)))));
        label(root, T.intro[i], size < 40 ? 458 : 480, 664 - (40 - size) * 0.3, size);
        const nx = G(root, 896, 651);
        C(nx, 0, 0, 40, UI.green, { 'stroke-width': 4 });
        uiIcon(el('g', { class: 'pulse-loop' }, nx), 'play', 0, 0, 0.7);
        await new Promise(resolve => {
          const hit = el('rect', { width: W, height: H, fill: 'transparent', 'data-ui': 'intro-next' }, root);
          const t0 = performance.now();
          game.tap(hit, () => { if (performance.now() - t0 > 250) { game.sfx.bloop(); resolve(); } });
        });
      }
      clear(layer);
      game.screen = null;
    },

    // ---- ending ---------------------------------------------------------------
    async ending() {
      const s = game.state;
      game.busy++;
      try {
        await wait(500);
        game.closeCloseup();
        if (theme.dark) await game.light.powerOn();      // the lights flicker on in the current room
        else await game.run(() => level.endingFx?.(game));   // a daytime level plays its own moment
        s.ended = true;
        game.commit();
        await wait(900);
        game.celebrating = true;
        await game.enterRoom(level.startRoom);
      } finally {
        game.busy--;
      }
      game.sfx.ending();
      screens.caption();
    },

    caption() {
      game.screen = 'ending';
      clear(layer);
      const root = el('g', { 'data-screen': 'ending' }, layer);
      const conf = el('g', null, root);
      theme.confetti(conf, game);
      const pop = el('g', { class: 'popin' }, root);
      game.tap(R(pop, 140, 574, 744, 180, '#ffffff', { rx: 34, 'stroke-width': 5 }), () => {});
      label(pop, T.ui.caseClosed, 512, 632, 42);
      bigButton(pop, 'play-again', 512, 700, 360, 82, T.ui.playAgain, 'again', UI.green, () => { screens.closeCaption(false); game.newGame(); });
      const x = G(pop, 878, 582, 1, { 'data-ui': 'caption-close' });
      C(x, 0, 0, 37, UI.red, { 'stroke-width': 4 });
      Ln(x, 'M-13,-13 L13,13 M13,-13 L-13,13', '#fff', 9);
      game.tap(x, () => { game.sfx.bloop(); screens.closeCaption(true); });
    },

    /** Closing the caption lets the player keep exploring the bright rooms. */
    closeCaption(rebuild) {
      clear(layer);
      game.screen = null;
      game.celebrating = false;
      if (rebuild) game.enterRoom(game.state.room, { wipe: false });
    },

    // ---- Sound panel: two large picture toggles -----------------------------
    soundPanel() {
      if (game.overlay === 'sound') { screens.closeSound(); return; }
      game.overlay = 'sound';
      const root = el('g', { 'data-overlay': 'sound', id: 'sound-panel' }, layer);
      game.tap(el('rect', { width: W, height: H, fill: '#050a25', opacity: 0.35 }, root), () => screens.closeSound());
      const pop = el('g', { class: 'popin' }, root);
      game.tap(R(pop, 664, 104, 348, 196, UI.panel, { rx: 28, 'stroke-width': 5 }), () => {});
      const draw = () => {
        pop.querySelectorAll('[data-toggle]').forEach(n => n.remove());
        [['music', 'note', 754], ['sounds', 'speaker', 922]].forEach(([key, icon, cx]) => {
          const on = !!game.state.settings[key];
          const b = G(pop, cx, 202, 1, { 'data-ui': 'toggle-' + key, 'data-toggle': key, 'data-on': on ? '1' : '0' });
          R(b, -70, -76, 140, 152, on ? '#c9f2d4' : '#e3e3ea', { rx: 24, 'stroke-width': 4 });
          const ic = uiIcon(b, icon, 0, -12, 1.05);
          if (!on) { ic.setAttribute('opacity', '0.45'); uiIcon(b, 'off', 0, -12, 1); }
          C(b, 0, 50, 15, on ? UI.green : UI.grey);
          if (on) uiIcon(b, 'check', 0, 50, 0.36);
          game.tap(b, () => {
            game.state.settings[key] = !on;
            game.save();
            game.audio.apply();
            game.sfx.select();
            draw();
          });
        });
      };
      draw();
    },
    closeSound() {
      const n = layer.querySelector('#sound-panel');
      if (n) n.remove();
      if (game.overlay === 'sound') game.overlay = null;
    },

    // ---- bubble wipe between rooms ------------------------------------------
    async wipe(swap) {
      const g = el('g', { 'data-wipe': '1' }, fx);
      const sheet = el('g', null, g);
      const wc = theme.wipe;
      el('rect', { x: -20, y: 0, width: W + 40, height: H + 80, fill: wc.main }, sheet);
      for (let i = 0; i < 12; i++) {
        const x = i * 94 + (i % 2) * 20;
        el('circle', { cx: x, cy: 4, r: 62 + (i % 3) * 14, fill: wc.main }, sheet);
        el('circle', { cx: x + 40, cy: H + 76, r: 62 + (i % 2) * 18, fill: wc.main }, sheet);
        el('circle', { cx: 60 + i * 84, cy: 120 + ((i * 197) % 560), r: 16 + (i % 4) * 9, fill: wc.mid, opacity: 0.8 }, sheet);
        el('circle', { cx: 20 + i * 90, cy: 80 + ((i * 331) % 600), r: 8 + (i % 3) * 5, fill: wc.pale, opacity: 0.8 }, sheet);
      }
      game.sfx.swoosh();
      const far = H + 170;
      await tween(sheet, [{ transform: `translateY(${far}px)` }, { transform: 'translateY(-40px)' }], { duration: 300, easing: 'ease-in' });
      try { swap(); } catch (e) { console.error(e); }
      await wait(60);
      await tween(sheet, [{ transform: 'translateY(-40px)' }, { transform: `translateY(${-far - 40}px)` }], { duration: 300, easing: 'ease-out' });
      g.remove();
    },
  };

  game.screens = screens;
}
