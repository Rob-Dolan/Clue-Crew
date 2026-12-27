// Giraffe Lookout: the first half of the Song Card is stuck high in the tall tree.
// Pull the rope to lift the leaf basket; the giraffe comes to eat and knocks the card down.
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { stickerTap, takeCard } from '../common.js';

const ID = 'giraffe-lookout';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#e3b23c',
  wind: 0.7,

  objects: [
    { id: 'bird', label: 'bird', box: [40, 300, 90, 90], fun: true, sound: 'twinkle', tap: g => g.react('bird', 'pop') },
    { id: 'binoculars', label: 'binoculars', box: [330, 470, 90, 100], fun: true, sound: 'boing', tap: g => g.react('binoculars') },
    { id: 'meerkat', label: 'meerkat\nmound', box: [440, 560, 130, 90], fun: true, sound: 'squeak', tap: g => g.react('meerkat', 'pop') },
    {
      id: 'giraffe',
      box: s => s.flags.cardDown ? [540, 140, 180, 420] : [150, 150, 190, 420],
      mouth: s => s.flags.cardDown ? [640, 190] : [250, 200],
      label: s => s.flags.cardDown ? 'giraffe\n(eating leaves)' : 'giraffe',
      fun: true, sound: 'boing',
      // first tap: her sticker. After that she thinks of leaves until she has some.
      tap: stickerTap('sticker-giraffe', 'giraffe', async g => {
        if (!g.flags.cardDown) g.think('giraffe', b => { g.icon(b, 'leaves', -24, 4, 0.8); g.icon(b, 'heart', 36, -8, 0.6); });
        await g.react('giraffe');
      }),
    },
    {
      id: 'basket',
      box: s => [740, 440 - 150 * Math.min(2, s.flags.basket || 0), 110, 100],
      label: s => `leaf basket\n(${['low', 'half way', 'at the top'][Math.min(2, s.flags.basket || 0)]})`,
      fun: true, sound: 'squeak', tap: g => g.react('basket'),
    },
    {
      id: 'rope', label: 'rope', box: [870, 330, 90, 220],
      tap: async g => {
        const n = g.flags.basket || 0;
        if (n >= 2) return g.react('rope');
        g.sfx.ratchet();
        g.set('basket', n + 1);
        await g.react('rope', 'pop', 350);
        if (n + 1 < 2) return;
        // the basket is at the top: the giraffe walks over, eats, and bumps the branch
        await g.react('giraffe-walk');
        g.sfx.flutter();
        g.set('cardDown');
        await g.react('card-fall');
      },
    },
    {
      id: 'card-high', label: 'half a card\n(too high)', box: [730, 112, 110, 80],
      show: s => !s.flags.cardDown && !s.notebook.includes('song-a'),
      fun: true, sound: 'flutter',
      tap: async g => {
        g.think('card-high', b => g.icon(b, 'qmark', 0, 0, 0.7));
        await g.react('card-high');
      },
    },
    {
      id: 'card', label: 'half of the\nSong Card', box: [610, 566, 120, 80],
      show: s => !!s.flags.cardDown && !s.notebook.includes('song-a'),
      tap: takeCard('song-a', 'card'),
    },
  ],

  hint(s) {
    if (s.notebook.includes('song-a')) return null;
    if (s.flags.cardDown) return { id: 'take', nudge: H.take, sparkle: 'card' };
    if (s.flags.basket) return { id: 'again', nudge: H.again, sparkle: 'rope' };
    return { id: 'high', nudge: H.high[0], clear: H.high[1], sparkle: 'rope' };
  },
};
