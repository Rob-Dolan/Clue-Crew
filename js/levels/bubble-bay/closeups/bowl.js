// Close-up: Inky's blue feeding bowl. Count 3 fish, 2 seaweed and 4 shrimp into it,
// then ring the bell. Food is never used up by a wrong answer.

import { el, clear, flash, wait, tween } from '../../../engine/svg.js';
import { INK, UI } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, patch, shadow, glints, NO } from '../../../engine/art/kit.js';
import { drawLunchCard } from '../cards.js';
import { FOODS, recipeMatches } from '../puzzles.js';

// six places for pieces inside one zone, each on its own pale spot, so they can be counted
const SPOTS = [[-44, -24], [0, -24], [44, -24], [-44, 24], [0, 24], [44, 24]];
const SIZE = { fish: 0.52, seaweed: 0.45, shrimp: 0.52 };
// the Fish Kitchen's colours: blue bowl, steel counter, clay pot
const BLUE = '#4f8fe8', BLUE_LT = '#86b6f5', BLUE_DK = '#2c5fb5', BLUE_IN = '#3a74cf';
const STEEL = '#9db0cb', STEEL_LT = '#d5e0ee', CLAY = '#cf6a3e', CLAY_LT = '#ea9566', CLAY_DK = '#a04a2c';

export function bowl(game, g, panel) {
  const s = game.state;
  const cols = [panel.x + 130, panel.x + 290, panel.x + 450];
  const bowlY = panel.y + 268, pileY = panel.y + 446;
  const pivot = at => ({ style: `transform-box:fill-box;transform-origin:${at}` });

  const cardG = el('g', null, g);

  // the steel counter the bowl and the three food trays stand on
  R(g, panel.x + 18, bowlY + 64, 554, 204, STEEL_LT, { rx: 18 });
  patch(g, `M${panel.x + 30},${bowlY + 70} h530 v7 h-530Z`, '#ffffff', 0.7);
  patch(g, `M${panel.x + 22},${bowlY + 250} h546 v8 q0,7 -8,7 h-530 q-8,0 -8,-7Z`, STEEL, 0.9);
  shadow(g, cols[1], bowlY + 116, 236, 15);

  const bowlG = el('g', null, g);
  // the bowl, seen from above and in front
  P(bowlG, `M${cols[0] - 110},${bowlY} C${cols[0] - 110},${bowlY + 150} ${cols[2] + 110},${bowlY + 150} ${cols[2] + 110},${bowlY}Z`, BLUE);
  patch(bowlG, `M${cols[0] - 96},${bowlY + 30} C${cols[0] - 60},${bowlY + 112} ${cols[1]},${bowlY + 112} ${cols[1] + 40},${bowlY + 108} C${cols[1] - 40},${bowlY + 100} ${cols[0] - 50},${bowlY + 80} ${cols[0] - 96},${bowlY + 30}Z`, BLUE_LT);
  patch(bowlG, `M${cols[2] + 100},${bowlY + 30} C${cols[2] + 70},${bowlY + 96} ${cols[1] + 90},${bowlY + 110} ${cols[1] + 60},${bowlY + 110} C${cols[1] + 110},${bowlY + 100} ${cols[2] + 70},${bowlY + 76} ${cols[2] + 86},${bowlY + 40}Z`, BLUE_DK, 0.55);
  E(bowlG, cols[1], bowlY, 270, 84, BLUE_DK);
  E(bowlG, cols[1], bowlY + 5, 248, 72, BLUE_IN, NO);
  patch(bowlG, `M${cols[1] - 236},${bowlY - 18} C${cols[1] - 180},${bowlY - 64} ${cols[1] - 60},${bowlY - 74} ${cols[1]},${bowlY - 74} C${cols[1] - 70},${bowlY - 66} ${cols[1] - 180},${bowlY - 52} ${cols[1] - 236},${bowlY - 18}Z`, BLUE_LT, 0.55);
  // a place in the bowl for each food
  Ln(bowlG, `M${cols[0] + 80},${bowlY - 58} V${bowlY + 68} M${cols[1] + 80},${bowlY - 58} V${bowlY + 68}`, BLUE_DK, 4, { 'stroke-dasharray': '2 11', opacity: 0.8 });
  const piecesG = el('g', null, bowlG);

  const pilesG = el('g', null, g);

  // Inky waits at the side, sulking in his clay pot
  const tank = G(g, panel.x + 660, panel.y + 132);
  R(tank, -66, -86, 132, 176, '#58c3e2', { rx: 18 });
  patch(tank, 'M-62,-64 h124 v-4 q0,-14 -14,-14 h-96 q-14,0 -14,14Z', '#dcf5fa');
  patch(tank, 'M-62,40 h124 v32 q0,14 -14,14 h-96 q-14,0 -14,-14Z', '#2f9ad0');
  patch(tank, 'M-62,66 q30,-10 62,-2 t62,-2 v10 q0,14 -14,14 h-96 q-14,0 -14,-14Z', '#e2cd86');
  const pot = G(tank, 0, 80, 1.15);
  E(pot, 0, -64, 40, 9, '#5a2a1c');
  const riser = el('g', null, pot);                       // he peeks out on a wrong serve
  const head = el('g', pivot('50% 100%'), riser);         // and shakes his head
  game.icon(el('g', { class: 'bob', style: 'animation-duration:3.2s' }, head), 'inky-grey', 0, -70, 1.12);
  P(pot, 'M-41,-65 C-56,-44 -51,-10 -30,0 H30 C51,-10 56,-44 41,-65 Q0,-51 -41,-65Z', CLAY);
  patch(pot, 'M-45,-42 C-45,-22 -38,-8 -28,-3 C-34,-14 -38,-28 -38,-52Z', CLAY_LT);
  patch(pot, 'M45,-44 C46,-22 40,-8 28,-2 H12 C30,-8 38,-26 38,-54Z', CLAY_DK, 0.6);
  Ln(pot, 'M-44,-28 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6', '#fff3d2', 3);
  P(pot, 'M-43,-67 Q0,-53 43,-67 L41,-58 Q0,-44 -41,-58Z', CLAY_LT);
  const TENT = 'M22,-64 C32,-75 43,-65 40,-50 C38,-39 29,-36 28,-27 C27,-20 33,-17 37,-21';
  Ln(pot, TENT, INK, 15); Ln(pot, TENT, '#858ba3', 9);
  glints(tank, -60, -80, 120, 160, 2, 0.28);

  // the serving bell
  const bell = G(g, panel.x + 660, panel.y + 320, 1, { 'data-ui': 'bell' });
  const bellIn = el('g', null, bell);
  C(bellIn, 0, 0, 64, UI.paper, { 'stroke-width': 4 });
  game.icon(bellIn, 'bell', 0, 2, 1.25);
  game.tap(bell, () => {
    game.sfx.bell();
    flash(bellIn, 'wobble', 400);
    if (recipeMatches(s.puzzles.bowl)) {
      for (const k of FOODS) s.puzzles.bowl[k] = 0;   // Inky eats it all
      game.closeCloseup();
      game.run(() => game.rescue('inky'));
    } else {
      // Inky peeks, shakes his head, and the bowl slides back with everything still in it
      game.run(async () => {
        tween(bowlG, [{ transform: 'translateX(0px)' }, { transform: 'translateX(30px)' }], { duration: 230, easing: 'ease-out' });
        await wait(250);
        game.sfx.bwomp();
        await tween(riser, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-26px)' }], { duration: 170, easing: 'ease-out' });
        await tween(head, [0, -13, 12, -11, 9, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 560, fill: 'none' });
        tween(riser, [{ transform: 'translateY(-26px)' }, { transform: 'translateY(0px)' }], { duration: 300 });
        await tween(bowlG, [{ transform: 'translateX(30px)' }, { transform: 'translateX(-7px)', offset: 0.7 }, { transform: 'translateX(0px)' }], { duration: 400 });
      });
    }
  });

  function pieces(parent, kind, n, cx, cy, spot, ghost) {
    for (let j = 0; j < Math.min(n, SPOTS.length); j++) {
      const x = cx + SPOTS[j][0], y = cy + SPOTS[j][1];
      el('circle', { cx: x, cy: y, r: 20, fill: spot }, parent);
      game.icon(parent, kind, x, y, SIZE[kind]);
    }
    if (!n && ghost) game.icon(parent, kind, cx, cy, 0.6, { class: 'sil', opacity: 0.4 });
  }

  function sync() {
    clear(cardG); clear(piecesG); clear(pilesG);
    if (game.noted('lunch-card')) {
      // the Lunch Card, pinned above the bowl
      drawLunchCard(game, G(cardG, cols[1], panel.y + 92, 0.37));
      C(cardG, cols[1], panel.y + 20, 9, UI.red);
    }
    FOODS.forEach((k, i) => {
      const inBowl = s.puzzles.bowl[k];
      pieces(piecesG, k, inBowl, cols[i] + (1 - i) * 10, bowlY + 2, '#5f93e6');   // side zones sit a little inward, clear of the rim
      const bz = el('rect', { x: cols[i] - 76, y: bowlY - 62, width: 152, height: 128, fill: 'transparent', 'data-ui': `bowl-${k}`, 'data-count': inBowl }, piecesG);
      game.tap(bz, () => {
        if (!inBowl) return;
        s.puzzles.bowl[k]--;
        s.bag[k] = (s.bag[k] || 0) + 1;
        game.sfx.plop();
        game.commit();
      });

      // a blue-rimmed tray of each food, on the counter in front of the bowl
      const have = s.bag[k] || 0;
      const pile = G(pilesG, cols[i], pileY, 1, { 'data-ui': `pile-${k}`, 'data-count': have });
      const pin = el('g', null, pile);
      el('rect', { x: -70, y: -52, width: 148, height: 124, rx: 22, fill: '#141038', opacity: 0.2 }, pin);
      R(pin, -74, -62, 148, 124, BLUE, { rx: 22 });
      patch(pin, 'M-56,-58 h112 q10,0 14,6 h-140 q4,-6 14,-6Z', BLUE_LT);
      R(pin, -68, -54, 136, 110, '#fffdf2', { rx: 16, 'stroke-width': 2 });
      pieces(pin, k, have, 0, 1, '#dfeafc', true);
      game.tap(pile, () => {
        if (!have) { game.sfx.bwomp(); flash(pin, 'wobble', 400); return; }
        s.bag[k] = have - 1;
        if (!s.bag[k]) delete s.bag[k];
        s.puzzles.bowl[k]++;
        game.sfx.plop();
        game.commit();
      });
    });
  }

  return { sync };
}
