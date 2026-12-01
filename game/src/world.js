// Sunnybrook Garden — the world: beds, crops, water, seasons, coins and the
// day cycle. Pure state and rules; rendering lives in render.js.
import { BEDS, CROPS, DAYS_PER_SEASON, GOAL_COINS, SEASONS, SEASON_DAYS, START_COINS, WEATHERS } from './config.js';
import { intIn, makeRandom, pick } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_DAY_ENDED = 1 << 0;
export const EVENT_YEAR_OVER = 1 << 1;
export const EVENT_GOAL = 1 << 2;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_YEAR = 'year';

/** Plot centre in field coordinates. */
export function plotCentre(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.originX + col * (BEDS.plotW + BEDS.gapX) + BEDS.plotW / 2,
    y: BEDS.originY + row * (BEDS.plotH + BEDS.gapY) + BEDS.plotH / 2,
  };
}

/** Which plot, if any, contains the point (x, y). */
export function plotAt(x, y) {
  for (let index = 0; index < BEDS.cols * BEDS.rows; index += 1) {
    const c = plotCentre(index);
    if (Math.abs(x - c.x) <= BEDS.plotW / 2 && Math.abs(y - c.y) <= BEDS.plotH / 2) return index;
  }
  return -1;
}

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

/** Growth stage 0..3 from progress 0..1. */
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.3) return 1;
  return 0;
}

export function createWorld(seed = 1) {
  const random = makeRandom(seed);
  const state = {
    seed,
    day: 1, // 1..28 across the year
    coins: START_COINS,
    earned: 0,
    goalReached: false,
    weather: pick(random, WEATHERS),
    selectedCrop: 'tomato',
    seeds: { radish: 3, lettuce: 2, tomato: 2, sunflower: 2, pumpkin: 1, strawberry: 1 },
    basket: { radish: 0, lettuce: 0, tomato: 0, sunflower: 0, pumpkin: 0, strawberry: 0 },
    harvested: 0,
    planted: 0,
    watered: 0,
    wilted: 0,
    plots: [],
    player: { x: 640, y: 470, facing: 1, watering: 0, moving: false },
    floaters: [],
    toast: '',
    toastUntil: 0,
    best: 0,
  };
  for (let index = 0; index < BEDS.cols * BEDS.rows; index += 1) {
    state.plots.push({ crop: null, progress: 0, watered: false, dryDays: 0, wilted: false });
  }
  return { state, random };
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON)];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Coins a harvest pays: double in the crop's favourite season. */
export function sellPrice(crop, day) {
  return crop.favourite === seasonOf(day) ? crop.sellPrice * 2 : crop.sellPrice;
}

export function resetWorld(world) {
  // Mutate the existing state object in place (main.js and the renderer
  // hold a reference to it), but keep the best-year score across resets.
  const best = world.state.best;
  const fresh = createWorld(world.state.seed);
  const old = world.state;
  for (const key of Object.keys(old)) delete old[key];
  Object.assign(old, fresh.state);
  old.best = best;
  world.random = fresh.random;
}

function addFloater(state, x, y, text, colour) {
  state.floaters.push({ x, y, text, colour: colour ?? '#3a2a18', life: 1.2 });
}

export function showToast(state, text) {
  state.toast = text;
  state.toastUntil = 2.6;
}

/** Plant the selected seed in an empty plot. Returns true when it worked. */
export function plantPlot(world, index) {
  const state = world.state;
  const plot = state.plots[index];
  if (!plot || plot.crop || plot.wilted) return false;
  const crop = cropById(state.selectedCrop);
  if (!crop || (state.seeds[crop.id] ?? 0) <= 0) {
    showToast(state, `No ${crop ? crop.name : 'seed'} seeds left — click a seed below to buy more.`);
    return false;
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.progress = 0;
  plot.watered = false;
  plot.dryDays = 0;
  state.planted += 1;
  const c = plotCentre(index);
  addFloater(state, c.x, c.y - 30, `${crop.name} planted`, '#2f7d32');
  return true;
}

/** Water a planted plot. Returns true when it worked. */
export function waterPlot(world, index) {
  const state = world.state;
  const plot = state.plots[index];
  if (!plot || !plot.crop || plot.watered || plot.wilted) return false;
  plot.watered = true;
  state.watered += 1;
  state.player.watering = 0.55;
  const c = plotCentre(index);
  addFloater(state, c.x, c.y - 30, 'Watered', '#1f7fb8');
  return true;
}

/** Harvest a ready crop. Returns the coins earned, or 0. */
export function harvestPlot(world, index) {
  const state = world.state;
  const plot = state.plots[index];
  if (!plot || !plot.crop || plot.progress < 1 || plot.wilted) return 0;
  const crop = cropById(plot.crop);
  const price = sellPrice(crop, state.day);
  state.coins += price;
  state.earned += price;
  state.basket[crop.id] += 1;
  state.harvested += 1;
  plot.crop = null;
  plot.progress = 0;
  plot.watered = false;
  plot.dryDays = 0;
  const c = plotCentre(index);
  addFloater(state, c.x, c.y - 30, `+${price} coins`, '#b8860b');
  if (!state.goalReached && state.earned >= GOAL_COINS) {
    state.goalReached = true;
    showToast(state, `Goal reached — ${GOAL_COINS} coins earned this year!`);
  }
  return price;
}

/** Clear a wilted plot so it can be planted again. */
export function clearPlot(world, index) {
  const state = world.state;
  const plot = state.plots[index];
  if (!plot || !plot.wilted) return false;
  plot.wilted = false;
  plot.crop = null;
  plot.progress = 0;
  return true;
}

/** Buy one seed of a crop, when the coins cover it. */
export function buySeed(world, cropId) {
  const state = world.state;
  const crop = cropById(cropId);
  if (!crop || state.coins < crop.seedCost) {
    showToast(state, `Not enough coins for ${crop ? crop.name : 'that'} seeds (${crop ? crop.seedCost : '?'} coins).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.selectedCrop = cropId;
  return true;
}

/**
 * End the day: crops grow from the water they got, dry crops wilt after a
 * second dry day, rain waters everything, and a new morning rolls in.
 */
export function endDay(world) {
  const state = world.state;
  const season = seasonOf(state.day);
  let events = EVENT_DAY_ENDED;
  for (const plot of state.plots) {
    if (!plot.crop || plot.wilted) continue;
    const crop = cropById(plot.crop);
    const winterSlow = season === 'Winter' && !crop.hardy;
    if (plot.watered || state.weather.rain) {
      plot.progress += (winterSlow ? 0.5 : 1) / crop.daysToGrow;
      if (plot.progress > 1) plot.progress = 1;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.wilted = true;
        state.wilted += 1;
      }
    }
    plot.watered = false;
  }
  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.day = SEASON_DAYS;
    return events | EVENT_YEAR_OVER;
  }
  state.weather = pick(world.random, WEATHERS);
  if (state.weather.rain) {
    for (const plot of state.plots) if (plot.crop && !plot.wilted) plot.watered = true;
    showToast(state, 'Rain overnight — every bed is watered!');
  } else if (seasonOf(state.day) !== season) {
    showToast(state, `${seasonOf(state.day)} has arrived — ${CROPS.find((c) => c.favourite === seasonOf(state.day)).name} pays double now!`);
  }
  return events;
}

/** Advance timers (floaters, toast, watering animation) by dt seconds. */
export function tick(world, dt) {
  const state = world.state;
  if (state.player.watering > 0) state.player.watering = Math.max(0, state.player.watering - dt);
  if (state.toastUntil > 0) state.toastUntil = Math.max(0, state.toastUntil - dt);
  for (let i = state.floaters.length - 1; i >= 0; i -= 1) {
    const f = state.floaters[i];
    f.life -= dt;
    f.y -= 22 * dt;
    if (f.life <= 0) state.floaters.splice(i, 1);
  }
}

/** Total coins in the basket's harvest, for the year summary. */
export function basketTotal(state) {
  return CROPS.reduce((sum, crop) => sum + (state.basket[crop.id] ?? 0), 0);
}

/** A short hint line for the current selection, shown above the seed bar. */
export function hintFor(state) {
  const crop = cropById(state.selectedCrop);
  const fav = crop.favourite === seasonOf(state.day);
  return `${crop.name}: ${crop.daysToGrow} day${crop.daysToGrow > 1 ? 's' : ''} to grow, sells for ${sellPrice(crop, state.day)} coins${fav ? ' — in season, double price!' : ` (double in ${crop.favourite})`}.`;
}
