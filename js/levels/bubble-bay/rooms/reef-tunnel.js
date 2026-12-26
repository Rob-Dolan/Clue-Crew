// Rainbow Reef Tunnel: Otto the diver cuts seaweed and posts it through the brass hatch.
// One module: tappable areas and logic first, hints next, the room's art last.

import { el, wait, tween } from '../../../engine/svg.js';
import { INK, UI } from '../../../engine/art/palette.js';
import { P, C, E, R, G, Ln, Far, NO, patch, shadow, water, bubbles, dither, rivets, distant, lighten, darken } from '../../../engine/art/kit.js';
import { T } from '../text.js';
import { RECIPE, food } from '../puzzles.js';
import { otto as drawOtto } from '../cast.js';

const ID = 'reef-tunnel';
const H = T.hints[ID];

// five tall green seaweed plants; each gives one leaf
const PLANT_BOXES = [[212, 204, 72, 262], [298, 228, 72, 200], [583, 238, 64, 160], [653, 215, 72, 215], [750, 216, 72, 256]];
const PLANTS = PLANT_BOXES.map((box, i) => {
  const id = 'plant-' + i;
  return {
    id, box, label: s => s.flags['cut-' + i] ? 'seaweed\n(cut)' : 'tall green\nseaweed',
    // Otto swims over, snips one leaf and posts it into the chute. Works even before Otto is tapped.
    tap: async g => {
      if (g.flags['cut-' + i]) return g.react(id);
      g.flags['cut-' + i] = true;
      await g.react('snip-' + i);                // Otto swims over and snips; the leaf goes into the chute
      g.sfx.plop();
      g.set('tray', (g.flags.tray || 0) + 1);   // the leaf drops out of the hatch into the tray
      return g.react('tray-drop');
    },
  };
});

// Otto will not cut these: he shakes his head, with the thing crossed out.
const no = (id, icon, label, box) => ({
  id, label, box,
  tap: async g => {
    g.sfx.bwomp();
    g.think('otto', b => { g.icon(b, icon, 0, 0, 0.9); g.icon(b, 'cross', 0, 0, 0.9); });
    g.react(id);                                 // the thing gives a little wiggle
    await g.react('otto-no');
  },
});

export default {
  id: ID,
  name: T.rooms[ID],
  color: '#1f8f9c',

  lights: () => [
    { x: 96, y: 296, r: 172 },                         // Otto's torch
    { x: 118, y: 492, rx: 132, ry: 82, a: 0.55 },      // glowing coral by the clownfish
    { x: 290, y: 240, rx: 150, ry: 152, a: 0.75 },     // glowing coral on the left crag
    { x: 712, y: 252, rx: 162, ry: 152, a: 0.75 },     // glowing coral on the right crag
    { x: 806, y: 166, r: 88, a: 0.5 },                 // glowing coral by the anemone
    { x: 512, y: 146, rx: 205, ry: 70, a: 0.42 },       // pale light from above
    { x: 512, y: 352, rx: 92, ry: 68, a: 0.6 },        // the bright exit
    { x: 942, y: 432, r: 136, a: 0.85 },               // lamp over the brass hatch
  ],

  objects: [
    { id: 'ray', label: 'ray overhead', box: [366, 102, 128, 72], fun: true, sound: 'twinkle', tap: g => g.react('ray', 'shake') },
    { id: 'fish-school', label: 'school of fish', box: [538, 102, 126, 78], fun: true, sound: 'twinkle', tap: g => g.react('fish-school', 'spin', 900) },
    { id: 'clownfish', label: 'clownfish', box: [6, 438, 112, 108], fun: true, sound: 'squeak', tap: g => g.react('clownfish', 'pop') },
    no('coral', 'coral_piece', 'pink coral', [130, 412, 90, 92]),
    no('sea-fan', 'seafan', 'sea fan', [142, 102, 96, 98]),
    no('anemone', 'anemone', 'anemone', [774, 104, 96, 96]),
    ...PLANTS,
    {
      id: 'otto', box: [22, 176, 140, 236], mouth: [92, 270],
      label: s => s.flags.metOtto ? 'Otto the diver' : 'Otto the diver  !',
      tap: async g => {
        if (g.flags.metOtto) { g.sfx.fun('splash'); return g.react('otto', 'pop'); }   // blows a ring of bubbles
        await g.say('otto', T.otto);
        g.set('metOtto');
      },
    },
    {
      id: 'tray', box: [876, 344, 142, 270],
      label: s => `brass hatch\n+ tray\nleaves: ${s.flags.tray || 0}`,
      tap: g => {
        if (!g.flags.tray) return g.react('tray');
        g.flags.tray--;
        g.give('seaweed', 'tray');
      },
    },
  ],

  async enter(g) {
    if (g.flags.metOtto || g.flags.ottoKnocked) return;
    g.flags.ottoKnocked = true;
    await wait(500);
    g.sfx.knock();                 // Otto knocks on the glass
    await g.react('otto-knock');
  },

  hint(s) {
    if (s.rescued.includes('inky')) return null;
    if (!s.flags.metOtto) return { id: 'otto', nudge: H.otto[0], clear: H.otto[1], sparkle: 'otto' };
    if (food(s, 'seaweed') < RECIPE.seaweed) {
      if (s.flags.tray) return { id: 'tray', nudge: H.tray, sparkle: 'tray' };
      return { id: 'plant', nudge: H.plant[0], clear: H.plant[1], sparkle: PLANTS.filter((p, i) => !s.flags['cut-' + i]).map(p => p.id) };
    }
    return null;
  },

  art,
};

// ============================================================================
// Art. Drawn fully lit; the engine lays the power-cut dark over it.
// One-point perspective, vanishing point (512, 350). Everything that belongs to
// the tunnel is one cross-section (floor, kerb, glass arch) scaled about that
// point: scale 1 is the doorway we stand in, EXIT is the bright far end.
// ============================================================================

const K = {
  sea1: '#6fe3e0', sea2: '#1d5fae', haze: '#3f8cc6',
  crag: '#4a5cba', cragLt: '#6f86da', cragDk: '#35449a',
  rock: '#2e3a8c', rockLt: '#4a5cba', rockDk: '#1f2766',
  green: '#44b560', greenDk: '#2f8f4a', greenLt: '#86dc74',
  pink: '#ff7fa8', pinkDk: '#d64f80',
  orange: '#ff9a3c', orangeDk: '#e9603c',
  purple: '#b06cf0', purpleDk: '#7a44c2',
  glow: '#b6fbe8',
  brass: '#ecbb4c', brassDk: '#b8862a', brassLt: '#f7d680',
  rib: '#2d2466', ribLt: '#6a5fbe',
  floor: '#ecc892', floorDk: '#cf9f66', runner: '#c9477a',
  teal: '#2f9296', tealDk: '#21686f',
  cream: '#fff3c2',
};

const VP = { x: 512, y: 350 };
const HW = 560, FLOOR = 290, KERB = 256, SPRING = 60, ARCH = 440;   // the cross-section at scale 1
const RIBS = [0.69, 0.4, 0.232, 0.135], EXIT = 0.079;               // each rib is 0.58 of the one before
const n1 = v => +v.toFixed(1);
const wallX = (side, s) => n1(VP.x + side * HW * s);
const lvl = (v, s) => n1(VP.y + v * s);
/** The glass arch at scale s, standing on the kerb. */
const arch = (s, foot = KERB) => `M${wallX(-1, s)},${lvl(foot, s)} V${lvl(SPRING, s)} A${n1(HW * s)},${n1(ARCH * s)} 0 0 1 ${wallX(1, s)},${lvl(SPRING, s)} V${lvl(foot, s)}`;
const floorPt = (u, s) => `${n1(VP.x + u * HW * s)},${lvl(FLOOR, s)}`;
const floorQuad = (u0, u1, s0, s1) => `M${floorPt(u0, s0)}L${floorPt(u1, s0)}L${floorPt(u1, s1)}L${floorPt(u0, s1)}Z`;

const FOOT = 'transform-box:fill-box;transform-origin:50% 100%';
const BUTT = { 'stroke-linecap': 'butt' };

/**
 * A wavy seaweed blade growing up from (x0, 0): n half-waves, w wide at the foot.
 * With c < n it is cut off flat at half-wave c.
 */
function blade(x0, h, w, amp, n, dir, c = n) {
  const at = k => { const t = k / n; return [x0 + (k ? dir * amp * (k % 2 ? 1 : -1) : 0), -h * t, w / 2 * (1 - 0.55 * t * t)]; };
  const f = p => `${n1(p[0])},${n1(p[1])}`;
  const mid = [], L = [], Rt = [], Sh = [];
  for (let k = 0; k <= c; k++) { const [x, y, hw] = at(k); mid.push([x, y]); L.push([x - hw, y]); Rt.push([x + hw, y]); Sh.push([x + hw * 0.25, y]); }
  const run = pts => {
    let d = '';
    for (let i = 1; i < pts.length - 1; i++) d += `Q${f(pts[i])} ${f([(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2])}`;
    return d + `L${f(pts[pts.length - 1])}`;
  };
  const down = pts => run([...pts].reverse());
  const [tx, ty, thw] = at(c);
  const cap = c === n ? `Q${n1(tx)},${n1(ty - 20)} ${f(Rt[c])}` : `L${f(Rt[c])}`;
  return {
    d: `M${f(L[0])}${run(L)}${cap}${down(Rt)}Z`,
    shade: `M${f(Sh[0])}${run(Sh)}L${f(Rt[c])}${down(Rt)}Z`,
    rib: `M${f(mid[0])}${run(mid)}`,
    top: [tx, ty, thw],
  };
}

// foot x, foot y, height, size, lean
const PLANT_ART = [[248, 462, 252, 1, 1], [334, 424, 190, 0.9, -1], [615, 394, 150, 0.74, 1], [689, 426, 205, 0.9, -1], [786, 468, 246, 1, 1]];
const CUT_AT = 4, WAVES = 7;
const OTTO_AT = { x: 92, y: 306, s: 0.7 };
const CHUTE = { x: 892, y: 214 };          // the mouth of the funnel outside the glass

function art(game, layer) {
  // four depth layers that drift against each other
  const far = game.depth('far-water', 1.5);
  const reef = game.depth('reef', 4);
  const tun = game.depth('tunnel', 7);
  const fg = game.depth('foreground', 12);
  const defs = el('defs', null, tun);
  const parts = {};
  const tex = {
    rivet: rivets(defs, 'rt-rivet', K.brass, K.brassDk, 26),
    rock: dither(defs, 'rt-dither', K.rock, K.rockDk, 4),
  };
  const tube = (g, d, col, w, x) => { Ln(g, d, INK, w + 6, x); return Ln(g, d, col, w, x); };

  // ------------------------------------------------------------- far water
  water(far, -30, -10, 1084, 600, K.sea1, K.sea2, 6);
  const shafts = el('g', { opacity: 0.2 }, far);
  [[110, 70, 390], [410, 90, 290], [600, 60, 300], [930, 84, 400]].forEach(([x, w, len], i) => {
    el('path', { d: `M${x},-10 h${w} l${-60 - w * 0.4},${len} h${-w * 1.4}Z`, fill: '#ffffff', class: 'shimmer', style: `--dl:${-i * 0.9}s` }, shafts);
  });
  // the reef far away: the tunnel runs on underneath it
  el('path', { d: 'M-30,470 V366 C-4,350 22,360 48,352 C74,330 108,336 132,352 C160,368 190,360 226,374 V470Z', fill: K.haze }, far);
  el('path', { d: 'M286,470 V318 C316,280 340,246 384,232 C414,204 458,210 484,222 C516,204 560,206 588,226 C630,230 664,262 694,296 C720,306 736,334 746,470Z', fill: K.haze }, far);
  el('path', { d: 'M384,232 C414,204 458,210 484,222 C516,204 560,206 588,226 C560,222 520,222 486,236 C452,226 420,226 384,232Z', fill: lighten(K.haze, 0.25) }, far);
  el('path', { d: 'M404,470 V336 C424,286 468,266 512,266 C556,266 600,286 620,336 V470Z', fill: darken(K.haze, 0.22) }, far);
  el('path', { d: 'M840,470 V350 C872,330 902,344 932,330 C962,310 1002,322 1054,300 V470Z', fill: K.haze }, far);
  [[60, 300, 30, 9], [180, 140, -26, 12], [520, 230, 22, 10], [900, 130, -30, 11], [960, 290, 24, 8]].forEach(([x, y, sx, t], i) => {
    const fsh = el('g', { class: 'swim', style: `--sx:${sx}px;--sy:-5px;--t:${t}s;--dl:${-i * 1.7}s` }, far);
    el('path', { d: `M${x},${y} q8,-6 16,0 l6,-4 v8 l-6,-4 q-8,6 -16,0Z`, fill: i % 2 ? '#ffe9a0' : '#ffb3c8', opacity: 0.8 }, fsh);
  });
  // its corals are only dots of colour from here
  Ln(far, 'M322,300 h.01 M352,262 h.01 M404,236 h.01 M452,226 h.01 M566,224 h.01 M640,262 h.01 M700,318 h.01 M60,356 h.01 M170,366 h.01 M900,344 h.01', distant(K.pink, 0.45), 9);
  Ln(far, 'M338,282 h.01 M376,250 h.01 M430,222 h.01 M530,214 h.01 M612,240 h.01 M676,296 h.01 M112,344 h.01 M960,322 h.01 M1000,326 h.01', distant('#ffd23f', 0.45), 7);
  Ln(far, 'M364,268 v-10 M474,228 v-10 M596,236 v-10 M664,286 v-10 M24,362 v-10 M940,336 v-10', distant(K.purple, 0.4), 5);
  bubbles(far, 20, 420, 180, 330, 4, 4);
  bubbles(far, 880, 330, 130, 280, 3, 7);

  // ------------------------------------------------------------- the reef
  // two crags stand either side of the open water (a step further back: lighter and bluer)
  Far(reef, 'M222,470 V300 C226,262 224,236 214,222 L150,214 L152,200 L236,196 C246,150 252,96 262,40 L268,-12 H392 C384,50 380,110 392,168 C402,230 414,290 440,338 L462,372 V470Z', K.crag);
  patch(reef, 'M392,-12 C384,50 380,110 392,168 C402,230 414,290 440,338 L462,372 L442,372 C420,332 398,280 380,220 C362,150 360,70 366,-12Z', K.cragLt);
  patch(reef, 'M152,200 L236,196 L250,206 L158,211Z', K.cragLt);
  patch(reef, 'M150,214 L214,222 C224,236 226,262 222,300 V380 L240,380 C244,300 244,250 232,216Z', K.cragDk);
  Far(reef, 'M802,470 V300 C798,262 800,236 812,224 L870,218 L868,203 L788,196 C778,150 770,96 764,40 L758,-12 H632 C640,50 646,110 634,168 C622,230 610,290 584,338 L562,372 V470Z', K.crag);
  patch(reef, 'M632,-12 C640,50 646,110 634,168 C622,230 610,290 584,338 L562,372 L582,372 C604,332 628,280 646,220 C664,150 666,70 660,-12Z', K.cragLt);
  patch(reef, 'M868,203 L788,196 L774,207 L864,213Z', K.cragLt);
  patch(reef, 'M870,218 L812,224 C800,236 798,262 802,300 V380 L786,380 C782,300 782,250 792,217Z', K.cragDk);
  Ln(reef, 'M300,40 q-8,60 6,116 M286,236 q14,50 4,112 M352,262 q-8,40 8,88 M716,56 q10,58 -4,112 M742,240 q-12,52 -2,110 M676,270 q8,40 -8,84', K.cragDk, 3);
  // small growths on the crags (decoration only: pale, no outline)
  Ln(reef, 'M300,98 v-14 M309,102 v-22 M318,100 v-12 M712,84 v-16 M721,88 v-24 M730,86 v-12', distant(K.orange, 0.35), 6);
  Ln(reef, 'M356,206 l-8,-14 M356,206 l2,-18 M356,206 l10,-12 M664,196 l8,-14 M664,196 l-2,-18 M664,196 l-10,-12', distant(K.pink, 0.3), 5);
  Ln(reef, 'M336,152 l-8,-13 M336,152 l1,-18 M336,152 l9,-12 M690,142 l-8,-13 M690,142 l1,-18 M690,142 l9,-12 M300,384 l-6,-11 M300,384 l6,-12', distant(K.purple, 0.25), 5);
  Ln(reef, 'M284,150 h.01 M296,144 h.01 M306,152 h.01 M650,330 h.01 M662,324 h.01 M672,332 h.01 M740,108 h.01', distant('#ff8ac8', 0.2), 9);
  el('path', { d: 'M272,300 C272,284 300,284 300,300Z M748,150 C748,136 772,136 772,150Z', fill: distant('#ffd23f', 0.3) }, reef);
  Ln(reef, 'M278,296 q8,-8 16,0 M753,147 q7,-7 14,0', distant(K.orangeDk, 0.3), 2);

  // glowing coral: little lamps of the reef
  const glowCoral = (x, y, s = 1) => {
    const g = G(reef, x, y, s);
    el('circle', { cx: 0, cy: -12, r: 42, fill: K.glow, opacity: 0.16 }, g);
    el('circle', { cx: 0, cy: -12, r: 25, fill: K.glow, opacity: 0.28, class: 'flicker' }, g);
    tube(g, 'M-12,0 v-9 M0,0 v-20 M12,0 v-12', K.glow, 8);
    Ln(g, 'M-12,-9 h.01 M0,-20 h.01 M12,-12 h.01', '#ffffff', 4);
  };
  glowCoral(300, 208);
  glowCoral(728, 200);
  glowCoral(752, 190, 0.8);

  // the near banks of rock along both sides of the tunnel
  const bankL = 'M-30,500 C-4,490 24,494 46,506 C72,516 96,504 118,492 C150,478 186,482 214,470 C240,458 262,452 286,444 C310,434 332,426 356,416 C386,404 424,390 468,374';
  const bankR = 'M1054,468 C1010,474 960,480 900,482 C864,482 840,474 814,464 C790,454 764,446 742,440 C716,430 690,422 668,414 C640,402 600,388 556,374';
  Far(reef, `${bankL} V640 H-30Z`, K.rock);
  Far(reef, `${bankR} V640 H1054Z`, K.rock);
  el('path', { d: `${bankL} v8 C424,398 386,412 356,424 C332,434 310,443 286,453 C262,461 240,467 214,480 C186,492 150,488 118,502 C96,514 72,526 46,516 C24,504 -4,500 -30,510Z`, fill: K.rockLt }, reef);
  el('path', { d: `${bankR} v8 C600,396 640,410 668,423 C690,431 716,439 742,449 C764,455 790,463 814,473 C840,483 864,491 900,491 C960,489 1010,483 1054,477Z`, fill: K.rockLt }, reef);
  el('path', { d: 'M-30,540 C40,548 110,528 180,504 C250,480 330,446 440,396 V640 H-30Z M1054,520 C960,520 860,500 780,476 C720,456 660,430 584,396 V640 H1054Z', fill: tex.rock }, reef);
  P(reef, 'M222,472 l4,-7 l8,-1 l-5,-6 l2,-8 l-7,4 l-7,-4 l2,8 l-5,6 l8,1Z', '#ffb23f', { 'stroke-width': 2 });   // a starfish
  glowCoral(26, 500, 0.9);
  glowCoral(118, 494, 0.7);

  // five tall green seaweed plants: each has one leaf Otto can snip
  const plants = PLANT_ART.map(([x, y, h, k, dir], i) => {
    const pos = G(reef, x, y);
    const act = el('g', { style: FOOT }, pos);
    const sw = el('g', { class: 'grass', style: `animation-duration:${4.6 + i * 0.5}s;animation-delay:${-i * 1.3}s` }, act);
    P(sw, blade(-15 * k * dir, h * 0.6, 22 * k, 8 * k, 4, -dir).d, K.greenDk);
    P(sw, blade(17 * k * dir, h * 0.46, 20 * k, 7 * k, 3, dir).d, K.greenLt);
    const mk = c => {
      const b = blade(0, h, 32 * k, 11 * k, WAVES, dir, c), g = el('g', null, sw);
      P(g, b.d, K.green);
      patch(g, b.shade, K.greenDk, 0.7);
      Ln(g, b.rib, '#27773d', 2.5);
      return [g, b.top];
    };
    const [full] = mk(WAVES);
    const [cutG, top] = mk(CUT_AT);
    E(cutG, top[0], top[1], top[2], 3.6, K.greenLt, { 'stroke-width': 2 });
    parts['plant-' + i] = act;
    return { act, full, cutG, cut: { x: x + top[0], y: y + top[1] } };
  });

  // pink coral, a sea fan and an anemone: lovely, but not seaweed
  const coralG = el('g', { style: FOOT }, G(reef, 175, 500));
  const coralIn = el('g', { class: 'breathe' }, coralG);
  const coralD = 'M0,-4 V-34 M0,-28 L-22,-48 L-27,-70 M-18,-44 L-36,-40 M0,-36 L4,-78 M0,-26 L24,-46 L24,-68 M21,-42 L38,-52';
  tube(coralIn, coralD, K.pink, 15);
  Ln(coralIn, coralD, lighten(K.pink, 0.45), 4, { transform: 'translate(-4 -1)' });
  Ln(coralIn, coralD, K.pinkDk, 3.5, { transform: 'translate(4.5 1.5)' });
  Ln(coralIn, 'M-27,-71 h.01 M4,-79 h.01 M24,-69 h.01 M-37,-40 h.01 M39,-52 h.01', '#ffffff', 5, { opacity: 0.85 });
  parts.coral = coralG;

  const fanG = el('g', { style: FOOT }, G(reef, 190, 199));
  const fanIn = el('g', { class: 'grass', style: 'animation-duration:6.4s' }, fanG);
  tube(fanIn, 'M0,2 V-26', K.purpleDk, 7);
  P(fanIn, 'M0,-22 C-28,-26 -50,-46 -48,-70 C-34,-98 34,-98 48,-70 C50,-46 28,-26 0,-22Z', lighten(K.purple, 0.5));
  patch(fanIn, 'M0,-22 C28,-26 50,-46 48,-70 C44,-80 36,-86 28,-90 C38,-66 26,-40 0,-22Z', K.purple, 0.4);
  Ln(fanIn, 'M0,-24 L-36,-66 M0,-24 L-19,-82 M0,-24 V-88 M0,-24 L19,-82 M0,-24 L36,-66 M-13,-40 L-26,-76 M13,-40 L26,-76', K.purple, 5);
  Ln(fanIn, 'M-25,-50 Q0,-60 25,-50 M-36,-68 Q0,-84 36,-68', K.purpleDk, 3);
  parts['sea-fan'] = fanG;

  // an anemone: two rows of waving arms on a soft foot. Returns the group between the rows.
  const anemone = (x, y, back, front, col, tip, foot, footLt) => {
    const g = el('g', { style: FOOT }, G(reef, x, y));
    const row = (d, dl) => {
      const r = el('g', { class: 'grass', style: `animation-duration:${3.4 + dl}s;animation-delay:${-dl * 2}s` }, g);
      tube(r, d, col, 11);
      Ln(r, d.split('M').filter(Boolean).map(sub => { const e = sub.trim().split(/[ ,]+/).slice(-2); return `M${e[0].replace(/^[A-Za-z]/, '')},${e[1]} h.01`; }).join(' '), tip, 6);
      return r;
    };
    row(back, 0.8);
    const between = el('g', null, g);
    row(front, 0);
    P(g, 'M-36,2 C-36,-30 36,-30 36,2Z', foot);
    patch(g, 'M-27,-8 C-19,-20 -3,-22 8,-21 C-6,-18 -18,-14 -27,-8Z', footLt);
    patch(g, 'M36,2 C36,-10 30,-18 22,-22 C26,-12 24,-4 20,2Z', darken(foot, 0.25), 0.7);
    return { g, between };
  };
  const decoy = anemone(822, 199,
    'M-12,-16 Q-20,-48 -10,-76 M12,-16 Q20,-48 10,-76',
    'M-24,-12 Q-38,-40 -28,-66 M0,-18 L0,-82 M24,-12 Q38,-40 28,-66',
    K.orange, '#ffd08a', K.orangeDk, '#ff8a5c');
  parts.anemone = decoy.g;

  // the clownfish and their own anemone
  const home = anemone(64, 542,
    'M-30,-12 Q-44,-34 -38,-56 M-10,-16 Q-16,-44 -8,-66 M10,-16 Q16,-44 8,-66 M30,-12 Q44,-34 38,-56',
    'M-20,-8 Q-28,-28 -22,-44 M0,-10 L0,-50 M20,-8 Q28,-28 22,-44',
    '#fff0b8', K.pink, K.runner, '#e56d9c');
  const clown = (x, y, s, flip, dl) => {
    const mv = el('g', null, home.between);
    const pos = el('g', { transform: `translate(${x - 64} ${y - 542}) scale(${flip ? -s : s} ${s})` }, mv);
    const sw = el('g', { class: 'swim', style: `--sx:${flip ? 9 : -9}px;--sy:-7px;--t:${3.6 + dl}s;--dl:${-dl * 3}s` }, pos);
    P(sw, 'M-20,0 C-20,-14 8,-15 15,-3 L26,-11 V11 L15,3 C8,15 -20,14 -20,0Z', '#ff8a3c');
    patch(sw, 'M-7,-12 C-3,-4 -3,4 -7,12 L0,12.6 C4,4 4,-4 0,-12.6Z', '#ffffff');
    patch(sw, 'M10,-8 C12,-3 12,3 10,8 L14,4.5 C15,1.5 15,-1.5 14,-4.5Z', '#ffffff');
    el('ellipse', { cx: -9.5, cy: 3.4, rx: 3.2, ry: 2.2, fill: '#ff5d7a', opacity: 0.6 }, sw);
    E(sw, -13.5, -3, 2.6, 3.7, INK, NO); C(sw, -12.7, -4.5, 1.1, '#fff', NO);
    return mv;
  };
  const clowns = [clown(40, 468, 0.95, true, 0), clown(90, 458, 0.85, false, 0.7)];
  parts.clownfish = home.g;

  // a ray gliding overhead, seen from below
  const rayGlide = el('g', null, el('g', { class: 'swim', style: '--sx:24px;--sy:7px;--t:9s' }, G(reef, 430, 138)));
  const rayIn = el('g', { class: 'breathe', style: 'animation-duration:1.9s' }, rayGlide);
  Ln(rayIn, 'M0,18 C8,32 -6,42 4,54', INK, 4.5);
  P(rayIn, 'M0,-21 C24,-23 48,-13 62,-3 C46,8 24,17 0,23 C-24,17 -46,8 -62,-3 C-48,-13 -24,-23 0,-21Z', '#8fa2ea');
  patch(rayIn, 'M0,-8 C20,-8 40,-3 55,-1 C42,7 22,15 0,20.5 C-22,15 -42,7 -55,-1 C-40,-3 -20,-8 0,-8Z', '#f6f2ff');
  el('ellipse', { cx: -21, cy: 8, rx: 5.5, ry: 3.6, fill: '#ff8f85', opacity: 0.65 }, rayIn);
  el('ellipse', { cx: 21, cy: 8, rx: 5.5, ry: 3.6, fill: '#ff8f85', opacity: 0.65 }, rayIn);
  E(rayIn, -11, 2, 3, 4.3, INK, NO); E(rayIn, 11, 2, 3, 4.3, INK, NO);
  C(rayIn, -10, 0.2, 1.2, '#fff', NO); C(rayIn, 12, 0.2, 1.2, '#fff', NO);
  Ln(rayIn, 'M-5,9 Q0,14 5,9', INK, 2.6);
  parts.ray = rayGlide;

  // a school of little yellow fish
  const schSpin = el('g', null, el('g', { class: 'swim', style: '--sx:-22px;--sy:6px;--t:8s' }, G(reef, 600, 141)));
  const SCHOOL = [[-48, -4], [-30, -21], [-28, 9], [-10, -9], [-8, 19], [8, -25], [12, 3], [28, -11], [30, 15], [48, -1], [-50, 21]];
  const school = SCHOOL.map(([x, y], i) => {
    const fsh = el('g', null, schSpin);
    P(fsh, `M${x - 10},${y} c4,-7 13,-7 18,-1 l6,-5 v12 l-6,-5 c-5,6 -14,6 -18,-1Z`, i % 3 ? '#ffd23f' : '#ffec9a', { 'stroke-width': 2 });
    C(fsh, x - 5, y - 1.2, 1.5, INK, NO);
    return fsh;
  });
  parts['fish-school'] = schSpin;

  // Otto the diver floats outside the glass, shears in one hand and a net bag in the other
  const ottoMove = el('g', null, reef);
  const ottoBob = el('g', { class: 'bob', style: 'animation-duration:5.2s' }, ottoMove);
  const ottoAct = el('g', null, ottoBob);
  const ottoPos = G(ottoAct, OTTO_AT.x, OTTO_AT.y, OTTO_AT.s);
  const o = drawOtto(ottoPos, 'float');
  const headTurn = el('g', { style: 'transform-origin:0px 18px' });
  ottoPos.insertBefore(headTurn, o.head);
  headTurn.appendChild(o.head);
  // his torch: a lamp on a strap round his hood
  el('circle', { cx: 0, cy: -81, r: 38, fill: '#fff3b0', opacity: 0.22, class: 'flicker' }, o.head);
  Ln(o.head, 'M-57,-68 C-30,-80 30,-80 57,-68', '#1f3566', 5);
  R(o.head, -14, -93, 28, 21, '#8d96b3', { rx: 6 });
  C(o.head, 0, -82, 8.5, '#fff7b0', { 'stroke-width': 2 });
  patch(o.head, 'M-4,-87 l5,0 l-4,7 l-3,0Z', '#ffffff', 0.9);
  // net bag in his left hand
  P(o.body, 'M-64,86 C-78,104 -74,134 -56,137 C-38,134 -34,104 -48,86Z', '#fff3c2', { 'fill-opacity': 0.55 });
  Ln(o.body, 'M-69,100 L-45,126 M-63,90 L-41,112 M-71,115 L-56,135 M-43,100 L-69,126 M-49,90 L-71,112 M-41,115 L-56,135', '#c9a54a', 1.8);
  Ln(o.body, 'M-66,86 h20', INK, 4);
  // shears in his right hand; the top blade snips
  const shears = el('g', { transform: 'translate(98 40) rotate(-20)' }, o.body);
  P(shears, 'M2,5 L-21,15 L-25,7 L0,0Z', UI.red);
  P(shears, 'M-2,1 L44,-4 L48,1 L4,7Z', '#c5cedb');
  const jaw = el('g', null, shears);
  P(jaw, 'M0,-5 L-24,-12 L-22,-3 L0,2Z', UI.red);
  P(jaw, 'M-2,3 L41,-19 L46,-14 L4,-3Z', '#e3e9f3');
  C(shears, 1, 1, 3.4, K.brass, { 'stroke-width': 2 });
  const TIP = { x: OTTO_AT.x + (98 + 43) * OTTO_AT.s, y: OTTO_AT.y + (40 - 15) * OTTO_AT.s };
  // "!" over his head until he has been met
  const bang = G(ottoBob, OTTO_AT.x, 190);
  const bangPop = el('g', { style: 'transform-box:fill-box;transform-origin:center' }, bang);
  const bangIn = el('g', { class: 'pulse-loop' }, bangPop);
  C(bangIn, 0, 0, 22, '#ffd23f');
  P(bangIn, 'M-5,-14 h10 l-2.4,16 h-5.2Z', UI.red, { 'stroke-width': 2 });
  C(bangIn, 0, 10, 3.8, UI.red, { 'stroke-width': 2 });
  bubbles(ottoMove, 128, 236, 30, 150, 4, 2);
  parts.otto = ottoAct;
  const fxReef = el('g', null, reef);

  // ------------------------------------------------------------- the tunnel
  // walkway: boards running away to the exit, a runner down the middle
  const S1 = 1.75;
  el('path', { d: floorQuad(-1, 1, EXIT, S1), fill: K.floor }, tun);
  let boards = '';
  for (let i = 0; i < 14; i += 2) boards += floorQuad(-1 + i / 7, -1 + (i + 1) / 7, EXIT, S1);
  el('path', { d: boards, fill: K.floorDk, opacity: 0.5 }, tun);
  let seamNear = '', seamFar = '';
  for (let z = 0.62; z < 12; z += z < 4 ? 0.42 : 1) {
    const d = `M${floorPt(-1, 1 / z)}L${floorPt(1, 1 / z)}`;
    if (z < 4) seamNear += d; else seamFar += d;
  }
  Ln(tun, seamNear, K.floorDk, 2.5);
  Ln(tun, seamFar, K.floorDk, 1.2);
  el('path', { d: floorQuad(-0.3, 0.3, EXIT, S1), fill: K.runner }, tun);
  el('path', { d: floorQuad(-0.3, -0.25, EXIT, S1) + floorQuad(0.25, 0.3, EXIT, S1), fill: K.brass }, tun);
  let chev = '';
  [1.06, 0.62, 0.36, 0.21].forEach(s => { chev += `M${floorPt(-0.13, s)}L${floorPt(0, s * 0.8)}L${floorPt(0.13, s)}L${floorPt(0.13, s * 1.13)}L${floorPt(0, s * 0.93)}L${floorPt(-0.13, s * 1.13)}Z`; });
  el('path', { d: chev, fill: '#f3a9c4' }, tun);
  // further back is bluer and paler, in two flat steps; light spills in from the exit
  el('path', { d: floorQuad(-1, 1, EXIT, 0.2), fill: '#5d7fc4', opacity: 0.3 }, tun);
  el('path', { d: floorQuad(-1, 1, EXIT, 0.36), fill: '#5d7fc4', opacity: 0.16 }, tun);
  el('path', { d: `M${floorPt(-0.9, EXIT)}L${floorPt(0.9, EXIT)}L${floorPt(0.42, 0.46)}L${floorPt(-0.42, 0.46)}Z`, fill: '#fff7c9', opacity: 0.26 }, tun);
  [[296, 604, 60], [404, 528, 44], [612, 504, 40], [730, 616, 64], [520, 646, 56], [760, 566, 44]].forEach(([x, y, w], i) => {
    el('path', { d: `M${x},${y} q${w / 4},-7 ${w / 2},0 t${w / 2},0`, stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', class: 'shimmer', style: `--dl:${-i * 0.6}s` }, tun);
  });
  Ln(tun, 'M250,650 l26,-5 M800,640 l28,5 M470,470 l14,-2 M590,600 l20,4', '#8a5a3c', 3, { opacity: 0.3 });

  // low kerbs under the glass, with a brass rail and small amber floor lights
  [-1, 1].forEach(side => {
    const pt = (v, s) => `${wallX(side, s)},${lvl(v, s)}`;
    el('path', { d: `M${pt(FLOOR, EXIT)}L${pt(FLOOR, S1)}L${pt(KERB, S1)}L${pt(KERB, EXIT)}Z`, fill: K.teal }, tun);
    el('path', { d: `M${pt(FLOOR, EXIT)}L${pt(FLOOR, S1)}L${pt(FLOOR - 11, S1)}L${pt(FLOOR - 11, EXIT)}Z`, fill: K.tealDk }, tun);
    Ln(tun, `M${pt(FLOOR, EXIT)}L${pt(FLOOR, S1)}`, INK, 3);
    Ln(tun, `M${pt(KERB, EXIT)}L${pt(KERB, S1)}`, INK, 7);
    Ln(tun, `M${pt(KERB, EXIT)}L${pt(KERB, S1)}`, K.brass, 3);
    [0.9, 0.53, 0.31, 0.18].forEach((s, i) => {
      const cx = wallX(side, s), cy = lvl(FLOOR - 17, s);
      el('circle', { cx, cy, r: n1(6 + 26 * s), fill: '#ffd98a', opacity: 0.2, class: i % 2 ? null : 'flicker' }, tun);
      el('ellipse', { cx, cy, rx: n1(2.5 + 8 * s), ry: n1(2 + 6.5 * s), fill: '#ffe9a0', stroke: INK, 'stroke-width': s > 0.4 ? 2 : 1 }, tun);
    });
  });

  // the bright exit at the far end
  const doorway = s => `M${wallX(-1, s)},${lvl(FLOOR, s)} V${lvl(SPRING, s)} A${n1(HW * s)},${n1(ARCH * s)} 0 0 1 ${wallX(1, s)},${lvl(SPRING, s)} V${lvl(FLOOR, s)}Z`;
  el('ellipse', { cx: 512, cy: 346, rx: 84, ry: 62, fill: '#fff7c9', opacity: 0.24, class: 'flicker' }, tun);
  el('path', { d: doorway(EXIT), fill: '#ffe08a' }, tun);
  el('path', { d: doorway(EXIT * 0.72), fill: K.cream }, tun);
  el('path', { d: doorway(EXIT * 0.42), fill: '#ffffff' }, tun);
  Ln(tun, arch(EXIT, FLOOR), INK, 6, BUTT);
  Ln(tun, arch(EXIT, FLOOR), K.brass, 2.5, BUTT);

  // arched glass ribs, far to near
  [...RIBS].reverse().forEach((s, j) => {
    const i = RIBS.length - 1 - j, w = 6 + 20 * s;
    Ln(tun, arch(s), INK, w, BUTT);
    Ln(tun, arch(s), distant(K.rib, i * 0.24), w - 6, BUTT);
    if (i < 2) Ln(tun, arch(s - (w / 2 - 4.4) / HW), K.ribLt, 2.4, BUTT);
    // brass shoes where the rib stands on the kerb
    if (i < 3) [-1, 1].forEach(side => R(tun, wallX(side, s) - w * 0.75, lvl(KERB, s) - w * 0.45, w * 1.5, w * 0.6, K.brass, { rx: 2, 'stroke-width': i ? 2 : 3 }));
  });
  // glints on the glass
  [[60, 150, 12, 70], [80, 150, 5, 70], [286, 96, 9, 50], [468, 118, 8, 40], [708, 110, 10, 56], [950, 96, 12, 64], [968, 96, 5, 64], [392, 300, 5, 34], [612, 300, 5, 34]].forEach(([x, y, w, h]) => {
    el('path', { d: `M${x},${y} h${w} l${-h * 0.34},${h} h${-w}Z`, fill: '#ffffff', opacity: 0.2 }, tun);
  });
  // an arrow sign under the far ribs, and a wet-floor sign
  const arrow = G(tun, 512, 284);
  Ln(arrow, 'M-10,-22 V-9 M10,-22 V-9', INK, 2);
  R(arrow, -17, -10, 34, 19, '#3fae5a', { rx: 4, 'stroke-width': 2 });
  patch(arrow, 'M-9,-2.5 h9 v-4 l9,6 l-9,6 v-4 h-9Z', '#ffffff');
  const wet = G(tun, 668, 552, 1.05);
  shadow(wet, 0, 2, 26, 6);
  P(wet, 'M-14,0 L-2,-54 L12,0Z', '#ffd23f');
  P(wet, 'M-1,-38 q7,12 0,18 q-7,-6 0,-18Z', '#2f9bf0', { 'stroke-width': 2 });

  // the brass hatch on the right wall: chute pipe, leaf sign, tray
  const cab = el('g', null, tun);
  shadow(cab, 936, 614, 104, 12);
  tube(cab, 'M962,344 V246 Q962,214 934,214 H916', K.brass, 24, BUTT);
  Ln(cab, 'M954,340 V246 Q954,222 934,222', K.brassLt, 5, BUTT);
  R(cab, 944, 290, 36, 12, K.brassDk, { rx: 3 });
  P(cab, 'M920,198 L892,176 V252 L920,230Z', K.brass);
  patch(cab, 'M918,201 L895,183 V196 L918,210Z', K.brassLt);
  E(cab, 892, 214, 8, 38, '#3a2414');
  P(cab, 'M880,341 L833,343 V578 L880,611Z', K.brassDk);
  patch(cab, 'M877,345 L836,347 V362 L877,362Z', darken(K.brassDk, 0.2), 0.6);
  R(cab, 880, 341, 136, 270, tex.rivet, { rx: 6 });
  patch(cab, 'M883,344 h130 v11 h-130Z', K.brassLt);
  patch(cab, 'M883,590 h130 v18 h-130Z', K.brassDk, 0.7);
  // a small lamp over the hatch
  const lamp = G(cab, 948, 366);
  el('circle', { cx: 0, cy: 0, r: 34, fill: '#ffe9a0', opacity: 0.3, class: 'flicker' }, lamp);
  R(lamp, -17, -12, 34, 8, K.brassDk, { rx: 3 });
  P(lamp, 'M-13,-5 H13 C13,10 -13,10 -13,-5Z', '#fff3b0');
  // the round hatch door, marked with a leaf: it swings up when a leaf comes through
  C(cab, 948, 436, 41, '#3a2414');
  const door = el('g', { style: 'transform-box:fill-box;transform-origin:50% 0%' }, cab);
  R(door, 930, 386, 36, 11, K.brassDk, { rx: 3 });
  C(door, 948, 436, 45, K.brassLt);
  C(door, 948, 436, 35, K.cream);
  game.icon(door, 'seaweed', 948, 436, 0.6);
  Ln(door, 'M912,436 h.01 M984,436 h.01 M948,474 h.01', K.brassDk, 5);
  // the tray under it, with the leaves that have come through
  P(cab, 'M890,496 H1006 V548 H890Z', K.cream);
  patch(cab, 'M892,498 h112 v9 h-112Z', '#e6cf96');
  const leaves = [0, 1, 2, 3, 4].map(i => {
    const slot = el('g', { transform: `translate(${906 + i * 21} 510) rotate(${i % 2 ? 9 : -9})` }, cab);
    const drop = el('g', null, slot);
    game.icon(drop, 'seaweed', 0, 0, 0.62);
    return { slot, drop, x: 906 + i * 21 };
  });
  P(cab, 'M878,534 H1018 L1010,576 H886Z', K.brass);
  patch(cab, 'M881,537 h134 l-1.6,8 h-130.8Z', K.brassLt);
  patch(cab, 'M885,566 h126 l-1.4,7.5 h-123.2Z', K.brassDk, 0.7);
  parts.tray = door;

  // ----------------------------------------------------------- foreground
  // the doorway arch we stand in overlaps the corners; a bucket by the wall
  el('path', { d: 'M-40,-20 H244 L-40,214Z M1064,-20 H780 L1064,214Z', fill: '#1a1440' }, fg);
  Ln(fg, arch(1), INK, 46, BUTT);
  Ln(fg, arch(1), '#241a52', 40, BUTT);
  Ln(fg, arch(1 - 16 / HW), K.ribLt, 3, BUTT);
  Ln(fg, arch(1 + 8 / HW), K.brass, 3, { 'stroke-dasharray': '2 38' });
  const bucket = G(fg, 60, 636);
  shadow(bucket, 0, 2, 36, 7);
  Ln(bucket, 'M-25,-36 C-22,-66 22,-66 25,-36', INK, 4);
  P(bucket, 'M-27,-38 H27 L21,2 H-21Z', '#4f8fe8');
  patch(bucket, 'M-23,-34 h9 l3,33 h-7Z', '#86b6f5');
  E(bucket, 0, -38, 27, 6, '#2c5fb5');
  P(bucket, 'M4,-44 h20 v10 h-20Z', '#ffd23f', { 'stroke-width': 2, transform: 'rotate(-14 14 -40)' });

  // ----------------------------------------------------------- animation
  const swing = (node, deg, ms) => tween(node, [0, deg, -deg * 0.7, deg * 0.4, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: ms, fill: 'none' });
  let ottoAnim = null, job = 0;
  /** Otto swims from wherever he is now to an offset from his home spot. */
  const ottoTo = (x, y, ms) => {
    let from = 'translate(0px,0px)';
    try { const m = new DOMMatrix(getComputedStyle(ottoMove).transform); from = `translate(${m.e}px,${m.f}px)`; } catch { /* stays at home */ }
    if (!ottoMove.animate) return wait(ms);
    if (ottoAnim) ottoAnim.cancel();
    ottoAnim = ottoMove.animate([{ transform: from }, { transform: `translate(${x}px,${y}px)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    return ottoAnim.finished.then(() => {}, () => {});
  };
  // Otto swims to the plant, snips the leaf, and the leaf sails off into the chute
  const snip = i => async () => {
    const p = plants[i], my = ++job, { x, y } = p.cut;
    await ottoTo(x - TIP.x - 3, y - TIP.y + 5, 380);
    tween(jaw, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(0deg)' }], { duration: 240, fill: 'none' });
    await wait(100);
    p.full.style.display = 'none';
    p.cutG.style.display = '';
    swing(p.act, 4, 500);
    const leaf = el('g', null, fxReef);
    game.icon(leaf, 'seaweed', 0, 0, 0.58);
    wait(170).then(() => { if (my === job) ottoTo(0, 0, 720); });
    await tween(leaf, [
      { transform: `translate(${x}px,${y - 34}px) rotate(0deg) scale(1)` },
      { transform: `translate(${(x + CHUTE.x) / 2 - 20}px,${Math.min(y, CHUTE.y) - 96}px) rotate(170deg) scale(1)`, offset: 0.55 },
      { transform: `translate(${CHUTE.x - 6}px,${CHUTE.y}px) rotate(320deg) scale(0.4)` },
    ], { duration: 390, easing: 'linear' });
    leaf.remove();
  };
  const ringOfBubbles = () => {
    const ring = el('g', null, G(fxReef, OTTO_AT.x + 8, OTTO_AT.y + 4));
    for (let k = 0; k < 10; k++) {
      const a = k * Math.PI / 5;
      el('circle', { cx: n1(Math.cos(a) * 15), cy: n1(Math.sin(a) * 15), r: 4.2, fill: '#ffffff', 'fill-opacity': 0.35, stroke: '#ffffff', 'stroke-width': 1.8 }, ring);
    }
    tween(ring, [{ transform: 'translate(0px,0px) scale(0.45)', opacity: 1 }, { transform: 'translate(34px,-70px) scale(1.5)', opacity: 1, offset: 0.7 }, { transform: 'translate(46px,-104px) scale(1.9)', opacity: 0 }], { duration: 1200, easing: 'ease-out' }).then(() => ring.parentNode?.remove());
  };

  const react = {
    // a ring of bubbles
    otto: async () => {
      tween(headTurn, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(0deg)' }], { duration: 520, fill: 'none' });
      await wait(120);
      ringOfBubbles();
      await wait(280);
    },
    // knock, knock on the glass
    'otto-knock': async () => {
      tween(ottoAct, [0, 11, 0, 11, 0].map(dx => ({ transform: `translate(${dx}px,${-dx / 5}px)` })), { duration: 520, fill: 'none' });
      tween(bangPop, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 520, fill: 'none' });
      await wait(120);
      game.rings({ x: 178, y: 334 });
      await wait(260);
      game.rings({ x: 178, y: 334 });
      await wait(140);
    },
    // he shakes his head
    'otto-no': () => tween(headTurn, [0, -10, 9, -7, 5, 0].map(a => ({ transform: `translate(${a * 0.8}px,0px) rotate(${a}deg)` })), { duration: 520, fill: 'none' }),
    // the newest leaf drops out of the hatch into the tray
    'tray-drop': async () => {
      const lf = leaves[(game.flags.tray || 0) - 1];
      tween(door, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.3)', offset: 0.25 }, { transform: 'scaleY(0.3)', offset: 0.7 }, { transform: 'scaleY(1)' }], { duration: 460, fill: 'none' });
      if (lf) {
        tween(lf.drop, [
          { transform: `translate(${948 - lf.x}px,-80px) rotate(-60deg)` },
          { transform: 'translate(0px,4px) rotate(6deg)', offset: 0.75 },
          { transform: 'translate(0px,0px) rotate(0deg)' },
        ], { duration: 380, fill: 'none', easing: 'ease-in' });
      }
      await wait(60);
    },
    tray: () => swing(door, 7, 420),
    coral: () => swing(coralG, 6, 500),
    'sea-fan': () => swing(fanG, 8, 500),
    anemone: () => swing(decoy.g, 7, 500),
    // the clownfish dart into their anemone, then peek out again
    clownfish: async () => {
      clowns.forEach((mv, i) => {
        const dx = i ? -22 : 20, dy = i ? 50 : 40;
        tween(mv, [
          { transform: 'translate(0px,0px)' },
          { transform: `translate(${dx}px,${dy}px)`, offset: 0.16 },
          { transform: `translate(${dx}px,${dy}px)`, offset: 0.5 },
          { transform: `translate(${dx}px,${dy - 21}px)`, offset: 0.6 },
          { transform: `translate(${dx}px,${dy - 21}px)`, offset: 0.82 },
          { transform: 'translate(0px,0px)' },
        ], { duration: 1900, delay: i * 70, fill: 'none' });
      });
      wait(260).then(() => swing(home.g, 5, 520));
      await wait(420);
    },
    // the school swirls into a ball
    'fish-school': async () => {
      school.forEach((fsh, i) => {
        const [x, y] = SCHOOL[i], a = i * 2 * Math.PI / school.length, r = i % 4 ? 23 : 9;
        const to = `translate(${n1(Math.cos(a) * r - x)}px,${n1(Math.sin(a) * r - y)}px)`;
        tween(fsh, [{ transform: 'translate(0px,0px)' }, { transform: to, offset: 0.28 }, { transform: to, offset: 0.76 }, { transform: 'translate(0px,0px)' }], { duration: 1700, fill: 'none' });
      });
      tween(schSpin, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: 0.14 }, { transform: 'rotate(-720deg)', offset: 0.84 }, { transform: 'rotate(-720deg)' }], { duration: 1700, fill: 'none' });
      await wait(450);
    },
    // the ray glides round in a wide loop overhead
    ray: async () => {
      tween(rayGlide, [
        { transform: 'translate(0px,0px) rotate(0deg) scale(1)' },
        { transform: 'translate(96px,-20px) rotate(-10deg) scale(0.8)', offset: 0.28 },
        { transform: 'translate(190px,2px) rotate(8deg) scale(0.9)', offset: 0.52 },
        { transform: 'translate(92px,26px) rotate(10deg) scale(1.18)', offset: 0.78 },
        { transform: 'translate(0px,0px) rotate(0deg) scale(1)' },
      ], { duration: 2400, fill: 'none', easing: 'linear' });
      await wait(420);
    },
  };
  plants.forEach((p, i) => {
    react['snip-' + i] = snip(i);
    react['plant-' + i] = () => swing(p.act, 6, 480);
  });

  return {
    parts,
    react,
    destroy() { job++; if (ottoAnim) ottoAnim.cancel(); },
    sync(s) {
      bang.style.display = s.flags.metOtto ? 'none' : '';
      plants.forEach((p, i) => {
        const cut = !!s.flags['cut-' + i];
        p.full.style.display = cut ? 'none' : '';
        p.cutG.style.display = cut ? '' : 'none';
      });
      const n = s.flags.tray || 0;
      leaves.forEach((lf, i) => { lf.slot.style.display = i < n ? '' : 'none'; });
    },
  };
}
