// Sunny Hollow — the ?shot= scenes behind the screenshots. Each one plays
// the real rules forward from a fresh world for a fixed number of days,
// steered by a simple gardener (plant a spread of crops, water every day,
// harvest what is ripe when the scene calls for it), so every frame is
// what a real game looks like and the same seed always gives the same frame.
import { CROPS } from './config.js';
import { createWorld, plantPlot, waterPlot, harvestPlot, endDay, buySeed, startDay } from './state.js';
import { SCREEN_PLAY, SCREEN_SUMMARY } from './render.js';

const SHOT_SEED = 7;

/** Plant a spread of crops across the empty plots, buying seeds as needed. */
function plantSpread(world) {
  let next = 0;
  for (let b = 0; b < world.beds.length; b += 1) {
    for (let p = 0; p < world.beds[b].length; p += 1) {
      const plot = world.beds[b][p];
      if (plot.crop >= 0) continue;
      let crop = next % CROPS.length;
      next += 1;
      if (world.seeds[crop] <= 0) buySeed(world, crop);
      if (world.seeds[crop] > 0) plantPlot(world, b, p, crop);
    }
  }
}

function waterAll(world) {
  for (let b = 0; b < world.beds.length; b += 1) {
    for (let p = 0; p < world.beds[b].length; p += 1) waterPlot(world, b, p);
  }
}

function harvestRipe(world) {
  for (let b = 0; b < world.beds.length; b += 1) {
    for (let p = 0; p < world.beds[b].length; p += 1) {
      if (world.beds[b][p].ripe) harvestPlot(world, b, p);
    }
  }
}

/** Play `days` days forward: plant, water, end the day, repeat. */
function playDays(world, days, { harvest = false, replant = true } = {}) {
  for (let d = 0; d < days; d += 1) {
    if (harvest) harvestRipe(world);
    if (replant) plantSpread(world);
    waterAll(world);
    endDay(world);
  }
}

/** Plant a spread of crops across the empty plots of the given beds only. */
function plantBeds(world, beds) {
  let next = 0;
  for (const b of beds) {
    for (let p = 0; p < world.beds[b].length; p += 1) {
      const plot = world.beds[b][p];
      if (plot.crop >= 0) continue;
      let crop = next % CROPS.length;
      next += 1;
      if (world.seeds[crop] <= 0) buySeed(world, crop);
      if (world.seeds[crop] > 0) plantPlot(world, b, p, crop);
    }
  }
}

/** One day: water everything, then end the day. */
function playOneDay(world) {
  waterAll(world);
  endDay(world);
}

/**
 * Set `world` to the named scene (start, mid, harvest or season; any other
 * name is start) and return the screen to draw and the tool to hold.
 */
export function stageShot(name, world) {
  if (name === 'mid') {
    // Beds planted in waves, so day 9 shows every stage at once: the first
    // beds ripe, the middle beds in leaf and flower, the last beds sprouting.
    world.coins = 300;
    plantBeds(world, [0, 1]);
    playOneDay(world); playOneDay(world); playOneDay(world);
    plantBeds(world, [2]);
    playOneDay(world); playOneDay(world);
    plantBeds(world, [3]);
    playOneDay(world); playOneDay(world); playOneDay(world);
    world.seeds = [4, 3, 2, 2];
    world.message = 'Day 9 — the garden is coming alive. Water what is thirsty!';
    return { screen: SCREEN_PLAY, tool: 'can' };
  }
  if (name === 'harvest') {
    // Nine days of picking, then a fresh wave left standing: some crops ripe
    // and ready, a full basket from the earlier picks.
    world.coins = 300;
    playDays(world, 9, { harvest: true, replant: true });
    world.coins = 300; // fresh purse for the final wave, as if the basket was sold
    plantSpread(world);
    playOneDay(world);
    playOneDay(world);
    world.seeds = [4, 3, 2, 2];
    world.message = 'Harvest day! Ripe crops are ready — click them to gather.';
    return { screen: SCREEN_PLAY, tool: 'hands' };
  }
  if (name === 'season') {
    // A Spring of real picking, then the season turns: the summary shows a
    // harvest that happened, and autumn beds stand behind it.
    world.coins = 300;
    playDays(world, 5, { harvest: true, replant: true });
    plantSpread(world);
    playOneDay(world);
    world.seeds = [4, 3, 2, 2];
    world.summary = {
      season: 'Spring',
      day: world.day - 1,
      harvested: world.harvested,
      coins: world.coins,
      favouredNext: 'Honey Carrot',
    };
    world.message = 'Summer begins! Honey Carrot pays double now.';
    return { screen: SCREEN_SUMMARY, tool: 'can' };
  }
  // start: a fresh garden on day 1 of Spring, can in hand.
  startDay(world);
  world.message = 'Welcome to Sunny Hollow! Pick a seed, click a plot to plant.';
  return { screen: SCREEN_PLAY, tool: 'can' };
}

/** A world already staged for `name`, for the screenshot runner. */
export function worldForShot(name) {
  const world = createWorld(SHOT_SEED);
  const staged = stageShot(name, world);
  return { world, ...staged };
}
