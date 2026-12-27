// Animal Doctor: Dee and the slippery soap. It slips away twice and is caught the third time.
// One module: tappable areas and logic first, hints next, the room's art last.

import { T } from '../text.js';
import { stickerTap } from '../common.js';

const ID = 'animal-doctor';
const H = T.hints[ID];

// where the soap is after 0, 1 and 2 slips: by the sink, on the scales, in the towel basket
const SOAP_AT = [[470, 250, 90, 70], [760, 420, 90, 70], [520, 540, 110, 80]];
const slips = s => Math.min(2, s.flags.slips || 0);

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#9a8ae0',
  wind: 0.15,          // indoors: the wind is only heard faintly

  objects: [
    { id: 'chart', label: 'height chart', box: [880, 140, 90, 260], fun: true, sound: 'boing', tap: g => g.react('chart') },
    { id: 'jar', label: 'treat jar', box: [640, 210, 80, 110], fun: true, sound: 'twinkle', tap: g => g.react('jar') },
    { id: 'scales', label: 'scales', box: [720, 470, 190, 120], fun: true, sound: 'boing', tap: g => g.react('scales') },
    { id: 'basket', label: 'towel basket', box: [470, 560, 210, 90], fun: true, sound: 'squeak', tap: g => g.react('basket') },
    {
      id: 'hedgehog', label: 'hedgehog\n(with a plaster)', box: [290, 420, 150, 120], fun: true, sound: 'squeak',
      tap: stickerTap('sticker-hedgehog', 'hedgehog'),
    },
    {
      id: 'dee', label: 'Dee', box: [100, 230, 160, 230], mouth: [222, 276],
      tap: async g => {
        await g.say('dee', T.dee);
        if (!g.flags.metDee) g.set('metDee');
      },
    },
    {
      id: 'soap',
      box: s => SOAP_AT[slips(s)],
      label: s => ['soap\n(by the sink)', 'soap\n(on the scales)', 'soap\n(in the basket)'][slips(s)],
      show: s => !s.flags.soapTaken,
      tap: async g => {
        const n = slips(g.state);
        if (n < 2) {                                  // whoops: it shoots across the room
          g.sfx.slip();
          g.set('slips', n + 1);
          return g.react('soap-slip-' + (n + 1), 'pop');
        }
        g.flags.soapTaken = true;
        g.find('soap');
        g.give('soap', 'soap');
      },
    },
  ],

  hint(s) {
    if (s.flags.soapTaken) return null;
    if (slips(s) >= 2) return { id: 'take', nudge: H.take, sparkle: 'soap' };
    if (!s.flags.metDee && !s.flags.slips) return { id: 'dee', nudge: H.dee[0], clear: H.dee[1], sparkle: 'dee' };
    return { id: 'chase-' + slips(s), nudge: H.chase[0], clear: H.chase[1], sparkle: 'soap' };
  },
};
