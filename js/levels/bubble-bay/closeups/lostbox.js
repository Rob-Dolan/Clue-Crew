// Close-up: Nan's red Lost Box. Lift the four things out, then take the pipe underneath.

import { el, clear, flash, wait, tween } from '../../../engine/svg.js';
import { INK } from '../../../engine/art/palette.js';
import { R, G, Ln, patch } from '../../../engine/art/kit.js';

// id, picture, where it lies in the box (x, y, turn in degrees, size)
// They are drawn in this order, so later ones lie on top. No thing's middle is under another.
export const THINGS = [
  ['mitten', 'mitten', 386, 487, 79, 2.65],
  ['teddy', 'teddy', 458, 430, -18, 2.4],
  ['hat', 'hat', 518, 510, 0, 2.4],
  ['umbrella', 'umbrella', 537, 470, 78, 2.7],
];
const SHELF_ORDER = ['mitten', 'teddy', 'umbrella', 'hat'];
const PIPE = { x: 530, y: 475, turn: -5 };
const SMALL = 1.2;     // size of a thing standing on the shelf
const OUTLINE = 4.5;   // outline weight inside the close-up

/** Give a scaled-up picture the close-up's outline weight instead of a scaled-up one. */
function thin(node, w) {
  node.querySelectorAll('*').forEach(n => {
    if (n.getAttribute('stroke') === INK && n.getAttribute('fill') !== 'none' && n.getAttribute('stroke-width') === '3') n.setAttribute('stroke-width', w);
  });
  return node;
}

/** The silver pipe, drawn large: the same shape and colours as the small picture in the bag. */
function bigPipe(g) {
  const o = { 'stroke-width': OUTLINE };
  R(g, -124, -38, 248, 76, '#c5cedb', o);
  patch(g, 'M-121,-29 h242 v17 h-242Z', '#eef3f9');
  patch(g, 'M-121,22 h242 v13.5 h-242Z', '#a9b5c8', 0.8);
  for (const x of [-151, 121]) {
    R(g, x, -50, 30, 100, '#96a3b6', { rx: 6, ...o });
    patch(g, `M${x + 3},-41 h24 v15 h-24Z`, '#b9c4d4');
  }
}

export function lostBox(game, g, panel) {
  const s = game.state;
  const px = panel.x, py = panel.y;
  const shelfY = py + 132;
  const slot = id => ({ x: px + 118 + SHELF_ORDER.indexOf(id) * 140, y: shelfY - (id === 'hat' ? 31 : 48) });

  // a wooden shelf above the box, for the things that have been lifted out
  Ln(g, `M${px + 96},${shelfY + 14} v22 M${px + 598},${shelfY + 14} v22`, INK, 12); Ln(g, `M${px + 96},${shelfY + 14} v22 M${px + 598},${shelfY + 14} v22`, '#a86e2a', 6);
  R(g, px + 50, shelfY, 594, 15, '#d99a48', { rx: 5, 'stroke-width': 4 });
  patch(g, `M${px + 54},${shelfY + 3} h586 v4 h-586Z`, '#f4c478');

  // the open red box, seen from above and in front
  R(g, px + 44, py + 166, 662, 372, '#c9342f', { rx: 22, 'stroke-width': 5 });
  patch(g, `M${px + 52},${py + 172} h646 v10 h-646Z`, '#e8625a', 0.9);
  R(g, px + 68, py + 188, 614, 290, '#7a1f2a', { rx: 12, 'stroke-width': 4 });
  patch(g, `M${px + 71},${py + 191} h608 v42 h-608Z`, '#5c1522', 0.85);
  patch(g, `M${px + 71},${py + 233} h20 v242 h-20Z M${px + 659},${py + 233} h20 v242 h-20Z`, '#69192a', 0.8);
  patch(g, `M${px + 52},${py + 484} h646 v8 h-646Z`, '#e8625a', 0.9);
  patch(g, `M${px + 52},${py + 520} h646 v14 h-646Z`, '#a3262b', 0.8);
  // label on the front of the box: a question mark and a mitten
  const tag = G(g, px + 375, py + 508);
  R(tag, -58, -25, 116, 50, '#fffdf2', { rx: 12, 'stroke-width': 4 });
  game.icon(tag, 'qmark', -26, 0, 0.5); game.icon(tag, 'mitten', 26, -1, 0.5);

  const dyn = el('g', null, g);
  const fx = el('g', null, g);        // things on their way up to the shelf
  const flying = new Set();
  let lifting = null;

  const lifted = id => !!s.flags['lost-' + id];
  const allLifted = () => THINGS.every(([id]) => lifted(id));
  const lying = (parent, icon, turn, big) => thin(game.icon(parent, icon, 0, 0, 1, { transform: `rotate(${turn}) scale(${big})` }), OUTLINE / big);

  /** The thing rises out of the box in an arc, turns upright and lands on the shelf. */
  function lift(id, icon, x, y, turn, big) {
    const to = slot(id);
    const f = el('g', null, G(fx, x, y));
    lying(f, icon, turn, big);
    flying.add(id);
    const k = SMALL / big, dx = to.x - x, dy = to.y - y;
    tween(f, [
      { transform: 'translate(0px,0px) rotate(0deg) scale(1)' },
      { transform: `translate(${dx * 0.45}px,${dy * 0.62 - 26}px) rotate(${-turn * 0.6}deg) scale(${(1 + k) / 2 + 0.08})`, offset: 0.55 },
      { transform: `translate(${dx}px,${dy}px) rotate(${-turn}deg) scale(${k})` },
    ], { duration: 520, easing: 'ease-in-out' }).then(() => {
      flying.delete(id);
      f.parentNode.remove();
      if (!dyn.isConnected) return;
      sync();
      flash(dyn.querySelector(`[data-lifted="${id}"]`)?.firstChild, 'pop', 300);
    });
  }

  function sync() {
    clear(dyn);
    if (!s.flags.straightTaken) {
      const p = G(dyn, PIPE.x, PIPE.y, 1, { 'data-ui': 'lost-pipe', 'data-ready': allLifted() ? '1' : '0' });
      const pin = el('g', null, p);
      bigPipe(el('g', { transform: `rotate(${PIPE.turn})` }, pin));
      game.tap(p, () => {
        if (!allLifted()) { game.sfx.bwomp(); flash(pin, 'wobble', 400); return; }
        game.run(async () => {
          s.flags.straightTaken = true;
          game.give('straight-pipe', { x: PIPE.x, y: PIPE.y });
          game.find({ x: PIPE.x, y: PIPE.y });
          await wait(900);
          game.closeCloseup();
        });
      });
    }
    // the jumble still lying in the box, covering all of the pipe but one end
    THINGS.forEach(([id, icon, x, y, turn, big]) => {
      if (lifted(id)) return;
      const t = G(dyn, x, y, 1, { 'data-ui': 'lost-' + id });
      lying(el('g', null, t), icon, turn, big);
      const b = t.getBBox();
      el('rect', { x: b.x + b.width / 2 - 34, y: b.y + b.height / 2 - 34, width: 68, height: 68, fill: 'transparent' }, t);
      game.tap(t, () => { game.sfx.fun('boing'); lifting = [id, icon, x, y, turn, big]; game.set('lost-' + id); });
    });
    if (lifting) { const l = lifting; lifting = null; lift(...l); }
    // things already lifted out stand on the shelf above the box
    THINGS.forEach(([id, icon]) => {
      if (!lifted(id) || flying.has(id)) return;
      const at = slot(id);
      thin(game.icon(el('g', null, G(dyn, at.x, at.y, 1, { 'data-lifted': id })), icon, 0, 0, SMALL), 3 / SMALL);
    });
  }

  return { sync };
}
