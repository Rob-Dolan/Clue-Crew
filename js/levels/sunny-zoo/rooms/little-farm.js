// Little Farm: three stable doors. The brush hangs by the pony.
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { stickerTap, takeItem } from '../common.js';

const ID = 'little-farm';
const H = T.hints[ID];

const DOORS = [
  { n: 1, who: 'cow', sound: 'moo', x: 150 },
  { n: 2, who: 'sheep', sound: 'baa', x: 350 },
  { n: 3, who: 'pony', sound: 'neigh', x: 550 },
];

const door = d => ({
  id: 'door-' + d.n,
  box: [d.x, 230, 170, 220],
  label: s => s.flags['door' + d.n] ? `${d.who}\n(door open)` : 'stable door',
  tap: async g => {
    g.sfx.fun(d.sound);
    if (!g.flags['door' + d.n]) {
      g.set('door' + d.n);
      return g.react('door-open-' + d.n, 'pop');
    }
    return g.react(d.who);
  },
});

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#a9744a',
  wind: 0.6,

  objects: [
    { id: 'vane', label: 'weather\nvane', box: [430, 110, 100, 100], fun: true, sound: 'twinkle', tap: g => g.react('vane', 'wobble', 900) },
    { id: 'barrow', label: 'wheelbarrow', box: [80, 490, 160, 130], fun: true, sound: 'boing', tap: g => g.react('barrow') },
    { id: 'hens', label: 'hens', box: [300, 530, 150, 100], fun: true, sound: 'squeak', tap: g => g.react('hens', 'pop') },
    {
      id: 'goat', label: 'goat', box: [780, 330, 150, 200], mouth: [820, 370], fun: true, sound: 'maa',
      tap: stickerTap('sticker-goat', 'goat', async g => {
        await g.say('goat', T.goat);
        await g.react('goat');
      }),
    },
    ...DOORS.map(door),
    {
      id: 'brush', label: 'brush', box: [652, 250, 68, 96],
      show: s => !!s.flags.door3 && !s.flags.brushTaken,
      tap: takeItem('brush', 'brush', 'brushTaken'),
    },
  ],

  hint(s) {
    if (s.flags.brushTaken) return null;
    if (s.flags.door3) return { id: 'take', nudge: H.take, sparkle: 'brush' };
    return { id: 'doors', nudge: H.doors[0], clear: H.doors[1], sparkle: DOORS.filter(d => !s.flags['door' + d.n]).map(d => 'door-' + d.n) };
  },
};
