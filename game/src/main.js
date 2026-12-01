// Sunny Hollow — the game loop: owns the world, the selected tool and the
// screen, wires input verbs to state rules, and draws every frame.
// Open game/index.html in a browser; ?shot=start|mid|harvest|season stages
// a screenshot scene, ?seed=N fixes the weather dice.
import { TOOLS, LEVELS } from './config.js';
import { createWorld, plantPlot, waterPlot, waterBed, harvestPlot, endDay, buySeed, sellBasket, startDay, levelFor, basketValue, stageOf } from './state.js';
import { drawScene, SCREEN_PLAY, SCREEN_SUMMARY, plotRects } from './render.js';
import { attachInput, plotAt, uiAt } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 720;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const shotName = params.get('shot');
const audio = createAudio();

const world = createWorld(seed);
let screen = SCREEN_PLAY;
let tool = TOOLS.find((t) => t.id === 'can');
let hover = null;
let time = 0;
let lastFrame = performance.now();

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  tool = TOOLS.find((t) => t.kind === 'water') || tool;
  if (staged.tool === 'hands') tool = TOOLS.find((t) => t.kind === 'harvest');
} else {
  startDay(world);
}
/** Level and XP progress for the top bar. */
function levelInfo() {
  const level = levelFor(world.xp);
  const base = LEVELS[level - 1] ?? 0;
  const next = LEVELS[level] ?? world.xp;
  return { level, xpBase: base, xpNext: next };
}

function selectTool(next) {
  tool = next;
  audio.unlock();
  audio.click();
  if (next.kind === 'seed') {
    world.message = `${next.label} selected — click an empty plot to plant.`;
  } else if (next.kind === 'water') {
    world.message = 'Watering can in hand — click a plot to water it.';
  } else {
    world.message = 'Harvest hands ready — click a ripe crop to gather it.';
  }
  world.messageAge = 0;
}

function clickPlot(bed, plotIndex) {
  audio.unlock();
  const plot = world.beds[bed][plotIndex];
  if (plot.ripe) {
    if (harvestPlot(world, bed, plotIndex)) audio.harvest();
    return;
  }
  if (tool.kind === 'seed') {
    if (plantPlot(world, bed, plotIndex, tool.crop)) audio.plant();
  } else if (tool.kind === 'water') {
    if (world.unlocked.includes('sprinkler') && plot.crop < 0) {
      waterBed(world, bed);
    } else {
      waterPlot(world, bed, plotIndex);
    }
    audio.water();
  } else if (tool.kind === 'harvest') {
    if (plot.crop >= 0 && !plot.ripe) {
      world.message = 'Not ripe yet — give it another day or two.';
      world.messageAge = 0;
    }
  }
}

function clickAt(x, y) {
  audio.unlock();
  const ui = currentUi();
  const hit = uiAt(ui, x, y);
  if (hit) {
    if (hit.kind === 'end-day') { doEndDay(); return; }
    if (hit.kind === 'sell') { if (sellBasket(world)) audio.coin(); return; }
    if (hit.kind === 'shop') {
      const cropTool = TOOLS.find((t) => t.crop === hit.crop);
      if (buySeed(world, hit.crop)) { audio.coin(); selectTool(cropTool); }
      return;
    }
    if (hit.kind === 'tool') {
      selectTool(TOOLS.find((t) => t.kind === hit.toolKind));
      return;
    }
  }
  const plot = plotAt(x, y);
  if (plot) clickPlot(plot.bed, plot.plot);
}

function doEndDay() {
  audio.unlock();
  const before = levelFor(world.xp);
  const result = endDay(world);
  if (screen === SCREEN_SUMMARY) screen = SCREEN_PLAY;
  const after = levelFor(world.xp);
  if (after > before) audio.levelUp();
  else audio.endDay();
  // Show the season summary only on the morning the season just turned.
  if (world.summary && world.day === world.summary.day + 1) screen = SCREEN_SUMMARY;
  void result;
}

const mouse = attachInput(canvas, {
  hover: (h) => { hover = h; },
  click: clickAt,
  selectTool,
  endDay: doEndDay,
  toggleMute: () => {
    const muted = audio.toggleMute();
    world.message = muted ? 'Sound off (M to turn back on).' : 'Sound on.';
    world.messageAge = 0;
  },
});

// In a staged screenshot the cursor never moves, so park the hand over a
// bed: the watering can (or harvest hands) shows in hand on the cover.
if (shotName) {
  mouse.x = 1150;
  mouse.y = 620;
  mouse.inside = true;
}

/** The UI boxes the renderer drew this frame, for click hit-testing. */
let uiBoxes = {};
function currentUi() {
  return {
    ...uiBoxes,
    level: levelInfo().level,
    xpBase: levelInfo().xpBase,
    xpNext: levelInfo().xpNext,
    basketValue: basketValue(world),
    stageOf,
    tool,
    hover,
    mouse,
    time,
    screen,
  };
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  time += dt;
  world.messageAge += dt;
  if (world.messageAge > 6) world.message = '';
  const ui = currentUi();
  uiBoxes = {};
  drawScene(ctx, world, ui);
  // Keep the boxes the renderer just filled for the next click.
  uiBoxes = {
    endDayButton: ui.endDayButton,
    sellButton: ui.sellButton,
    shopButtons: ui.shopButtons,
    toolButtons: ui.toolButtons,
  };
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
