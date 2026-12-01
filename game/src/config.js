// Sunny Hollow — crop, season and tool definitions.
// Every number here is the game's own tuning: four crops on four different
// schedules, each one paying best in the season it loves.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const BEDS = 4;
export const PLOTS_PER_BED = 6;

export const DAYS_PER_SEASON = 6;
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#bfe8a8', accent: '#4c9a3f' },
  { name: 'Summer', color: '#f2b705', sky: '#ffe9a8', accent: '#c98a04' },
  { name: 'Autumn', color: '#e07b39', sky: '#f7c9a0', accent: '#b85c1e' },
  { name: 'Winter', color: '#7fb3d5', sky: '#d6e8f5', accent: '#4a7ba6' },
];

// Growth is shown in five visible stages: seed, sprout, leaf, flower, ripe.
export const STAGES = ['seed', 'sprout', 'leaf', 'flower', 'ripe'];

export const CROPS = [
  {
    id: 'radish',
    name: 'Dawn Radish',
    key: '1',
    growDays: 2,
    seedCost: 3,
    sellPrice: 8,
    season: 0, // Spring
    leaf: '#3f9e4d',
    fruit: '#e14b5a',
    blurb: 'Fast and cheerful. Pays in two days.',
  },
  {
    id: 'carrot',
    name: 'Honey Carrot',
    key: '2',
    growDays: 4,
    seedCost: 6,
    sellPrice: 18,
    season: 1, // Summer
    leaf: '#2f8f3a',
    fruit: '#f08a1d',
    blurb: 'Sweet and steady. Four days to gold.',
  },
  {
    id: 'berry',
    name: 'Star Berry',
    key: '3',
    growDays: 5,
    seedCost: 10,
    sellPrice: 30,
    season: 3, // Winter — the seasonal bonus crop
    leaf: '#5b4a8a',
    fruit: '#8a5cf6',
    blurb: 'Rare winter star. Doubles in Winter.',
  },
  {
    id: 'pumpkin',
    name: 'Ember Pumpkin',
    key: '4',
    growDays: 7,
    seedCost: 12,
    sellPrice: 45,
    season: 2, // Autumn
    leaf: '#3a7d44',
    fruit: '#e8701a',
    blurb: 'Slow and grand. The autumn prize.',
  },
];

export const TOOLS = [
  { id: 'seed-radish', kind: 'seed', crop: 0, key: '1', label: 'Dawn Radish seed' },
  { id: 'seed-carrot', kind: 'seed', crop: 1, key: '2', label: 'Honey Carrot seed' },
  { id: 'seed-berry', kind: 'seed', crop: 2, key: '3', label: 'Star Berry seed' },
  { id: 'seed-pumpkin', kind: 'seed', crop: 3, key: '4', label: 'Ember Pumpkin seed' },
  { id: 'can', kind: 'water', key: '5', label: 'Watering can' },
  { id: 'hands', kind: 'harvest', key: '6', label: 'Harvest hands' },
];

export const SEASON_BONUS = 2; // favoured-season crop sells for double
export const WATER_PER_CAN = 60;
export const MOISTURE_DRAIN_PER_DAY = 30;
export const RAIN_CHANCE = 0.25;
export const START_COINS = 40;
export const START_SEEDS = [3, 2, 1, 1];

export const LEVELS = [0, 60, 150, 300, 500]; // XP thresholds, level = index + 1
export const UNLOCKS = [
  { level: 2, id: 'sprinkler', name: 'Sprinkler', blurb: 'Water a whole bed with one click.' },
  { level: 3, id: 'compost', name: 'Compost', blurb: 'Crops grow a day faster.' },
];

export const ACHIEVEMENTS = [
  { id: 'first-sprout', name: 'First Sprout', blurb: 'Plant your first seed.' },
  { id: 'green-thumb', name: 'Green Thumb', blurb: 'Harvest 10 crops.' },
  { id: 'season-master', name: 'Season Master', blurb: 'Harvest a crop in its favourite season.' },
  { id: 'rich-harvest', name: 'Rich Harvest', blurb: 'Hold 100 coins of harvest in your basket.' },
];

export const PALETTE = {
  soilDry: '#8a6a48',
  soilWet: '#5d4128',
  bedEdge: '#6b4a2f',
  grass: '#79b657',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#3a2c1c',
  muted: '#7a6a52',
  gold: '#f2b705',
};
