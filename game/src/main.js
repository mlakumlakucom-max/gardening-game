// Sunnybrook Garden — the game loop: screens, movement, clicks, the day
// cycle and the screenshot hook (?shot=cover|plant|harvest|autumn&seed=N).
import { CROPS, FIELD, PLAYER, STEP } from './config.js';
import { createAudio } from './audio.js';
import { createInput, wasPressed } from './input.js';
import { END_DAY_BUTTON, SCREEN_PLAY, SCREEN_TITLE, SCREEN_YEAR, SEED_SLOTS, render } from './render.js';
import { stageShot } from './shots.js';
import {
  buySeed, clearPlot, createWorld, endDay, harvestPlot, plantPlot,
  plotAt, plotCentre, resetWorld, tick, waterPlot, EVENT_DAY_ENDED, EVENT_YEAR_OVER,
} from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const world = createWorld(seed);
const state = world.state;
const input = createInput(canvas);
const audio = createAudio();

let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem('sunnybrook-best') ?? 0) || 0;
} catch {
  best = 0;
}
state.best = best;

function announce(message) {
  status.textContent = message;
}

function saveBest(value) {
  try {
    window.localStorage.setItem('sunnybrook-best', String(value));
  } catch {
    // Private mode or no storage: the best score just lives for this visit.
  }
}

// A screenshot scene (?shot=...) stages the world and freezes it, so the
// shot tool can capture a real frame of the game.
const shotName = params.get('shot');
if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  window.__shotReady = true;
}

function startGame() {
  resetWorld(world);
  screen = SCREEN_PLAY;
  announce('Playing. Plant seeds, water them, and harvest when they are ready.');
}

function finishYear() {
  screen = SCREEN_YEAR;
  if (state.earned > best) {
    best = state.earned;
    state.best = best;
    saveBest(best);
  }
  announce(`The year is over. You earned ${state.earned} coins and harvested ${state.harvested} crops.`);
}

/** What a click on a plot does: clear, harvest, water, then plant. */
function actOnPlot(index) {
  const plot = state.plots[index];
  if (!plot) return;
  if (plot.wilted) {
    if (clearPlot(world, index)) audio.plant();
    return;
  }
  if (plot.crop && plot.progress >= 1) {
    const earned = harvestPlot(world, index);
    if (earned > 0) {
      audio.harvest();
      audio.coin();
    }
    return;
  }
  if (plot.crop && !plot.watered) {
    if (waterPlot(world, index)) audio.water();
    else audio.error();
    return;
  }
  if (!plot.crop) {
    if (plantPlot(world, index)) audio.plant();
    else audio.error();
  }
}

function handleClick(point) {
  audio.unlock();
  if (screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  if (screen === SCREEN_YEAR) return;
  // The End Day button.
  const b = END_DAY_BUTTON;
  if (point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) {
    endTheDay();
    return;
  }
  // The seed slots: click buys one seed of that crop and selects it.
  for (const slot of SEED_SLOTS) {
    if (point.x >= slot.x && point.x <= slot.x + slot.w && point.y >= slot.y && point.y <= slot.y + slot.h) {
      const crop = CROPS.find((c) => c.id === slot.crop);
      if (state.selectedCrop === slot.crop && (state.seeds[slot.crop] ?? 0) > 0) {
        state.selectedCrop = slot.crop;
        return;
      }
      if (buySeed(world, slot.crop)) audio.buy();
      else audio.error();
      return;
    }
  }
  const index = plotAt(point.x, point.y);
  if (index >= 0) actOnPlot(index);
}

function endTheDay() {
  const events = endDay(world);
  audio.dayEnd();
  if (events & EVENT_YEAR_OVER) {
    finishYear();
    return;
  }
  if (events & EVENT_DAY_ENDED) {
    announce(`Day ${state.day}. ${state.weather.name}.`);
  }
}

function step(dt) {
  // Keyboard shortcuts, checked once a frame.
  if (wasPressed(input, 'Enter')) {
    if (screen === SCREEN_TITLE) startGame();
    else if (screen === SCREEN_YEAR) startGame();
  }
  if (screen === SCREEN_PLAY) {
    if (wasPressed(input, 'KeyN')) endTheDay();
    if (wasPressed(input, 'KeyM')) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    CROPS.forEach((crop, i) => {
      if (wasPressed(input, `Digit${i + 1}`)) state.selectedCrop = crop.id;
    });
    if (wasPressed(input, 'KeyE') || wasPressed(input, 'Space')) {
      // Act on the plot nearest the gardener.
      let nearest = -1;
      let nearestDist = 90;
      for (let i = 0; i < state.plots.length; i += 1) {
        const centre = plotCentre(i);
        const d = Math.hypot(centre.x - state.player.x, centre.y - state.player.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = i;
        }
      }
      if (nearest >= 0) actOnPlot(nearest);
    }
    // Walking.
    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      state.player.x = Math.min(1230, Math.max(50, state.player.x + (dx / len) * PLAYER.speed * dt));
      state.player.y = Math.min(540, Math.max(90, state.player.y + (dy / len) * PLAYER.speed * dt));
      state.player.moving = true;
      if (dx !== 0) state.player.facing = dx > 0 ? 1 : -1;
    } else {
      state.player.moving = false;
    }
    audio.birdsong(dt);
  }
  if (input.clicked) {
    handleClick(input.clicked);
    input.clicked = null;
  }
  tick(world, dt);
}

let last = performance.now();
let accumulator = 0;
let elapsed = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  while (accumulator >= STEP) {
    step(STEP);
    accumulator -= STEP;
  }
  elapsed += dt;
  render(ctx, state, screen, { x: input.mouseX, y: input.mouseY }, elapsed);
  requestAnimationFrame(frame);
}

// Without a ?shot= scene the game needs a frame before it counts as ready.
if (!shotName) {
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}
requestAnimationFrame(frame);
