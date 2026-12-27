// The Sunny Hill Zoo tune, as note data. One original looping tune: a cheerful walk
// round the zoo on a breezy morning. G major, 108 beats per minute with a light
// swing, 16 bars. It uses the same eight instrument voices as level 1.
//
// Each bar is 8 steps (swung eighth notes). A token is a note ("D4"), a chord
// ("G3+B3+D4"), a rest (".") or a hold of the note before it ("-").

const BASS = {
  G: 'G2 . D3 . G2 . D3 .',
  C: 'C3 . G2 . C3 . G2 .',
  D: 'D3 . A2 . D3 . A2 .',
  Em: 'E2 . B2 . E2 . B2 .',
};
const HARP = {
  G: 'G2 D3 G3 B3 D4 B3 G3 D3',
  C: 'C3 G3 C4 E4 G4 E4 C4 G3',
  D: 'D3 A3 D4 F#4 A4 F#4 D4 A3',
  Em: 'E3 B3 E4 G4 B4 G4 E4 B3',
};
// the chord of each of the 16 bars
const CHORDS = ['G', 'C', 'G', 'D', 'Em', 'C', 'D', 'G', 'G', 'C', 'Em', 'D', 'C', 'G', 'D', 'G'];

export const TUNE = {
  bpm: 108,
  swing: 0.55,          // where the off-beat eighth falls inside the beat (0.5 = straight)
  stepsPerBar: 8,

  parts: {
    // Plucked double bass: a bouncy two-step, root and fifth.
    bass: CHORDS.map((c, i) => (i === 15 ? 'G2 . D3 . G2 - - .' : i === 13 ? 'G2 . B2 . D3 . B2 .' : BASS[c])),
    // Vibraphone: sparse, sunny chords.
    vibes: [
      'G3+B3+D4 - - . . . . .',
      '. . . . . C4+E4+G4 . .',
      'G3+B3+D4 - - . . . . .',
      '. . . D4+F#4+A4 . . . .',
      'E4+G4+B4 - - . . . . .',
      'C4+E4+G4 - - . . . . .',
      'D4+F#4+A4 - - . . . . .',
      '. . . . G3+B3+D4 - . .',
      'G3+B3+D4 - - . . . . .',
      '. . . . . C4+E4+G4 . .',
      'E4+G4+B4 - - . . . . .',
      '. . . D4+F#4+A4 . . . .',
      'C4+E4+G4 - - . . . . .',
      'G3+B3+D4 - - . . . . .',
      'D4+F#4+A4 - - . . . . .',
      'G3+B3+D4+G4 - - - . . . .',
    ],
    // Clarinet: the main tune, a skipping walk in short phrases with rests.
    clarinet: [
      'D5 . B4 D5 G5 - . .',
      '. . E5 G5 E5 . C5 .',
      'D5 . B4 G4 B4 - . .',
      '. . A4 B4 A4 - - .',
      'B4 . G4 B4 E5 - . .',
      'E5 . C5 E5 G5 - . .',
      'F#5 . D5 . A4 . D5 .',
      'G4 - B4 . D5 . . .',
      'D5 . B4 D5 G5 - . .',
      '. . A5 G5 E5 . C5 .',
      'B4 . E5 G5 E5 - . .',
      'F#5 . A5 . F#5 - D5 .',
      'E5 . G5 E5 C5 - . .',
      'D5 . B4 . G4 - A4 .',
      'B4 - A4 F#4 D4 . F#4 .',
      'G4 - - . . . . .',
    ],
    // Marimba: little hops that answer the clarinet, like birds replying.
    marimba: [
      '. . . . . . B5 D6',
      'G5 . . . . . . E5',
      '. . . . . . G5 B5',
      'D5 . . . . . . .',
      '. . . . . . G5 B5',
      '. . . . . . C6 G5',
      '. D5 . . . . . .',
      '. . . . . D5 G5 B5',
      '. . . . . . B5 D6',
      'G5 . . . . . . .',
      '. . . . . . B5 G5',
      '. . . . . . D5 F#5',
      '. . . . . . E5 G5',
      '. . . . . . . .',
      '. . . . . . . .',
      '. B4 D5 G5 . D5 G5 .',
    ],
    // Harp: rippling arpeggios, like leaves turning in the wind.
    harp: CHORDS.map((c, i) => (i === 15 ? 'G2 D3 G3 B3 D4 - - -' : HARP[c])),
    // Celesta: high sparkles at the ends of phrases.
    celesta: [
      '. . . . . . . .',
      '. . . . . . . G6',
      '. . . . . . . .',
      '. . . . . . A6 D7',
      '. . . . . . . .',
      '. . . . . . . E6',
      '. . . . . . . .',
      '. . . . . . D6 G6',
      '. . . . . . . .',
      '. . . . . . . C7',
      '. . . . . . . .',
      '. . . . . . . D7',
      '. . . . . . . .',
      '. . . . . . . B6',
      '. . . . . . . .',
      '. . . . G6 B6 D7 .',
    ],
  },

  // Finger snaps fall on beats 2 and 4. The brushed shaker plays a soft swung pattern.
  snaps: [2, 6],
  shaker: [0.55, 0.2, 0.4, 0.45, 0.55, 0.2, 0.4, 0.45],
  // In an ordinary room the harp ripples only in these bars (1 = first bar); the dreamy mix plays them all.
  harpBars: [5, 6, 7, 8, 13, 14, 15],

  // The tune is already in a major key, so nothing is raised after the ending.
  major: {},

  // Friend home: a three-second fanfare on the tune's instruments, ending with the badge "ding".
  // [seconds, instrument, note or chord, length in seconds]
  fanfare: [
    [0.0, 'bass', 'G2', 0.5], [0.0, 'clarinet', 'D5', 0.22], [0.0, 'marimba', 'D5', 0.3],
    [0.25, 'clarinet', 'G5', 0.22], [0.25, 'marimba', 'G5', 0.3],
    [0.5, 'clarinet', 'B5', 0.22], [0.5, 'marimba', 'B5', 0.3],
    [0.75, 'bass', 'G2', 0.9], [0.75, 'clarinet', 'D6', 1.1], [0.75, 'vibes', 'G3+B3+D4+G4', 1.6],
    [0.8, 'harp', 'G4', 0.6], [0.88, 'harp', 'B4', 0.6], [0.96, 'harp', 'D5', 0.6], [1.04, 'harp', 'G5', 0.6], [1.12, 'harp', 'B5', 0.6], [1.2, 'harp', 'D6', 0.8],
    [2.1, 'celesta', 'G6', 0.9], [2.1, 'celesta', 'D7', 0.9],
  ],

  // The ending: a six-second celebration, with little pops in rhythm (balloons and popcorn).
  ending: [
    [0.0, 'bass', 'G2', 0.45], [0.0, 'marimba', 'G5', 0.4], [0.0, 'clarinet', 'G5', 0.4], [0.0, 'vibes', 'G3+B3+D4', 0.9],
    [0.5, 'marimba', 'B5', 0.4], [0.5, 'clarinet', 'B5', 0.4],
    [1.0, 'bass', 'D3', 0.45], [1.0, 'marimba', 'D6', 0.4], [1.0, 'clarinet', 'D6', 0.4],
    [1.5, 'marimba', 'B5', 0.4], [1.5, 'clarinet', 'B5', 0.4],
    [2.0, 'bass', 'E2', 0.45], [2.0, 'marimba', 'E6', 0.4], [2.0, 'clarinet', 'E6', 0.4], [2.0, 'vibes', 'E3+G3+B3', 0.9],
    [2.5, 'marimba', 'D6', 0.4], [2.5, 'clarinet', 'D6', 0.4],
    [3.0, 'bass', 'B2', 0.45], [3.0, 'marimba', 'B5', 0.8], [3.0, 'clarinet', 'B5', 0.9],
    [4.0, 'bass', 'C3', 0.45], [4.0, 'marimba', 'C6', 0.4], [4.0, 'clarinet', 'C6', 0.4], [4.0, 'vibes', 'C4+E4+G4', 0.9],
    [4.5, 'marimba', 'E6', 0.4], [4.5, 'clarinet', 'E6', 0.4],
    [5.0, 'bass', 'D3', 0.45], [5.0, 'marimba', 'D6', 0.4], [5.0, 'clarinet', 'D6', 0.4], [5.0, 'vibes', 'D4+F#4+A4', 0.5],
    [5.5, 'bass', 'G2', 1.0], [5.5, 'marimba', 'G6', 0.9], [5.5, 'clarinet', 'G5', 1.0], [5.5, 'vibes', 'G3+B3+D4+G4', 1.4],
    [5.6, 'harp', 'G4', 0.6], [5.68, 'harp', 'B4', 0.6], [5.76, 'harp', 'D5', 0.6], [5.84, 'harp', 'G5', 0.6], [5.92, 'harp', 'B5', 0.8],
    [6.0, 'celesta', 'D7', 1.0], [6.0, 'celesta', 'G6', 1.0],
  ],
  endingPops: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.25, 5.5],
};
