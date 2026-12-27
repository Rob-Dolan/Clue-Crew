// Elephant Splash: Peanut the baby elephant is so muddy his mum does not know him (puzzle 2).
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { bathReady, hasTool, nextTool } from '../puzzles.js';
import { stickerTap } from '../common.js';

const ID = 'elephant-splash';
const H = T.hints[ID];

const openBath = async g => {
  await g.react('peanut', 'pop', 250);
  g.openCloseup('bath');
};

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#5aa9e6',
  wind: 0.4,

  objects: [
    { id: 'shower', label: 'shower tree', box: [770, 130, 170, 330], fun: true, sound: 'spray', tap: g => g.react('shower') },
    { id: 'bucket', label: 'bucket', box: [690, 520, 100, 100], fun: true, sound: 'splash', tap: g => g.react('bucket') },
    { id: 'duck', label: 'rubber duck', box: [320, 560, 90, 80], fun: true, sound: 'squeak', tap: g => g.react('duck', 'pop') },
    {
      id: 'mum', label: 'mum elephant', box: [90, 150, 300, 290], mouth: [340, 240], fun: true, sound: 'toot',
      // first tap: her sticker. After that she trumpets and thinks of a clean Peanut.
      tap: stickerTap('sticker-elephant', 'mum', async g => {
        await g.say('mum', T.elephant);
        if (g.isHome('peanut')) g.think('mum', b => { g.icon(b, 'peanut', -22, 4, 0.7); g.icon(b, 'heart', 40, -8, 0.6); });
        else g.think('mum', b => { g.icon(b, 'peanut', -22, 4, 0.7); g.icon(b, 'qmark', 40, -2, 0.6); });
        await g.react('mum');
      }),
    },
    {
      id: 'peanut', label: 'Peanut\n(all muddy)', box: [440, 400, 210, 200],
      show: s => !s.rescued.includes('peanut'),
      tap: openBath,
      use: { soap: openBath, brush: openBath },
    },
    {
      id: 'peanut-home', label: 'Peanut\n(clean, with mum)', box: [360, 330, 130, 150], fun: true, sound: 'toot',
      show: s => s.rescued.includes('peanut'),
      tap: g => g.react('peanut-home', 'pop'),
    },
  ],

  hint(s) {
    if (s.rescued.includes('peanut')) return null;
    if (!bathReady(s)) {
      return { id: 'tools', nudge: H.toolsNudge, clear: [!hasTool(s, 'soap') && H.soap, !hasTool(s, 'brush') && H.brush].filter(Boolean), sparkle: 'map' };
    }
    const b = s.puzzles.bath;
    if (!b.soap || !b.brush) return { id: 'open', nudge: H.open[0], clear: H.open[1], sparkle: 'peanut' };   // tools still in the bag
    const step = { 0: H.wet, 1: H.soapUp, 2: H.scrub, 3: H.rinse }[b.stage];
    return { id: 'bath-' + b.stage + (b.tool === nextTool(s) ? '-go' : ''), nudge: step[0], clear: step[1], sparkle: 'peanut', inCloseup: { id: 'bath' } };
  },

  // Mum knows him at last: a trumpet, and Peanut trots over to her side.
  async rescueAnim(g) {
    await g.react('rescue');
  },
};
