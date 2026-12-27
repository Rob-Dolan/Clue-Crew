// Monkey Island: a monkey holds the second half of the Song Card and wants a banana.
// Shake the banana tree, take the banana, give it to the monkey.
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { stickerTap, takeCard, takeItem } from '../common.js';

const ID = 'monkey-island';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#3fb8a0',
  wind: 0.5,

  objects: [
    { id: 'ducks', label: 'ducks', box: [660, 530, 150, 90], fun: true, sound: 'splash', tap: g => g.react('ducks') },
    { id: 'boat', label: 'little boat', box: [820, 420, 130, 110], fun: true, sound: 'boing', tap: g => g.react('boat') },
    {
      id: 'swinger', label: 'monkey on\nthe swing', box: [690, 170, 140, 210], fun: true, sound: 'chatter',
      tap: stickerTap('sticker-monkey', 'swinger'),
    },
    {
      id: 'tree', label: 'banana tree', box: [70, 130, 200, 330],
      // three shakes: a leaf, a coconut, then a banana
      tap: async g => {
        const n = g.flags.shakes || 0;
        if (n >= 3) { g.sfx.fun('flutter'); return g.react('tree'); }
        g.sfx.fun(['flutter', 'thud', 'boing'][n]);
        g.flags.shakes = n + 1;
        if (n === 2) g.flags.bananaDown = true;
        g.commit();
        await g.react(['tree-leaf', 'tree-coconut', 'tree-banana'][n]);
      },
    },
    {
      id: 'banana', label: 'banana', box: [250, 520, 100, 80],
      show: s => !!s.flags.bananaDown && !s.flags.bananaTaken,
      tap: takeItem('banana', 'banana', 'bananaTaken'),
    },
    {
      id: 'monkey', box: [440, 230, 160, 180], mouth: [500, 262],
      label: s => s.flags.monkeyFed ? 'happy monkey\n(banana)' : 'monkey\n(has half a card)',
      tap: async g => {
        g.sfx.fun('chatter');
        if (g.flags.monkeyFed) return g.react('monkey', 'wobble', 700);
        g.think('monkey', b => { g.icon(b, 'banana', -22, 4, 0.8); g.icon(b, 'heart', 36, -8, 0.6); });
        await g.react('monkey');
      },
      use: {
        // The monkey takes the banana and throws the card over the water.
        banana: async g => {
          g.spend('banana');
          g.sfx.fun('chatter');
          g.set('monkeyFed');
          await g.react('monkey-throw');
        },
      },
    },
    {
      id: 'card', label: 'half of the\nSong Card', box: [420, 540, 120, 80],
      show: s => !!s.flags.monkeyFed && !s.notebook.includes('song-b'),
      tap: takeCard('song-b', 'card'),
    },
  ],

  bgSound: 'splash',
  bgTap: (g, pt) => { if (pt.y > 470 && pt.y < 660) g.rings(pt); },

  hint(s) {
    if (s.notebook.includes('song-b')) return null;
    if (s.flags.monkeyFed) return { id: 'take', nudge: H.take, sparkle: 'card' };
    if (s.bag.banana) return { id: 'give', nudge: H.give[0], clear: H.give[1], sparkle: ['item:banana', 'monkey'] };
    if (s.flags.bananaDown) return { id: 'banana', nudge: H.banana, sparkle: 'banana' };
    return { id: 'tree', nudge: H.tree[0], clear: H.tree[1], sparkle: 'tree' };
  },
};
