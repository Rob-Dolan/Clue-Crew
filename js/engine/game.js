// Clue Crew engine core. A level (rooms, text, puzzles, pictures) plugs into this;
// nothing in js/engine knows about any one level. A level may carry a `theme`
// (see theme.js) for the things that differ: dark rooms or daylight, colours, ambience.

import { initStage } from './stage.js';
import { initAudio } from './audio.js';
import { initLighting } from './lighting.js';
import { initBubbles } from './bubbles.js';
import { initHud } from './hud.js';
import { initCloseups } from './closeup.js';
import { initNotebook } from './notebook.js';
import { initMap } from './map.js';
import { initHints } from './hints.js';
import { initRooms } from './rooms.js';
import { initScreens } from './screens.js';
import { newState, loadState, saveState } from './state.js';
import { G } from './art/kit.js';
import { themeOf } from './theme.js';

export function createGame(level, opts = {}) {
  const game = {
    level,
    levels: opts.levels || [level],     // every level, for the picker on the title screen
    chooseLevel: opts.choose || (() => {}),
    theme: themeOf(level),
    T: level.text,
    state: null,        // the one game state object
    version: 0,         // goes up on every change; hints use it
    busy: 0,            // > 0 while a sequence is playing: taps wait
    selected: null,     // item lifted from the bag
    overlay: null,      // 'map' | 'notebook' | 'sound'
    screen: null,       // 'title' | 'intro' | 'ending'
    room: null,
    celebrating: false,
    audioWanted: false,

    get flags() { return game.state.flags; },

    /** Draw one of the level's small pictures. */
    icon(parent, name, x = 0, y = 0, s = 1, attrs) {
      const n = G(parent, x, y, s, attrs);
      const draw = level.icons[name];
      if (draw) draw(n); else console.warn('missing icon', name);
      return n;
    },

    /** Run a sequence; taps are ignored until it ends (bubbles still advance). */
    run(fn) {
      game.busy++;
      return Promise.resolve().then(fn).catch(e => console.error(e)).finally(() => { game.busy--; });
    },

    save() { saveState(level, game.state); },
    /** Call after every change: saves, then brings the screen in line. */
    commit() {
      game.version++;
      game.save();
      game.sync();
    },
    sync() {
      game.hud.sync();
      game.syncRoom();
      game.closeup?.api.sync?.();
    },
    set(flag, value = true) {
      game.state.flags[flag] = value;
      game.commit();
    },
    isHome: id => game.state.rescued.includes(id),

    /** A creature goes home: animation, badge, and the ending after the last one. */
    async rescue(id) {
      const s = game.state;
      if (s.rescued.includes(id)) return;
      const creature = level.creatures.find(c => c.id === id);
      s.rescued.push(id);
      game.version++;
      game.save();                       // saved before the animation, shown after it
      game.sfx.tada();
      const room = level.rooms[creature.puzzleRoom];
      if (game.room === room && room.rescueAnim) await room.rescueAnim(game);
      game.sync();
      await game.hud.lightBadge(id);
      if (s.rescued.length >= level.creatures.length) await game.screens.ending();
    },

    async newGame() {
      const old = game.state || loadState(level);
      game.state = newState(level, old?.settings);
      game.state.started = true;
      game.version++;
      game.selected = null;
      game.celebrating = false;
      game.save();
      game.audio.apply();
      await game.screens.intro();
      game.hud.show(true);
      game.hud.sync();
      await game.enterRoom(game.state.room, { wipe: false });
    },

    async continueGame(saved) {
      game.state = saved;
      game.version++;
      game.selected = null;
      game.audio.apply();
      game.layers.screens.replaceChildren();
      game.screen = null;
      game.hud.show(true);
      game.hud.sync();
      await game.enterRoom(saved.room, { wipe: false });
    },

    /** For the play-through test. */
    status() {
      const s = game.state;
      return {
        room: s ? s.room : null,
        busy: game.busy > 0,
        bubble: game.bubbles.modal(),
        closeup: game.closeup ? game.closeup.id : null,
        overlay: game.overlay,
        screen: game.screen,
        selected: game.selected,
        rescued: s ? [...s.rescued] : [],
        ended: !!(s && s.ended),
        bag: s ? { ...s.bag } : {},
        notebook: s ? [...s.notebook] : [],
        flags: s ? { ...s.flags } : {},
        puzzles: s ? JSON.parse(JSON.stringify(s.puzzles)) : {},
        settings: s ? { ...s.settings } : {},
      };
    },

    start() {
      game.screens.title();
    },
  };

  initStage(game);
  initAudio(game);
  initLighting(game);
  initBubbles(game);
  initHud(game);
  initCloseups(game);
  initNotebook(game);
  initMap(game);
  initHints(game);
  initRooms(game);
  initScreens(game);

  document.addEventListener('visibilitychange', () => game.host.classList.toggle('paused', document.hidden));
  return game;
}
