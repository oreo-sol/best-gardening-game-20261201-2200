// Sunny Hollow — the garden's state and its rules: planting, watering,
// growth between days, harvest, coins, XP, unlocks and achievements.
// The world is plain data; nothing here touches the canvas.
import {
  BEDS, PLOTS_PER_BED, CROPS, DAYS_PER_SEASON, SEASONS, SEASON_BONUS,
  WATER_PER_CAN, MOISTURE_DRAIN_PER_DAY, RAIN_CHANCE, START_COINS,
  START_SEEDS, LEVELS, UNLOCKS, ACHIEVEMENTS,
} from './config.js';

/** A tiny seeded random so ?shot= scenes always play out the same way. */
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function seasonOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function levelFor(xp) {
  let level = 1;
  for (let i = 0; i < LEVELS.length; i += 1) if (xp >= LEVELS[i]) level = i + 1;
  return level;
}

/** A fresh garden: four beds of six plots, a starter purse and starter seeds. */
export function createWorld(seed = 1) {
  const rng = makeRng(seed);
  const beds = [];
  for (let b = 0; b < BEDS; b += 1) {
    const plots = [];
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      plots.push({ crop: -1, growth: 0, moisture: 40, ripe: false });
    }
    beds.push(plots);
  }
  return {
    rng,
    day: 1,
    coins: START_COINS,
    xp: 0,
    seeds: [...START_SEEDS],
    basket: CROPS.map(() => 0),
    harvested: 0,
    planted: 0,
    watered: 0,
    beds,
    rainToday: false,
    weather: 'sunny',
    dayLog: [],
    achievements: ACHIEVEMENTS.map((a) => ({ ...a, earned: false })),
    unlocked: [],
    message: 'Welcome to Sunny Hollow! Pick a seed, click a plot to plant.',
    messageAge: 0,
    summary: null, // end-of-season summary, shown by the season shot
    muted: false,
  };
}

export function cropOf(plot) {
  return plot.crop >= 0 ? CROPS[plot.crop] : null;
}

/** Visible growth stage of a plot: seed, sprout, leaf, flower or ripe. */
export function stageOf(plot) {
  if (plot.crop < 0) return -1;
  if (plot.ripe) return 4;
  const crop = CROPS[plot.crop];
  const frac = Math.min(1, plot.growth / crop.growDays);
  if (frac <= 0) return 0;
  if (frac < 0.35) return 1;
  if (frac < 0.65) return 2;
  return 3;
}

export function seasonPrice(world, cropIndex) {
  const crop = CROPS[cropIndex];
  return crop.sellPrice * (seasonOf(world.day) === crop.season ? SEASON_BONUS : 1);
}

export function basketValue(world) {
  return world.basket.reduce((sum, n, i) => sum + n * seasonPrice(world, i), 0);
}

function earnAchievement(world, id) {
  const a = world.achievements.find((x) => x.id === id);
  if (a && !a.earned) {
    a.earned = true;
    world.message = `Achievement! ${a.name} — ${a.blurb}`;
    world.messageAge = 0;
    return true;
  }
  return false;
}

function gainXp(world, amount) {
  const before = levelFor(world.xp);
  world.xp += amount;
  const after = levelFor(world.xp);
  if (after > before) {
    for (const u of UNLOCKS) {
      if (u.level === after && !world.unlocked.includes(u.id)) {
        world.unlocked.push(u.id);
        world.message = `Level ${after}! Unlocked ${u.name} — ${u.blurb}`;
        world.messageAge = 0;
      }
    }
    if (!world.message.startsWith('Level')) {
      world.message = `Level ${after}! Your garden grows with you.`;
      world.messageAge = 0;
    }
  }
}

export function plantPlot(world, bed, plotIndex, cropIndex) {
  const plot = world.beds[bed][plotIndex];
  if (plot.crop >= 0) { world.message = 'That plot is already planted.'; world.messageAge = 0; return false; }
  if (world.seeds[cropIndex] <= 0) { world.message = `No ${CROPS[cropIndex].name} seeds left — buy more in the shop.`; world.messageAge = 0; return false; }
  world.seeds[cropIndex] -= 1;
  plot.crop = cropIndex;
  plot.growth = 0;
  plot.ripe = false;
  world.planted += 1;
  gainXp(world, 5);
  earnAchievement(world, 'first-sprout');
  world.message = `Planted ${CROPS[cropIndex].name}. Water it to help it grow!`;
  world.messageAge = 0;
  return true;
}

export function waterPlot(world, bed, plotIndex) {
  const plot = world.beds[bed][plotIndex];
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
  world.watered += 1;
  gainXp(world, 1);
  world.message = 'Splish! The soil drinks it up.';
  world.messageAge = 0;
  return true;
}

/** Sprinkler (level 2 unlock): water every plot of one bed at once. */
export function waterBed(world, bed) {
  for (let p = 0; p < PLOTS_PER_BED; p += 1) {
    world.beds[bed][p].moisture = Math.min(100, world.beds[bed][p].moisture + WATER_PER_CAN);
  }
  world.watered += 1;
  gainXp(world, 1);
  world.message = 'Sprinkler! The whole bed is watered.';
  world.messageAge = 0;
  return true;
}

export function harvestPlot(world, bed, plotIndex) {
  const plot = world.beds[bed][plotIndex];
  if (plot.crop < 0 || !plot.ripe) { world.message = 'Nothing ripe here yet.'; world.messageAge = 0; return false; }
  const cropIndex = plot.crop;
  const bonus = seasonOf(world.day) === CROPS[cropIndex].season;
  world.basket[cropIndex] += 1;
  world.harvested += 1;
  plot.crop = -1;
  plot.growth = 0;
  plot.ripe = false;
  plot.moisture = Math.max(0, plot.moisture - 10);
  gainXp(world, 15);
  if (world.harvested >= 10) earnAchievement(world, 'green-thumb');
  if (bonus) earnAchievement(world, 'season-master');
  if (basketValue(world) >= 100) earnAchievement(world, 'rich-harvest');
  world.message = bonus
    ? `Harvested ${CROPS[cropIndex].name} in its favourite season — double value!`
    : `Harvested ${CROPS[cropIndex].name}. Into the basket!`;
  world.messageAge = 0;
  return true;
}

export function buySeed(world, cropIndex) {
  const crop = CROPS[cropIndex];
  if (world.coins < crop.seedCost) { world.message = `Not enough coins for ${crop.name} seeds.`; world.messageAge = 0; return false; }
  world.coins -= crop.seedCost;
  world.seeds[cropIndex] += 1;
  world.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  world.messageAge = 0;
  return true;
}

export function sellBasket(world) {
  const value = basketValue(world);
  if (value <= 0) { world.message = 'Your basket is empty — harvest something first.'; world.messageAge = 0; return false; }
  world.coins += value;
  const count = world.basket.reduce((a, b) => a + b, 0);
  world.basket = CROPS.map(() => 0);
  gainXp(world, count * 2);
  world.message = `Sold ${count} crops for ${value} coins!`;
  world.messageAge = 0;
  return true;
}

/** Roll tomorrow's weather from the seeded random. */
function rollWeather(world) {
  world.rainToday = world.rng() < RAIN_CHANCE;
  world.weather = world.rainToday ? 'rainy' : 'sunny';
}

/** End the day: growth advances where the soil is wet, moisture drains, rain waters free. */
export function endDay(world) {
  const seasonBefore = seasonOf(world.day);
  const compost = world.unlocked.includes('compost');
  let grew = 0;
  let ripened = 0;
  for (const bed of world.beds) {
    for (const plot of bed) {
      if (plot.crop < 0) continue;
      if (plot.moisture > 0) {
        plot.growth += compost ? 1.25 : 1;
        grew += 1;
        const crop = CROPS[plot.crop];
        if (!plot.ripe && plot.growth >= crop.growDays) {
          plot.ripe = true;
          plot.growth = crop.growDays;
          ripened += 1;
        }
      }
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRAIN_PER_DAY);
    }
  }
  if (world.rainToday) {
    for (const bed of world.beds) for (const plot of bed) plot.moisture = 100;
  }
  world.day += 1;
  world.dayLog.push({ day: world.day - 1, grew, ripened, rain: world.rainToday });
  rollWeather(world);
  const seasonAfter = seasonOf(world.day);
  if (seasonAfter !== seasonBefore) {
    const season = SEASONS[seasonAfter];
    const favoured = CROPS.filter((c) => c.season === seasonAfter).map((c) => c.name).join(', ');
    world.summary = {
      season: SEASONS[seasonBefore].name,
      day: world.day - 1,
      harvested: world.harvested,
      coins: world.coins,
      favouredNext: favoured,
    };
    world.message = `${season.name} begins! ${favoured} pays double now.`;
  } else if (world.rainToday) {
    world.message = `Day ${world.day} — rain! Every plot is watered for free.`;
  } else {
    world.message = `Day ${world.day} — ${grew} crops grew${ripened ? `, ${ripened} ripened` : ''}.`;
  }
  world.messageAge = 0;
  return { grew, ripened };
}

export function startDay(world) {
  rollWeather(world);
}
