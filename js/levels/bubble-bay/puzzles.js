// Puzzle data and pure puzzle logic for Bubble Bay. Solutions are final.

// ---- Puzzle 1: Tuck's lock -------------------------------------------------
export const LOCK = {
  code: [6, 9, 8],
  // the three shadows on the Shadow Card, and the room to search for each
  shadows: [
    { creature: 'hammerhead', room: 'shark-bay', sticker: 'sticker-hammerhead' },
    { creature: 'nettle', room: 'jelly-glow', sticker: 'sticker-nettle' },
    { creature: 'manta', room: 'shark-bay', sticker: 'sticker-manta' },
  ],
};

// ---- Puzzle 2: Inky's lunch ------------------------------------------------
export const FOODS = ['fish', 'seaweed', 'shrimp'];
export const RECIPE = { fish: 3, seaweed: 2, shrimp: 4 };
export const AVAILABLE = { fish: 6, seaweed: 5, shrimp: 6 };
/** Food the player has: pieces in the bag plus pieces sitting in the feeding bowl. */
export const food = (s, kind) => (s.bag[kind] || 0) + (s.puzzles.bowl[kind] || 0);
export const recipeMatches = bowl => FOODS.every(k => bowl[k] === RECIPE[k]);

// ---- Puzzle 3: Coral's pipes -----------------------------------------------
// Sides: 0 up, 1 right, 2 down, 3 left. A turn is one quarter turn clockwise.
// start = the fixed starting turn (always wrong). solved = a turn that solves it.
export const PIPES = {
  cols: 4,
  rows: 3,
  enter: { c: 0, r: 1, side: 3 },   // water comes in from the left
  exit: { c: 3, r: 2, side: 1 },    // and leaves to the right
  cells: {
    '0,0': { type: 'bend', start: 3, solved: 1, slot: 'bent', needs: 'bent-pipe' },
    '1,0': { type: 'straight', start: 1, solved: 0 },
    '2,0': { type: 'bend', start: 1, solved: 2 },
    '0,1': { type: 'bend', start: 2, solved: 3 },
    '2,1': { type: 'straight', start: 0, solved: 1, slot: 'straight', needs: 'straight-pipe' },
    '2,2': { type: 'bend', start: 2, solved: 0 },
    '3,2': { type: 'straight', start: 1, solved: 0 },
  },
  // the order water travels when solved
  path: ['0,1', '0,0', '1,0', '2,0', '2,1', '2,2', '3,2'],
};

export function newPipes() {
  const rot = {};
  for (const key in PIPES.cells) rot[key] = PIPES.cells[key].start;
  return { fitted: { bent: false, straight: false }, rot };
}

/** The two open sides of a piece. Straight at turn 0 runs left-right; bend at turn 0 joins up and right. */
export function openings(type, rot) {
  if (type === 'straight') return rot % 2 === 0 ? [1, 3] : [0, 2];
  return [[0, 1], [1, 2], [2, 3], [3, 0]][rot % 4];
}

/** Follow the water from Coral's tank. It stops at the first gap or wrong turn. */
export function flow(p) {
  const wet = [];
  let { c, r, side } = PIPES.enter;
  let done = false;
  for (let guard = 0; guard < 24; guard++) {
    const key = `${c},${r}`;
    const cell = PIPES.cells[key];
    if (!cell || (cell.slot && !p.fitted[cell.slot])) break;
    const open = openings(cell.type, p.rot[key]);
    if (!open.includes(side)) break;
    wet.push(key);
    const out = open[0] === side ? open[1] : open[0];
    if (c === PIPES.exit.c && r === PIPES.exit.r && out === PIPES.exit.side) { done = true; break; }
    c += [0, 1, 0, -1][out];
    r += [-1, 0, 1, 0][out];
    side = (out + 2) % 4;
  }
  return { wet, done };
}

/** For Pip's hint: the piece where the water stops (first piece on the path not yet right). */
export function firstWrong(p) {
  for (const key of PIPES.path) {
    const cell = PIPES.cells[key];
    if (cell.slot && !p.fitted[cell.slot]) return key;
    const mod = cell.type === 'straight' ? 2 : 4;
    if (p.rot[key] % mod !== cell.solved % mod) return key;
  }
  return null;
}

export const pipeFound = (s, slot) => s.puzzles.pipes.fitted[slot] || (s.bag[slot === 'bent' ? 'bent-pipe' : 'straight-pipe'] || 0) > 0;
export const pipesFitted = s => s.puzzles.pipes.fitted.bent && s.puzzles.pipes.fitted.straight;
