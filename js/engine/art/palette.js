// Shared palette for every Clue Crew level: outline, interface and power-cut colours.
// Each room adds its own limited palette on top of these.

export const INK = '#1b1740';          // the one outline colour
export const OUTLINE_W = 3;            // the one outline weight (stage units)

export const UI = {
  paper: '#fff6de', paperDark: '#ecd9a8', panel: '#fdf1cf', panelDark: '#e6cf96',
  gold: '#ffc93c', goldDark: '#e09a1f', red: '#e9483f', redDark: '#b02a3a',
  green: '#49b86b', greenDark: '#2a7f43', aqua: '#6fd3f2', sky: '#bfe9ff',
  sea: '#123a7a', seaDeep: '#0a1b4d', tray: '#33265a', trayLight: '#4b3a7a',
  white: '#ffffff', grey: '#9aa0b5', greyDark: '#5d6380',
};

// Power cut: one dark blue laid over the fully lit room, with light pools cut out.
export const NIGHT = { color: '#060b33', opacity: 0.8, steps: [[1, 0.35], [0.72, 0.5], [0.45, 0.7]] };

// Standard outline attributes for characters and anything tappable.
export const OUT = { stroke: INK, 'stroke-width': OUTLINE_W, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
// Thin outline for distant background.
export const THIN = { stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-opacity': 0.55 };
