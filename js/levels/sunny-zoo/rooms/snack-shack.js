// Snack Shack: Pop and the popcorn machine. Turn the handle three times.
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { stickerTap, takeItem } from '../common.js';

const ID = 'snack-shack';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#ee7fa8',
  wind: 0.5,

  objects: [
    { id: 'sign', label: 'ice cream\nsign', box: [80, 160, 130, 200], fun: true, sound: 'twinkle', tap: g => g.react('sign', 'wobble', 900) },
    { id: 'parasol', label: 'parasol', box: [770, 150, 200, 150], fun: true, sound: 'gust', tap: g => g.react('parasol', 'wobble', 900) },
    { id: 'cups', label: 'cups', box: [330, 480, 120, 90], fun: true, sound: 'boing', tap: g => g.react('cups') },
    {
      id: 'squirrel', label: 'squirrel', box: [820, 450, 120, 130], fun: true, sound: 'squeak',
      tap: stickerTap('sticker-squirrel', 'squirrel'),
    },
    {
      id: 'pop', label: 'Pop', box: [300, 230, 160, 210], mouth: [420, 280],
      tap: async g => {
        await g.say('pop', T.pop);
        if (!g.flags.metPop) g.set('metPop');
      },
    },
    { id: 'machine', label: 'popcorn\nmachine', box: [540, 200, 150, 240], fun: true, sound: 'pop', tap: g => g.react('machine') },
    {
      id: 'handle', box: [690, 320, 90, 120],
      label: s => `handle\n(${Math.min(3, s.flags.turns || 0)} of 3 turns)`,
      tap: async g => {
        const n = g.flags.turns || 0;
        g.sfx.ratchet();
        if (n >= 3) return g.react('handle');
        g.sfx.pop();
        g.flags.turns = n + 1;
        if (n + 1 >= 3) g.flags.popped = true;
        g.commit();
        await g.react('handle-turn', 'pop', 350);
      },
    },
    {
      id: 'popcorn', label: 'popcorn', box: [560, 450, 110, 120],
      show: s => !!s.flags.popped && !s.flags.popcornTaken,
      tap: takeItem('popcorn', 'popcorn', 'popcornTaken'),
    },
  ],

  hint(s) {
    if (s.flags.popcornTaken) return null;
    if (s.flags.popped) return { id: 'take', nudge: H.take, sparkle: 'popcorn' };
    return { id: 'handle-' + (s.flags.turns || 0), nudge: H.handle[0], clear: H.handle[1], sparkle: 'handle' };
  },
};
