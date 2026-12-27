// Level 2: Windy Day at Sunny Hill Zoo.
// Nine rooms and three puzzles, three rooms per puzzle, in the same shape as level 1.
// A bright daytime level: no power-cut dark, birdsong and wind for ambience.

import { el, W, H, wait } from '../../engine/svg.js';
import { bandsV, P, C } from '../../engine/art/kit.js';
import { T } from './text.js';
import { I } from './icons.js';
import { newMaze } from './puzzles.js';
import { drawSongA, drawSongB } from './cards.js';
import { bells } from './closeups/bells.js';
import { bath } from './closeups/bath.js';
import { maze } from './closeups/maze.js';
import { introPanels } from './intro.js';
import { TUNE } from './tune.js';

import zooSquare from './rooms/zoo-square.js';
import giraffeLookout from './rooms/giraffe-lookout.js';
import monkeyIsland from './rooms/monkey-island.js';
import pandaGarden from './rooms/panda-garden.js';
import elephantSplash from './rooms/elephant-splash.js';
import trainStop from './rooms/train-stop.js';
import littleFarm from './rooms/little-farm.js';
import snackShack from './rooms/snack-shack.js';
import animalDoctor from './rooms/animal-doctor.js';

// an animal sticker: just a picture and a name, for collecting
const sticker = (icon, tint) => ({ kind: 'sticker', icon, name: T.names[icon], tint });

/** Balloons drifting up: on the title backdrop and behind the ending caption. */
function balloons(parent, n, seed) {
  const cols = ['#e9483f', '#ffc93c', '#49b86b', '#4f8fe8', '#a86cf0', '#ff8ac8'];
  for (let i = 0; i < n; i++) {
    const x = 40 + ((i * 97 + seed * 53) % 950);
    const b = el('g', { class: 'rise', style: `--rise:-900px;--t:${7 + ((i * 3 + seed) % 5)}s;--dl:${-((i * 1.9 + seed) % 9)}s` }, parent);
    el('path', { d: `M${x},812 q8,22 -4,44`, stroke: '#ffffff', 'stroke-width': 2, fill: 'none', opacity: 0.8 }, b);
    el('ellipse', { cx: x, cy: 790, rx: 19, ry: 23, fill: cols[(i + seed) % cols.length], stroke: '#1b1740', 'stroke-width': 3 }, b);
    el('ellipse', { cx: x - 7, cy: 781, rx: 4, ry: 7, fill: '#ffffff', opacity: 0.5 }, b);
  }
}

export default {
  id: 'sunny-zoo',
  text: T,
  icons: I,
  startRoom: 'zoo-square',

  theme: {
    dark: false,
    ambience: 'zoo',
    back: '#2e8b57',
    card: '#3fa860',
    /** Title backdrop: a sunny sky over green hills. */
    backdrop(parent) {
      bandsV(parent, 0, 0, W, H, ['#58bff0', '#74ccf4', '#93d9f7', '#b5e6fa', '#d5f1fc']);
      C(parent, 150, 120, 84, '#ffe98a', { stroke: 'none', opacity: 0.35 });
      C(parent, 150, 120, 60, '#ffd23f', { stroke: 'none' });
      P(parent, 'M0,768 V560 C160,470 330,500 470,560 C640,480 860,470 1024,540 V768Z', '#7ccf7a', { stroke: 'none' });
      P(parent, 'M0,768 V650 C220,580 420,620 600,660 C780,610 920,620 1024,650 V768Z', '#5ab868', { stroke: 'none' });
      balloons(parent, 7, 2);
    },
    confetti(parent) { balloons(parent, 16, 5); },
    wipe: { main: '#6cc070', mid: '#a6e08a', pale: '#e4f7c8' },
    map: { back: '#2e7d4f', paper: '#55b06a', line: '#bfe8a8', path: '#ecd9a0' },
  },

  // the floor plan, top row first
  map: [
    ['giraffe-lookout', 'monkey-island', 'panda-garden'],
    ['elephant-splash', 'zoo-square', 'train-stop'],
    ['little-farm', 'snack-shack', 'animal-doctor'],
  ],

  rooms: {
    'zoo-square': zooSquare,
    'giraffe-lookout': giraffeLookout,
    'monkey-island': monkeyIsland,
    'panda-garden': pandaGarden,
    'elephant-splash': elephantSplash,
    'train-stop': trainStop,
    'little-farm': littleFarm,
    'snack-shack': snackShack,
    'animal-doctor': animalDoctor,
  },

  // the three friends: badge picture, the room where the puzzle is solved, and the home room that gets a star
  creatures: [
    { id: 'kiki', icon: 'kiki', puzzleRoom: 'zoo-square', home: 'zoo-square' },
    { id: 'peanut', icon: 'peanut', puzzleRoom: 'elephant-splash', home: 'elephant-splash' },
    { id: 'bao', icon: 'bao', puzzleRoom: 'panda-garden', home: 'panda-garden' },
  ],

  // things that can sit in the bag, in tray order
  items: {
    banana: { icon: 'banana' },
    brush: { icon: 'brush' },
    soap: { icon: 'soap' },
    plank: { icon: 'plank' },
    popcorn: { icon: 'popcorn' },
  },

  // everything the Notebook can hold: the two halves of the Song Card, and nine animal stickers
  notebook: {
    'song-a': { kind: 'card', draw: drawSongA },
    'song-b': { kind: 'card', draw: drawSongB },
    'sticker-flamingo': sticker('flamingo', '#ffe3ee'),
    'sticker-giraffe': sticker('giraffe', '#fff0c4'),
    'sticker-monkey': sticker('monkey', '#d8f3ea'),
    'sticker-koi': sticker('koi', '#d6f4ff'),
    'sticker-elephant': sticker('elephant', '#dcebff'),
    'sticker-zebra': sticker('zebra', '#ffe0d6'),
    'sticker-goat': sticker('goat', '#e9d8c4'),
    'sticker-squirrel': sticker('squirrel', '#ffe0ee'),
    'sticker-hedgehog': sticker('hedgehog', '#e6dcff'),
  },

  closeups: { bells, bath, maze },

  newPuzzles: () => ({
    song: [],                                                      // bells rung so far
    bath: { soap: false, brush: false, tool: null, stage: 0, taps: 0 },
    maze: newMaze(),
  }),

  intro: introPanels,

  /** The ending moment, in place of level 1's lights coming on: the wind drops with one last gust. */
  async endingFx(game) {
    game.sfx.gust();
    await wait(900);
  },

  // the music, as note data for the engine's step sequencer
  tune: TUNE,
};
