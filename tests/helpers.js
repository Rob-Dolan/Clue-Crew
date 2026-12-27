// Shared helpers for the Clue Crew play-through tests.
// Every action is a real touch tap on the stage, as a child would make it.

import { expect } from '@playwright/test';

export const status = page => page.evaluate(() => window.__clue.status());

/** Collect page errors so a test can assert the game ran cleanly. */
export function watchErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

/** Centre of a visible element in viewport pixels, or null. */
async function centre(page, selector) {
  return page.evaluate(sel => {
    const n = document.querySelector(sel);
    if (!n) return null;
    for (let p = n; p && p.nodeType === 1; p = p.parentNode) if (getComputedStyle(p).display === 'none') return null;
    const r = n.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, selector);
}

async function tapPoint(page, x, y) {
  await page.touchscreen.tap(x, y);
}

/** Tap a point given in stage units (1024 x 768). */
export async function tapStage(page, sx, sy) {
  const p = await page.evaluate(([x, y]) => {
    const r = document.getElementById('stage').getBoundingClientRect();
    return { x: r.left + x * r.width / 1024, y: r.top + y * r.height / 768 };
  }, [sx, sy]);
  await tapPoint(page, p.x, p.y);
}

/** Tap through any speech bubbles and wait until the game is idle. */
export async function settle(page) {
  for (let i = 0; i < 600; i++) {
    const s = await status(page);
    if (s.bubble) {
      await page.waitForTimeout(260);          // bubbles ignore taps for a moment after they appear
      await tapStage(page, 512, 384);
    } else if (s.busy) {
      await page.waitForTimeout(40);
    } else {
      return s;
    }
  }
  throw new Error('the game never settled');
}

async function tapSelector(page, selector, what) {
  await settle(page);
  let p = null;
  for (let i = 0; i < 40 && !p; i++) {
    p = await centre(page, selector);
    if (!p) await page.waitForTimeout(50);
  }
  expect(p, `${what} should be on screen`).not.toBeNull();
  await tapPoint(page, p.x, p.y);
}

/** Tap a thing in the room. */
export const tapObj = (page, id) => tapSelector(page, `#stage [data-obj="${id}"]`, `room object "${id}"`);
/** Tap a button or close-up part. */
export const tapUi = (page, name) => tapSelector(page, `#ui-svg [data-ui="${name}"]`, `button "${name}"`);
/** Tap an item in the bag. */
export const tapItem = (page, id) => tapSelector(page, `#ui-svg [data-item="${id}"]`, `bag item "${id}"`);

export async function waitFor(page, fn, arg, message) {
  // a page that is loading again (level switch, reload) simply counts as "not yet"
  await expect.poll(() => page.evaluate(fn, arg).catch(() => false), { message, timeout: 20_000, intervals: [50, 100, 200] }).toBeTruthy();
}

/** Every room change goes through the Map button. */
export async function goTo(page, room) {
  await tapUi(page, 'map');
  await waitFor(page, () => window.__clue.overlay === 'map', null, 'the map opens');
  await tapUi(page, 'map-' + room);
  await waitFor(page, r => { const s = window.__clue.status(); return s.room === r && !s.overlay; }, room, `we arrive in ${room}`);
  await page.waitForTimeout(100);
}

/** The address of a level: level 1 is the plain page, any other is picked with ?level=. */
export const levelUrl = level => (level ? `/index.html?level=${level}` : '/index.html');

/** Tap through the three intro panels. */
export async function passIntro(page) {
  for (let i = 0; i < 3; i++) {
    await waitFor(page, n => !!document.querySelector(`[data-screen="intro"][data-panel="${n}"]`), i, `intro panel ${i + 1} shows`);
    await page.waitForTimeout(300);
    await tapUi(page, 'intro-next');
  }
}

/** From the title screen to the level's first room with a new save. */
export async function newGame(page, { fresh = true, level = null, startRoom = 'welcome-hall' } = {}) {
  await page.goto(levelUrl(level));
  if (fresh) {
    await page.evaluate(() => window.localStorage.clear());
    await page.goto(levelUrl(level));
  }
  await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
  await expect(page.locator('#ui-svg [data-ui="play"]')).toHaveCount(1);
  await tapUi(page, 'play');
  await passIntro(page);
  await waitFor(page, r => window.__clue.status().room === r && window.__clue.screen === null, startRoom, `the game starts in ${startRoom}`);
}

export async function soundOff(page) {
  await tapUi(page, 'sound');
  await tapUi(page, 'toggle-music');
  await tapUi(page, 'toggle-sounds');
  await tapStage(page, 300, 420);          // tap outside closes the panel
  await waitFor(page, () => window.__clue.overlay === null, null, 'the Sound panel closes');
  const s = await status(page);
  expect(s.settings).toEqual({ music: false, sounds: false });
}
