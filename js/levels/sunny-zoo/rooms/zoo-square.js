// Zoo Square: Zara the zookeeper, the song bells, and Kiki up on the clock (puzzle 1).
// One module: tappable areas and logic first, hints next, the room's art last.

import { wait } from '../../../engine/svg.js';
import { T } from '../text.js';
import { hasSong } from '../puzzles.js';
import { stickerTap } from '../common.js';

const ID = 'zoo-square';
const H = T.hints[ID];

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#f2a541',
  wind: 0.5,

  objects: [
    { id: 'flags', label: 'flags', box: [600, 112, 300, 70], fun: true, sound: 'gust', tap: g => g.react('flags', 'wobble', 900) },
    { id: 'booth', label: 'ticket\nbooth', box: [56, 150, 150, 130], fun: true, sound: 'knock', tap: g => g.react('booth') },
    {
      id: 'clock', box: [436, 104, 152, 250], fun: true, sound: 'squawk',
      label: s => s.rescued.includes('kiki') ? 'clock tower' : 'clock tower\nKiki is on top',
      // Kiki looks down and thinks of music
      tap: async g => {
        if (!g.isHome('kiki')) g.think({ x: 512, y: 150 }, b => { g.icon(b, 'note:leaf', -30, 0, 0.6); g.icon(b, 'qmark', 30, 0, 0.6); });
        await g.react('clock');
      },
    },
    {
      id: 'perch', box: [330, 380, 90, 180], fun: true, sound: 'squawk',
      label: s => s.rescued.includes('kiki') ? 'perch\nKiki is home' : 'Kiki’s perch\n(empty)',
      tap: g => g.react('perch'),
    },
    {
      id: 'flamingo', label: 'fountain\nflamingo', box: [450, 440, 150, 170], fun: true, sound: 'splash',
      tap: stickerTap('sticker-flamingo', 'flamingo'),
    },
    {
      id: 'zara', label: 'Zara', box: [150, 300, 150, 230], mouth: [262, 344],
      tap: async g => {
        await g.say('zara', T.zara.song);
        if (!g.flags.heardSong) g.set('heardSong');
      },
    },
    {
      id: 'bells', label: 'song bells', box: [650, 320, 240, 220],
      show: s => !s.rescued.includes('kiki'),
      tap: async g => {
        await g.react('bells', 'pop', 250);
        g.openCloseup('bells');
      },
    },
    {
      id: 'bells-done', label: 'song bells', box: [650, 320, 240, 220], fun: true, sound: 'twinkle',
      show: s => s.rescued.includes('kiki'),
      tap: g => g.react('bells'),
    },
  ],

  async enter(g) {
    if (g.flags.metZara || g.state.ended) return;
    await wait(500);
    await g.say('zara', T.zara.hello);
    g.hud.pulseBadges();
    g.set('metZara');
  },

  hint(s) {
    if (s.rescued.includes('kiki')) return null;
    const a = s.notebook.includes('song-a'), b = s.notebook.includes('song-b');
    if (!s.flags.heardSong && !a && !b) return { id: 'talk', nudge: H.talk[0], clear: H.talk[1], sparkle: 'zara' };
    if (!hasSong(s)) return { id: 'halves', nudge: H.halvesNudge, clear: [!a && H.halfA, !b && H.halfB].filter(Boolean), sparkle: 'map' };
    return { id: 'play', nudge: H.play[0], clear: H.play[1], sparkle: 'bells', inCloseup: { id: 'bells' } };
  },

  // Kiki sings the song back and flies down from the clock to her perch.
  async rescueAnim(g) {
    await g.react('rescue');
  },
};
