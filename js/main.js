// Boot: pick the level, plug it into the engine and show the title screen.
// The level comes from the address (?level=id), else the one last chosen on this
// device, else the first. Each level keeps its own saved game.

import { createGame } from './engine/game.js';
import { LEVELS } from './levels/index.js';

const CHOICE = 'clue-crew:level';

function chosen() {
  let id = null;
  try { id = new URLSearchParams(window.location.search).get('level'); } catch { /* ignore */ }
  if (!id) { try { id = window.localStorage.getItem(CHOICE); } catch { /* ignore */ } }
  return LEVELS.find(l => l.id === id) || LEVELS[0];
}

/** Switch level: remember the choice and load the page again with it. */
function choose(id) {
  try { window.localStorage.setItem(CHOICE, id); } catch { /* ignore */ }
  const u = new URL(window.location.href);
  u.searchParams.set('level', id);
  window.location.replace(u.toString());
}

const game = createGame(chosen(), { levels: LEVELS, choose });
window.__clue = game;   // used by the play-through tests
game.start();
