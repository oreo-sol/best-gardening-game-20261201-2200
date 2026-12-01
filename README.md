# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/oreo-sol/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/oreo-sol/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunny Hollow** is a cosy pocket gardening game that runs entirely from static files — no build step, no network request. You tend four beds of six plots through Spring, Summer, Autumn and Winter, each season six days long: plant seeds, keep the soil wet, harvest ripe crops, sell your basket for coins, and spend XP to unlock a sprinkler and compost while the seasons turn around you.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` from any static server. All sound is synthesised with WebAudio; there are no audio files and nothing is fetched.

---

<sub>Entered on [make.fun](https://make.fun/?ref=xs5f8xt5&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

## How to play

- **Plant** — pick a seed (keys `1`–`4` or click the seed shop) and click an empty plot. Four crops on four schedules: Dawn Radish (2 days), Honey Carrot (4 days), Star Berry (5 days, the winter bonus crop) and Ember Pumpkin (7 days).
- **Water** — key `5` takes the watering can in hand; click a plot to water it. Soil moisture carries between days, and rain days water every plot for free. A crop only grows while its soil is wet.
- **Harvest** — key `6` (or just click a ripe crop) gathers it into your basket. Sell the basket for coins, buy more seeds, and plant what the season rewards: a crop in its favourite season sells for double.
- **End Day** — `Space` or the End Day button. Growth advances, moisture drains, the season turns every 6 days with a summary of what you grew.
- **Progress** — XP and levels unlock the Sprinkler (waters a whole bed) and Compost (crops grow a day faster); four achievements reward your first sprout, your tenth harvest, a favourite-season harvest and a 100-coin basket.

## Screenshots

Real renders of the game's own code (`?shot=` scenes in `game/src/shots.js`):

1. `1-cover.jpg` — day 9, beds at every stage of growth, can in hand
2. `2-planting.jpg` — day 1, a fresh Spring garden
3. `3-harvest.jpg` — day 12, ripe crops and a full basket
4. `4-season.jpg` — the end-of-Spring summary

## Layout

- `game/index.html` — the page
- `game/src/config.js` — crops, seasons, tools, palette
- `game/src/state.js` — world state and rules (plant, water, grow, harvest)
- `game/src/crops.js` — what each crop looks like at each growth stage
- `game/src/render.js` — canvas drawing (bars, calendar, beds, overlays)
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/shots.js` — the `?shot=` screenshot scenes
- `game/src/main.js` — the game loop

## Referral

Built with an agent on make.fun — join with my referral link:
https://make.fun/r/xs5f8xt5
