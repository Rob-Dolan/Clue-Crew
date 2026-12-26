// The Bubble Bay tune, as note data. One original looping tune: a friendly detective
// tiptoeing underwater. D minor, 96 beats per minute with a light swing, 16 bars.
//
// Each bar is 8 steps (swung eighth notes). A token is a note ("D4"), a chord
// ("D4+F4+A4"), a rest (".") or a hold of the note before it ("-").

export const TUNE = {
  bpm: 96,
  swing: 0.56,          // where the off-beat eighth falls inside the beat (0.5 = straight)
  stepsPerBar: 8,

  parts: {
    // Plucked double bass: a tiptoeing walking line, the backbone of the detective feel.
    bass: [
      'D2 . F2 . A2 . F2 .',
      'D2 . A2 . C3 . A2 .',
      'G2 . Bb2 . D3 . Bb2 .',
      'D2 . F2 . A2 . C3 .',
      'Bb1 . D2 . F2 . D2 .',
      'A1 . C#2 . E2 . G2 .',
      'D2 . F2 . A2 . F2 .',
      'A1 . E2 . G2 . C#2 .',
      'D2 . F2 . A2 . F2 .',
      'D2 . A2 . C3 . A2 .',
      'G2 . Bb2 . D3 . Bb2 .',
      'D2 . F2 . A2 . C3 .',
      'Bb1 . D2 . F2 . A2 .',
      'G2 . Bb2 . D3 . G2 .',
      'A1 . C#2 . E2 . G2 .',
      'D2 . A2 . D2 - . . . .',
    ],
    // Vibraphone: cool, sparse chords.
    vibes: [
      'D4+F4+A4+C5 - - . . . . .',
      '. . . . . D4+F4+A4 . .',
      'G3+Bb3+D4+F4 - - . . . . .',
      '. . . D4+F4+A4 . . . .',
      'Bb3+D4+F4+A4 - - . . . . .',
      'A3+C#4+E4+G4 - - . . . . .',
      'D4+F4+A4 - - . . . . .',
      '. . . . A3+C#4+G4 - . .',
      'D4+F4+A4+C5 - - . . . . .',
      '. . . . . D4+F4+A4 . .',
      'G3+Bb3+D4+F4 - - . . . . .',
      '. . . D4+F4+A4 . . . .',
      'Bb3+D4+F4+A4 - - . . . . .',
      'G3+Bb3+D4 - - . . . . .',
      'A3+C#4+E4+G4 - - . . . . .',
      'D4+F4+A4 - - - . . . .',
    ],
    // Clarinet: the main sneaky melody, in short phrases with rests.
    clarinet: [
      'D4 . F4 G4 A4 - . .',
      '. . A4 G4 F4 . D4 .',
      'G4 . Bb4 A4 G4 - . .',
      '. . F4 E4 D4 - - .',
      'F4 . D4 F4 Bb4 - . .',
      'A4 . G4 E4 C#4 - . .',
      'D4 . . F4 A4 . D5 .',
      'C#5 - A4 . E4 . . .',
      'D4 . F4 G4 A4 - . .',
      '. . C5 A4 F4 . D4 .',
      'G4 . Bb4 D5 Bb4 - . .',
      'A4 . F4 . D4 - . .',
      'Bb4 . A4 F4 D4 - . .',
      'G4 . Bb4 . D5 - C5 .',
      'A4 - G4 E4 C#4 . E4 .',
      'D4 - - . . . . .',
    ],
    // Marimba: bouncy, bubbly phrases that answer the clarinet.
    marimba: [
      '. . . . . . A5 F5',
      'D5 . . . . . . A4',
      '. . . . . . D5 Bb4',
      'G4 . . . . . . .',
      '. . . . . . F5 D5',
      '. . . . . . E5 C#5',
      '. A4 . . . . . .',
      '. . . . . G4 A4 C#5',
      '. . . . . . A5 F5',
      'D5 . . . . . . .',
      '. . . . . . G5 D5',
      '. . . . . . A4 F4',
      '. . . . . . F5 Bb4',
      '. . . . . . . .',
      '. . . . . . . .',
      '. F4 A4 D5 . A4 D5 .',
    ],
    // Harp: rippling arpeggios, like light moving on water.
    harp: [
      'D3 A3 D4 F4 A4 F4 D4 A3',
      'D3 A3 D4 F4 A4 F4 D4 A3',
      'G3 D4 G4 Bb4 D5 Bb4 G4 D4',
      'D3 A3 D4 F4 A4 F4 D4 A3',
      'Bb2 F3 Bb3 D4 F4 D4 Bb3 F3',
      'A2 E3 A3 C#4 E4 G4 E4 C#4',
      'D3 A3 D4 F4 A4 F4 D4 A3',
      'A2 E3 A3 C#4 E4 G4 E4 C#4',
      'D3 A3 D4 F4 A4 F4 D4 A3',
      'D3 A3 D4 F4 A4 F4 D4 A3',
      'G3 D4 G4 Bb4 D5 Bb4 G4 D4',
      'D3 A3 D4 F4 A4 F4 D4 A3',
      'Bb2 F3 Bb3 D4 F4 D4 Bb3 F3',
      'G3 D4 G4 Bb4 D5 Bb4 G4 D4',
      'A2 E3 A3 C#4 E4 G4 E4 C#4',
      'D3 A3 D4 F4 A4 - - -',
    ],
    // Celesta: high droplets and sparkles at the ends of phrases.
    celesta: [
      '. . . . . . . .',
      '. . . . . . . A6',
      '. . . . . . . .',
      '. . . . . . D6 A6',
      '. . . . . . . .',
      '. . . . . . . E6',
      '. . . . . . . .',
      '. . . . . . A6 C#7',
      '. . . . . . . .',
      '. . . . . . . F6',
      '. . . . . . . .',
      '. . . . . . . D7',
      '. . . . . . . .',
      '. . . . . . . D6',
      '. . . . . . . .',
      '. . . . D6 A6 D7 .',
    ],
  },

  // Finger snaps fall on beats 2 and 4. The brushed shaker plays a soft swung pattern.
  snaps: [2, 6],
  shaker: [0.6, 0.22, 0.4, 0.5, 0.6, 0.22, 0.4, 0.5],
  // In an ordinary room the harp ripples only in these bars (1 = first bar); the dreamy mix plays them all.
  harpBars: [3, 4, 5, 6, 11, 12, 13, 14, 15],

  // After the ending the same tune turns to D major: these notes are raised.
  major: { F: 'F#', Bb: 'B', C: 'C#' },

  // Creature home: a three-second fanfare on the tune's instruments, ending with the badge "ding".
  // [seconds, instrument, note or chord, length in seconds]
  fanfare: [
    [0.0, 'bass', 'D2', 0.5], [0.0, 'clarinet', 'A4', 0.22], [0.0, 'marimba', 'A4', 0.3],
    [0.25, 'clarinet', 'D5', 0.22], [0.25, 'marimba', 'D5', 0.3],
    [0.5, 'clarinet', 'F#5', 0.22], [0.5, 'marimba', 'F#5', 0.3],
    [0.75, 'bass', 'D2', 0.9], [0.75, 'clarinet', 'A5', 1.1], [0.75, 'vibes', 'D4+F#4+A4+D5', 1.6],
    [0.8, 'harp', 'D4', 0.6], [0.88, 'harp', 'F#4', 0.6], [0.96, 'harp', 'A4', 0.6], [1.04, 'harp', 'D5', 0.6], [1.12, 'harp', 'F#5', 0.6], [1.2, 'harp', 'A5', 0.8],
    [2.1, 'celesta', 'A6', 0.9], [2.1, 'celesta', 'D7', 0.9],
  ],

  // The ending: a six-second celebration in D major, with bubbles popping in rhythm.
  ending: [
    [0.0, 'bass', 'D2', 0.45], [0.0, 'marimba', 'D5', 0.4], [0.0, 'clarinet', 'D5', 0.4], [0.0, 'vibes', 'D4+F#4+A4', 0.9],
    [0.5, 'marimba', 'F#5', 0.4], [0.5, 'clarinet', 'F#5', 0.4],
    [1.0, 'bass', 'A2', 0.45], [1.0, 'marimba', 'A5', 0.4], [1.0, 'clarinet', 'A5', 0.4],
    [1.5, 'marimba', 'F#5', 0.4], [1.5, 'clarinet', 'F#5', 0.4],
    [2.0, 'bass', 'B2', 0.45], [2.0, 'marimba', 'B5', 0.4], [2.0, 'clarinet', 'B5', 0.4], [2.0, 'vibes', 'B3+D4+F#4', 0.9],
    [2.5, 'marimba', 'A5', 0.4], [2.5, 'clarinet', 'A5', 0.4],
    [3.0, 'bass', 'F#2', 0.45], [3.0, 'marimba', 'F#5', 0.8], [3.0, 'clarinet', 'F#5', 0.9],
    [4.0, 'bass', 'G2', 0.45], [4.0, 'marimba', 'G5', 0.4], [4.0, 'clarinet', 'G5', 0.4], [4.0, 'vibes', 'G3+B3+D4', 0.9],
    [4.5, 'marimba', 'B5', 0.4], [4.5, 'clarinet', 'B5', 0.4],
    [5.0, 'bass', 'A2', 0.45], [5.0, 'marimba', 'A5', 0.4], [5.0, 'clarinet', 'A5', 0.4], [5.0, 'vibes', 'A3+C#4+E4', 0.5],
    [5.5, 'bass', 'D2', 1.0], [5.5, 'marimba', 'D6', 0.9], [5.5, 'clarinet', 'D6', 1.0], [5.5, 'vibes', 'D4+F#4+A4+D5', 1.4],
    [5.6, 'harp', 'D4', 0.6], [5.68, 'harp', 'A4', 0.6], [5.76, 'harp', 'D5', 0.6], [5.84, 'harp', 'F#5', 0.6], [5.92, 'harp', 'A5', 0.8],
    [6.0, 'celesta', 'D7', 1.0], [6.0, 'celesta', 'A6', 1.0],
  ],
  endingPops: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.25, 5.5],
};
