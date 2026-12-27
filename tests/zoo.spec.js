// Automated play-through of level 2, "Windy Day at Sunny Hill Zoo", at an iPad-sized
// viewport with touch, from the title screen to the ending, following the steps in
// docs/level-2-zoo-design.md. Also: wrong answers change nothing, a reload restores
// progress, the two levels keep separate saved games, and the level picker works.

import { test, expect } from '@playwright/test';
import { status, watchErrors, settle, tapObj, tapUi, tapItem, waitFor, goTo, newGame, passIntro, soundOff, levelUrl } from './helpers.js';

const ZOO = { level: 'sunny-zoo', startRoom: 'zoo-square' };
const badgeOn = (page, id) => page.locator(`#ui-svg [data-badge="${id}"]`).getAttribute('data-on');

// bells: 0 heart, 1 sun, 2 leaf, 3 moon, 4 star
const SONG = [2, 1, 3, 2, 0, 4];
// the way out of the maze, as squares (column-row)
const WALK = ['3-2', '4-2', '4-3', '4-4', '5-4', '6-4', '6-3', '6-2'];

const closeupOpens = async (page, id) => {
  await waitFor(page, c => window.__clue.status().closeup === c, id, `the ${id} close-up opens`);
  await page.waitForTimeout(350);   // let the close-up finish popping in
};

async function step1_zooSquare(page) {
  // Zara's opening lines play without being tapped.
  await waitFor(page, () => window.__clue.status().bubble, null, 'Zara speaks on first entry');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('What a windy night!');
  let s = await settle(page);
  expect(s.flags.metZara).toBe(true);

  await tapObj(page, 'zara');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Zara tells about the song');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('Kiki is up on the clock!');
  s = await settle(page);
  expect(s.flags.heardSong).toBe(true);
}

async function step2_giraffeLookout(page) {
  await goTo(page, 'giraffe-lookout');
  await expect(page.locator('#stage [data-obj="card"]')).toBeHidden();
  await tapObj(page, 'rope');
  let s = await settle(page);
  expect(s.flags.basket).toBe(1);
  expect(s.flags.cardDown).toBeFalsy();
  await tapObj(page, 'rope');
  await waitFor(page, () => window.__clue.status().flags.cardDown, null, 'the card falls');
  await tapObj(page, 'card');
  await waitFor(page, () => window.__clue.status().bubble, null, 'the card is shown full size');
  s = await settle(page);
  expect(s.notebook).toContain('song-a');
}

async function step3_monkeyIsland(page) {
  await goTo(page, 'monkey-island');
  for (let i = 0; i < 3; i++) await tapObj(page, 'tree');
  await waitFor(page, () => window.__clue.status().flags.bananaDown, null, 'a banana falls');
  await tapObj(page, 'banana');
  let s = await settle(page);
  expect(s.bag).toEqual({ banana: 1 });
  await tapItem(page, 'banana');
  await tapObj(page, 'monkey');
  await waitFor(page, () => window.__clue.status().flags.monkeyFed, null, 'the monkey takes the banana');
  s = await settle(page);
  expect(s.bag).toEqual({});
  await tapObj(page, 'card');
  await waitFor(page, () => window.__clue.status().bubble, null, 'the card is shown full size');
  s = await settle(page);
  expect(s.notebook).toEqual(expect.arrayContaining(['song-a', 'song-b']));
}

async function openBells(page) {
  await tapObj(page, 'bells');
  await closeupOpens(page, 'bells');
}

async function step4_song(page) {
  await goTo(page, 'zoo-square');
  await openBells(page);
  for (const n of SONG) await tapUi(page, `bell-${n}`);
  await waitFor(page, () => window.__clue.status().rescued.includes('kiki'), null, 'Kiki is rescued');
  await settle(page);
  expect(await badgeOn(page, 'kiki')).toBe('1');
}

async function step5_farm(page) {
  await goTo(page, 'little-farm');
  await expect(page.locator('#stage [data-obj="brush"]')).toBeHidden();
  for (const n of [1, 2, 3]) await tapObj(page, `door-${n}`);
  await tapObj(page, 'brush');
  const s = await settle(page);
  expect(s.bag).toEqual({ brush: 1 });
}

async function step6_doctor(page) {
  await goTo(page, 'animal-doctor');
  await tapObj(page, 'dee');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Dee speaks');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('I am Dee');
  await settle(page);
  await tapObj(page, 'soap');
  await tapObj(page, 'soap');
  let s = await settle(page);
  expect(s.flags.slips).toBe(2);
  expect(s.bag.soap).toBeUndefined();
  await tapObj(page, 'soap');
  s = await settle(page);
  expect(s.bag).toEqual({ brush: 1, soap: 1 });
}

async function openBath(page) {
  await tapObj(page, 'peanut');
  await closeupOpens(page, 'bath');
}

async function bathStep(page, tool) {
  await tapUi(page, 'tool-' + tool);
  for (let i = 0; i < 3; i++) await tapUi(page, 'peanut');
}

async function step7_bath(page) {
  await goTo(page, 'elephant-splash');
  await openBath(page);
  let s = await settle(page);
  expect(s.bag).toEqual({});                                   // soap and brush went onto the shelf
  expect(s.puzzles.bath).toMatchObject({ soap: true, brush: true, stage: 0 });
  await bathStep(page, 'hose');
  await bathStep(page, 'soap');
  await bathStep(page, 'brush');
  s = await settle(page);
  expect(s.puzzles.bath.stage).toBe(3);
  await bathStep(page, 'hose');
  await waitFor(page, () => window.__clue.status().rescued.includes('peanut'), null, 'Peanut is rescued');
  await settle(page);
  expect(await badgeOn(page, 'peanut')).toBe('1');
}

async function step8_train(page) {
  await goTo(page, 'train-stop');
  await tapObj(page, 'gus');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Gus speaks');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('mixed up');
  await settle(page);
  await expect(page.locator('#stage [data-obj="plank"]')).toBeHidden();
  await tapObj(page, 'car-3');                                  // out of order: nothing happens
  let s = await settle(page);
  expect(s.flags.cars).toBeFalsy();
  for (const n of [1, 2, 3]) await tapObj(page, `car-${n}`);
  await waitFor(page, () => window.__clue.status().flags.trainDone, null, 'the train is whole');
  await expect(page.locator('#ui-svg [data-bubble="say"]')).toContainText('All aboard!');
  await settle(page);
  await tapObj(page, 'plank');
  s = await settle(page);
  expect(s.bag).toEqual({ plank: 1 });
}

async function step9_snacks(page) {
  await goTo(page, 'snack-shack');
  await expect(page.locator('#stage [data-obj="popcorn"]')).toBeHidden();
  for (let i = 0; i < 3; i++) await tapObj(page, 'handle');
  await tapObj(page, 'popcorn');
  const s = await settle(page);
  expect(s.bag).toEqual({ plank: 1, popcorn: 1 });
}

/** One hop: tap a square next to Bao and wait until he is on it. */
async function hop(page, sq) {
  await tapUi(page, 'maze-' + sq);
  await waitFor(page, at => { const m = window.__clue.status().puzzles.maze; return `${m.c}-${m.r}` === at; }, sq, `Bao hops to ${sq}`);
  await page.waitForTimeout(260);                               // the hop finishes
}

async function openMaze(page) {
  await tapObj(page, 'maze');
  await closeupOpens(page, 'maze');
}

async function step10_maze(page) {
  await goTo(page, 'panda-garden');
  await openMaze(page);
  await tapUi(page, 'maze-4-2');                                // lay the plank on the puddle
  await tapUi(page, 'maze-5-4');                                // popcorn for the peacock
  let s = await settle(page);
  expect(s.puzzles.maze).toMatchObject({ plank: true, fed: true, c: 2, r: 2 });
  expect(s.bag).toEqual({});
  for (const sq of WALK) await hop(page, sq);
  await waitFor(page, () => window.__clue.status().rescued.includes('bao'), null, 'Bao is rescued');
}

async function ending(page) {
  await waitFor(page, () => window.__clue.screen === 'ending', null, 'the ending plays');
  const s = await status(page);
  expect(s.ended).toBe(true);
  expect(s.rescued.sort()).toEqual(['bao', 'kiki', 'peanut']);
  expect(s.room).toBe('zoo-square');                            // the scene cuts to Zoo Square
  for (const id of ['kiki', 'peanut', 'bao']) expect(await badgeOn(page, id)).toBe('1');
  await expect(page.locator('#ui-svg [data-screen="ending"]')).toContainText('Case closed! Everyone is home.');
  await expect(page.locator('#ui-svg [data-ui="play-again"]')).toHaveCount(1);
  await expect(page.locator('#dark-svg')).toBeHidden();         // a daytime level: never dark

  await tapUi(page, 'caption-close');
  await waitFor(page, () => window.__clue.screen === null, null, 'the caption closes');
  await goTo(page, 'panda-garden');
  await tapUi(page, 'pip');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Pip speaks');
  await expect(page.locator('#ui-svg [data-bubble="hint"]')).toContainText('All done here! Try the map.');
  await settle(page);
}

async function walkthrough(page) {
  await step1_zooSquare(page);
  await step2_giraffeLookout(page);
  await step3_monkeyIsland(page);
  await step4_song(page);
  await step5_farm(page);
  await step6_doctor(page);
  await step7_bath(page);
  await step8_train(page);
  await step9_snacks(page);
  await step10_maze(page);
  await ending(page);
}

test.describe('zoo play-through', () => {
  for (const sound of ['on', 'off']) {
    test(`title screen to ending, sound ${sound}`, async ({ page }) => {
      const errors = watchErrors(page);
      await newGame(page, ZOO);
      await expect(page.locator('#dark-svg')).toBeHidden();
      if (sound === 'off') {
        await settle(page);
        await soundOff(page);
        // Zara's lines were already tapped through; step 1 expects them, so start again with sound off.
        await page.reload();
        await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
        await tapUi(page, 'new-game');
        await passIntro(page);
        await waitFor(page, () => window.__clue.status().room === 'zoo-square' && window.__clue.screen === null, null, 'the game starts again');
        expect((await status(page)).settings).toEqual({ music: false, sounds: false });
      }
      const audio = await page.evaluate(() => { window.__clue.sfx.note(2); return window.__clue.audio.info(); });
      if (sound === 'on') {
        if (audio.available) { expect(audio.state).toBe('running'); expect(audio.effects).toContain('note2'); expect(audio.wind).toBeGreaterThan(0); }
      } else {
        expect(audio.effects).toEqual([]);
      }
      await walkthrough(page);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('zoo: nothing advances on a wrong answer', () => {
  test('a wrong song does not bring Kiki down', async ({ page }) => {
    const errors = watchErrors(page);
    await newGame(page, ZOO);
    await settle(page);
    await openBells(page);
    for (const n of [...SONG].reverse()) await tapUi(page, `bell-${n}`);   // the right bells, backwards
    await page.waitForTimeout(1300);
    const s = await settle(page);
    expect(s.puzzles.song).toEqual([]);                  // the row clears
    expect(s.rescued).toEqual([]);
    expect(s.closeup).toBe('bells');                     // still open, nothing lost
    expect(await badgeOn(page, 'kiki')).toBe('0');
    expect(errors).toEqual([]);
  });

  test('the wrong bath tool does nothing, and a missing tool cannot be picked', async ({ page }) => {
    const errors = watchErrors(page);
    await newGame(page, ZOO);
    await settle(page);
    await goTo(page, 'little-farm');
    for (const n of [1, 2, 3]) await tapObj(page, `door-${n}`);
    await tapObj(page, 'brush');
    await goTo(page, 'elephant-splash');
    await openBath(page);
    await tapUi(page, 'tool-soap');                      // no soap yet
    let s = await settle(page);
    expect(s.puzzles.bath).toMatchObject({ soap: false, brush: true, tool: null, stage: 0, taps: 0 });
    await bathStep(page, 'brush');                       // brush on dry mud
    s = await settle(page);
    expect(s.puzzles.bath).toMatchObject({ stage: 0, taps: 0 });
    await bathStep(page, 'hose');                        // water first is right
    s = await settle(page);
    expect(s.puzzles.bath).toMatchObject({ stage: 1, taps: 0 });
    await bathStep(page, 'brush');                       // but then the brush is still too early
    s = await settle(page);
    expect(s.puzzles.bath).toMatchObject({ stage: 1, taps: 0 });
    expect(s.rescued).toEqual([]);
    expect(s.closeup).toBe('bath');
    expect(errors).toEqual([]);
  });

  test('Bao cannot cross the puddle or pass the peacock without help', async ({ page }) => {
    const errors = watchErrors(page);
    await newGame(page, ZOO);
    await settle(page);
    await goTo(page, 'panda-garden');
    await openMaze(page);
    await hop(page, '3-2');
    await tapUi(page, 'maze-4-2');                       // the puddle, with no plank
    await page.waitForTimeout(300);
    await tapUi(page, 'maze-5-4');                       // the peacock, with no popcorn
    await page.waitForTimeout(300);
    await tapUi(page, 'maze-0-0');                       // a square that is not next to Bao
    const s = await settle(page);
    expect(s.puzzles.maze).toEqual({ c: 3, r: 2, plank: false, fed: false });
    expect(s.rescued).toEqual([]);
    expect(errors).toEqual([]);
  });
});

test('zoo: Pip nudges first, then gives the clear instruction', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page, ZOO);
  await settle(page);
  await goTo(page, 'snack-shack');
  await tapUi(page, 'pip');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Pip gives a nudge');
  await expect(page.locator('#ui-svg [data-bubble="hint"]')).toContainText('Pop makes popcorn.');
  await settle(page);
  await tapUi(page, 'pip');
  await waitFor(page, () => window.__clue.status().bubble, null, 'Pip gives the clear hint');
  await expect(page.locator('#ui-svg [data-bubble="hint"]')).toContainText('Tap the handle 3 times.');
  await expect(page.locator('#ui-svg [data-sparkle]')).toHaveCount(1);
  await settle(page);
  expect(errors).toEqual([]);
});

test('zoo: animal stickers go into the Notebook', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page, ZOO);
  await settle(page);
  await tapObj(page, 'flamingo');
  await waitFor(page, () => window.__clue.status().bubble, null, 'the flamingo sticker pops up');
  await expect(page.locator('#ui-svg [data-bubble="sticker"]')).toContainText('Flamingo');
  let s = await settle(page);
  expect(s.notebook).toEqual(['sticker-flamingo']);
  await tapObj(page, 'flamingo');                        // a second tap is just for fun
  s = await settle(page);
  expect(s.notebook).toEqual(['sticker-flamingo']);
  await tapUi(page, 'notebook');
  await waitFor(page, () => window.__clue.overlay === 'notebook', null, 'the Notebook opens');
  await expect(page.locator('#ui-svg [data-ui="note-sticker-flamingo"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('zoo: reloading mid-game restores progress', async ({ page }) => {
  const errors = watchErrors(page);
  await newGame(page, ZOO);
  await step1_zooSquare(page);
  await step2_giraffeLookout(page);
  await goTo(page, 'snack-shack');
  await tapObj(page, 'handle');
  await tapObj(page, 'handle');
  await goTo(page, 'zoo-square');
  await openBells(page);
  await tapUi(page, 'bell-2');
  await tapUi(page, 'bell-1');
  const before = await settle(page);

  await page.reload();
  await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
  await expect(page.locator('#ui-svg [data-ui="play"]')).toHaveCount(0);
  await tapUi(page, 'continue');
  await waitFor(page, () => window.__clue.status().room === 'zoo-square' && window.__clue.screen === null, null, 'the saved game continues');
  const after = await settle(page);
  expect(after.notebook).toEqual(before.notebook);
  expect(after.flags).toEqual(before.flags);
  expect(after.puzzles).toEqual(before.puzzles);
  expect(after.puzzles.song).toEqual([2, 1]);
  expect(after.bubble).toBe(false);                      // Zara does not repeat her opening lines
  expect(errors).toEqual([]);
});

test('the level picker switches level, and each level keeps its own saved game', async ({ page }) => {
  const errors = watchErrors(page);
  // start a zoo game, so the zoo has a save
  await newGame(page, ZOO);
  await settle(page);
  // the plain address remembers the level last chosen... which is none yet: level 1 shows, with no save
  await page.goto(levelUrl(null));
  await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
  expect(await page.evaluate(() => window.__clue.level.id)).toBe('bubble-bay');
  await expect(page.locator('#ui-svg [data-ui="level-bubble-bay"]')).toHaveAttribute('data-current', '1');
  await expect(page.locator('#ui-svg [data-ui="level-sunny-zoo"]')).toHaveAttribute('data-current', '0');
  await expect(page.locator('#ui-svg [data-ui="play"]')).toHaveCount(1);          // Bubble Bay has no save

  // tap the zoo card: the zoo loads, with its saved game
  await tapUi(page, 'level-sunny-zoo');
  await waitFor(page, () => window.__clue && window.__clue.level.id === 'sunny-zoo' && window.__clue.screen === 'title', null, 'the zoo title shows');
  await expect(page.locator('#ui-svg [data-ui="continue"]')).toHaveCount(1);
  await expect(page.locator('#ui-svg [data-screen="title"]')).toContainText('Windy Day at Sunny Hill Zoo');

  // the choice is remembered when the plain address is opened again
  await page.goto(levelUrl(null));
  await waitFor(page, () => window.__clue && window.__clue.screen === 'title', null, 'the title screen shows');
  expect(await page.evaluate(() => window.__clue.level.id)).toBe('sunny-zoo');

  // and back to Bubble Bay
  await tapUi(page, 'level-bubble-bay');
  await waitFor(page, () => window.__clue && window.__clue.level.id === 'bubble-bay' && window.__clue.screen === 'title', null, 'the Bubble Bay title shows');
  await expect(page.locator('#ui-svg [data-screen="title"]')).toContainText('Lights Out at Bubble Bay');
  await expect(page.locator('#ui-svg [data-ui="play"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
