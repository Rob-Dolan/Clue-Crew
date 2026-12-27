// The three opening picture panels: the windy night, the friends blown about, Zara waving.
// Each draws on the full 1024 x 768 stage; the engine adds the caption.
// (Simple pictures for now; the finished panels come with the art.)

import { bandsV, P, C, Ln } from '../../engine/art/kit.js';

function sky(g, night) {
  bandsV(g, 0, 0, 1024, 600, night ? ['#27306e', '#35408a', '#4a57a6', '#6a78c0'] : ['#7fd0f5', '#9ddcf8', '#c2ebfb', '#e6f7fd']);
  P(g, 'M0,600 V470 C200,400 380,430 520,470 C700,410 880,420 1024,470 V600Z', night ? '#2f6f4f' : '#6cc070', { stroke: 'none' });
}

export const introPanels = [
  (game, g) => {
    sky(g, true);
    C(g, 800, 150, 46, '#fff6c9');
    for (let i = 0; i < 5; i++) Ln(g, `M${80 + i * 170},${250 + (i % 2) * 60} q60,-30 120,0 q-40,10 -50,40`, '#ffffff', 6, { opacity: 0.7 });
  },
  (game, g) => {
    sky(g, true);
    game.icon(g, 'kiki', 300, 260, 1.6); game.icon(g, 'peanut-muddy', 520, 400, 1.7); game.icon(g, 'bao', 760, 280, 1.6);
    for (let i = 0; i < 4; i++) Ln(g, `M${120 + i * 200},${160 + (i % 2) * 220} q60,-30 120,0 q-40,10 -50,40`, '#ffffff', 6, { opacity: 0.7 });
  },
  (game, g) => {
    sky(g, false);
    C(g, 820, 140, 56, '#ffd23f');
    game.icon(g, 'room:zoo-square', 512, 360, 3.2);
  },
];
