// Development tool: screenshot one room in a chosen state.
//
//   node tools/roomshot.mjs --root . --port 8140 --room shark-bay --name shark-dark
//        [--level sunny-zoo]        which level (default: level 1, Bubble Bay)
//        [--state '{"flags":{"ballRolled":true},"bag":{"fish":2},"notebook":["shadow-card"],"rescued":["tuck"],"ended":true}']
//        [--taps hammerhead,crab]   tap these room objects in order (bubbles are tapped through)
//        [--closeup lock]           open a close-up before the shot
//        [--celebrate]              ending scene mode (game.celebrating)
//        [--wait 800] [--size 1024x768] [--outdir shots]
//
// Writes <root>/<outdir>/<name>.png and prints the element count and any page errors.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) { const k = a.slice(2); const v = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true; args[k] = v; }
}
const root = resolve(args.root || '.');
const port = Number(args.port || 8140);
const [w, h] = String(args.size || '1024x768').split('x').map(Number);
const outdir = resolve(root, args.outdir || 'shots');
mkdirSync(outdir, { recursive: true });

const srv = spawn('node', [resolve(root, 'tools/serve.mjs'), String(port)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 700));
const browser = await chromium.launch();
try {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await page.goto(`http://localhost:${port}/index.html${args.level ? '?level=' + args.level : ''}`);
  await page.waitForFunction(() => window.__clue && window.__clue.screen === 'title', null, { timeout: 10000 });
  await page.evaluate(async ([room, extra, celebrate]) => {
    const g = window.__clue;
    const { newState } = await import('./js/engine/state.js');
    const s = newState(g.level);
    s.started = true;
    Object.assign(s.flags, { metMarina: true, metZara: true }, extra.flags || {});
    Object.assign(s.bag, extra.bag || {});
    if (extra.notebook) s.notebook.push(...extra.notebook);
    if (extra.rescued) s.rescued.push(...extra.rescued);
    if (extra.puzzles) for (const k in extra.puzzles) s.puzzles[k] = Array.isArray(extra.puzzles[k]) ? extra.puzzles[k] : { ...s.puzzles[k], ...extra.puzzles[k] };
    s.ended = !!extra.ended;
    g.state = s;
    g.celebrating = !!celebrate;
    g.layers.screens.replaceChildren(); g.screen = null; g.hud.show(true); g.hud.sync();
    await g.enterRoom(room, { wipe: false });
  }, [args.room || (args.level === 'sunny-zoo' ? 'zoo-square' : 'welcome-hall'), args.state ? JSON.parse(args.state) : {}, !!args.celebrate]);
  const pause = Number(args.wait || 800);
  const settle = async () => {
    for (let i = 0; i < 100; i++) {
      const st = await page.evaluate(() => { const s = window.__clue.status(); return { busy: s.busy, bubble: s.bubble }; });
      if (st.bubble) { await page.waitForTimeout(260); await page.mouse.click(w / 2, h / 2); }
      else if (st.busy) await page.waitForTimeout(60);
      else return;
    }
  };
  await settle();
  for (const id of String(args.taps || '').split(',').filter(Boolean)) {
    const p = await page.evaluate(sel => { const n = document.querySelector(sel); if (!n) return null; const r = n.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, `#stage [data-obj="${id}"]`);
    if (!p) { console.log('NOT ON SCREEN:', id); continue; }
    await page.mouse.click(p.x, p.y);
    await page.waitForTimeout(args.midshot ? 250 : 120);
    if (args.midshot) await page.screenshot({ path: resolve(outdir, `${args.name || 'room'}-${id}.png`) });
    await settle();
  }
  if (args.closeup) await page.evaluate(id => window.__clue.openCloseup(id), args.closeup);
  await page.waitForTimeout(pause);
  const out = resolve(outdir, `${args.name || 'room'}.png`);
  await page.screenshot({ path: out });
  const count = await page.evaluate(() => document.querySelectorAll('#depth *, #room-svg *').length);
  console.log('saved', out, '| room elements:', count);
} finally {
  await browser.close();
  srv.kill();
}
