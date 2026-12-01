// Sunny Hollow — mouse and keyboard: clicking plots, shop, tools and
// buttons; keys 1-4 pick seeds, 5 the can, 6 the harvest hands, Space
// ends the day. Coordinates are scaled from the page to the 1280x720 canvas.
import { TOOLS } from './config.js';
import { plotRects } from './render.js';

/** Attach input to the canvas; `actions` is the set of game verbs from main.js. */
export function attachInput(canvas, actions) {
  const mouse = { x: 0, y: 0, inside: false };
  const rects = plotRects().rects;

  function toCanvas(event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * 1280,
      y: ((event.clientY - r.top) / r.height) * 720,
    };
  }

  function hit(box, x, y) {
    return box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    actions.hover(plotAt(p.x, p.y));
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    actions.hover(null);
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    actions.click(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') {
      event.preventDefault();
      actions.endDay();
      return;
    }
    if (key === 'm') { actions.toggleMute(); return; }
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) actions.selectTool(tool);
  });

  return mouse;
}

/** Which plot (if any) sits under canvas point (x, y). */
export function plotAt(x, y) {
  for (const r of plotRects().rects) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return { bed: r.bed, plot: r.plot };
    }
  }
  return null;
}

/** Which clickable UI box (if any) sits under canvas point (x, y). */
export function uiAt(ui, x, y) {
  const hitBox = (box) => box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
  if (hitBox(ui.endDayButton)) return { kind: 'end-day' };
  if (hitBox(ui.sellButton)) return { kind: 'sell' };
  for (const b of ui.shopButtons || []) if (hitBox(b)) return { kind: 'shop', crop: b.crop };
  for (const b of ui.toolButtons || []) if (hitBox(b)) return { kind: 'tool', toolKind: b.kind };
  return null;
}
