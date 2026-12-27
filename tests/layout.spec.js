// Final-check tests: at each iPad size nothing is clipped, every tappable thing is
// big enough and reachable, and bubble text is large enough to read.

import { test, expect } from '@playwright/test';
import { watchErrors, waitFor } from './helpers.js';

const SIZES = [[1024, 768], [1180, 820], [1366, 1024]];
// One entry per level: its rooms, and room states that between them show every tappable thing.
const LEVELS = [
  {
    name: 'Bubble Bay',
    url: '/index.html',
    rooms: ['welcome-hall', 'shark-bay', 'jelly-glow', 'fish-kitchen', 'penguin-beach', 'reef-tunnel', 'pump-room', 'touch-pool', 'gift-shop'],
    base: { metMarina: true, ottoKnocked: true },
    minSeen: 70,
    speaker: { room: 'pump-room', who: 'mo', line: T => T.mo[1] },
    states: [
      { name: 'start', state: {} },
      {
        name: 'opened',
        state: {
          flags: { drawerOpen: true, apronMoved: true, coolOpen: true, ballRolled: true, bucketOpen: true, metOtto: true, tray: 2, 'cut-0': true, 'cut-1': true, shellUncovered: true, rackMoved: true },
        },
      },
      {
        name: 'late',
        state: {
          flags: { drawerOpen: true, apronMoved: true, coolOpen: true, ballRolled: true, bucketOpen: true, metOtto: true, shellUncovered: true, shellTaken: true, crabMoved: true, rackMoved: true, pipesDone: true },
          notebook: ['shadow-card', 'lunch-card'],
        },
      },
    ],
  },
  {
    name: 'Sunny Hill Zoo',
    url: '/index.html?level=sunny-zoo',
    rooms: ['zoo-square', 'giraffe-lookout', 'monkey-island', 'panda-garden', 'elephant-splash', 'train-stop', 'little-farm', 'snack-shack', 'animal-doctor'],
    base: { metZara: true },
    minSeen: 60,
    speaker: { room: 'zoo-square', who: 'zara', line: T => T.zara.song[2] },
    states: [
      { name: 'start', state: {} },
      { name: 'half way', state: { flags: { basket: 1, shakes: 3, bananaDown: true, cars: 1, slips: 1, door1: true, door2: true, door3: true, turns: 3, popped: true, sawMaze: true } } },
      { name: 'opened', state: { flags: { basket: 2, cardDown: true, shakes: 3, bananaDown: true, bananaTaken: true, monkeyFed: true, cars: 3, trainDone: true, slips: 2, door1: true, door2: true, door3: true, brushTaken: true, turns: 3, popped: true, popcornTaken: true, sawMaze: true } } },
      {
        name: 'all home',
        state: {
          flags: { basket: 2, cardDown: true, shakes: 3, bananaDown: true, bananaTaken: true, monkeyFed: true, cars: 3, trainDone: true, plankTaken: true, slips: 2, soapTaken: true, door1: true, door2: true, door3: true, brushTaken: true, turns: 3, popped: true, popcornTaken: true, sawMaze: true },
          notebook: ['song-a', 'song-b'],
          rescued: ['kiki', 'peanut', 'bao'],
        },
      },
    ],
  },
];

async function boot(page, state, room, base = {}) {
  await page.evaluate(async ([extra, roomId, baseFlags]) => {
    const g = window.__clue;
    const { newState } = await import('./js/engine/state.js');
    const s = newState(g.level);
    s.started = true;
    Object.assign(s.flags, baseFlags, extra.flags || {});
    if (extra.notebook) s.notebook.push(...extra.notebook);
    if (extra.rescued) s.rescued.push(...extra.rescued);
    g.state = s;
    g.layers.screens.replaceChildren();
    g.screen = null;
    g.hud.show(true);
    g.hud.sync();
    await g.enterRoom(roomId, { wipe: false });
  }, [state, room, base]);
  await waitFor(page, () => !window.__clue.status().busy, null, 'the room settles');
}

/** Every visible tappable thing in the room, in stage units, with what is on top at its centre. */
const measure = page => page.evaluate(() => {
  const host = document.getElementById('stage').getBoundingClientRect();
  const k = 1024 / host.width;
  const out = [];
  for (const n of document.querySelectorAll('#stage [data-obj]')) {
    if (getComputedStyle(n).display === 'none') continue;
    const r = n.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let top = document.elementFromPoint(cx, cy);
    while (top && !top.__tap && top.id !== 'stage') top = top.parentNode;
    out.push({
      id: n.getAttribute('data-obj'),
      x: (r.left - host.left) * k, y: (r.top - host.top) * k, w: r.width * k, h: r.height * k,
      hit: top && top.getAttribute ? (top.getAttribute('data-obj') || top.getAttribute('data-ui') || top.id || '') : '',
    });
  }
  return out;
});

for (const L of LEVELS) for (const [w, h] of SIZES) {
  test.describe(`${L.name}, ${w} x ${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('the stage fits the screen at 4:3, centred, with nothing clipped', async ({ page }) => {
      await page.goto(L.url);
      await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
      const box = await page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      expect(box.w / box.h).toBeCloseTo(4 / 3, 1);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w).toBeLessThanOrEqual(w + 0.5);
      expect(box.y + box.h).toBeLessThanOrEqual(h + 0.5);
      expect(Math.abs((box.x * 2 + box.w) - w)).toBeLessThan(2);     // centred
      expect(Math.abs((box.y * 2 + box.h) - h)).toBeLessThan(2);
      expect(Math.min(w - box.w, h - box.h)).toBeLessThan(2);          // as big as it can be
      // the Play button is on screen and big enough
      const play = await page.locator('#ui-svg [data-ui="play"]').boundingBox();
      expect(play.width * 1024 / box.w).toBeGreaterThanOrEqual(64);
      expect(play.y + play.height).toBeLessThanOrEqual(box.y + box.h);
    });

    test('every tappable thing is at least 64 units, on screen, clear of the HUD and reachable', async ({ page }) => {
      test.setTimeout(240_000);
      const errors = watchErrors(page);
      await page.goto(L.url);
      await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
      const seen = new Set();
      for (const { name, state } of L.states) {
        for (const room of L.rooms) {
          await boot(page, state, room, L.base);
          await page.waitForTimeout(150);
          for (const o of await measure(page)) {
            const where = `${room} (${name}) "${o.id}"`;
            seen.add(room + ':' + o.id);
            expect(o.w, `${where} width`).toBeGreaterThanOrEqual(63.5);
            expect(o.h, `${where} height`).toBeGreaterThanOrEqual(63.5);
            const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
            expect(cx, `${where} centre x`).toBeGreaterThan(0);
            expect(cx, `${where} centre x`).toBeLessThan(1024);
            expect(cy, `${where} centre is below the top HUD row`).toBeGreaterThan(96);
            expect(cy, `${where} centre is above the bag tray`).toBeLessThan(674);
            expect(cx > 890 && cy > 642, `${where} centre is not under Pip`).toBe(false);
            // Reachable: a tap at its centre lands on a room object, never on the HUD.
            expect(o.hit, `${where} is not covered by the interface`).not.toMatch(/^(map|sound|notebook|pip)$/);
          }
          // HUD buttons are big enough too
          const hud = await page.evaluate(() => {
            const host = document.getElementById('stage').getBoundingClientRect();
            return [...document.querySelectorAll('#hud [data-ui], #hud [data-badge]')].map(n => { const r = n.getBoundingClientRect(); return { id: n.getAttribute('data-ui') || n.getAttribute('data-badge'), w: r.width * 1024 / host.width, h: r.height * 1024 / host.width, tappable: !!n.__tap }; });
          });
          for (const b of hud.filter(b => b.tappable)) {
            expect(b.w, `HUD ${b.id} width`).toBeGreaterThanOrEqual(64);
            expect(b.h, `HUD ${b.id} height`).toBeGreaterThanOrEqual(64);
          }
        }
      }
      expect(seen.size).toBeGreaterThan(L.minSeen);
      expect(errors).toEqual([]);
    });

    test('bubble text is at least 28 units high and stays on screen', async ({ page }) => {
      await page.goto(L.url);
      await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
      await boot(page, {}, L.speaker.room, L.base);
      await page.evaluate(([who, fn]) => { const g = window.__clue; g.run(() => g.say(who, (0, eval)(fn)(g.T))); }, [L.speaker.who, String(L.speaker.line)]);
      await waitFor(page, () => window.__clue.status().bubble, null, 'a bubble shows');
      const info = await page.evaluate(() => {
        const host = document.getElementById('stage').getBoundingClientRect();
        const k = 1024 / host.width;
        const bubble = document.querySelector('#bubbles [data-bubble]');
        const r = bubble.getBoundingClientRect();
        const sizes = [...bubble.querySelectorAll('text')].map(t => Number(t.getAttribute('font-size')));
        return { sizes, x: (r.left - host.left) * k, y: (r.top - host.top) * k, right: (r.right - host.left) * k, bottom: (r.bottom - host.top) * k, onScreenPx: parseFloat(getComputedStyle(bubble.querySelector('text')).fontSize) * (host.width / 1024) };
      });
      for (const s of info.sizes) expect(s).toBeGreaterThanOrEqual(28);
      expect(info.x).toBeGreaterThanOrEqual(0);
      expect(info.y).toBeGreaterThanOrEqual(0);
      expect(info.right).toBeLessThanOrEqual(1024);
      expect(info.bottom).toBeLessThanOrEqual(768);
    });
  });
}

test('in portrait a picture asks the player to turn the iPad', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/index.html');
  await expect(page.locator('#turn')).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator('#turn')).toBeHidden();
});
