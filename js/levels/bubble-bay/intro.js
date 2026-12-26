// The three opening picture panels: the storm, the lights going out, Marina waving.
// Each draws on the full 1024 x 768 stage; the engine adds the caption.

import { el } from '../../engine/svg.js';
import { INK } from '../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, bandsV } from '../../engine/art/kit.js';
import { marina as drawMarina } from './cast.js';

function aquarium(g, lit) {
  const wall = lit ? '#5fb3d9' : '#27406e', glass = lit ? '#ffe68a' : '#16264d';
  // rocks and sea
  bandsV(g, 0, 470, 1024, 300, lit ? ['#2f6fb0', '#255a96', '#1c477c'] : ['#16305e', '#11264d', '#0c1c3c']);
  P(g, 'M120,520 Q160,440 250,450 L800,450 Q880,446 910,520Z', lit ? '#8a93b0' : '#3b4468');
  // the building: a low dome with a round door and porthole windows
  P(g, 'M210,470 V320 C210,170 814,170 814,320 V470Z', wall);
  P(g, 'M250,470 V326 C250,214 500,196 512,196 C380,214 310,270 300,330 V470Z', lit ? '#8fd0ee' : '#32518a', NO);
  P(g, 'M452,470 V380 C452,330 572,330 572,380 V470Z', glass);
  Ln(g, 'M512,342 V470', INK, 3);
  [[300, 360], [388, 310], [636, 310], [724, 360]].forEach(([x, y]) => { C(g, x, y, 30, glass); Ln(g, `M${x - 30},${y} H${x + 30} M${x},${y - 30} V${y + 30}`, INK, 2.5); });
  // sign: three bubbles
  C(g, 512, 250, 26, lit ? '#ff8ac8' : '#5d4a8a'); C(g, 470, 262, 16, lit ? '#ffd23f' : '#6a5a3c'); C(g, 554, 262, 16, lit ? '#6fd3f2' : '#3a5a7a');
}

function rain(g) {
  const r = el('g', { class: 'rain' }, g);
  for (let i = 0; i < 46; i++) {
    const x = (i * 97) % 1060, y = (i * 211) % 560;
    Ln(r, `M${x},${y} l-10,30`, '#bfe9ff', 3, { opacity: 0.55 });
  }
}

export const introPanels = [
  // 1. the storm
  (game, g) => {
    bandsV(g, 0, 0, 1024, 480, ['#2a2f5c', '#353a6e', '#434882']);
    P(g, 'M60,150 C60,90 150,80 180,120 C200,70 310,70 320,130 C380,120 400,190 340,200 H100 C50,200 40,160 60,150Z', '#5d6390');
    P(g, 'M600,120 C600,60 700,50 730,96 C760,50 870,60 870,120 C930,116 950,180 890,186 H640 C580,186 570,130 600,120Z', '#5d6390');
    aquarium(g, true);
    P(g, 'M700,186 L650,290 L690,290 L640,400 L760,262 L716,262 L760,186Z', '#ffe45c');
    rain(g);
  },
  // 2. the lights go out
  (game, g) => {
    bandsV(g, 0, 0, 1024, 480, ['#0c1030', '#11163d', '#171d4a']);
    P(g, 'M60,150 C60,90 150,80 180,120 C200,70 310,70 320,130 C380,120 400,190 340,200 H100 C50,200 40,160 60,150Z', '#2b3160');
    P(g, 'M600,120 C600,60 700,50 730,96 C760,50 870,60 870,120 C930,116 950,180 890,186 H640 C580,186 570,130 600,120Z', '#2b3160');
    aquarium(g, false);
    rain(g);
  },
  // 3. Marina waves the player in
  (game, g) => {
    bandsV(g, 0, 0, 1024, 600, ['#3a2a5c', '#4b3a7a', '#5d4a8a', '#3a2a5c']);
    // open door with warm lamp light
    P(g, 'M300,600 V250 C300,90 724,90 724,250 V600Z', '#1b1740');
    P(g, 'M340,600 V260 C340,140 684,140 684,260 V600Z', '#ffd98a');
    E(g, 512, 330, 130, 150, '#fff1c2', NO);
    // Marina waves the player in
    drawMarina(G(g, 512, 420, 1.9), 'wave');
  },
];
