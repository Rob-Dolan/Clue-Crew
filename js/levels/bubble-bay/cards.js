// The two clue cards. Each is drawn 600 x 400 around (0, 0) and scaled where needed.

import { el, label } from '../../engine/svg.js';
import { UI } from '../../engine/art/palette.js';
import { P, C, R, NO } from '../../engine/art/kit.js';
import { T } from './text.js';
import { LOCK, RECIPE, FOODS } from './puzzles.js';

function paper(g) {
  R(g, -300, -200, 600, 400, '#fffdf2', { rx: 24, 'stroke-width': 5 });
  el('rect', { x: -286, y: -186, width: 572, height: 372, rx: 16, fill: 'none', stroke: '#e6dcc0', 'stroke-width': 4 }, g);
}

/**
 * Shadow Card: three black shadows in a row, each over the map icon of the room to search.
 * (The owner removed the 1, 2, 3 labels: the order is simply left to right, as on the lock.)
 */
export function drawShadowCard(game, g) {
  paper(g);
  LOCK.shadows.forEach((s, i) => {
    const x = (i - 1) * 188;
    R(g, x - 82, -150, 164, 176, '#dff1ff', { rx: 18 });
    game.icon(g, s.creature, x, -56, 1.42, { class: 'shadow' });
    P(g, `M${x - 9},38 h18 v14 h13 l-22,22 l-22,-22 h13Z`, UI.gold);
    C(g, x, 132, 48, game.level.rooms[s.room].color);
    game.icon(g, 'room:' + s.room, x, 132, 0.74);
  });
}

/** Lunch Card: "Inky's Lunch", three rows of pictures with a digit beside each. */
export function drawLunchCard(game, g) {
  paper(g);
  R(g, -70, -216, 140, 40, '#9aa3b8', { rx: 10 });
  label(g, T.cards.lunchTitle, 0, -128, 46);
  FOODS.forEach((k, i) => {
    const y = -62 + i * 94;
    R(g, -262, y - 42, 524, 84, i % 2 ? '#fff0c9' : '#dff1ff', { rx: 18, ...NO });
    label(g, String(RECIPE[k]), -206, y + 27, 76);
    for (let j = 0; j < RECIPE[k]; j++) game.icon(g, k, -104 + j * 92, y, 0.78);
  });
}
