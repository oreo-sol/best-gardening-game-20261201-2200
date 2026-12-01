// Sunny Hollow — what each crop looks like at every stage of growth.
// Plants are drawn as simple vector shapes, one crop recognisable from
// another at sprout, leaf, flower and fruit: radish (red root + round
// leaves), carrot (orange root + feathery tops), star berry (purple star
// fruit on a vine), ember pumpkin (big orange round fruit on a broad leaf).
import { CROPS, STAGES } from './config.js';

/** Stage name for a plot's growth fraction, used by the render and the HUD. */
export function stageName(stage) {
  return STAGES[stage] ?? 'empty';
}

/** Draw one plant of `cropIndex` at growth `stage` (0-4), centred at (x, y). */
export function drawPlant(ctx, cropIndex, stage, x, y, size) {
  const crop = CROPS[cropIndex];
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (stage === 0) {
    // A seed: two tiny dots in the soil.
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath(); ctx.arc(-3, 0, 2.5, 0, Math.PI * 2); ctx.arc(3, 1, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  // Stem, taller as the plant grows.
  const stemH = s * (0.25 + stage * 0.16);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -stemH); ctx.stroke();
  // Leaves: sprout gets one pair, leaf stage two, flower and ripe three.
  const leafPairs = stage === 1 ? 1 : stage === 2 ? 2 : 3;
  ctx.fillStyle = crop.leaf;
  for (let i = 0; i < leafPairs; i += 1) {
    const ly = -stemH * (0.35 + i * 0.28);
    const lw = s * (0.16 + i * 0.03);
    leaf(ctx, -lw, ly, lw, -s * 0.10);
    leaf(ctx, lw, ly, -lw, -s * 0.10);
  }
  if (stage >= 3) {
    // Flower: five white petals around a gold centre.
    const fy = -stemH - s * 0.06;
    ctx.fillStyle = '#fff6d8';
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.11, fy + Math.sin(a) * s * 0.11, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2b705';
    ctx.beginPath(); ctx.arc(0, fy, s * 0.08, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 4) drawFruit(ctx, cropIndex, s);
  ctx.restore();
}

function leaf(ctx, x, y, dx, dy) {
  ctx.beginPath();
  ctx.ellipse(x + dx / 2, y + dy / 2, Math.abs(dx) * 0.9, Math.abs(dy) * 1.6 + 3, Math.atan2(dy, dx), 0, Math.PI * 2);
  ctx.fill();
}

/** The ripe fruit each crop is known by, drawn at the plant's base. */
function drawFruit(ctx, cropIndex, s) {
  const crop = CROPS[cropIndex];
  ctx.fillStyle = crop.fruit;
  if (cropIndex === 0) {
    // Dawn Radish: a round red root half-buried in the soil.
    ctx.beginPath(); ctx.arc(0, -s * 0.02, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-s * 0.07, -s * 0.08, s * 0.05, 0, Math.PI * 2); ctx.fill();
  } else if (cropIndex === 1) {
    // Honey Carrot: an orange triangle root poking out of the soil.
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.05); ctx.lineTo(s * 0.16, -s * 0.05); ctx.lineTo(0, s * 0.30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c96a10'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.08, s * 0.06); ctx.lineTo(s * 0.08, s * 0.06); ctx.stroke();
  } else if (cropIndex === 2) {
    // Star Berry: three purple star fruits on the vine.
    for (const [ox, oy, r] of [[-s * 0.16, -s * 0.10, s * 0.13], [s * 0.15, -s * 0.16, s * 0.13], [0, s * 0.02, s * 0.15]]) {
      star(ctx, ox, oy, r);
    }
    ctx.fillStyle = '#e9dcff';
    ctx.beginPath(); ctx.arc(-s * 0.16, -s * 0.14, s * 0.04, 0, Math.PI * 2); ctx.fill();
  } else {
    // Ember Pumpkin: one big round orange fruit with ribs.
    ctx.beginPath(); ctx.arc(0, -s * 0.02, s * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c85a10'; ctx.lineWidth = 2;
    for (const dx of [-0.12, 0, 0.12]) {
      ctx.beginPath(); ctx.ellipse(dx * s, -s * 0.02, s * 0.07, s * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.26); ctx.quadraticCurveTo(s * 0.06, -s * 0.36, s * 0.12, -s * 0.34); ctx.stroke();
  }
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
