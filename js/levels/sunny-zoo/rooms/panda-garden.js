// Panda Garden: Bao the red panda is lost in the bamboo maze (puzzle 3).
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { mazeBlock } from '../puzzles.js';
import { stickerTap } from '../common.js';

const ID = 'panda-garden';
const H = T.hints[ID];

const openMaze = async g => {
  await g.react('maze', 'pop', 250);
  if (!g.flags.sawMaze) g.set('sawMaze');
  g.openCloseup('maze');
};

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#5fb86a',
  wind: 0.6,

  objects: [
    { id: 'bamboo', label: 'bamboo', box: [60, 130, 160, 300], fun: true, sound: 'knock', tap: g => g.react('bamboo') },
    { id: 'chimes', label: 'wind chimes', box: [300, 120, 90, 150], fun: true, sound: 'twinkle', tap: g => g.react('chimes', 'wobble', 900) },
    { id: 'lantern', label: 'stone\nlantern', box: [660, 510, 90, 130], fun: true, sound: 'knock', tap: g => g.react('lantern') },
    {
      id: 'koi', label: 'koi pond', box: [70, 480, 230, 150], fun: true, sound: 'splash',
      tap: stickerTap('sticker-koi', 'koi'),
    },
    {
      id: 'tree-house', box: [770, 150, 180, 300], fun: true, sound: 'squeak',
      label: s => s.rescued.includes('bao') ? 'tree house\nBao is home' : 'Bao’s tree house\n(empty)',
      tap: g => g.react('tree-house'),
    },
    {
      id: 'maze', label: 'bamboo maze', box: [330, 310, 330, 240],
      show: s => !s.rescued.includes('bao'),
      tap: openMaze,
      use: { plank: openMaze, popcorn: openMaze },
    },
    {
      id: 'maze-done', label: 'bamboo maze', box: [330, 310, 330, 240], fun: true, sound: 'knock',
      show: s => s.rescued.includes('bao'),
      tap: g => g.react('maze'),
    },
    {
      id: 'bao-ears', label: 'Bao’s ears', box: [450, 240, 100, 70], fun: true, sound: 'squeak',
      show: s => !s.rescued.includes('bao'),
      // he peeps over the hedge and thinks of his tree house
      tap: async g => {
        g.think('bao-ears', b => { g.icon(b, 'tree-house', -22, 2, 0.74); g.icon(b, 'heart', 40, -8, 0.5); });
        await g.react('bao-ears', 'pop');
      },
    },
  ],

  hint(s) {
    if (s.rescued.includes('bao')) return null;
    const m = s.puzzles.maze;
    if (!s.flags.sawMaze) return { id: 'look', nudge: H.look[0], clear: H.look[1], sparkle: 'maze' };
    const needPlank = !m.plank && !s.bag.plank, needCorn = !m.fed && !s.bag.popcorn;
    if (needPlank || needCorn) {
      return { id: 'items', nudge: H.itemsNudge, clear: [needPlank && H.plank, needCorn && H.popcorn].filter(Boolean), sparkle: 'map' };
    }
    const block = mazeBlock(m);
    const step = block === 'puddle' ? H.puddle : block === 'peacock' ? H.peacock : H.walk;
    return { id: 'maze-' + (block || 'walk'), nudge: step[0], clear: step[1], sparkle: 'maze', inCloseup: { id: 'maze' } };
  },

  // Bao scampers out of the maze and up into his tree house.
  async rescueAnim(g) {
    await g.react('rescue');
  },
};
