// The one audio module: a named function for each sound effect, eight instrument
// voices, and a step sequencer for the music. Everything is made in code with the
// Web Audio API; there are no audio files. The level supplies the tune as note data.
//
// Every call is safe when audio is unavailable or switched off, and nothing in the
// game depends on hearing a sound.

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "C#4" -> frequency in Hz */
export function freq(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) return 440;
  const n = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (n - 69) / 12);
}

const MUSIC_LEVEL = 0.055;    // about a quarter of the loudness of the effects
const SFX_LEVEL = 1.0;
const SCORE_LEVEL = 0.42;      // fanfare and ending tune, played on the music's instruments
const MAX_EFFECTS = 4;

// how loud each instrument sits, and which play in each mix
const LEVEL = { bass: 0.95, snaps: 0.5, shaker: 0.13, vibes: 0.3, clarinet: 0.34, marimba: 0.5, harp: 0.3, celesta: 0.3 };
const MIX = {
  room: { bass: 1, snaps: 1, shaker: 1, vibes: 1, clarinet: 1, marimba: 1, harp: 1, celesta: 1 },
  closeup: { bass: 1, snaps: 1, shaker: 0, vibes: 1, clarinet: 0, marimba: 0, harp: 0, celesta: 0 },   // room to think
  dreamy: { bass: 0, snaps: 0, shaker: 0.4, vibes: 1.3, clarinet: 0, marimba: 0, harp: 1.5, celesta: 1.4 },
};

export function initAudio(game) {
  const tune = game.level.tune || null;
  const zoo = game.theme.ambience === 'zoo';   // birdsong and wind in place of bubbling and rain
  let ctx = null, master = null, sfxBus = null, musicBus = null, ambBus = null, rainGain = null, windGain = null;
  let noiseBuf = null, meter = null;
  const inst = {};                 // instrument name -> gain node
  let unlocked = false, failed = false;
  let baseMode = 'room', closeup = false, bright = false, rain = 0, wind = 0;
  let timer = 0, loopStart = 0, stepIdx = 0, events = null, loopSteps = 0;
  const active = [];               // effects now sounding

  const settings = () => (game.state ? game.state.settings : { music: true, sounds: true });
  const running = () => !!ctx && !failed && ctx.state === 'running';

  // ---------------------------------------------------------------- primitives
  function osc(type, f, t, dur, dest, peak, attack = 0.006, glideTo = 0, glideT = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + (glideT || dur));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  /** A held tone: attack, sustain, release (for the clarinet). */
  function held(type, f, t, dur, dest, peak, attack = 0.03, release = 0.07) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + Math.max(attack, dur - release));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(t, dur, dest, peak, type, f, q = 1, fTo = 0, attack = 0.004) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (fTo) fl.frequency.exponentialRampToValueAtTime(fTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(dest);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  function lowpass(dest, f, q = 0.7) {
    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.value = f; fl.Q.value = q;
    fl.connect(dest);
    return fl;
  }

  // ------------------------------------------------- eight instrument voices
  // Each is its own distinct voice: (time, frequency, length, loudness, destination)
  const voice = {
    // plucked double bass: round and woody, with a little thump at the front
    bass(t, f, dur, v, d) {
      const lp = lowpass(d, 520);
      osc('triangle', f * 1.03, t, Math.min(0.55, dur + 0.25), lp, 0.9 * v, 0.008, f, 0.04);
      osc('sine', f, t, Math.min(0.7, dur + 0.3), lp, 0.6 * v, 0.008);
      noise(t, 0.03, lp, 0.12 * v, 'lowpass', 900);
    },
    // finger snaps
    snaps(t, f, dur, v, d) {
      noise(t, 0.045, d, 0.7 * v, 'bandpass', 2100, 2.2);
      noise(t + 0.012, 0.03, d, 0.35 * v, 'bandpass', 3400, 3);
    },
    // brushed shaker
    shaker(t, f, dur, v, d) { noise(t, 0.07, d, v, 'highpass', 6200, 0.7, 0, 0.012); },
    // vibraphone: soft mallet, long cool ring
    vibes(t, f, dur, v, d) {
      const len = Math.max(0.9, dur + 0.6);
      osc('sine', f, t, len, d, 0.5 * v, 0.01);
      osc('sine', f * 4, t, len * 0.35, d, 0.08 * v, 0.004);
    },
    // clarinet: hollow square tone, gentle start, slight vibrato
    clarinet(t, f, dur, v, d) {
      const lp = lowpass(d, Math.min(2400, f * 3.2), 0.9);
      const o = held('square', f, t, dur, lp, 0.3 * v, 0.035, 0.06);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.006, t + 0.25);
      lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.05);
      held('sine', f, t, dur, d, 0.14 * v, 0.03, 0.06);
    },
    // marimba: wooden bar, quick bounce
    marimba(t, f, dur, v, d) {
      osc('sine', f, t, 0.34, d, 0.7 * v, 0.004);
      osc('sine', f * 4, t, 0.09, d, 0.22 * v, 0.003);
      noise(t, 0.012, d, 0.1 * v, 'bandpass', 1800, 1);
    },
    // harp: bright pluck that rings and fades
    harp(t, f, dur, v, d) {
      const lp = lowpass(d, 2600);
      osc('triangle', f, t, 0.75, lp, 0.55 * v, 0.004);
      osc('sine', f * 2, t, 0.3, lp, 0.14 * v, 0.004);
    },
    // celesta: tiny bell droplets
    celesta(t, f, dur, v, d) {
      osc('sine', f, t, 0.8, d, 0.42 * v, 0.003);
      osc('sine', f * 3.01, t, 0.25, d, 0.1 * v, 0.003);
    },
  };
  const playNotes = (name, notes, t, dur, v, dest) => {
    for (const n of String(notes).split('+')) voice[name](t, freq(n), dur, v, dest);
  };

  // ---------------------------------------------------------------- effects
  function kill(rec) {
    const i = active.indexOf(rec);
    if (i >= 0) active.splice(i, 1);
    try {
      rec.out.gain.cancelScheduledValues(ctx.currentTime);
      rec.out.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
    } catch { /* ignore */ }
    setTimeout(() => { try { rec.out.disconnect(); } catch { /* ignore */ } }, 150);
  }
  /** Play one effect. At most four at once; a repeated effect restarts and does not stack. */
  function effect(name, build) {
    if (!running() || !settings().sounds) return;
    try {
      const same = active.find(a => a.name === name);
      if (same) kill(same);
      while (active.length >= MAX_EFFECTS) kill(active[0]);
      const out = ctx.createGain();
      out.gain.value = 1;
      out.connect(sfxBus);
      const dur = build(ctx.currentTime + 0.012, out) || 0.4;
      const rec = { name, out };
      active.push(rec);
      setTimeout(() => {
        const i = active.indexOf(rec);
        if (i >= 0) { active.splice(i, 1); try { out.disconnect(); } catch { /* ignore */ } }
      }, (dur + 0.25) * 1000);
    } catch { /* audio trouble never stops the game */ }
  }
  /** Dip the music while a fanfare plays. */
  function duck(seconds, depth = 0.25) {
    if (!running()) return;
    const t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setTargetAtTime(musicTarget() * depth, t, 0.05);
    musicBus.gain.setTargetAtTime(musicTarget(), t + seconds, 0.4);
  }
  const blip = (t, d, f0, f1, len, vol) => osc('sine', f0, t, len, d, vol, 0.005, f1, len * 0.8);
  const bellTone = (t, d, f, len, vol) => { osc('sine', f, t, len, d, vol, 0.003); osc('sine', f * 2.01, t, len * 0.6, d, vol * 0.35, 0.003); osc('sine', f * 3.02, t, len * 0.35, d, vol * 0.15, 0.003); };

  const sfx = {
    // tap on anything tappable: soft water "bloop"
    bloop: () => effect('bloop', (t, d) => { blip(t, d, 260, 520, 0.11, 0.42); return 0.12; }),
    // fun taps
    boing: () => effect('boing', (t, d) => { const o = osc('triangle', 170, t, 0.34, d, 0.4, 0.008, 360, 0.12); o.frequency.exponentialRampToValueAtTime(210, t + 0.32); return 0.35; }),
    squeak: () => effect('squeak', (t, d) => { const o = osc('sine', 900, t, 0.16, d, 0.3, 0.01, 1350, 0.07); o.frequency.exponentialRampToValueAtTime(1050, t + 0.15); return 0.17; }),
    splash: () => effect('splash', (t, d) => { noise(t, 0.3, d, 0.3, 'bandpass', 1500, 0.8, 500, 0.01); blip(t + 0.03, d, 330, 180, 0.14, 0.25); return 0.32; }),
    twinkle: () => effect('twinkle', (t, d) => { [1568, 2093, 2637].forEach((f, i) => osc('sine', f, t + i * 0.06, 0.28, d, 0.22, 0.004)); return 0.42; }),
    fun: kind => (sfx[kind] && kind !== 'fun' ? sfx[kind] : sfx.boing)(),
    // character speaks or reacts
    bubble: () => effect('bubble', (t, d) => { blip(t, d, 480, 900, 0.06, 0.32); return 0.07; }),
    honk: () => effect('honk', (t, d) => { const lp = lowpass(d, 1100, 2); held('square', 290, t, 0.2, lp, 0.22, 0.02, 0.08).frequency.exponentialRampToValueAtTime(240, t + 0.2); held('triangle', 146, t, 0.2, d, 0.25, 0.02, 0.08); return 0.22; }),
    knock: () => effect('knock', (t, d) => { [0, 0.13].forEach(dt => { blip(t + dt, d, 420, 300, 0.05, 0.4); noise(t + dt, 0.02, d, 0.2, 'bandpass', 1900, 2); }); return 0.2; }),
    hint: () => effect('hint', (t, d) => { const lp = lowpass(d, 2600); osc('square', 880, t, 0.08, lp, 0.27, 0.006); osc('square', 1175, t + 0.085, 0.1, lp, 0.27, 0.006); return 0.2; }),
    chirp: () => sfx.hint(),
    // map opens, room changes: rising swoosh of bubbles
    swoosh: () => effect('swoosh', (t, d) => { noise(t, 0.4, d, 0.32, 'bandpass', 380, 0.9, 2400, 0.08); [0, 0.07, 0.15, 0.24].forEach((dt, i) => blip(t + dt, d, 300 + i * 110, 520 + i * 160, 0.08, 0.25)); return 0.42; }),
    // item taken into the bag: pop, then two rising notes
    itemGet: () => effect('itemGet', (t, d) => { blip(t, d, 500, 880, 0.05, 0.3); osc('triangle', 659, t + 0.07, 0.16, d, 0.3, 0.005); osc('triangle', 880, t + 0.17, 0.24, d, 0.3, 0.005); return 0.42; }),
    // item selected in the bag: soft click
    select: () => effect('select', (t, d) => { noise(t, 0.02, d, 0.22, 'lowpass', 2600); osc('sine', 660, t, 0.035, d, 0.2, 0.002); return 0.05; }),
    // item used correctly: bright two-note chime
    useOk: () => effect('useOk', (t, d) => { bellTone(t, d, 1047, 0.4, 0.26); bellTone(t + 0.11, d, 1568, 0.55, 0.26); return 0.68; }),
    // wrong item or wrong answer: gentle low "bwomp" (never a buzzer)
    bwomp: () => effect('bwomp', (t, d) => { osc('sine', 196, t, 0.26, d, 0.42, 0.015, 128, 0.22); return 0.28; }),
    // sticker added to the Notebook: paper flick and one celesta note
    sticker: () => effect('sticker', (t, d) => { noise(t, 0.05, d, 0.2, 'highpass', 2800, 0.7, 5200); voice.celesta(t + 0.05, 1760, 0.5, 0.75, d); return 0.85; }),
    // lock dial moves: wooden click, a little higher for each number up
    dial: (n = 0) => effect('dial', (t, d) => { const f = 520 * Math.pow(2, n / 14); noise(t, 0.025, d, 0.3, 'bandpass', f * 2.4, 3); osc('sine', f, t, 0.07, d, 0.4, 0.002); return 0.08; }),
    // food added to or taken from the bowl
    plop: () => effect('plop', (t, d) => { blip(t, d, 440, 170, 0.11, 0.42); return 0.12; }),
    // serve bell: desk bell ding
    bell: () => effect('bell', (t, d) => { bellTone(t, d, 2093, 0.95, 0.3); osc('sine', 4410, t, 0.2, d, 0.06, 0.002); return 1; }),
    // pipe piece fitted: metal clank
    clank: () => effect('clank', (t, d) => { [523, 1318, 1977, 2793].forEach((f, i) => osc('sine', f, t, 0.24 - i * 0.03, d, 0.2 - i * 0.03, 0.002)); noise(t, 0.025, d, 0.25, 'bandpass', 3200, 1.5); return 0.26; }),
    // pipe piece turned: short ratchet click
    ratchet: () => effect('ratchet', (t, d) => { [0, 0.028, 0.056].forEach(dt => noise(t + dt, 0.016, d, 0.42, 'bandpass', 2700, 4)); return 0.09; }),
    // water moving through the pipes: soft gurgle for as long as the water advances
    gurgle: (seconds = 1.1) => effect('gurgle', (t, d) => {
      const n = Math.max(4, Math.round(seconds * 9));
      for (let i = 0; i < n; i++) { const f = 220 + ((i * 97) % 260); blip(t + i * (seconds / n), d, f, f * 1.7, 0.1, 0.17); }
      noise(t, seconds, d, 0.05, 'lowpass', 500, 0.7, 0, 0.1);
      return seconds + 0.1;
    }),
    // lightning: a soft distant rumble, never a loud crack
    rumble: () => effect('rumble', (t, d) => { noise(t, 1.7, d, 0.5, 'lowpass', 130, 0.8, 70, 0.35); osc('sine', 58, t + 0.1, 1.3, d, 0.2, 0.4); return 1.8; }),
    // ---- zoo sounds ----
    // a song bell: n is 0 to 4, low to high (C, E, G, A, C)
    note: (n = 0) => effect('note' + n, (t, d) => { bellTone(t, d, [523.25, 659.25, 783.99, 880, 1046.5][n] || 523.25, 0.9, 0.34); return 0.95; }),
    // little elephant trumpet
    toot: () => effect('toot', (t, d) => { const lp = lowpass(d, 1700, 3); const o = held('sawtooth', 330, t, 0.42, lp, 0.2, 0.03, 0.1); o.frequency.exponentialRampToValueAtTime(620, t + 0.16); o.frequency.exponentialRampToValueAtTime(520, t + 0.4); return 0.45; }),
    moo: () => effect('moo', (t, d) => { const lp = lowpass(d, 700, 2); const o = held('sawtooth', 150, t, 0.6, lp, 0.3, 0.08, 0.2); o.frequency.exponentialRampToValueAtTime(118, t + 0.55); return 0.62; }),
    baa: (f = 420) => effect('baa', (t, d) => {
      const lp = lowpass(d, 1500, 1.5);
      const o = held('sawtooth', f, t, 0.42, lp, 0.2, 0.03, 0.12);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 17; lg.gain.value = f * 0.07; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 0.5);
      return 0.45;
    }),
    maa: () => sfx.baa(560),
    neigh: () => effect('neigh', (t, d) => {
      const lp = lowpass(d, 2200, 1.5);
      const o = held('sawtooth', 950, t, 0.55, lp, 0.17, 0.02, 0.15);
      o.frequency.exponentialRampToValueAtTime(420, t + 0.5);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 13; lg.gain.value = 60; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 0.6);
      return 0.58;
    }),
    squawk: () => effect('squawk', (t, d) => { const lp = lowpass(d, 3000, 2); [0, 0.14].forEach(dt => { held('square', 1250, t + dt, 0.1, lp, 0.14, 0.01, 0.04).frequency.exponentialRampToValueAtTime(820, t + dt + 0.1); }); return 0.28; }),
    chatter: () => effect('chatter', (t, d) => { for (let i = 0; i < 5; i++) blip(t + i * 0.055, d, 700 + ((i * 173) % 420), 1150 + ((i * 97) % 300), 0.045, 0.24); return 0.32; }),
    // popcorn popping
    pop: () => effect('pop', (t, d) => { [0, 0.07, 0.11, 0.19].forEach((dt, i) => { noise(t + dt, 0.02, d, 0.3, 'bandpass', 1500 + i * 420, 2); blip(t + dt, d, 620 + i * 90, 300, 0.035, 0.22); }); return 0.26; }),
    // train whistle: two soft notes together
    whistle: () => effect('whistle', (t, d) => { held('sine', 784, t, 0.5, d, 0.16, 0.04, 0.15); held('sine', 988, t, 0.5, d, 0.13, 0.04, 0.15); noise(t, 0.5, d, 0.03, 'bandpass', 2400, 1, 0, 0.05); return 0.55; }),
    chug: () => effect('chug', (t, d) => { [0, 0.16, 0.32, 0.48].forEach(dt => noise(t + dt, 0.09, d, 0.3, 'lowpass', 520, 1, 0, 0.012)); return 0.6; }),
    // hose spray
    spray: () => effect('spray', (t, d) => { noise(t, 0.5, d, 0.2, 'highpass', 2600, 0.7, 0, 0.06); return 0.52; }),
    scrub: () => effect('scrub', (t, d) => { [0, 0.11, 0.22].forEach((dt, i) => noise(t + dt, 0.09, d, 0.26, 'bandpass', i % 2 ? 1500 : 2300, 1.2, 0, 0.02)); return 0.34; }),
    // soap slips away: slide whistle down then up
    slip: () => effect('slip', (t, d) => { const o = osc('sine', 950, t, 0.36, d, 0.26, 0.01, 380, 0.16); o.frequency.exponentialRampToValueAtTime(1250, t + 0.34); return 0.38; }),
    thud: () => effect('thud', (t, d) => { osc('sine', 170, t, 0.16, d, 0.5, 0.004, 70, 0.14); noise(t, 0.03, d, 0.14, 'lowpass', 700); return 0.18; }),
    flutter: () => effect('flutter', (t, d) => { for (let i = 0; i < 5; i++) noise(t + i * 0.05, 0.03, d, 0.18, 'bandpass', 1800 + (i % 2) * 900, 1.5, 0, 0.008); return 0.3; }),
    // a gust of wind
    gust: () => effect('gust', (t, d) => { const s2 = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s2.buffer = noiseBuf; s2.loop = true; fl.type = 'bandpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(300, t); fl.frequency.exponentialRampToValueAtTime(950, t + 0.45); fl.frequency.exponentialRampToValueAtTime(320, t + 1); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05); s2.connect(fl); fl.connect(g); g.connect(d); s2.start(t); s2.stop(t + 1.1); return 1.1; }),
    // notable find: a one-second sparkle, harp sweep upward with celesta
    find: () => effect('find', (t, d) => {
      ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6'].forEach((n, i) => voice.harp(t + i * 0.07, freq(n), 0.5, 0.75, d));
      voice.celesta(t + 0.52, freq('A6'), 0.5, 0.8, d); voice.celesta(t + 0.64, freq('D7'), 0.5, 0.8, d);
      return 1.3;
    }),
    // puzzle solved: rising four-note "ta-da"
    tada: () => effect('tada', (t, d) => {
      ['D5', 'F#5', 'A5', 'D6'].forEach((n, i) => { voice.marimba(t + i * 0.12, freq(n), 0.3, 0.6, d); voice.vibes(t + i * 0.12, freq(n), i === 3 ? 0.8 : 0.2, 0.36, d); });
      return 1.4;
    }),
    // creature home and badge lights up: three-second fanfare, ending with a badge "ding"
    fanfare: () => { duck(3.2, 0.2); effect('fanfare', (t, d) => { score(tune && tune.fanfare, t, d); return 3.2; }); },
    // the ending: six-second celebration tune in a major key, with bubbles popping in rhythm
    ending: () => {
      duck(7.2, 0.08);
      effect('ending', (t, d) => {
        score(tune && tune.ending, t, d);
        ((tune && tune.endingPops) || []).forEach((dt, i) => blip(t + dt + 0.25, d, 520 + (i % 4) * 130, 980 + (i % 4) * 150, 0.06, 0.14));
        return 7.2;
      });
    },
  };
  function score(list, t, dest) {
    for (const [dt, name, notes, len] of list || []) playNotes(name, notes, t + dt, len, LEVEL[name] * SCORE_LEVEL, dest);
  }
  game.sfx = sfx;

  // ------------------------------------------------------------ music sequencer
  /** Turn the tune's bar strings into events: one list per step of the 16-bar loop. */
  function compile() {
    if (!tune) return null;
    const spb = tune.stepsPerBar, bars = tune.parts.bass.length;
    loopSteps = bars * spb;
    const ev = Array.from({ length: loopSteps }, () => []);
    for (const name in tune.parts) {
      tune.parts[name].forEach((bar, b) => {
        const tok = bar.trim().split(/\s+/);
        for (let j = 0; j < spb; j++) {
          const tk = tok[j];
          if (!tk || tk === '.' || tk === '-') continue;
          let len = 1;
          while (tok[j + len] === '-') len++;
          ev[b * spb + j].push({ name, notes: tk, len, bar: b + 1 });
        }
      });
    }
    for (let b = 0; b < bars; b++) {
      for (const s of tune.snaps || []) ev[b * spb + s].push({ name: 'snaps', notes: 'C4', len: 1, bar: b + 1 });
      (tune.shaker || []).forEach((v, j) => ev[b * spb + j].push({ name: 'shaker', notes: 'C4', len: 1, vel: v, bar: b + 1 }));
    }
    return ev;
  }
  const beat = () => 60 / tune.bpm;
  /** Seconds from the start of the loop to a step, with a light swing on the off-beats. */
  const stepTime = k => Math.floor(k / 2) * beat() + (k % 2 ? beat() * tune.swing : 0);
  const mode = () => (closeup ? 'closeup' : baseMode);
  const toMajor = n => n.replace(/^(Bb|F(?!#)|C(?!#))/, m => tune.major[m] || m);

  function tick() {
    if (!running() || !tune || !settings().music) return;
    const now = ctx.currentTime;
    const loopDur = stepTime(loopSteps);
    if (loopStart + stepTime(stepIdx) < now - 0.2) {          // fell behind (tab was hidden): pick up in time
      const pos = ((now - loopStart) % loopDur + loopDur) % loopDur;
      loopStart = now - pos;
      stepIdx = 0;
      while (stepIdx < loopSteps && stepTime(stepIdx) < pos + 0.05) stepIdx++;
      if (stepIdx >= loopSteps) { stepIdx = 0; loopStart += loopDur; }
    }
    while (loopStart + stepTime(stepIdx) < now + 0.3) {
      const t = loopStart + stepTime(stepIdx);
      const dreamy = mode() === 'dreamy';
      for (const e of events[stepIdx]) {
        if (e.name === 'harp' && !dreamy && !tune.harpBars.includes(e.bar)) continue;
        const dur = stepTime(stepIdx + e.len) - stepTime(stepIdx);
        const notes = bright ? e.notes.split('+').map(toMajor).join('+') : e.notes;
        playNotes(e.name, notes, t, dur * 0.92, e.vel || 1, inst[e.name]);
      }
      if (zoo) {
        // birdsong: now and then a bird sings two or three quick notes
        if (stepIdx % 4 === 0 && Math.random() < 0.3) {
          const f = 2300 + Math.random() * 1500, up = Math.random() < 0.6 ? 1.22 : 0.84;
          const n = 1 + Math.floor(Math.random() * 3), t0 = t + Math.random() * 0.2;
          for (let i = 0; i < n; i++) blip(t0 + i * 0.11, ambBus, f * (1 + i * 0.04), f * up, 0.075, 0.3);
        }
      } else if (stepIdx % 3 === 0 && Math.random() < 0.55) {
        // underwater bubbling: a quiet bed of little bloops
        const f = 180 + Math.random() * 380;
        blip(t + Math.random() * 0.2, ambBus, f, f * 1.6, 0.09, 0.5);
      }
      stepIdx++;
      if (stepIdx >= loopSteps) { stepIdx = 0; loopStart += loopDur; }
    }
  }

  const musicTarget = () => (settings().music ? MUSIC_LEVEL : 0);
  function applyMix() {
    if (!ctx || failed) return;
    const t = ctx.currentTime, m = MIX[mode()] || MIX.room;
    for (const name in inst) inst[name].gain.setTargetAtTime(LEVEL[name] * (m[name] ?? 1), t, 0.25);
    musicBus.gain.setTargetAtTime(musicTarget(), t, 0.15);
    ambBus.gain.setTargetAtTime(settings().music ? 0.05 : 0, t, 0.3);
    rainGain.gain.setTargetAtTime(0.5 * rain, t, 0.5);
    windGain.gain.setTargetAtTime(1.1 * wind, t, 0.6);
    sfxBus.gain.setTargetAtTime(settings().sounds ? SFX_LEVEL : 0, t, 0.05);
  }

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { failed = true; return; }
    ctx = new AC();
    // a soft limiter, so nothing can ever come out harsh: straight up to 0.6, then gently rounded off
    const limiter = ctx.createWaveShaper();
    const curve = new Float32Array(1025);
    for (let i = 0; i < curve.length; i++) {
      const x = (i / 512) - 1, ax = Math.abs(x);
      curve[i] = Math.sign(x) * (ax <= 0.6 ? ax : 0.6 + 0.35 * Math.tanh((ax - 0.6) / 0.35));
    }
    limiter.curve = curve;
    limiter.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(limiter);
    meter = ctx.createAnalyser(); meter.fftSize = 2048; limiter.connect(meter);
    sfxBus = ctx.createGain(); sfxBus.gain.value = SFX_LEVEL; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0; ambBus.connect(master);
    for (const name in LEVEL) { inst[name] = ctx.createGain(); inst[name].gain.value = LEVEL[name]; inst[name].connect(musicBus); }
    // two seconds of soft noise, shared by every noisy sound
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // rain bed (Welcome Hall and Touch Pool)
    rainGain = ctx.createGain(); rainGain.gain.value = 0; rainGain.connect(ambBus);
    const rs = ctx.createBufferSource(), rf = ctx.createBiquadFilter();
    rs.buffer = noiseBuf; rs.loop = true; rf.type = 'bandpass'; rf.frequency.value = 3800; rf.Q.value = 0.5;
    rs.connect(rf); rf.connect(rainGain); rs.start();
    // wind bed (the zoo): low soft noise that swells and fades in slow gusts
    windGain = ctx.createGain(); windGain.gain.value = 0; windGain.connect(ambBus);
    const ws = ctx.createBufferSource(), wf = ctx.createBiquadFilter(), gust = ctx.createGain();
    ws.buffer = noiseBuf; ws.loop = true; wf.type = 'bandpass'; wf.frequency.value = 430; wf.Q.value = 0.6;
    gust.gain.value = 0.55;
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = 0.17; depth.gain.value = 0.4;
    lfo.connect(depth); depth.connect(gust.gain); lfo.start();
    ws.connect(wf); wf.connect(gust); gust.connect(windGain); ws.start();
    events = compile();
    loopStart = ctx.currentTime + 0.15;
    stepIdx = 0;
    timer = setInterval(() => { try { tick(); } catch { /* ignore */ } }, 90);
  }

  game.audio = {
    /** Safari allows sound only after a tap: called on every tap until it works. */
    unlock() {
      if (failed || !game.audioWanted) return;
      try {
        if (!ctx) build();
        if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
        if (ctx && !unlocked) { unlocked = true; applyMix(); }
      } catch {
        failed = true;       // audio unavailable: the game carries on silently
      }
    },
    /** The room's mix: 'room' | 'dreamy' | 'bright' (the D major version after the ending). */
    setMode(m) {
      bright = m === 'bright';
      baseMode = m === 'dreamy' ? 'dreamy' : 'room';
      applyMix();
    },
    /** Close-ups thin the music to bass, finger snaps and vibraphone. */
    setCloseup(on) { closeup = !!on; applyMix(); },
    /** Called when the Music or Sounds toggle changes. */
    apply() { applyMix(); },
    /** Rain or wind in rooms that ask for it: `rain: true` (or `wind: true`) is full level, a number (0 to 1) is that fraction of it. */
    setAmbience(room) {
      const amount = r => (r === true ? 1 : Math.max(0, Math.min(1, Number(r) || 0)));
      rain = amount(room ? room.rain : 0);
      wind = amount(room ? room.wind : 0);
      applyMix();
    },
    pause() { try { if (ctx && ctx.state === 'running') ctx.suspend(); } catch { /* ignore */ } },
    resume() { try { if (ctx && unlocked && ctx.state === 'suspended') ctx.resume(); } catch { /* ignore */ } },
    /** Output level right now (peak and RMS, 0 to 1), for tests and tuning. */
    level() {
      if (!meter) return { peak: 0, rms: 0 };
      const buf = new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(buf);
      let peak = 0, sum = 0;
      for (const v of buf) { peak = Math.max(peak, Math.abs(v)); sum += v * v; }
      return { peak, rms: Math.sqrt(sum / buf.length) };
    },
    /** For tests and debugging. */
    info: () => ({ available: !!ctx && !failed, state: ctx ? ctx.state : 'none', mode: mode(), bright, rain, wind, effects: active.map(a => a.name) }),
  };

  // Pause all audio when the page is hidden and resume it on return.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) game.audio.pause(); else game.audio.resume();
  });
}
