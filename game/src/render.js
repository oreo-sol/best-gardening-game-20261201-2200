// Sunny Hollow — everything the player sees, drawn on one canvas:
// the top bar (coins, XP, day and weather), the season calendar strip,
// the seed shop and basket in the side panel, and the four garden beds
// with their crops, soil moisture and the watering can in hand.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, BEDS, PLOTS_PER_BED, CROPS, SEASONS,
  DAYS_PER_SEASON, PALETTE,
} from './config.js';
import { seasonOf as seasonOfDay } from './state.js';
import { drawPlant } from './crops.js';

export const LAYOUT = {
  topBar: 56,
  calendar: 32,
  panel: 232,
  gardenX: 244,
  gardenY: 96,
  bedGap: 12,
  plotGap: 10,
};

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SUMMARY = 'summary';

/** Plot rectangles, computed once per frame from the layout. */
export function plotRects() {
  const { gardenX, gardenY, bedGap, plotGap } = LAYOUT;
  const gardenW = CANVAS_WIDTH - gardenX - 12;
  const bedH = (CANVAS_HEIGHT - gardenY - 12 - (BEDS - 1) * bedGap) / BEDS;
  const plotW = (gardenW - 16 - (PLOTS_PER_BED - 1) * plotGap) / PLOTS_PER_BED;
  const plotH = bedH - 30;
  const rects = [];
  for (let b = 0; b < BEDS; b += 1) {
    const bedY = gardenY + b * (bedH + bedGap);
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      rects.push({
        bed: b,
        plot: p,
        x: gardenX + 8 + p * (plotW + plotGap),
        y: bedY + 22,
        w: plotW,
        h: plotH,
      });
    }
  }
  return { rects, bedH };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

/** The whole frame: sky, bars, panel, beds, overlays, cursor tool. */
export function drawScene(ctx, world, ui) {
  const season = SEASONS[seasonOfDay(world.day)];
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSun(ctx, world);
  drawTopBar(ctx, world, ui);
  drawCalendar(ctx, world);
  drawSidePanel(ctx, world, ui);
  drawBeds(ctx, world, ui);
  drawMessage(ctx, world);
  if (world.summary && ui.screen === SCREEN_SUMMARY) drawSeasonSummary(ctx, world);
  if (ui.mouse.inside && ui.tool.kind === 'water') drawWateringCan(ctx, ui.mouse.x, ui.mouse.y, 1);
  if (ui.mouse.inside && ui.tool.kind === 'harvest') drawHarvestHands(ctx, ui.mouse.x, ui.mouse.y);
}

function drawSun(ctx, world) {
  const x = 1180;
  const y = 30;
  ctx.save();
  ctx.fillStyle = world.weather === 'rainy' ? '#9db8c9' : '#ffd94d';
  ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
  if (world.weather === 'rainy') {
    ctx.fillStyle = '#b9cdd9';
    ctx.beginPath(); ctx.arc(x - 22, y + 8, 14, 0, Math.PI * 2); ctx.arc(x + 8, y + 10, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6fa8d8'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(x + i * 12 - 14, y + 26); ctx.lineTo(x + i * 12 - 18, y + 36); ctx.stroke();
    }
  } else {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26);
      ctx.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTopBar(ctx, world, ui) {
  const { topBar } = LAYOUT;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, CANVAS_WIDTH, topBar);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, topBar - 2, CANVAS_WIDTH, 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunny Hollow', 16, topBar / 2 + 1);
  // Coins and level.
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#8a6d00';
  ctx.fillText(`🪙 ${world.coins}`, 250, topBar / 2 + 1);
  const level = ui.level;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`Level ${level}`, 360, topBar / 2 + 1);
  // XP bar.
  const xpNext = ui.xpNext;
  ctx.fillStyle = '#e3d5b8';
  roundRect(ctx, 450, topBar / 2 - 7, 150, 14, 7); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  const frac = xpNext > 0 ? Math.min(1, (world.xp - ui.xpBase) / (xpNext - ui.xpBase)) : 1;
  roundRect(ctx, 450, topBar / 2 - 7, 150 * frac, 14, 7); ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${world.xp} XP`, 606, topBar / 2 + 1);
  // Day and weather.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Day ${world.day}  •  ${world.weather === 'rainy' ? '🌧 Rainy' : '☀️ Sunny'}`, 1040, topBar / 2 + 1);
  ctx.textAlign = 'left';
  // End Day button.
  ui.endDayButton = { x: CANVAS_WIDTH - 236, y: 8, w: 120, h: 40 };
  ctx.fillStyle = '#4c9a3f';
  roundRect(ctx, ui.endDayButton.x, ui.endDayButton.y, 120, 40, 10); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Day ⏎', ui.endDayButton.x + 60, 29);
  ctx.textAlign = 'left';
}

/** The season calendar: 24 day cells in four season bands, today marked. */
function drawCalendar(ctx, world) {
  const { topBar, calendar } = LAYOUT;
  const y = topBar;
  const x0 = 16;
  const w = CANVAS_WIDTH - 32;
  const bandW = w / SEASONS.length;
  const labelW = 62;
  const cellW = (bandW - labelW) / DAYS_PER_SEASON;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textBaseline = 'middle';
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    const sx = x0 + s * bandW;
    ctx.fillStyle = season.color;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(sx, y + 4, bandW - 2, calendar - 8);
    ctx.globalAlpha = 1;
    ctx.fillStyle = season.accent;
    ctx.textAlign = 'left';
    ctx.fillText(season.name, sx + 5, y + calendar / 2);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const cx = sx + labelW + d * cellW;
      ctx.strokeStyle = 'rgba(58,44,28,0.35)';
      ctx.strokeRect(cx + 0.5, y + 4.5, cellW - 1, calendar - 9);
      if (day === world.day) {
        ctx.fillStyle = '#3a2c1c';
        ctx.beginPath();
        ctx.arc(cx + cellW / 2, y + calendar / 2, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText(String(day), cx + cellW / 2, y + calendar / 2 + 0.5);
        ctx.font = 'bold 13px Georgia, serif';
      }
    }
  }
  ctx.textAlign = 'left';
}

/** Side panel: seed shop, tools, harvest basket, achievements. */
function drawSidePanel(ctx, world, ui) {
  const { topBar, calendar, panel } = LAYOUT;
  const y0 = topBar + calendar;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, y0, panel, CANVAS_HEIGHT - y0);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(panel - 2, y0, 2, CANVAS_HEIGHT - y0);
  let y = y0 + 6;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Seed Shop', 14, y + 10);
  y += 26;
  ui.shopButtons = [];
  const seasonNow = seasonOfDay(world.day);
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const favoured = crop.season === seasonNow;
    ctx.fillStyle = '#fffdf6';
    roundRect(ctx, 10, y, panel - 20, 54, 8); ctx.fill();
    ctx.strokeStyle = favoured ? '#c98a04' : PALETTE.panelEdge;
    ctx.lineWidth = favoured ? 2 : 1;
    roundRect(ctx, 10, y, panel - 20, 54, 8); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(27, y + 16, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(crop.name, 42, y + 12);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`${crop.growDays}d  •  ${crop.seedCost}🪙  •  sells ${crop.sellPrice}${favoured ? ' ×2 ★' : ''}`, 42, y + 29);
    ctx.fillStyle = '#8a6d00';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`Seeds: ${world.seeds[i]}  [${crop.key}]`, 42, y + 45);
    ui.shopButtons.push({ x: 10, y, w: panel - 20, h: 54, crop: i });
    y += 60;
  }
  // Tools row.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🧰 Tools', 14, y + 11);
  y += 26;
  ui.toolButtons = [];
  const tools = [
    { label: '💧 Can [5]', kind: 'water' },
    { label: '👐 Harvest [6]', kind: 'harvest' },
  ];
  for (const t of tools) {
    const active = ui.tool.kind === t.kind;
    ctx.fillStyle = active ? '#cfe8b8' : '#fffdf6';
    roundRect(ctx, 10, y, panel - 20, 26, 8); ctx.fill();
    ctx.strokeStyle = active ? '#4c9a3f' : PALETTE.panelEdge;
    ctx.lineWidth = active ? 2 : 1;
    roundRect(ctx, 10, y, panel - 20, 26, 8); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(t.label, 20, y + 14);
    ui.toolButtons.push({ x: 10, y, w: panel - 20, h: 26, kind: t.kind });
    y += 32;
  }
  // Harvest basket.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🧺 Harvest Basket', 14, y + 11);
  y += 26;
  ctx.font = '13px Georgia, serif';
  for (let i = 0; i < CROPS.length; i += 1) {
    ctx.fillStyle = CROPS[i].fruit;
    ctx.beginPath(); ctx.arc(22, y + 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`${CROPS[i].name}: ${world.basket[i]}`, 34, y + 9);
    y += 18;
  }
  const value = ui.basketValue;
  ctx.fillStyle = '#8a6d00';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`Basket value: ${value} 🪙`, 14, y + 10);
  y += 28;
  ui.sellButton = { x: 10, y, w: panel - 20, h: 30 };
  ctx.fillStyle = value > 0 ? '#c98a04' : '#b9ab8d';
  roundRect(ctx, ui.sellButton.x, y, panel - 20, 30, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell harvest', panel / 2, y + 16);
  ctx.textAlign = 'left';
  y += 42;
  // Achievements.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🏅 Achievements', 14, y + 11);
  y += 26;
  ctx.font = '12px Georgia, serif';
  for (const a of world.achievements) {
    ctx.fillStyle = a.earned ? '#4c9a3f' : PALETTE.muted;
    ctx.fillText(`${a.earned ? '★' : '☆'} ${a.name}`, 14, y + 7);
    y += 16;
  }
}

/** The four beds and their plots, with crops, moisture and ripe glow. */
function drawBeds(ctx, world, ui) {
  const { rects, bedH } = plotRects();
  const { gardenX, gardenY } = LAYOUT;
  const gardenW = CANVAS_WIDTH - gardenX - 12;
  const bedNames = ['Sunny Bed', 'Shady Bed', 'Herb Bed', 'Berry Bed'];
  for (let b = 0; b < BEDS; b += 1) {
    const bedY = gardenY + b * (bedH + LAYOUT.bedGap);
    ctx.fillStyle = '#a8c98a';
    roundRect(ctx, gardenX, bedY, gardenW, bedH, 12); ctx.fill();
    ctx.fillStyle = PALETTE.bedEdge;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`🪴 ${bedNames[b]}`, gardenX + 12, bedY + 16);
    ctx.fillStyle = '#5d4128';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    const ripe = world.beds[b].filter((p) => p.ripe).length;
    const planted = world.beds[b].filter((p) => p.crop >= 0).length;
    ctx.fillText(`${planted} planted • ${ripe} ripe`, gardenX + gardenW - 12, bedY + 16);
    ctx.textAlign = 'left';
  }
  for (const r of rects) {
    const plot = world.beds[r.bed][r.plot];
    const wet = plot.moisture / 100;
    ctx.fillStyle = lerpColor(PALETTE.soilDry, PALETTE.soilWet, wet);
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 2; i += 1) {
      ctx.beginPath(); ctx.moveTo(r.x + 6, r.y + (r.h / 3) * i); ctx.lineTo(r.x + r.w - 6, r.y + (r.h / 3) * i); ctx.stroke();
    }
    // Hover highlight.
    if (ui.hover && ui.hover.bed === r.bed && ui.hover.plot === r.plot) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
      ctx.lineWidth = 1;
    }
    // Moisture droplet.
    if (plot.moisture > 55) {
      ctx.fillStyle = '#7fb3d5';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('💧', r.x + 4, r.y + 16);
    }
    if (plot.crop >= 0) {
      const stage = ui.stageOf(plot);
      if (plot.ripe) {
        ctx.fillStyle = 'rgba(242,183,5,0.28)';
        roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
      }
      drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 22, Math.min(r.w, r.h) * 0.42);
      if (plot.ripe) {
        ctx.fillStyle = '#f2b705';
        roundRect(ctx, r.x + r.w - 52, r.y + 5, 46, 18, 9); ctx.fill();
        ctx.fillStyle = '#3a2c1c';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('✓ RIPE', r.x + r.w - 29, r.y + 17);
        ctx.textAlign = 'left';
      }
      ctx.fillStyle = '#3a2c1c';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(CROPS[plot.crop].name, r.x + r.w / 2, r.y + r.h - 4);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(58,44,28,0.55)';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty plot', r.x + r.w / 2, r.y + r.h / 2 + 4);
      ctx.textAlign = 'left';
    }
  }
  // Rain streaks over the garden when it rains.
  if (world.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(111,168,216,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const x = LAYOUT.gardenX + ((i * 47 + (ui.time * 60) % 47) % (CANVAS_WIDTH - LAYOUT.gardenX));
      const y = LAYOUT.gardenY + ((i * 89 + (ui.time * 220) % 89) % (CANVAS_HEIGHT - LAYOUT.gardenY - 20));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke();
    }
  }
}

function drawMessage(ctx, world) {
  if (!world.message) return;
  ctx.save();
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(world.message).width + 28;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = CANVAS_HEIGHT - 44;
  ctx.fillStyle = 'rgba(58,44,28,0.88)';
  roundRect(ctx, x, y, w, 32, 16); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.fillText(world.message, CANVAS_WIDTH / 2, y + 17);
  ctx.restore();
}

/** End-of-season summary panel, drawn over the garden. */
function drawSeasonSummary(ctx, world) {
  const s = world.summary;
  if (!s) return;
  ctx.save();
  ctx.fillStyle = 'rgba(58,44,28,0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const w = 560;
  const h = 300;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = (CANVAS_HEIGHT - h) / 2;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${s.season} ends!`, CANVAS_WIDTH / 2, y + 52);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`You harvested ${s.harvested} crops in ${s.season}.`, CANVAS_WIDTH / 2, y + 96);
  ctx.fillText(`Coins in purse: ${s.coins} 🪙`, CANVAS_WIDTH / 2, y + 128);
  ctx.fillStyle = '#4c9a3f';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Next season loves: ${s.favouredNext}`, CANVAS_WIDTH / 2, y + 172);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Plant what the new season rewards —', CANVAS_WIDTH / 2, y + 214);
  ctx.fillText('it pays double. Press Space for a new day.', CANVAS_WIDTH / 2, y + 240);
  ctx.restore();
}

/** The watering can, drawn in the player's hand at the cursor. */
function drawWateringCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5b8fb0';
  ctx.fillRect(-14, -18, 28, 10);
  ctx.strokeStyle = '#5b8fb0';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-30, 6); ctx.stroke();
  ctx.fillStyle = '#9fc8e0';
  ctx.beginPath(); ctx.arc(-32, 8, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5b8fb0';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(12, -8, 10, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.fillStyle = '#bfe3f5';
  for (const [dx, dy] of [[-38, 16], [-30, 22], [-36, 28]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Two hands, drawn at the cursor when the harvest tool is chosen. */
function drawHarvestHands(ctx, x, y) {
  ctx.save();
  ctx.font = '26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('👐', x, y + 8);
  ctx.restore();
}
