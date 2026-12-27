// Train Stop: Gus the train driver. Hook the three cars on in order 1, 2, 3 and
// the plank cart is free.
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { stickerTap, takeItem } from '../common.js';

const ID = 'train-stop';
const H = T.hints[ID];

// The cars wait on the back siding, mixed up: 3, 1, 2. A car that is hooked on
// sits on the front track behind the engine, in number order.
const SIDING = { 3: 330, 1: 500, 2: 670 };
const hooked = (s, k) => (s.flags.cars || 0) >= k;

const car = k => ({
  id: 'car-' + k,
  box: s => hooked(s, k) ? [250 + (k - 1) * 150, 440, 140, 130] : [SIDING[k], 300, 140, 120],
  label: s => `car ${k}` + (hooked(s, k) ? '\n(hooked on)' : ''),
  tap: async g => {
    const n = g.flags.cars || 0;
    if (hooked(g.state, k)) { g.sfx.fun('boing'); return g.react('car-' + k); }
    if (k !== n + 1) {                           // not this one yet: a gentle wobble, nothing is lost
      g.sfx.bwomp();
      return g.react('car-' + k, 'shake');
    }
    g.sfx.clank();
    g.set('cars', k);
    await g.react('car-hook-' + k, 'pop');
    if (k < 3) return;
    // the train is whole: a whistle, it pulls forward and the barrier lifts
    g.sfx.whistle();
    await g.react('train-go');
    g.sfx.chug();
    g.set('trainDone');
    await g.say('gus', T.gus.after);
  },
});

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#e2604e',
  wind: 0.4,

  objects: [
    { id: 'bell', label: 'station bell', box: [300, 130, 90, 110], fun: true, sound: 'bell', tap: g => g.react('bell', 'wobble', 800) },
    { id: 'signal', label: 'signal', box: [890, 150, 80, 220], fun: true, sound: 'knock', tap: g => g.react('signal') },
    {
      id: 'zebra', label: 'zebra', box: [560, 140, 140, 150], fun: true, sound: 'neigh',
      tap: stickerTap('sticker-zebra', 'zebra'),
    },
    {
      id: 'gus', label: 'Gus\n(in his engine)', box: [70, 250, 160, 200], mouth: [200, 300],
      tap: async g => {
        await g.say('gus', g.flags.trainDone ? T.gus.after : T.gus.before);
        if (!g.flags.metGus) g.set('metGus');
      },
    },
    car(1), car(2), car(3),
    {
      id: 'cart', label: 'plank cart\n(behind the barrier)', box: [820, 420, 140, 160], fun: true, sound: 'knock',
      show: s => !s.flags.trainDone || !!s.flags.plankTaken,
      tap: g => g.react('cart'),
    },
    {
      id: 'plank', label: 'plank', box: [820, 420, 140, 160],
      show: s => !!s.flags.trainDone && !s.flags.plankTaken,
      tap: takeItem('plank', 'plank', 'plankTaken'),
    },
  ],

  hint(s) {
    if (s.flags.plankTaken) return null;
    if (s.flags.trainDone) return { id: 'take', nudge: H.take, sparkle: 'plank' };
    if (!s.flags.metGus && !s.flags.cars) return { id: 'gus', nudge: H.gus[0], clear: H.gus[1], sparkle: 'gus' };
    return { id: 'cars-' + (s.flags.cars || 0), nudge: H.cars[0], clear: H.cars[1], sparkle: 'car-' + ((s.flags.cars || 0) + 1) };
  },
};
