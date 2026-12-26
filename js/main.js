// Boot: plug the level into the engine and show the title screen.
// A later Clue Crew level is another folder under js/levels with the same shape.

import { createGame } from './engine/game.js';
import level from './levels/bubble-bay/level.js';

const game = createGame(level);
window.__clue = game;   // used by the play-through test
game.start();
