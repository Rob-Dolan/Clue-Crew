// Small SVG and timing helpers shared by the whole engine.

export const NS = 'http://www.w3.org/2000/svg';
export const W = 1024;
export const H = 768;

/** Create an SVG element. `text` in attrs sets textContent; null/false attrs are skipped. */
export function el(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  if (attrs) {
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v);
    }
  }
  if (parent) parent.appendChild(n);
  return n;
}

export function clear(n) {
  while (n.firstChild) n.removeChild(n.firstChild);
}

export const wait = ms => new Promise(r => setTimeout(r, ms));

/** Web Animations tween that resolves when finished (or straight away if unsupported). */
export function tween(node, frames, opts = {}) {
  const o = { duration: 400, easing: 'ease-in-out', fill: 'forwards', ...opts };
  if (!node.animate) return wait(o.duration);
  try {
    const a = node.animate(frames, o);
    return a.finished.then(() => a, () => a);
  } catch {
    return wait(o.duration);
  }
}

/** Play a one-shot CSS animation class, then remove it. */
export function flash(node, cls, ms = 500) {
  if (!node) return wait(0);
  node.classList.remove(cls);
  void node.getBoundingClientRect();
  node.classList.add(cls);
  return wait(ms).then(() => node.classList.remove(cls));
}

let meas = null;
/** Width of a string in stage units, measured in the live document. */
export function textWidth(str, size, weight = 700) {
  if (!meas || !meas.isConnected) {
    const host = document.getElementById('ui-svg');
    if (host) meas = el('text', { x: -9999, y: -9999, class: 'txt', 'aria-hidden': 'true' }, host);
  }
  let w = 0;
  if (meas) {
    meas.setAttribute('font-size', size);
    meas.setAttribute('font-weight', weight);
    meas.textContent = str;
    try { w = meas.getComputedTextLength(); } catch { w = 0; }
  }
  return w > 0 ? w : str.length * size * 0.56;
}

export function wrapLines(str, size, maxW, weight = 700) {
  const out = [];
  for (const para of String(str).split('\n')) {
    let cur = '';
    for (const word of para.split(' ')) {
      const t = cur ? cur + ' ' + word : word;
      if (cur && textWidth(t, size, weight) > maxW) { out.push(cur); cur = word; } else cur = t;
    }
    out.push(cur);
  }
  return out;
}

/** One line of text. y is the baseline. */
export function label(parent, str, x, y, size, opts = {}) {
  return el('text', {
    x, y, 'font-size': size, 'text-anchor': opts.anchor || 'middle', fill: opts.fill || '#1b1740',
    'font-weight': opts.weight || 700, class: 'txt', text: str,
    stroke: opts.stroke, 'stroke-width': opts.strokeW, 'paint-order': opts.stroke ? 'stroke' : null, 'stroke-linejoin': opts.stroke ? 'round' : null,
  }, parent);
}

/** Bounding box of a node in stage units. */
export function stageBox(node) {
  const host = document.getElementById('stage').getBoundingClientRect();
  const r = node.getBoundingClientRect();
  const k = W / host.width;
  return { x: (r.left - host.left) * k, y: (r.top - host.top) * k, w: r.width * k, h: r.height * k };
}
