// Level 1: Lights Out at Bubble Bay.
// A level is nine rooms and three puzzles, with three rooms per puzzle. Everything
// the engine needs to run this level is gathered here.

import { el, label } from '../../engine/svg.js';
import { T } from './text.js';
import { I } from './icons.js';
import { newPipes } from './puzzles.js';
import { drawShadowCard, drawLunchCard } from './cards.js';
import { lock } from './closeups/lock.js';
import { bowl } from './closeups/bowl.js';
import { pipes } from './closeups/pipes.js';
import { lostBox } from './closeups/lostbox.js';
import { introPanels } from './intro.js';
import { TUNE } from './tune.js';

import welcomeHall from './rooms/welcome-hall.js';
import sharkBay from './rooms/shark-bay.js';
import jellyGlow from './rooms/jelly-glow.js';
import fishKitchen from './rooms/fish-kitchen.js';
import penguinBeach from './rooms/penguin-beach.js';
import reefTunnel from './rooms/reef-tunnel.js';
import pumpRoom from './rooms/pump-room.js';
import touchPool from './rooms/touch-pool.js';
import giftShop from './rooms/gift-shop.js';

const sticker = (icon, num, tint) => ({ kind: 'sticker', icon, name: T.names[icon], num, tint });

export default {
  id: 'bubble-bay',
  text: T,
  icons: I,
  startRoom: 'welcome-hall',

  // the floor plan, top row first
  map: [
    ['shark-bay', 'reef-tunnel', 'jelly-glow'],
    ['touch-pool', 'welcome-hall', 'penguin-beach'],
    ['pump-room', 'fish-kitchen', 'gift-shop'],
  ],

  rooms: {
    'welcome-hall': welcomeHall,
    'shark-bay': sharkBay,
    'jelly-glow': jellyGlow,
    'fish-kitchen': fishKitchen,
    'penguin-beach': penguinBeach,
    'reef-tunnel': reefTunnel,
    'pump-room': pumpRoom,
    'touch-pool': touchPool,
    'gift-shop': giftShop,
  },

  // the three friends: badge picture, the room where the puzzle is solved, and the home room that gets a star
  creatures: [
    { id: 'tuck', icon: 'tuck', puzzleRoom: 'welcome-hall', home: 'welcome-hall' },
    { id: 'inky', icon: 'inky', puzzleRoom: 'fish-kitchen', home: 'fish-kitchen' },
    { id: 'coral', icon: 'coral', puzzleRoom: 'pump-room', home: 'pump-room' },
  ],

  // things that can sit in the bag, in tray order
  items: {
    fish: { icon: 'fish' },
    seaweed: { icon: 'seaweed' },
    shrimp: { icon: 'shrimp' },
    'spiral-shell': { icon: 'spiral-shell' },
    'bent-pipe': { icon: 'bent-pipe' },
    'straight-pipe': { icon: 'straight-pipe' },
  },

  // everything the Notebook can hold
  notebook: {
    'shadow-card': { kind: 'card', draw: drawShadowCard },
    'lunch-card': { kind: 'card', draw: drawLunchCard },
    'sticker-hammerhead': sticker('hammerhead', 6, '#cfe6ff'),
    'sticker-manta': sticker('manta', 8, '#cfe6ff'),
    'sticker-sawfish': sticker('sawfish', 3, '#cfe6ff'),
    'sticker-whale-shark': sticker('whale-shark', 1, '#cfe6ff'),
    'sticker-zebra-shark': sticker('zebra-shark', 5, '#cfe6ff'),
    'sticker-nettle': sticker('nettle', 9, '#e6dcff'),
    'sticker-moon': sticker('moon', 2, '#e6dcff'),
    'sticker-spotted': sticker('spotted', 4, '#e6dcff'),
    'sticker-comb': sticker('comb', 7, '#e6dcff'),
  },

  closeups: { lock, bowl, pipes, 'lost-box': lostBox },

  newPuzzles: () => ({
    lock: [0, 0, 0],
    bowl: { fish: 0, seaweed: 0, shrimp: 0 },
    pipes: newPipes(),
  }),

  intro: introPanels,

  // the music, as note data for the engine's step sequencer
  tune: TUNE,
};
