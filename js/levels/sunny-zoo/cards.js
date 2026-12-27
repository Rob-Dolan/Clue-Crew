// The Song Card, torn in two by the wind. Each half is drawn 600 x 400 around (0, 0)
// and scaled where needed. A half shows three notes, left to right.

import { el } from '../../engine/svg.js';
import { P, C, Ln, G, NO } from '../../engine/art/kit.js';
import { BELLS, HALVES } from './puzzles.js';

/** Paper with one torn edge: the right edge of the first half, the left edge of the second. */
function tornPaper(g, first) {
  const zig = first
    ? 'M-276,-200 H250 L276,-164 L246,-120 L282,-76 L250,-30 L280,14 L246,60 L280,104 L250,150 L272,200 H-276 Q-300,-200 -300,-176 V176 Q-300,200 -276,200'
    : 'M276,-200 H-250 L-276,-164 L-246,-120 L-282,-76 L-250,-30 L-280,14 L-246,60 L-280,104 L-250,150 L-272,200 H276 Q300,-200 300,-176 V176 Q300,200 276,200';
  // drawn as one closed shape
  const d = first
    ? 'M-276,-200 H250 L276,-164 L246,-120 L282,-76 L250,-30 L280,14 L246,60 L280,104 L250,150 L272,200 H-276 Q-300,200 -300,176 V-176 Q-300,-200 -276,-200Z'
    : 'M276,-200 H-250 L-276,-164 L-246,-120 L-282,-76 L-250,-30 L-280,14 L-246,60 L-280,104 L-250,150 L-272,200 H276 Q300,200 300,176 V-176 Q300,-200 276,-200Z';
  void zig;
  P(g, d, '#fffdf2', { 'stroke-width': 5 });
}

/** The three notes of one half, around (0, 0): used on the card and in the bell close-up. */
export function drawNotes(game, g, id, gap = 172, s = 1.5) {
  HALVES[id].forEach((n, i) => game.icon(g, 'note:' + BELLS[n].id, (i - 1) * gap, 0, s));
}

function half(id, first) {
  return (game, g) => {
    tornPaper(g, first);
    const shift = first ? -14 : 14;
    // music lines behind the notes
    for (let i = 0; i < 3; i++) Ln(g, `M${shift - 250},${-34 + i * 34} H${shift + 250}`, '#d9d2bb', 4);
    drawNotes(game, G(g, shift, 0), id);
    // a small picture of who the song is for, and which half this is (one dot or two)
    game.icon(g, 'kiki', first ? -236 : 236, -142, 0.5);
    const dots = first ? [0] : [-12, 12];
    dots.forEach(dx => C(g, shift + dx, 150, 8, '#ffc93c', { 'stroke-width': 3 }));
  };
}

export const drawSongA = half('song-a', true);
export const drawSongB = half('song-b', false);
