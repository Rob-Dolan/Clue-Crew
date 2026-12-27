// Puzzle data and pure puzzle logic for the zoo level. Answers are final once approved.

// ---- Puzzle 1: Kiki's song ---------------------------------------------------
// Five bells, low note to high. Each has a colour and a shape, so colour is never the only clue.
export const BELLS = [
  { id: 'heart', color: '#e9483f', dark: '#b02a3a' },
  { id: 'sun', color: '#ffc93c', dark: '#e09a1f' },
  { id: 'leaf', color: '#49b86b', dark: '#2a7f43' },
  { id: 'moon', color: '#4f8fe8', dark: '#2c5fb5' },
  { id: 'star', color: '#a86cf0', dark: '#7a43c4' },
];
const N = id => BELLS.findIndex(b => b.id === id);
// the two torn halves of Zara's Song Card
export const HALVES = {
  'song-a': ['leaf', 'sun', 'moon'].map(N),
  'song-b': ['leaf', 'heart', 'star'].map(N),
};
export const SONG = [...HALVES['song-a'], ...HALVES['song-b']];
export const songRight = played => played.length === SONG.length && SONG.every((n, i) => played[i] === n);
export const hasSong = s => s.notebook.includes('song-a') && s.notebook.includes('song-b');

// ---- Puzzle 2: Peanut's bath -------------------------------------------------
export const TOOLS = ['hose', 'soap', 'brush'];
export const BATH = {
  steps: ['hose', 'soap', 'brush', 'hose'],   // wet, soap, scrub, rinse
  taps: 3,                                    // taps on Peanut for each step
};
/** A tool the player has: in the bag or already on the bath shelf. The hose is always there. */
export const hasTool = (s, tool) => tool === 'hose' || !!s.puzzles.bath[tool] || (s.bag[tool] || 0) > 0;
export const bathReady = s => hasTool(s, 'soap') && hasTool(s, 'brush');
export const nextTool = s => BATH.steps[s.puzzles.bath.stage] || null;

// ---- Puzzle 3: Bao's maze ----------------------------------------------------
// Seen from above. '#' is hedge, '.' is path.
export const MAZE = {
  cols: 7,
  rows: 5,
  grid: [
    '.....#.',
    '.###.#.',
    '.#...#.',
    '.###.#.',
    '.......',
  ],
  start: { c: 2, r: 2 },
  exit: { c: 6, r: 2 },       // the gate to Bao's tree house
  puddle: { c: 4, r: 2 },     // needs the plank
  peacock: { c: 5, r: 4 },    // needs the popcorn
  perch: { c: 5, r: 3 },      // the hedge the peacock hops onto to eat
};
export const newMaze = () => ({ c: MAZE.start.c, r: MAZE.start.r, plank: false, fed: false });
const at = (p, c, r) => p.c === c && p.r === r;
export const isPath = (c, r) => r >= 0 && r < MAZE.rows && c >= 0 && c < MAZE.cols && MAZE.grid[r][c] === '.';
/** What stops Bao stepping on a square: 'hedge', 'puddle', 'peacock' or null. */
export function blocker(m, c, r) {
  if (!isPath(c, r)) return 'hedge';
  if (at(MAZE.puddle, c, r) && !m.plank) return 'puddle';
  if (at(MAZE.peacock, c, r) && !m.fed) return 'peacock';
  return null;
}
export const nextTo = (m, c, r) => Math.abs(m.c - c) + Math.abs(m.r - r) === 1;
export const atExit = m => at(MAZE.exit, m.c, m.r);

/** For Pip's hint: the next square on the shortest way to the gate, and what is on it. */
export function nextStep(m) {
  const key = (c, r) => c + ',' + r;
  const prev = { [key(m.c, m.r)]: null };
  const queue = [[m.c, m.r]];
  while (queue.length) {
    const [c, r] = queue.shift();
    if (at(MAZE.exit, c, r)) {
      let k = key(c, r);
      while (prev[k] && prev[prev[k]] !== null) k = prev[k];
      const [sc, sr] = k.split(',').map(Number);
      return { c: sc, r: sr, what: blocker(m, sc, sr) || 'step' };
    }
    for (const [dc, dr] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nc = c + dc, nr = r + dr, k = key(nc, nr);
      if (!isPath(nc, nr) || k in prev) continue;
      prev[k] = key(c, r);
      queue.push([nc, nr]);
    }
  }
  return null;
}
/** The first thing still in the way on the route: 'puddle', 'peacock' or null. */
export const mazeBlock = m => (!m.plank ? 'puddle' : !m.fed ? 'peacock' : null);
