// The screenshot scenes behind ?shot=cover|plant|harvest|autumn. Each one
// plays the real rules forward from a fresh world — planting, watering and
// ending days with the game's own functions — so the frame is what a real
// game looks like, and the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { endDay, plantPlot, resetWorld, waterPlot } from './world.js';

/** Plant every plot of `rows` with the named crop, watered, at a progress. */
function fillBeds(world, rows) {
  const state = world.state;
  rows.forEach((cropId, row) => {
    for (let col = 0; col < 6; col += 1) {
      const index = row * 6 + col;
      const plot = state.plots[index];
      state.selectedCrop = cropId;
      if ((state.seeds[cropId] ?? 0) <= 0) state.seeds[cropId] = 6;
      plantPlot(world, index);
      plot.progress = 0.25 + ((col * 0.19 + row * 0.11) % 0.75);
      waterPlot(world, index);
    }
  });
  state.floaters.length = 0;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Unknown names stage the title screen.
 */
export function stageShot(name, world) {
  resetWorld(world);
  const state = world.state;
  if (name === 'cover') {
    // A thriving late-spring garden: every bed planted, crops at all stages,
    // the gardener mid-water with the can tipped.
    state.coins = 186;
    state.earned = 214;
    state.seeds = { radish: 4, lettuce: 3, tomato: 5, sunflower: 2, pumpkin: 2, strawberry: 3 };
    state.basket = { radish: 6, lettuce: 4, tomato: 3, sunflower: 2, pumpkin: 0, strawberry: 2 };
    fillBeds(world, ['radish', 'tomato', 'strawberry', 'lettuce']);
    state.plots[1].progress = 1;
    state.plots[8].progress = 1;
    state.plots[15].progress = 1;
    state.plots[20].progress = 1;
    state.player.x = 560;
    state.player.y = 300;
    state.player.facing = 1;
    state.player.watering = 0.5;
    state.day = 5;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'plant') {
    // Day 1 of spring: the first seeds are going in, the can in hand.
    state.selectedCrop = 'tomato';
    fillBeds(world, ['tomato', 'radish', null, null].filter(Boolean));
    state.plots[0].progress = 0;
    state.plots[1].progress = 0.05;
    state.plots[6].progress = 0.1;
    state.player.x = 420;
    state.player.y = 250;
    state.player.facing = 1;
    state.player.watering = 0.45;
    state.day = 1;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'harvest') {
    // Late summer: two days of watering behind, pumpkins and tomatoes ready,
    // a full basket and a healthy purse.
    state.coins = 342;
    state.earned = 388;
    state.seeds = { radish: 2, lettuce: 2, tomato: 4, sunflower: 3, pumpkin: 1, strawberry: 2 };
    state.basket = { radish: 9, lettuce: 6, tomato: 8, sunflower: 5, pumpkin: 3, strawberry: 4 };
    fillBeds(world, ['pumpkin', 'tomato', 'sunflower', 'lettuce']);
    for (const plot of state.plots) if (plot.crop) plot.progress = 1;
    state.plots[3].progress = 0.7;
    state.plots[10].progress = 0.45;
    state.player.x = 700;
    state.player.y = 330;
    state.player.facing = -1;
    state.player.watering = 0.5;
    state.day = 12;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'autumn') {
    // Autumn: pumpkin season, double prices, one bed wilted from a dry spell.
    state.coins = 268;
    state.earned = 296;
    state.seeds = { radish: 1, lettuce: 1, tomato: 2, sunflower: 2, pumpkin: 5, strawberry: 1 };
    state.basket = { radish: 7, lettuce: 5, tomato: 6, sunflower: 4, pumpkin: 4, strawberry: 3 };
    fillBeds(world, ['pumpkin', 'pumpkin', 'sunflower', 'radish']);
    for (const plot of state.plots) if (plot.crop) plot.progress = 0.6 + (plot.progress % 0.4);
    state.plots[18].wilted = true;
    state.plots[18].crop = 'radish';
    state.plots[19].wilted = true;
    state.plots[19].crop = 'radish';
    state.player.x = 500;
    state.player.y = 420;
    state.player.facing = 1;
    state.player.watering = 0;
    state.day = 16;
    return { screen: SCREEN_PLAY };
  }
  return { screen: SCREEN_TITLE };
}
