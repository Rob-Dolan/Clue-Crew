// Automated play-through of "Lights Out at Bubble Bay" at an iPad-sized viewport
// with touch, from the title screen to the ending, following the eleven-step
// walkthrough in the specification.

import { test, expect } from '@playwright/test';
import { status, watchErrors, settle, tapObj, tapUi, tapItem, tapStage, waitFor, goTo, newGame, soundOff } from './helpers.js';

const badgeOn = (page, id) => page.locator(`#ui-svg [data-badge="${id}"]`).getAttribute('data-on');

// Quarter turns needed on each pipe piece, in the order the water travels.
const PIPE_TURNS = [['0-1', 1], ['0-0', 2], ['1-0', 1], ['2-0', 1], ['2-1', 1], ['2-2', 2], ['3-2', 1]];

async function step1_welcomeHall(page) {
  // Marina's opening lines play without being tapped.
  await waitFor(page, () => window.__clue.status().bubble, null, 'Marina speaks on first entry');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('The power is out!');
  let s = await settle(page);
  expect(s.flags.metMarina).toBe(true);

  await tapObj(page, 'marina');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Marina tells about the lock');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('number lock');
  await settle(page);

  await tapObj(page, 'drawer');
  await tapObj(page, 'shadow-card');
  s = await settle(page);
  expect(s.notebook).toContain('shadow-card');
}

async function step2_sharkBay(page) {
  await goTo(page, 'shark-bay');
  await tapObj(page, 'hammerhead');
  await waitFor(page, () => window.__clue.status().bubble, null, 'the hammerhead sticker pops up');
  await expect(page.locator('#ui-svg [data-bubble="sticker"]')).toContainText('Hammerhead 6');
  await tapObj(page, 'manta');
  await waitFor(page, () => window.__clue.status().bubble, null, 'the manta sticker pops up');
  await expect(page.locator('#ui-svg [data-bubble="sticker"]')).toContainText('Manta Ray 8');
  const s = await settle(page);
  expect(s.notebook).toEqual(expect.arrayContaining(['sticker-hammerhead', 'sticker-manta']));
}

async function step3_jellyGlow(page) {
  await goTo(page, 'jelly-glow');
  await tapObj(page, 'tube-nettle');
  await waitFor(page, () => window.__clue.status().bubble, null, 'the sea nettle sticker pops up');
  await expect(page.locator('#ui-svg [data-bubble="sticker"]')).toContainText('Sea Nettle 9');
  const s = await settle(page);
  expect(s.notebook).toContain('sticker-nettle');
}

async function openLock(page) {
  await tapObj(page, 'tuck-tank');
  await waitFor(page, () => window.__clue.status().closeup === 'lock', null, 'the lock close-up opens');
  await page.waitForTimeout(350);   // let the close-up finish popping in
}

async function setDials(page, ups, downs) {
  for (let i = 0; i < 3; i++) {
    for (let n = 0; n < (ups[i] || 0); n++) await tapUi(page, `dial-up-${i}`);
    for (let n = 0; n < (downs[i] || 0); n++) await tapUi(page, `dial-down-${i}`);
  }
}

async function step4_lock(page) {
  await goTo(page, 'welcome-hall');
  await openLock(page);
  await setDials(page, [6, 0, 0], [0, 1, 2]);        // 0,0,0 -> 6, 9, 8
  expect((await status(page)).puzzles.lock).toEqual([6, 9, 8]);
  await tapUi(page, 'lock-open');
  await waitFor(page, () => window.__clue.status().rescued.includes('tuck'), null, 'Tuck is rescued');
  await settle(page);
  expect(await badgeOn(page, 'tuck')).toBe('1');
}

async function step5_kitchen(page) {
  await goTo(page, 'fish-kitchen');
  await tapObj(page, 'apron');
  await tapObj(page, 'clipboard');
  let s = await settle(page);
  expect(s.notebook).toContain('lunch-card');
  await tapObj(page, 'cool-box');
  for (const i of [0, 1, 2, 3]) await tapObj(page, `shrimp-${i}`);
  s = await settle(page);
  expect(s.bag.shrimp).toBe(4);
}

async function step6_penguins(page) {
  await goTo(page, 'penguin-beach');
  await tapObj(page, 'ball');
  await tapObj(page, 'bucket');
  for (const i of [0, 1, 2]) await tapObj(page, `fish-${i}`);
  const s = await settle(page);
  expect(s.bag.fish).toBe(3);
}

async function step7_reef(page) {
  await goTo(page, 'reef-tunnel');
  await tapObj(page, 'otto');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Otto speaks');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('I am Otto');
  await tapObj(page, 'plant-0');
  await tapObj(page, 'plant-1');
  await tapObj(page, 'tray');
  await tapObj(page, 'tray');
  const s = await settle(page);
  expect(s.bag.seaweed).toBe(2);
}

async function fillBowl(page, amounts) {
  for (const [kind, n] of Object.entries(amounts)) {
    for (let i = 0; i < n; i++) await tapUi(page, `pile-${kind}`);
  }
}

async function step8_lunch(page) {
  await goTo(page, 'fish-kitchen');
  await tapObj(page, 'bowl');
  await waitFor(page, () => window.__clue.status().closeup === 'bowl', null, 'the bowl close-up opens');
  await page.waitForTimeout(350);   // let the close-up finish popping in
  await fillBowl(page, { fish: 3, seaweed: 2, shrimp: 4 });
  expect((await status(page)).puzzles.bowl).toEqual({ fish: 3, seaweed: 2, shrimp: 4 });
  await tapUi(page, 'bell');
  await waitFor(page, () => window.__clue.status().rescued.includes('inky'), null, 'Inky is rescued');
  await settle(page);
  expect(await badgeOn(page, 'inky')).toBe('1');
}

async function step9_touchPool(page) {
  await goTo(page, 'touch-pool');
  await tapObj(page, 'crab');
  await tapObj(page, 'mound-right');
  await tapObj(page, 'shell');
  let s = await settle(page);
  expect(s.bag['spiral-shell']).toBe(1);
  await tapItem(page, 'spiral-shell');                 // lift it from the bag...
  expect((await status(page)).selected).toBe('spiral-shell');
  await tapObj(page, 'crab');                          // ...then tap the crab
  await tapObj(page, 'pipe');
  s = await settle(page);
  expect(s.bag['bent-pipe']).toBe(1);
  expect(s.bag['spiral-shell']).toBeUndefined();
}

async function step10_giftShop(page) {
  await goTo(page, 'gift-shop');
  await tapObj(page, 'nan');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Nan speaks');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('red box');
  await tapObj(page, 'rack');
  await tapObj(page, 'lost-box');
  await waitFor(page, () => window.__clue.status().closeup === 'lost-box', null, 'the Lost Box close-up opens');
  await page.waitForTimeout(350);   // let the close-up finish popping in
  for (const thing of ['mitten', 'teddy', 'umbrella', 'hat']) await tapUi(page, `lost-${thing}`);
  await tapUi(page, 'lost-pipe');
  await waitFor(page, () => window.__clue.status().bag['straight-pipe'] === 1, null, 'the Straight Pipe is in the bag');
  await waitFor(page, () => window.__clue.status().closeup === null, null, 'the Lost Box closes');
}

async function step11_pumpRoom(page) {
  await goTo(page, 'pump-room');
  await tapObj(page, 'mo');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Mo speaks');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('The pump stopped!');
  await tapObj(page, 'pipe-board');
  await waitFor(page, () => window.__clue.status().closeup === 'pipes', null, 'the pipe board opens');
  await page.waitForTimeout(350);   // let the close-up finish popping in
  await tapUi(page, 'cell-0-0');                       // fit the Bent Pipe
  await tapUi(page, 'cell-2-1');                       // fit the Straight Pipe
  let s = await status(page);
  expect(s.puzzles.pipes.fitted).toEqual({ bent: true, straight: true });
  expect(s.bag['bent-pipe']).toBeUndefined();
  expect(s.bag['straight-pipe']).toBeUndefined();
  for (const [cell, turns] of PIPE_TURNS) {
    for (let i = 0; i < turns; i++) await tapUi(page, `cell-${cell}`);
  }
  await waitFor(page, () => window.__clue.status().flags.pipesDone === true, null, 'the water reaches the home tank');
  await waitFor(page, () => window.__clue.status().closeup === null, null, 'the pipe board closes');
  await tapObj(page, 'wheel');
  await waitFor(page, () => window.__clue.status().rescued.includes('coral'), null, 'Coral is rescued');
}

async function ending(page) {
  await waitFor(page, () => window.__clue.screen === 'ending', null, 'the ending plays');
  const s = await status(page);
  expect(s.ended).toBe(true);
  expect(s.rescued.sort()).toEqual(['coral', 'inky', 'tuck']);
  expect(s.room).toBe('welcome-hall');                 // the scene cuts to the Welcome Hall
  for (const id of ['tuck', 'inky', 'coral']) expect(await badgeOn(page, id)).toBe('1');
  await expect(page.locator('#ui-svg [data-screen="ending"]')).toContainText('Case closed! Everyone is home.');
  await expect(page.locator('#ui-svg [data-ui="play-again"]')).toHaveCount(1);
  await expect(page.locator('#dark-svg')).toBeHidden();   // the dark overlay is gone

  // Closing the caption lets the player keep exploring the bright rooms from the map.
  await tapUi(page, 'caption-close');
  await waitFor(page, () => window.__clue.screen === null, null, 'the caption closes');
  await goTo(page, 'shark-bay');
  await expect(page.locator('#dark-svg')).toBeHidden();
  await tapUi(page, 'pip');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Pip speaks');
  await expect(page.locator('#ui-svg [data-bubble="hint"]')).toContainText('All done here! Try the map.');
  await settle(page);
}

async function walkthrough(page) {
  await step1_welcomeHall(page);
  await step2_sharkBay(page);
  await step3_jellyGlow(page);
  await step4_lock(page);
  await step5_kitchen(page);
  await step6_penguins(page);
  await step7_reef(page);
  await step8_lunch(page);
  await step9_touchPool(page);
  await step10_giftShop(page);
  await step11_pumpRoom(page);
  await ending(page);
}

test.describe('play-through', () => {
  for (const sound of ['on', 'off']) {
    test(`title screen to ending, sound ${sound}`, async ({ page }) => {
      const errors = watchErrors(page);
      await newGame(page);
      if (sound === 'off') {
        await settle(page);
        await soundOff(page);
        // Marina's lines were already tapped through; step 1 expects them, so start again with sound off.
        await page.reload();
        await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
        await tapUi(page, 'new-game');
        for (let i = 0; i < 3; i++) {
          await waitFor(page, n => !!document.querySelector(`[data-screen="intro"][data-panel="${n}"]`), i, `intro panel ${i + 1} shows`);
          await page.waitForTimeout(300);
          await tapUi(page, 'intro-next');
        }
        await waitFor(page, () => window.__clue.status().room === 'welcome-hall' && window.__clue.screen === null, null, 'the game starts again');
        expect((await status(page)).settings).toEqual({ music: false, sounds: false });   // the choice is saved with the game
      }
      // Audio starts on the Play tap where the browser has Web Audio; with Sounds off no effect plays.
      const audio = await page.evaluate(() => { window.__clue.sfx.tada(); return window.__clue.audio.info(); });
      if (sound === 'on') {
        if (audio.available) { expect(audio.state).toBe('running'); expect(audio.effects).toContain('tada'); }
      } else {
        expect(audio.effects).toEqual([]);
      }
      await walkthrough(page);
      const after = await page.evaluate(() => window.__clue.audio.info());
      if (after.available) expect(after.bright).toBe(true);   // the brighter D major version after the ending
      expect(errors).toEqual([]);
    });
  }
});

test.describe('nothing advances on a wrong answer', () => {
  test('a wrong lock code does not open the lock', async ({ page }) => {
    const errors = watchErrors(page);
    await newGame(page);
    await settle(page);
    await openLock(page);
    await tapUi(page, 'lock-open');                    // 0-0-0
    await setDials(page, [8, 9, 6], []);               // right digits, wrong order: 8-9-6
    await tapUi(page, 'lock-open');
    await page.waitForTimeout(700);
    const s = await settle(page);
    expect(s.puzzles.lock).toEqual([8, 9, 6]);
    expect(s.rescued).toEqual([]);
    expect(s.closeup).toBe('lock');                    // still open, nothing lost
    expect(await badgeOn(page, 'tuck')).toBe('0');
    expect(errors).toEqual([]);
  });

  test('a wrong recipe does not feed Inky, and no food is used up', async ({ page }) => {
    const errors = watchErrors(page);
    await newGame(page);
    await settle(page);
    await goTo(page, 'fish-kitchen');
    await tapObj(page, 'cool-box');
    for (const i of [0, 1, 2, 3, 4]) await tapObj(page, `shrimp-${i}`);
    await tapObj(page, 'bowl');
    await waitFor(page, () => window.__clue.status().closeup === 'bowl', null, 'the bowl close-up opens');
  await page.waitForTimeout(350);   // let the close-up finish popping in
    await fillBowl(page, { shrimp: 5 });               // too many shrimp, no fish, no seaweed
    await tapUi(page, 'bell');
    await page.waitForTimeout(900);
    let s = await settle(page);
    expect(s.rescued).toEqual([]);
    expect(s.closeup).toBe('bowl');
    expect(s.puzzles.bowl).toEqual({ fish: 0, seaweed: 0, shrimp: 5 });   // everything still in the bowl
    // a piece can be taken out again
    await tapUi(page, 'bowl-shrimp');
    s = await settle(page);
    expect(s.puzzles.bowl.shrimp).toBe(4);
    expect(s.bag.shrimp).toBe(1);
    expect(await badgeOn(page, 'inky')).toBe('0');
    expect(errors).toEqual([]);
  });
});

test('reloading mid-game restores progress', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page);
  await step1_welcomeHall(page);
  await step2_sharkBay(page);
  await goTo(page, 'fish-kitchen');
  await tapObj(page, 'cool-box');
  await tapObj(page, 'shrimp-0');
  await tapObj(page, 'shrimp-1');
  await goTo(page, 'welcome-hall');
  await openLock(page);
  await setDials(page, [6, 0, 0], []);
  const before = await settle(page);

  await page.reload();
  await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
  // a saved game shows Continue and New Game instead of Play
  await expect(page.locator('#ui-svg [data-ui="play"]')).toHaveCount(0);
  await expect(page.locator('#ui-svg [data-ui="new-game"]')).toHaveCount(1);
  await tapUi(page, 'continue');
  await waitFor(page, () => window.__clue.status().room === 'welcome-hall' && window.__clue.screen === null, null, 'the saved game continues');
  const after = await settle(page);
  expect(after.room).toBe(before.room);
  expect(after.notebook).toEqual(before.notebook);
  expect(after.bag).toEqual({ shrimp: 2 });
  expect(after.flags).toEqual(before.flags);
  expect(after.puzzles).toEqual(before.puzzles);
  expect(after.puzzles.lock).toEqual([6, 0, 0]);
  // Marina does not repeat her opening lines, and the taken shrimp stay taken
  expect(after.bubble).toBe(false);
  await goTo(page, 'fish-kitchen');
  await expect(page.locator('#stage [data-obj="shrimp-0"]')).toBeHidden();
  await expect(page.locator('#stage [data-obj="shrimp-2"]')).toBeVisible();
  expect(errors).toEqual([]);
});
