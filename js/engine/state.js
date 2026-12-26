// One game state object, saved to localStorage after every change.

const KEY = level => `clue-crew:${level.id}:v1`;

export function newState(level, settings) {
  return {
    v: 1,
    level: level.id,
    room: level.startRoom,
    flags: {},                       // everything the player has done in the rooms
    bag: {},                         // item id -> count
    notebook: [],                    // clue cards and stickers, in the order found
    rescued: [],                     // creature ids, in the order rescued
    puzzles: level.newPuzzles(),     // close-up puzzle progress
    ended: false,
    settings: { music: true, sounds: true, ...(settings || {}) },
  };
}

export function loadState(level) {
  try {
    const raw = window.localStorage.getItem(KEY(level));
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || s.level !== level.id || !level.rooms[s.room]) return null;
    const base = newState(level);
    return {
      ...base, ...s,
      flags: { ...s.flags }, bag: { ...s.bag },
      notebook: Array.isArray(s.notebook) ? s.notebook : [],
      rescued: Array.isArray(s.rescued) ? s.rescued : [],
      puzzles: { ...base.puzzles, ...s.puzzles },
      settings: { ...base.settings, ...s.settings },
    };
  } catch {
    return null;
  }
}

export function saveState(level, state) {
  try {
    window.localStorage.setItem(KEY(level), JSON.stringify(state));
    return true;
  } catch {
    return false;   // storage unavailable: the game carries on without saving
  }
}

/** A save with progress in it (not just sound settings). */
export function hasProgress(state) {
  return !!state && !!state.started;
}
