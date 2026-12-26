// Welcome Hall: Marina, the Shadow Card and Tuck's locked travel tank (puzzle 1).
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, NO, patch, bandsV, bandsH, shadow, glints, water, bubbles, pattern, dither, planks, rivets } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { marina as drawMarina, mo as drawMo, otto as drawOtto, nan as drawNan } from '../cast.js';

const ID = 'welcome-hall';
const H = T.hints[ID];

const lightning = async g => {
  g.light.flash();
  g.sfx.rumble();
  await g.react('window');
};

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#7a4a8a',
  rain: 0.3,          // rain on the tall windows, kept quiet (1 is full level)

  lights: s => [
    { x: 268, y: 390, r: 215 },                        // Marina's hand-crank lamp
    { x: 512, y: 286, rx: 150, ry: 215, a: 0.6 },      // Turtle Lagoon's glow
    { x: 836, y: 452, r: 200, a: 0.9 },                // emergency lamp over the trolley
    { x: 189, y: 250, rx: 70, ry: 140, a: 0.25 },      // storm light in the windows
    { x: 837, y: 250, rx: 70, ry: 140, a: 0.25 },
  ],

  objects: [
    { id: 'window', label: 'window', box: [128, 118, 122, 268], fun: true, sound: 'twinkle', tap: lightning },
    { id: 'window-2', label: 'window', box: [776, 118, 122, 268], fun: true, sound: 'twinkle', tap: lightning },
    {
      id: 'lagoon', box: [412, 196, 200, 250], fun: true, sound: 'splash',
      label: s => s.rescued.includes('tuck') ? 'Turtle Lagoon\nTuck is home' : 'Turtle Lagoon',
      tap: g => g.react('lagoon'),
    },
    { id: 'whale', label: 'whale skeleton', box: [296, 104, 470, 86], fun: true, sound: 'boing', tap: g => g.react('whale', 'wobble', 900) },
    { id: 'leaflets', label: 'leaflet\nrack', box: [322, 352, 84, 132], fun: true, sound: 'squeak', tap: g => g.react('leaflets') },
    {
      id: 'marina', label: 'Marina', box: [118, 240, 160, 194], mouth: [254, 282],
      tap: g => g.say('marina', T.marina.lock),
    },
    {
      id: 'drawer', box: [70, 506, 190, 80],
      label: s => s.flags.drawerOpen ? 'desk drawer\n(open)' : 'desk drawer',
      tap: g => {
        if (g.flags.drawerOpen) return g.react('drawer');
        g.set('drawerOpen');
        return g.react('drawer', 'pop');
      },
    },
    {
      id: 'shadow-card', label: 'Shadow Card', box: [98, 444, 136, 64],
      show: s => !!s.flags.drawerOpen && !s.notebook.includes('shadow-card'),
      tap: async g => {
        g.find('shadow-card');
        g.addNote('shadow-card');
        await g.showCard('shadow-card');
        g.hud.pulse('notebook');
      },
    },
    {
      id: 'tuck-tank', label: 'Tuck’s travel tank\n(number lock)', box: [700, 392, 232, 204],
      show: s => !s.rescued.includes('tuck'),
      tap: async g => {
        await g.react('tuck-tank', 'pop', 250);   // Tuck blows a bubble
        g.openCloseup('lock');
      },
    },
  ],

  async enter(g) {
    if (g.flags.metMarina || g.state.ended) return;
    await wait(500);
    await g.say('marina', T.marina.hello);
    g.hud.pulseBadges();
    g.set('metMarina');
  },

  hint(s) {
    const has = id => s.notebook.includes(id);
    if (s.rescued.includes('tuck')) return null;
    if (!has('shadow-card')) {
      return { id: 'card', nudge: H.card[0], clear: H.card[1], sparkle: s.flags.drawerOpen ? 'shadow-card' : 'drawer' };
    }
    const shark = !has('sticker-hammerhead') || !has('sticker-manta');
    const jelly = !has('sticker-nettle');
    if (shark || jelly) {
      return { id: 'stickers', nudge: H.stickersNudge, clear: [shark && H.stickersShark, jelly && H.stickersJelly].filter(Boolean), sparkle: 'map' };
    }
    return { id: 'lock', nudge: H.lock[0], clear: H.lock[1], sparkle: ['notebook', 'tuck-tank'] };
  },

  // The lid springs open, Marina wheels the trolley to the lift and Tuck swims up into Turtle Lagoon.
  async rescueAnim(g) {
    await g.react('rescue');
  },

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (512, 318).
// ============================================================================

const K = {
  wall: '#74509a', wallLt: '#8d68b0', wallDk: '#5b3c7c', wallDeep: '#452c63',
  ceil: '#2b1d47', ceilLt: '#3d2c62',
  wains: '#2f9296', wainsDk: '#21686f', wainsLt: '#55b9b6',
  gold: '#ecbb4c', goldDk: '#b8862a',
  tileA: '#f0e4ca', tileB: '#4d4b93',
  wood: '#bb7a3e', woodLt: '#dc9f5e', woodDk: '#8b572b',
  water1: '#74d9ec', water3: '#1d6fae',
  bone: '#f5edd6', boneDk: '#cfc09c',
  skin: '#f5bc8e', skinDk: '#e09a6c', hair: '#6b3526', teal: '#2caba4', tealDk: '#1f807b',
  metal: '#8d96b3', metalLt: '#b9c1d6', metalDk: '#5d6380',
  red: '#e9483f', sky1: '#2a3162', sky2: '#394179', sky3: '#4c5693',
};

const VP = { x: 512, y: 318 };

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-background', 1.5);
  const wall = game.depth('back-wall', 4);
  const mid = game.depth('middle-stage', 7);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, mid);
  el('rect', { x: -30, y: -10, width: 1084, height: 560, fill: K.sky2 }, far);
  const parts = {};
  const timers = [];

  const tex = {
    wood: planks(defs, 'wh-wood', K.wood, K.woodDk, 30, 64),
    tile: pattern(defs, 'wh-tile', 24, 24, p => {
      el('rect', { width: 24, height: 24, fill: K.wains }, p);
      el('path', { d: 'M0,0 H24 M0,0 V24', stroke: K.wainsDk, 'stroke-width': 2, fill: 'none' }, p);
      el('rect', { x: 3, y: 3, width: 8, height: 3, fill: K.wainsLt, opacity: 0.7 }, p);
    }),
    ditherA: dither(defs, 'wh-dither-a', K.wall, K.wallDk, 4),
    ditherB: dither(defs, 'wh-dither-b', K.wallDk, K.wallDeep, 4),
    rivet: rivets(defs, 'wh-rivet', K.metal, K.metalDk, 20),
  };

  // ------------------------------------------------------------------ back wall
  // curved wall: stepped tones, light at the centre and darker round the sides
  // (the two window openings are cut out of it, so the storm sky shows from the layer behind)
  const arch = x0 => `M${x0},386 V176 C${x0},112 ${x0 + 118},112 ${x0 + 118},176 V386Z`;
  el('path', { d: `M-40,-20 H1064 V560 H-40Z ${arch(130)} ${arch(778)}`, 'clip-rule': 'evenodd' }, el('clipPath', { id: 'wh-wall' }, defs));
  const bands = el('g', { 'clip-path': 'url(#wh-wall)' }, wall);
  bandsH(bands, -30, 0, 1084, 540, [K.wallDeep, K.wallDk, K.wall, K.wallLt, K.wall, K.wallDk, K.wallDeep], [1.1, 1.2, 1.6, 2, 1.6, 1.2, 1.1]);
  [[90.8, tex.ditherB], [223.8, tex.ditherA], [800.2, tex.ditherA], [933.2, tex.ditherB]].forEach(([x, fill]) => el('rect', { x: x - 6, y: 0, width: 12, height: 540, fill }, bands));
  Ln(wall, 'M40,60 V470 M158,90 V440 M262,108 V420 M388,124 V400 M636,124 V400 M762,108 V420 M866,90 V440 M984,60 V470', K.wallDeep, 2, { opacity: 0.45 });
  // ceiling dome with ribs
  el('path', { d: 'M-20,-4 H1044 V28 Q512,152 -20,28Z', fill: K.ceil }, wall);
  Ln(wall, 'M512,-30 L96,42 M512,-30 L300,76 M512,-30 L512,90 M512,-30 L724,76 M512,-30 L928,42', K.ceilLt, 7);
  Ln(wall, 'M-20,28 Q512,152 1044,28', K.gold, 6);
  Ln(wall, 'M-20,64 Q512,188 1044,64', K.goldDk, 3);

  // tall windows: storm sky, rain running down, lightning now and then
  const bolts = [];
  const windowAt = x0 => {
    // the sky sits furthest back
    bandsV(far, x0 - 14, 100, 150, 298, [K.sky1, K.sky2, K.sky3, K.sky2]);
    el('path', { d: `M${x0 - 14},196 q22,-22 48,-6 q16,-20 44,-4 q24,-14 58,8 v-94 h-150Z`, fill: '#1f2550' }, far);
    el('path', { d: `M${x0 - 14},352 q19,-10 37,0 t38,0 t37,0 t38,0 v46 h-150Z`, fill: '#1f2a5c' }, far);
    const bolt = el('g', { opacity: 0 }, far);
    el('rect', { x: x0 - 14, y: 100, width: 150, height: 298, fill: '#dfe8ff', opacity: 0.5 }, bolt);
    el('path', { d: `M${x0 + 70},118 l-26,74 h20 l-30,84 l58,-104 h-22 l28,-54Z`, fill: '#fff7b0' }, bolt);
    bolts.push(bolt);
    for (let i = 0; i < 9; i++) {
      const drop = el('g', { class: 'rise', style: `--rise:${70 + (i % 3) * 20}px;--t:${1.5 + (i % 4) * 0.35}s;--dl:${-i * 0.37}s` }, far);
      Ln(drop, `M${x0 + 8 + i * 12.5},${130 + ((i * 53) % 150)} v16`, '#cfe6ff', 2.5);
    }
    // casing with an arched opening, mullions and sill
    el('path', { d: `M${x0 - 12},100 H${x0 + 130} V394 H${x0 - 12}Z M${x0},386 V176 C${x0},112 ${x0 + 118},112 ${x0 + 118},176 V386Z`, fill: K.goldDk, 'fill-rule': 'evenodd', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, wall);
    patch(wall, `M${x0 - 9},103 H${x0 + 127} V112 H${x0 - 9}Z`, K.gold);
    Ln(wall, `M${x0 + 59},128 V386 M${x0},214 H${x0 + 118} M${x0},300 H${x0 + 118}`, K.goldDk, 6);
    Ln(wall, `M${x0 + 59},128 V386 M${x0},214 H${x0 + 118} M${x0},300 H${x0 + 118}`, K.gold, 2);
    R(wall, x0 - 20, 392, 158, 13, K.gold, { rx: 4 });
    patch(wall, `M${x0 + 12},186 l22,0 l-26,60 l-22,0Z`, '#ffffff', 0.16);
  };
  windowAt(130);
  windowAt(778);

  // teal tile wainscot following the curve of the wall
  el('path', { d: 'M-20,446 Q512,294 1044,446 L1044,540 L-20,540Z', fill: tex.tile }, wall);
  Ln(wall, 'M-20,446 Q512,294 1044,446', INK, 9);
  Ln(wall, 'M-20,446 Q512,294 1044,446', K.gold, 5);

  // wall props: signs, poster, clock, radiator, emergency lamp, cable
  const board = G(wall, 30, 190);
  R(board, 0, 0, 84, 108, K.woodLt, { rx: 8 });
  patch(board, 'M4,4 h76 v12 h-76Z', '#f0bd82');
  game.icon(board, 'room:shark-bay', 24, 34, 0.3); P(board, 'M48,34 h14 v-8 l14,8 l-14,8 v-8Z', K.red, { 'stroke-width': 2 });
  game.icon(board, 'room:jelly-glow', 24, 78, 0.3); P(board, 'M48,78 h14 v-8 l14,8 l-14,8 v-8Z', K.red, { 'stroke-width': 2 });
  const poster = G(wall, 284, 172);
  R(poster, 0, 0, 92, 118, '#fdf6e3', { rx: 4 });
  el('rect', { x: 7, y: 7, width: 78, height: 80, fill: '#2f6fb0' }, poster);
  game.icon(poster, 'room:shark-bay', 46, 46, 0.62);
  Ln(poster, 'M16,98 H76 M26,108 H66', '#b9b0d6', 4);
  el('rect', { x: -5, y: -5, width: 18, height: 10, fill: '#f2dc8a', opacity: 0.9, transform: 'rotate(-30 4 0)' }, poster);
  const clock = G(wall, 748, 176);
  C(clock, 0, 0, 24, '#fdf6e3'); C(clock, 0, 0, 24, 'none', { stroke: K.goldDk, 'stroke-width': 4, class: 'ln' });
  Ln(clock, 'M0,0 V-15 M0,0 L11,7', INK, 3.5); C(clock, 0, 0, 2.5, K.red, NO);
  const arrowSign = G(wall, 724, 228);
  R(arrowSign, 0, 0, 52, 52, '#fdf6e3', { rx: 8 });
  game.icon(arrowSign, 'room:penguin-beach', 26, 22, 0.3); P(arrowSign, 'M12,40 h18 v-5 l10,7 l-10,7 v-5 h-18Z', K.red, { 'stroke-width': 2 });
  const rad = G(wall, 788, 404);
  R(rad, 0, 0, 100, 32, K.metalLt, { rx: 5 });
  Ln(rad, 'M12,4 V28 M24,4 V28 M36,4 V28 M48,4 V28 M60,4 V28 M72,4 V28 M88,4 V28', K.metalDk, 3);
  // emergency lamp on the right wall, with its cable
  Ln(wall, 'M948,186 C948,120 980,96 1044,84', INK, 5); Ln(wall, 'M948,186 C948,120 980,96 1044,84', '#f0c040', 2);
  const eLamp = G(wall, 948, 214);
  el('circle', { cx: 0, cy: 6, r: 62, fill: '#ffd98a', opacity: 0.16 }, eLamp);
  el('circle', { cx: 0, cy: 6, r: 38, fill: '#ffd98a', opacity: 0.2 }, eLamp);
  R(eLamp, -22, -30, 44, 18, K.metalDk, { rx: 4 });
  P(eLamp, 'M-18,-12 H18 L14,24 Q0,34 -14,24Z', '#ffcf5c');
  patch(eLamp, 'M-12,-8 h8 l-2,26 h-5Z', '#fff3c2', 0.9);
  Ln(eLamp, 'M-18,2 H18 M-16,14 H16 M-6,-12 V28 M6,-12 V28', INK, 2);

  // bunting strung under the dome
  Ln(wall, 'M60,52 Q512,172 964,52', '#cfc8e8', 2);
  for (let i = 0; i < 15; i++) {
    const t = (i + 0.5) / 15, bx = 60 + 904 * t, by = 52 + 240 * t * (1 - t);
    if (bx > 392 && bx < 632) continue;        // hidden behind the lagoon collar
    el('path', { d: `M${bx - 10},${by} h20 l-10,20Z`, fill: ['#ff8a6b', '#ffd23f', '#6fd3f2', '#8fd46a'][i % 4], stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, wall);
  }
  const turtlePoster = G(wall, 912, 282);
  R(turtlePoster, 0, 0, 68, 84, '#fdf6e3', { rx: 4 });
  el('rect', { x: 6, y: 6, width: 56, height: 52, fill: '#8fd9c0' }, turtlePoster);
  game.icon(turtlePoster, 'tuck', 34, 32, 0.44);
  Ln(turtlePoster, 'M14,68 H54 M22,76 H46', '#b9b0d6', 3.5);
  const ext = G(wall, 934, 404);
  R(ext, -11, -22, 22, 50, K.red, { rx: 7 });
  patch(ext, 'M-8,-18 h6 v42 h-6Z', '#ff8a7c');
  R(ext, -5, -32, 10, 10, K.metalDk, { rx: 2 }); Ln(ext, 'M5,-28 q12,2 12,16', INK, 3);

  // ------------------------------------------------------------ middle stage
  // checkerboard floor running back to the curved wall
  const clip = el('clipPath', { id: 'wh-floor' }, defs);
  el('path', { d: 'M-30,534 Q512,380 1054,534 V820 H-30Z' }, clip);
  const floor = el('g', { 'clip-path': 'url(#wh-floor)' }, mid);
  el('rect', { x: -30, y: 380, width: 1084, height: 440, fill: K.tileA }, floor);
  const zs = [];
  for (let k = 0; k <= 12; k++) zs.push(0.84 + 0.3 * k);
  const fy = z => (VP.y + 450 / z).toFixed(1), fx = (i, z) => (VP.x + i * 140 / z).toFixed(1);
  let tiles = '';
  for (let k = 0; k < zs.length - 1; k++) {
    for (let i = -20; i < 20; i++) {
      if ((i + k) & 1) continue;
      const z0 = zs[k], z1 = zs[k + 1];
      if (VP.x + (i + 1) * 140 / z0 < -40 && VP.x + (i + 1) * 140 / z1 < -40) continue;
      if (VP.x + i * 140 / z0 > 1064 && VP.x + i * 140 / z1 > 1064) continue;
      tiles += `M${fx(i, z0)},${fy(z0)}L${fx(i + 1, z0)},${fy(z0)}L${fx(i + 1, z1)},${fy(z1)}L${fx(i, z1)},${fy(z1)}Z`;
    }
  }
  el('path', { d: tiles, fill: K.tileB }, floor);
  // further back is bluer and paler, in two flat steps
  el('rect', { x: -30, y: 380, width: 1084, height: 116, fill: '#5d7fc4', opacity: 0.3 }, floor);
  el('rect', { x: -30, y: 496, width: 1084, height: 52, fill: '#5d7fc4', opacity: 0.14 }, floor);
  // rippling light on the floor near the tank
  [[452, 494, 44], [520, 506, 60], [586, 492, 40], [484, 522, 36], [560, 528, 46]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-7 ${w / 2},0 t${w / 2},0`, stroke: '#bff3ff', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.7}s` }, floor);
  });
  // entrance mat and scuffs
  P(floor, 'M360,790 L408,660 L616,660 L664,790Z', '#b7527c');
  patch(floor, 'M392,790 L428,676 L596,676 L632,790Z', '#cf6c93');
  Ln(floor, 'M240,640 l26,-6 M700,650 l30,4 M330,560 l18,-3 M860,690 l22,-8', '#3a3566', 3, { opacity: 0.3 });
  // wet footprints in from the storm
  [[470, 640, -14], [506, 622, 12], [458, 598, -14], [486, 578, 12], [440, 562, -16]].forEach(([x, y, r]) => {
    el('ellipse', { cx: x, cy: y, rx: 9, ry: 4.5, fill: '#9fdcf2', opacity: 0.6, transform: `rotate(${r} ${x} ${y})` }, floor);
    el('circle', { cx: x + (r > 0 ? 11 : -11), cy: y - 2, r: 3, fill: '#9fdcf2', opacity: 0.6 }, floor);
  });

  // Turtle Lagoon, inside the glass: water in stepped bands, rocks, sea grass, bubbles
  const lag = el('g', { 'data-part': 'lagoon-water' }, mid);
  water(lag, 402, 88, 220, 380, K.water1, K.water3, 6);
  el('path', { d: 'M402,470 V404 C424,386 446,398 464,416 C486,388 520,392 540,410 C566,392 600,396 622,412 V470Z', fill: '#1a5a8f' }, lag);
  el('path', { d: 'M402,470 V436 C440,420 470,440 500,436 C540,424 590,432 622,440 V470Z', fill: '#16497a' }, lag);
  [[430, 440, 96, '#2f9d7a'], [452, 446, 132, '#37b088'], [584, 444, 110, '#2f9d7a'], [604, 440, 74, '#37b088']].forEach(([x, y, h, col], i) => {
    const blade = el('g', { class: 'grass', style: `animation-delay:${-i * 1.1}s` }, lag);
    el('path', { d: `M${x - 6},${y} q-10,${-h / 2} 4,${-h} q12,${h / 2} 8,${h}Z`, fill: col }, blade);
  });
  el('path', { d: 'M560,436 q-6,-26 -16,-30 q2,14 -2,22 q-8,-14 -18,-14 q10,12 8,24Z', fill: '#e86a9a' }, lag);
  [[450, 190, 22, 7], [566, 268, -26, 9], [486, 340, 18, 8]].forEach(([x, y, sx, t], i) => {
    const f = el('g', { class: 'swim', style: `--sx:${sx}px;--sy:-6px;--t:${t}s;--dl:${-i * 2}s` }, lag);
    el('path', { d: `M${x},${y} q10,-7 20,0 l7,-5 v10 l-7,-5 q-10,7 -20,0Z`, fill: i === 1 ? '#ffd27a' : '#f08a5a' }, f);
  });
  bubbles(lag, 420, 452, 184, 350, 7, 2);
  // the friends who live (or visit) here
  const tuckHome = el('g', { 'data-home': 'tuck' }, lag);
  const tuckSwim = el('g', { class: 'swim', style: '--sx:44px;--sy:-18px;--t:9s' }, tuckHome);
  const tuckLoop = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, tuckSwim);
  game.icon(tuckLoop, 'tuck', 492, 268, 1.25);
  const guests = el('g', { 'data-home': 'guests' }, lag);
  game.icon(el('g', { class: 'bob' }, guests), 'inky', 456, 372, 0.9);
  game.icon(el('g', { class: 'bob', style: 'animation-delay:-1.2s' }, guests), 'coral', 574, 196, 0.9);
  const lagoonFx = el('g', null, lag);

  // Turtle Lagoon, the glass front: floor-to-ceiling cylinder
  const tank = el('g', null, mid);
  shadow(tank, 512, 474, 150, 20);
  el('rect', { x: 402, y: 88, width: 20, height: 378, fill: '#0e3f73', opacity: 0.4 }, tank);
  el('rect', { x: 602, y: 88, width: 20, height: 378, fill: '#0e3f73', opacity: 0.4 }, tank);
  el('rect', { x: 422, y: 88, width: 14, height: 378, fill: '#0e3f73', opacity: 0.18 }, tank);
  glints(tank, 420, 110, 190, 330, 2, 0.22);
  Ln(tank, 'M402,88 V462 M622,88 V462', INK, 3);
  // top collar and base plinth
  P(tank, 'M394,70 H630 V96 Q512,116 394,96Z', K.wainsDk);
  patch(tank, 'M394,70 H630 V80 H394Z', K.wains);
  P(tank, 'M392,452 Q512,482 632,452 V476 Q512,508 392,476Z', K.wainsDk);
  patch(tank, 'M392,452 Q512,482 632,452 V461 Q512,491 392,461Z', K.wainsLt);
  const plate = G(tank, 512, 486);
  R(plate, -30, -13, 60, 26, K.gold, { rx: 6 });
  game.icon(plate, 'tuck', 0, 0, 0.34);

  // the small lift beside the lagoon, with its rail up to the top
  const lift = el('g', null, mid);
  shadow(lift, 676, 472, 56, 9);
  Ln(lift, 'M648,300 V96 M704,300 V96', INK, 8); Ln(lift, 'M648,300 V96 M704,300 V96', K.metal, 4);
  Ln(lift, 'M648,140 H704 M648,200 H704 M648,260 H704', K.metalDk, 3);
  R(lift, 634, 298, 84, 172, tex.rivet, { rx: 6 });
  patch(lift, 'M637,301 h78 v14 h-78Z', K.metalLt);
  patch(lift, 'M637,444 h78 v23 h-78Z', K.metalDk, 0.8);
  R(lift, 646, 326, 60, 136, '#3c4a7c', { rx: 4 });
  Ln(lift, 'M676,326 V462', INK, 3);
  C(lift, 661, 372, 10, '#9fd8f2'); C(lift, 691, 372, 10, '#9fd8f2');
  P(lift, 'M676,304 l9,12 h-18Z', K.gold, { 'stroke-width': 2 });

  // wet-floor sign
  const wet = el('g', null, mid);
  shadow(wet, 602, 562, 26, 6);
  P(wet, 'M588,560 L600,506 L614,560Z', '#ffd23f');
  P(wet, 'M600,522 q7,12 0,18 q-7,-6 0,-18Z', '#2f9bf0', { 'stroke-width': 2 });

  // leaflet rack
  const rack = el('g', null, mid);
  shadow(rack, 364, 486, 46, 9);
  Ln(rack, 'M340,480 L348,362 M388,480 L380,362', INK, 7); Ln(rack, 'M340,480 L348,362 M388,480 L380,362', K.metal, 3);
  const leaflets = [];
  [0, 1, 2].forEach(row => {
    R(rack, 334, 394 + row * 36, 60, 7, K.metalDk, { rx: 3 });
    [0, 1, 2].forEach(col => {
      const lf = el('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' }, rack);
      const x = 338 + col * 18, y = 368 + row * 36;
      R(lf, x, y, 16, 28, ['#ff8a6b', '#6fd3f2', '#ffd23f', '#8fd46a', '#ff8ac8', '#b06cf0', '#6fd3f2', '#ffd23f', '#ff8a6b'][row * 3 + col], { rx: 2, 'stroke-width': 2 });
      el('rect', { x: x + 3, y: y + 5, width: 10, height: 3, fill: '#ffffff', opacity: 0.8 }, lf);
      leaflets.push(lf);
    });
  });
  parts.leaflets = rack;

  // the model whale skeleton hanging from the ceiling
  const whaleHang = el('g', { style: 'transform-box:fill-box;transform-origin:50% 0%' }, mid);
  const whale = el('g', { class: 'sway-s' }, whaleHang);
  Ln(whale, 'M404,40 V132 M648,40 V132', '#cfc8e8', 2);
  const ribs = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `M${400 + i * 34},${134 - Math.sin(i / 8 * Math.PI) * 8} q-12,${46 - i * 3} 12,${50 - i * 3.4}`).join(' ');
  Ln(whale, ribs, INK, 9); Ln(whale, ribs, K.bone, 5);
  const spine = 'M366,146 C440,118 600,116 706,140 L742,130';
  Ln(whale, spine, INK, 14); Ln(whale, spine, K.bone, 9);
  Ln(whale, 'M392,138 v8 M426,130 v8 M460,126 v8 M494,123 v8 M528,122 v8 M562,123 v8 M596,125 v8 M630,128 v8 M664,133 v8', K.boneDk, 2.5);
  P(whale, 'M736,132 L764,108 L760,134 L772,154 L740,142Z', K.bone);
  P(whale, 'M300,150 C298,126 336,116 378,134 L384,156 C356,172 318,172 300,150Z', K.bone);
  patch(whale, 'M306,154 C326,166 356,164 378,152 L384,156 C356,172 318,172 300,150Z', K.boneDk);
  P(whale, 'M306,160 C330,180 364,178 392,166 L388,158 C360,168 330,168 306,160Z', K.bone);
  C(whale, 352, 142, 6, '#3d2c62', NO);
  Ln(whale, 'M430,146 q-18,22 -36,26 M444,146 q-12,24 -26,34', INK, 7); Ln(whale, 'M430,146 q-18,22 -36,26 M444,146 q-12,24 -26,34', K.bone, 3.5);
  parts.whale = whaleHang;

  // ticket desk, with its drawer
  const desk = el('g', null, mid);
  shadow(desk, 196, 610, 190, 16);
  P(desk, 'M334,448 L352,430 V584 L334,608Z', K.woodDk);
  R(desk, 40, 448, 294, 160, tex.wood, { rx: 3 });
  patch(desk, 'M42,450 h290 v14 h-290Z', K.woodLt, 0.8);
  patch(desk, 'M42,574 h290 v32 h-290Z', K.woodDk, 0.75);
  P(desk, 'M40,448 L62,430 H352 L334,448Z', K.woodLt);
  patch(desk, 'M62,430 H352 L346,436 H56Z', '#f0bd82');
  // on the desk top: a service bell, a stack of maps and a pen pot
  const bell = G(desk, 96, 434);
  P(bell, 'M-14,0 C-14,-20 14,-20 14,0Z', K.gold); R(bell, -17, 0, 34, 5, K.goldDk, { rx: 2 }); C(bell, 0, -17, 3.5, K.red, { 'stroke-width': 2 });
  R(desk, 132, 426, 46, 6, '#6fd3f2', { rx: 2, 'stroke-width': 2 }); R(desk, 134, 420, 46, 6, '#ffd23f', { rx: 2, 'stroke-width': 2 }); R(desk, 130, 414, 46, 6, '#ff8a6b', { rx: 2, 'stroke-width': 2 });
  // ticket sign on the desk front
  const ticket = G(desk, 292, 520);
  P(ticket, 'M-26,-18 H26 V-6 A6,6 0 0 0 26,6 V18 H-26 V6 A6,6 0 0 0 -26,-6Z', '#fdf6e3');
  Ln(ticket, 'M-10,-18 V18', '#b9b0d6', 2.5, { 'stroke-dasharray': '4 4' });
  P(ticket, 'M8,-9 l3,6 6,1 -5,4 2,6 -6,-3 -6,3 2,-6 -5,-4 6,-1Z', K.gold, { 'stroke-width': 1.5 });
  // drawer: closed, and open with the Shadow Card standing in it
  const drawerShut = el('g', null, desk);
  R(drawerShut, 76, 512, 178, 68, K.woodLt, { rx: 6 });
  patch(drawerShut, 'M80,516 h170 v10 h-170Z', '#f0bd82');
  R(drawerShut, 146, 538, 38, 14, K.gold, { rx: 7 });
  const drawerOpen = el('g', null, desk);
  R(drawerOpen, 76, 504, 178, 40, '#3a2414', { rx: 4 });
  const drawerSlide = el('g', null, drawerOpen);
  const cardG = el('g', { style: 'transform-box:fill-box;transform-origin:50% 100%' }, drawerSlide);
  const card = el('g', { class: 'bob', style: 'animation-duration:1.8s' }, cardG);
  R(card, 106, 452, 118, 72, '#fffdf2', { rx: 6, transform: 'rotate(-4 165 500)' });
  [0, 1, 2].forEach(i => game.icon(card, ['hammerhead', 'nettle', 'manta'][i], 128 + i * 36, 486 - i * 2.4, 0.3, { class: 'shadow' }));
  P(drawerSlide, 'M68,528 H262 V600 H68Z', K.woodLt);
  patch(drawerSlide, 'M70,530 h190 v12 h-190Z', '#f0bd82');
  patch(drawerSlide, 'M70,584 h190 v14 h-190Z', K.wood);
  R(drawerSlide, 146, 558, 38, 14, K.gold, { rx: 7 });
  parts.drawer = desk;
  parts['shadow-card'] = cardG;

  // Keeper Marina, hand-cranking the emergency lamp (drawn by the shared cast module)
  const marinaG = el('g', null, mid);
  drawMarina(G(marinaG, 194, 354, 0.94), game.celebrating ? 'cheer' : 'crank');
  mid.insertBefore(marinaG, desk);
  parts.marina = marinaG;

  // the hand-crank lamp on the desk, throwing a warm circle of light
  const lamp = G(mid, 286, 430);
  el('circle', { cx: 0, cy: -32, r: 104, fill: '#ffe9a0', opacity: 0.08 }, lamp);
  el('circle', { cx: 0, cy: -32, r: 62, fill: '#ffe9a0', opacity: 0.13, class: 'flicker' }, lamp);
  R(lamp, -22, -18, 44, 20, K.goldDk, { rx: 4 });
  patch(lamp, 'M-19,-16 h38 v6 h-38Z', K.gold);
  P(lamp, 'M-16,-18 C-22,-52 22,-52 16,-18Z', '#fff3b0');
  el('ellipse', { cx: 0, cy: -32, rx: 7, ry: 11, fill: '#ffae3c', class: 'flicker' }, lamp);
  R(lamp, -12, -60, 24, 9, K.goldDk, { rx: 3 });
  Ln(lamp, 'M-9,-60 C-9,-78 9,-78 9,-60', INK, 3);
  C(lamp, -25, -8, 6, K.metal);
  const crank = el('g', { class: 'crank', style: 'transform-origin:-25px -8px' }, lamp);
  Ln(crank, 'M-25,-8 L-36,-8', INK, 5); C(crank, -37, -8, 4, K.red, { 'stroke-width': 2 });

  // Tuck's travel tank on its wheeled trolley. During the rescue Marina pops up behind it to wheel it to the lift.
  const rig = el('g', null, mid);
  const helper = el('g', { style: 'display:none' }, rig);
  drawMarina(G(helper, 872, 398, 0.8), 'wave');
  const trolley = el('g', null, rig);
  shadow(trolley, 814, 614, 132, 14);
  Ln(trolley, 'M924,566 L948,474 H926', INK, 9); Ln(trolley, 'M924,566 L948,474 H926', K.metalLt, 4);
  R(trolley, 714, 576, 200, 10, K.metalDk, { rx: 4 });
  [734, 894].forEach(x => { C(trolley, x, 598, 14, '#3a3566'); C(trolley, x, 598, 5, K.metalLt, { 'stroke-width': 2 }); });
  P(trolley, 'M700,560 H926 V578 H700Z', K.metal);
  patch(trolley, 'M702,562 h222 v6 h-222Z', K.metalLt);
  // glass box with water
  const box = el('g', null, trolley);
  el('rect', { x: 712, y: 424, width: 202, height: 136, fill: '#d9f3fb' }, box);
  bandsV(box, 712, 446, 202, 114, ['#8fe0f0', '#62c6e4', '#42aad4']);
  Ln(box, 'M712,446 q17,-7 34,0 t34,0 t34,0 t34,0 t34,0 t32,0', '#ffffff', 3, { opacity: 0.8 });
  const tuckIn = el('g', { 'data-tuck': 'tank' }, box);
  const tuckBob = el('g', { class: 'bob', style: 'animation-duration:3.1s' }, tuckIn);
  game.icon(tuckBob, 'tuck', 808, 502, 1.3);
  const tankFx = el('g', null, box);
  bubbles(box, 730, 552, 160, 96, 3, 5);
  glints(box, 716, 428, 190, 128, 2, 0.35);
  R(box, 712, 424, 202, 136, 'none', { rx: 3 });
  // brass lid with the three-dial lock
  const lid = el('g', null, trolley);
  R(lid, 704, 404, 218, 24, K.gold, { rx: 7 });
  patch(lid, 'M708,407 h210 v7 h-210Z', '#f7d680');
  patch(lid, 'M708,420 h210 v6 h-210Z', K.goldDk, 0.8);
  R(lid, 776, 412, 74, 34, K.goldDk, { rx: 6 });
  [0, 1, 2].forEach(i => R(lid, 783 + i * 21, 418, 17, 22, '#fffdf2', { rx: 3, 'stroke-width': 2 }));
  Ln(lid, 'M788,429 h7 M809,429 h7 M830,429 h7', INK, 2.5);
  parts['tuck-tank'] = trolley;

  // the lift car that carries Tuck up, and a spare Tuck for the trip
  const car = el('g', { style: 'display:none' }, mid);
  R(car, 652, 282, 48, 20, K.gold, { rx: 5 });
  C(car, 676, 292, 5, '#9fd8f2', { 'stroke-width': 2 });
  const traveller = el('g', { style: 'display:none' }, mid);
  game.icon(el('g', { style: 'transform-box:fill-box;transform-origin:center' }, traveller), 'tuck', 0, 0, 1.3);

  // the ending: Mo, Nan and Otto come to cheer (drawn only for the celebration)
  if (game.celebrating) {
    [[drawMo, 392, 502], [drawNan, 506, 512], [drawOtto, 622, 470]].forEach(([draw, x, y]) => {
      shadow(mid, x, y + 72, 44, 8);
      draw(G(mid, x, y, 0.7), 'cheer');
    });
  }

  // ----------------------------------------------------------------- foreground
  // the frame of the front doors, a potted palm and a rope post overlap the edges
  el('path', { d: 'M-30,-10 H30 V800 H-30Z', fill: '#241738' }, fg);
  el('path', { d: 'M18,-10 H30 V800 H18Z', fill: '#3a2658' }, fg);
  el('path', { d: 'M994,-10 H1054 V800 H994Z', fill: '#241738' }, fg);
  el('path', { d: 'M994,-10 H1006 V800 H994Z', fill: '#3a2658' }, fg);
  const palm = el('g', null, fg);
  shadow(palm, 44, 668, 58, 9);
  const fronds = el('g', { class: 'sway', style: 'animation-duration:6s;transform-origin:50% 100%' }, palm);
  [['M40,612 C10,560 -30,540 -40,470 C4,500 34,540 46,606Z', '#2f8f4a'], ['M44,612 C40,540 60,490 98,452 C92,510 76,560 54,612Z', '#3fae5a'], ['M42,612 C24,548 20,500 30,440 C52,492 56,548 50,612Z', '#49b86b'], ['M46,614 C70,580 96,568 122,566 C104,592 78,606 52,618Z', '#2f8f4a']].forEach(([d, c]) => P(fronds, d, c));
  P(palm, 'M6,612 H84 L74,668 H16Z', '#c9603c');
  patch(palm, 'M6,612 H84 L82,624 H8Z', '#e08458');
  const post = el('g', null, fg);
  shadow(post, 980, 652, 30, 6);
  Ln(post, 'M980,500 C1000,560 1030,566 1060,540', INK, 10); Ln(post, 'M980,500 C1000,560 1030,566 1060,540', K.red, 6);
  R(post, 973, 494, 14, 150, K.gold, { rx: 4 });
  patch(post, 'M976,497 h4 v144 h-4Z', '#f7d680');
  C(post, 980, 488, 11, K.gold);
  P(post, 'M962,640 H998 L1004,654 H956Z', K.goldDk);

  // lightning now and then (the engine thins the dark for a moment)
  const flashBolts = () => bolts.forEach(b => tween(b, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 0.9 }, { opacity: 0 }], { duration: 560, fill: 'none', easing: 'linear' }));
  const storm = () => {
    timers.push(setTimeout(() => {
      if (!document.hidden && !game.state.ended) { flashBolts(); game.light.flash(); game.sfx.rumble(); }
      storm();
    }, 9000 + Math.random() * 9000));
  };
  storm();

  const riseBubble = (parent, x, y, r, rise) => {
    const b = el('circle', { cx: x, cy: y, r, fill: '#ffffff', 'fill-opacity': 0.3, stroke: '#ffffff', 'stroke-width': 2 }, parent);
    return tween(b, [{ transform: 'translateY(0px)', opacity: 1 }, { transform: `translateY(${-rise}px)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).then(() => b.remove());
  };
  const swing = (node, deg, ms) => tween(node, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${-deg * 0.7}deg)` }, { transform: `rotate(${deg * 0.4}deg)` }, { transform: 'rotate(0deg)' }], { duration: ms, fill: 'none' });

  return {
    parts,
    destroy() { timers.forEach(clearTimeout); },
    sync(s) {
      const home = s.rescued.includes('tuck');
      const open = !!s.flags.drawerOpen;
      drawerShut.style.display = open ? 'none' : '';
      drawerOpen.style.display = open ? '' : 'none';
      cardG.style.display = s.notebook.includes('shadow-card') ? 'none' : '';
      tuckIn.style.display = home ? 'none' : '';
      tuckHome.style.display = home ? '' : 'none';
      guests.style.display = game.celebrating ? '' : 'none';
      for (const n of [lid, rig, tuckHome, marinaG]) n.getAnimations?.().forEach(a => a.cancel());
      lid.setAttribute('transform', home ? 'rotate(-38 706 428)' : '');   // the lid has sprung open
      rig.setAttribute('transform', home ? 'translate(-64 0)' : '');      // and the trolley stands at the lift
      helper.style.display = 'none';
      car.style.display = 'none';
      traveller.style.display = 'none';
      marinaG.style.opacity = '';
    },
    react: {
      window: async () => { flashBolts(); await wait(250); },
      whale: () => swing(whaleHang, 5, 1500),
      leaflets: async () => {
        // the rack spills its leaflets, which flutter back
        leaflets.forEach((lf, i) => tween(lf, [
          { transform: 'translate(0px,0px) rotate(0deg)' },
          { transform: `translate(${(i % 3 - 1) * 26}px,${60 + (i % 4) * 14}px) rotate(${(i % 2 ? 1 : -1) * 70}deg)`, offset: 0.45 },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ], { duration: 1100, delay: i * 40, fill: 'none' }));
        await wait(500);
      },
      lagoon: async () => {
        if (game.isHome('tuck')) {
          riseBubble(lagoonFx, 446, 268, 9, 120);
          await tween(tuckLoop, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 900, fill: 'none' });
        } else {
          for (let i = 0; i < 5; i++) riseBubble(lagoonFx, 450 + i * 28, 420 - (i % 2) * 30, 5 + (i % 3) * 3, 180 + i * 20);
          await wait(250);
        }
      },
      drawer: async () => {
        if (game.flags.drawerOpen) await tween(drawerSlide, [{ transform: 'translateY(-18px)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0px)' }], { duration: 320, fill: 'none', easing: 'ease-out' });
      },
      'tuck-tank': async () => {
        // Tuck blows a bubble
        if (!game.isHome('tuck')) riseBubble(tankFx, 748, 506, 8, 54);
        await wait(250);
      },
      marina: () => wait(0),
      // The lid springs open, Marina wheels the trolley to the lift, and Tuck paddles up into Turtle Lagoon and swims a loop.
      rescue: async () => {
        const fw = { fill: 'forwards' };
        lid.style.transformOrigin = '706px 428px';
        game.sfx.boing();
        await tween(lid, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-48deg)', offset: 0.6 }, { transform: 'rotate(-38deg)' }], { duration: 380, ...fw, easing: 'ease-out' });
        riseBubble(tankFx, 748, 506, 8, 54);
        // Marina ducks down behind her desk and pops up behind the trolley
        await tween(marinaG, [{ transform: 'translateY(0px)', opacity: 1 }, { transform: 'translateY(110px)', opacity: 1, offset: 0.7 }, { transform: 'translateY(150px)', opacity: 0 }], { duration: 340, ...fw, easing: 'ease-in' });
        helper.style.display = '';
        await tween(helper, [{ transform: 'translateY(140px)' }, { transform: 'translateY(-8px)', offset: 0.8 }, { transform: 'translateY(0px)' }], { duration: 340, ...fw, easing: 'ease-out' });
        // she wheels the trolley to the lift
        game.sfx.squeak();
        await tween(rig, [{ transform: 'translateX(0px)' }, { transform: 'translateX(-64px)' }], { duration: 650, ...fw });
        // Tuck hops out of the tank and into the lift
        tuckIn.style.display = 'none';
        traveller.style.display = '';
        game.sfx.splash();
        await tween(traveller, [
          { transform: 'translate(744px, 502px) scale(1)' },
          { transform: 'translate(712px, 372px) scale(0.9)', offset: 0.5 },
          { transform: 'translate(676px, 392px) scale(0.35)' },
        ], { duration: 520, ...fw, easing: 'ease-in-out' });
        traveller.style.display = 'none';
        // the lift carries him up to the top of the lagoon
        car.style.display = '';
        game.sfx.swoosh();
        await tween(car, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-186px)' }], { duration: 650, ...fw });
        car.style.display = 'none';
        // he paddles down into Turtle Lagoon and swims a loop
        tuckHome.style.display = '';
        game.sfx.splash();
        for (let i = 0; i < 4; i++) riseBubble(lagoonFx, 520 + i * 18, 150 + (i % 2) * 20, 5 + i, 60);
        await tween(tuckHome, [{ transform: 'translate(60px, -176px)' }, { transform: 'translate(0px, 0px)' }], { duration: 850, ...fw, easing: 'ease-out' });
        await tween(tuckLoop, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 800, fill: 'none' });
        // Marina goes back to her lamp
        tween(helper, [{ transform: 'translateY(0px)' }, { transform: 'translateY(140px)' }], { duration: 300, ...fw, easing: 'ease-in' })
          .then(() => { helper.style.display = 'none'; return tween(marinaG, [{ transform: 'translateY(150px)', opacity: 0 }, { transform: 'translateY(110px)', opacity: 1, offset: 0.3 }, { transform: 'translateY(0px)', opacity: 1 }], { duration: 340, ...fw, easing: 'ease-out' }); });
        await wait(200);
      },
    },
  };
}
