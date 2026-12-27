// What may differ from level to level in the engine's own screens. A level gives
// only the parts it wants to change, as `theme: { ... }`; the rest falls back to
// these, which are the look of level 1.

import { el, W } from './svg.js';
import { bubbles } from './art/kit.js';

const DEFAULT = {
  dark: true,                 // rooms sit under the power-cut dark until the ending
  ambience: 'sea',            // 'sea' (bubbling, rain) or 'zoo' (birdsong, wind)
  back: '#0a1b4d',            // behind the title, intro and anything letterboxed
  card: '#174a96',            // the level's card on the title screen
  /** Title backdrop: stepped bands of deep sea with bubbles. */
  backdrop(parent) {
    ['#0a1b4d', '#0e2a66', '#12397f', '#174a96', '#1d5cab'].forEach((c, i) => el('rect', { y: i * 154, width: W, height: 156, fill: c }, parent));
    bubbles(parent, 40, 760, 940, 700, 12, 4);
  },
  /** Confetti behind the ending caption. */
  confetti(parent) { bubbles(parent, 30, 780, 960, 820, 22, 7); },
  wipe: { main: '#49b9e8', mid: '#8fdcf7', pale: '#d6f4ff' },
  map: { back: '#0d2459', paper: '#1c3f8a', line: '#3a63b8', path: '#2f58ad' },
};

export function themeOf(level) {
  const t = level.theme || {};
  return { ...DEFAULT, ...t, wipe: { ...DEFAULT.wipe, ...t.wipe }, map: { ...DEFAULT.map, ...t.map } };
}
