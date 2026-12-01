// Sunnybrook Garden — every pixel the player sees: the garden beds, the
// crops at each stage of growth, the gardener with her watering can, the
// season calendar, the seed and harvest inventory, and the title and
// year-end screens. All art is drawn on canvas; there are no image files.
import { BEDS, CROPS, DAYS_PER_SEASON, FIELD, GOAL_COINS, PALETTE, SEASONS, SEASON_DAYS } from './config.js';
import { cropById, dayInSeason, hintFor, plotAt, plotCentre, seasonOf, sellPrice, stageOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_YEAR = 'year';

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Seed-slot rectangles, so clicks can find them again. */
export const SEED_SLOTS = [];
export let END_DAY_BUTTON = { x: 1096, y: 14, w: 168, h: 36 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', bold = false) {
  ctx.fillStyle = colour;
  ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop plant, drawn with its base at (x, y) on the soil. */
function drawCrop(ctx, crop, stage, x, y, scale) {
  const s = scale ?? 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  if (stage === 0) {
    ctx.fillStyle = '#5a3d24';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(-3, -3, 2.5, 0, Math.PI * 2);
    ctx.arc(4, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12);
    ctx.stroke();
    leaf(ctx, 0, -12, 16, -0.7, crop.leaf);
    leaf(ctx, 0, -12, 16, 0.7, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -16, 0, -28);
    ctx.stroke();
    leaf(ctx, 0, -14, 22, -0.9, crop.leaf);
    leaf(ctx, 0, -20, 22, 0.9, crop.leaf);
    leaf(ctx, 0, -26, 18, -0.4, crop.leaf);
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(0, -30, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'sunflower') {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-4, -22, 0, -44);
    ctx.stroke();
    leaf(ctx, 0, -20, 24, -0.9, crop.leaf);
    leaf(ctx, 0, -28, 24, 0.9, crop.leaf);
    ctx.fillStyle = '#f2b705';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13, -48 + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(0, -48, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -14, 4, -22);
    ctx.stroke();
    leaf(ctx, 2, -12, 24, -0.8, crop.leaf);
    leaf(ctx, 4, -18, 20, 0.8, crop.leaf);
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.ellipse(0, -8, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c25e10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -20);
    ctx.quadraticCurveTo(-10, -8, -8, 4);
    ctx.moveTo(8, -20);
    ctx.quadraticCurveTo(10, -8, 8, 4);
    ctx.stroke();
  } else if (crop.id === 'lettuce') {
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(-8, -6, 9, 0, Math.PI * 2);
    ctx.arc(8, -6, 9, 0, Math.PI * 2);
    ctx.arc(0, -14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5da864';
    ctx.beginPath();
    ctx.arc(-4, -12, 5, 0, Math.PI * 2);
    ctx.arc(5, -10, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Tomato, strawberry, radish: leafy stems carrying round fruit.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -18, 0, -34);
    ctx.stroke();
    leaf(ctx, 0, -16, 22, -0.9, crop.leaf);
    leaf(ctx, 0, -24, 22, 0.9, crop.leaf);
    ctx.fillStyle = crop.colour;
    const fruits = crop.id === 'radish'
      ? [[-7, -4, 6], [7, -6, 6], [0, -12, 6]]
      : [[-9, -26, 6], [9, -28, 6], [0, -36, 6.5], [-4, -18, 5], [6, -16, 5]];
    for (const [fx, fy, fr] of fruits) {
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
    if (crop.id === 'strawberry') {
      ctx.fillStyle = '#fff3c4';
      for (const [fx, fy] of [[-9, -26], [9, -28], [0, -36]]) {
        ctx.fillRect(fx - 1, fy - 1, 2, 2);
      }
    }
  }
  ctx.restore();
}

/** The gardener, straw hat and all, with her watering can in hand. */
function drawGardener(ctx, player, t) {
  const { x, y, facing, watering, moving } = player;
  const bob = moving ? Math.sin(t * 10) * 2 : Math.sin(t * 2) * 0.8;
  ctx.save();
  ctx.translate(x, y + bob * 0.4);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and overalls.
  ctx.fillStyle = '#3a6ea5';
  ctx.fillRect(-11, 2, 9, 18);
  ctx.fillRect(2, 2, 9, 18);
  ctx.fillStyle = '#e2543e';
  ctx.fillRect(-12, -8, 24, 12);
  // Arms: the far arm rests, the near arm holds the can.
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-11, -4);
  ctx.lineTo(-16, 8);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c268';
  ctx.beginPath();
  ctx.ellipse(0, -21, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -23, 9, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -23, 9, Math.PI, 0);
  ctx.stroke();
  // Watering can in the near hand, tipped forward while watering.
  const canX = facing >= 0 ? 18 : -18;
  const tilt = watering > 0 ? -0.7 : -0.15;
  ctx.save();
  ctx.translate(canX, 2);
  ctx.rotate(tilt * (facing >= 0 ? 1 : -1));
  ctx.fillStyle = '#4db2e8';
  roundRect(ctx, -12, -8, 22, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#3793c9';
  ctx.fillRect(-14, -12, 8, 6);
  ctx.strokeStyle = '#3793c9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(20, -10);
  ctx.stroke();
  ctx.fillStyle = '#8ecfea';
  ctx.beginPath();
  ctx.arc(21, -11, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Water droplets while the can is tipped.
  if (watering > 0) {
    const dropX = facing >= 0 ? canX + 22 : canX - 22;
    ctx.fillStyle = '#4db2e8';
    const phase = (0.55 - watering) * 6;
    for (let i = 0; i < 3; i += 1) {
      const dy = ((phase + i * 0.33) % 1) * 46;
      ctx.globalAlpha = 0.9 - dy / 55;
      ctx.beginPath();
      ctx.arc(dropX + Math.sin(i * 2.4) * 3, -6 + dy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawPlot(ctx, plot, index, hover, t) {
  const c = plotCentre(index);
  const w = BEDS.plotW;
  const h = BEDS.plotH;
  ctx.save();
  // Tilled soil: darker when watered, pale and cracked when wilted.
  ctx.fillStyle = plot.wilted ? '#8a6a48' : plot.watered ? PALETTE.soilWet : PALETTE.soilTilled;
  roundRect(ctx, c.x - w / 2, c.y - h / 2, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(c.x - w / 2 + 8, c.y - h / 2 + (i * h) / 4);
    ctx.lineTo(c.x + w / 2 - 8, c.y - h / 2 + (i * h) / 4);
    ctx.stroke();
  }
  if (plot.wilted) {
    ctx.strokeStyle = '#5a3d24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(c.x - 18, c.y - 8);
    ctx.lineTo(c.x - 4, c.y + 4);
    ctx.lineTo(c.x + 8, c.y - 6);
    ctx.moveTo(c.x + 2, c.y + 10);
    ctx.lineTo(c.x + 16, c.y + 2);
    ctx.stroke();
    text(ctx, 'wilted — click to clear', c.x, c.y + 26, 11, '#f5e6c8', 'center');
  } else if (plot.crop) {
    const crop = cropById(plot.crop);
    const stage = stageOf(plot.progress);
    drawCrop(ctx, crop, stage, c.x, c.y + 18, 1);
    if (stage === 3) {
      // A gentle pulse says "ready to pick".
      const pulse = 0.5 + Math.sin(t * 4) * 0.2;
      ctx.strokeStyle = `rgba(242,183,5,${pulse})`;
      ctx.lineWidth = 3;
      roundRect(ctx, c.x - w / 2 + 2, c.y - h / 2 + 2, w - 4, h - 4, 8);
      ctx.stroke();
      text(ctx, 'READY', c.x, c.y + h / 2 - 8, 11, '#fff3c4', 'center', true);
    } else if (plot.watered) {
      ctx.fillStyle = '#7ec8f0';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(c.x - 24 + i * 24, c.y + h / 2 - 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (hover) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, c.x - w / 2 - 2, c.y - h / 2 - 2, w + 4, h + 4, 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSeasonCalendar(ctx, state) {
  const x0 = 545;
  const y0 = 8;
  const cell = 14;
  const gap = 1;
  const seasonW = DAYS_PER_SEASON * (cell + gap) + 8;
  text(ctx, 'SEASON', x0, y0 + 4, 10, PALETTE.muted, 'left', true);
  for (let s = 0; s < SEASONS.length; s += 1) {
    const sx = x0 + s * (seasonW + 10);
    const active = seasonOf(state.day) === SEASONS[s];
    ctx.fillStyle = active ? '#fff3c4' : 'rgba(255,255,255,0.45)';
    roundRect(ctx, sx, y0 + 10, seasonW, 34, 6);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      roundRect(ctx, sx, y0 + 10, seasonW, 34, 6);
      ctx.stroke();
    }
    text(ctx, SEASONS[s].slice(0, 3), sx + 4, y0 + 17, 9, active ? '#8a5a12' : PALETTE.muted, 'left', true);
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const dayNumber = s * DAYS_PER_SEASON + d;
      const cx = sx + 4 + (d - 1) * (cell + gap);
      const cy = y0 + 27;
      const isToday = dayNumber === state.day;
      ctx.fillStyle = isToday ? '#e8821e' : '#e8d9a8';
      ctx.beginPath();
      ctx.arc(cx + cell / 2, cy, isToday ? 8 : 6.5, 0, Math.PI * 2);
      ctx.fill();
      if (dayNumber <= state.day) {
        ctx.fillStyle = isToday ? '#ffffff' : '#7a6a52';
        ctx.font = `700 8px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(d), cx + cell / 2, cy);
      }
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, 64);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 64, FIELD.width, 3);
  text(ctx, '🌻 Sunnybrook Garden', 16, 26, 22, PALETTE.text, 'left', true);
  text(ctx, `🪙 ${state.coins} coins  ·  earned ${state.earned} / ${GOAL_COINS} goal`, 16, 50, 13, PALETTE.muted);
  const weatherIcon = state.weather.rain ? '🌧' : state.weather.id === 'breeze' ? '🍃' : '☀️';
  text(ctx, `${weatherIcon} ${state.weather.name} · ${seasonOf(state.day)}, day ${dayInSeason(state.day)}`, 330, 32, 14, PALETTE.text, 'left', true);
  drawSeasonCalendar(ctx, state);
  // End Day button.
  const b = END_DAY_BUTTON;
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  text(ctx, '🌙 End Day  (N)', b.x + b.w / 2, b.y + b.h / 2 + 1, 14, '#ffffff', 'center', true);
}

function drawSeedBar(ctx, state, mouse) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 560, FIELD.width, 160);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 560, FIELD.width, 3);
  const hint = state.toast && state.toastUntil > 0 ? state.toast : hintFor(state);
  text(ctx, hint, 16, 580, 14, state.toast && state.toastUntil > 0 ? '#8a5a12' : PALETTE.text);
  SEED_SLOTS.length = 0;
  const slotW = 118;
  const slotH = 108;
  const y = 596;
  CROPS.forEach((crop, i) => {
    const x = 16 + i * (slotW + 10);
    const selected = state.selectedCrop === crop.id;
    const count = state.seeds[crop.id] ?? 0;
    const afford = state.coins >= crop.seedCost;
    SEED_SLOTS.push({ x, y, w: slotW, h: slotH, crop: crop.id });
    ctx.fillStyle = selected ? '#fff3c4' : '#ffffff';
    roundRect(ctx, x, y, slotW, slotH, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8821e' : '#d8c9a3';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y, slotW, slotH, 10);
    ctx.stroke();
    text(ctx, crop.name, x + slotW / 2, y + 14, 13, PALETTE.text, 'center', true);
    drawCrop(ctx, crop, 3, x + slotW / 2, y + 52, 0.55);
    text(ctx, `seeds: ${count}`, x + slotW / 2, y + 66, 12, count === 0 ? '#c0392b' : PALETTE.muted, 'center');
    text(ctx, `buy ${crop.seedCost} 🪙`, x + slotW / 2, y + 82, 12, afford ? '#2f7d32' : '#c0392b', 'center');
    text(ctx, `sell ${sellPrice(crop, state.day)}  [${i + 1}]`, x + slotW / 2, y + 98, 11, PALETTE.muted, 'center');
  });
  // Harvest basket, right of the seed slots.
  const bx = 16 + CROPS.length * (slotW + 10) + 6;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, bx, y, FIELD.width - bx - 16, slotH, 10);
  ctx.fill();
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 1.5;
  roundRect(ctx, bx, y, FIELD.width - bx - 16, slotH, 10);
  ctx.stroke();
  text(ctx, '🧺 Harvest basket', bx + 14, y + 18, 14, PALETTE.text, 'left', true);
  const total = CROPS.reduce((sum, c) => sum + (state.basket[c.id] ?? 0), 0);
  text(ctx, `${total} picked this year`, bx + 14, y + 38, 12, PALETTE.muted);
  let hx = bx + 14;
  CROPS.forEach((crop) => {
    const n = state.basket[crop.id] ?? 0;
    if (n === 0) return;
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(hx + 8, y + 66, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `×${n}`, hx + 20, y + 66, 13, PALETTE.text);
    hx += 62;
  });
  if (total === 0) text(ctx, 'Nothing picked yet — harvest a ready crop!', bx + 14, y + 66, 12, PALETTE.muted);
  text(ctx, 'Click a seed to buy · click a bed to plant, water, harvest', bx + 14, y + 92, 11, PALETTE.muted);
}

function drawGarden(ctx, state, mouse, t) {
  // Grass with a soft checker of mowing stripes.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 64, FIELD.width, 496);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 8; i += 1) {
    if (i % 2 === 0) ctx.fillRect(i * 160, 64, 160, 496);
  }
  // A winding path down the middle and a fence along the top.
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(0, 492, FIELD.width, 68);
  ctx.fillStyle = '#a9713f';
  for (let x = 20; x < FIELD.width; x += 64) {
    ctx.fillRect(x, 74, 6, 18);
  }
  ctx.fillRect(0, 78, FIELD.width, 5);
  // Wooden bed frames, then the plots themselves.
  for (let row = 0; row < BEDS.rows; row += 1) {
    const bx = BEDS.originX - 12;
    const by = BEDS.originY + row * (BEDS.plotH + BEDS.gapY) - 10;
    const bw = BEDS.cols * BEDS.plotW + (BEDS.cols - 1) * BEDS.gapX + 24;
    const bh = BEDS.plotH + 20;
    ctx.fillStyle = PALETTE.bedWood;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();
  }
  const hoverPlot = mouse ? plotAt(mouse.x, mouse.y) : -1;
  for (let index = 0; index < state.plots.length; index += 1) {
    drawPlot(ctx, state.plots[index], index, index === hoverPlot, t);
  }
  drawGardener(ctx, state.player, t);
  // Floating "+coins" labels.
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, f.x, f.y, 15, f.colour, 'center', true);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(58,42,24,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 720;
  const h = 470;
  const x = (FIELD.width - w) / 2;
  const y = 110;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  text(ctx, '🌻 Sunnybrook Garden', FIELD.width / 2, y + 52, 40, PALETTE.text, 'center', true);
  text(ctx, 'Grow a garden through four seasons — plant, water, harvest, earn.', FIELD.width / 2, y + 96, 17, PALETTE.muted, 'center');
  const lines = [
    '🖱️ Click a bed to plant the selected seed, water it, or harvest it when ready.',
    '⌨️ WASD / arrows walk · 1–6 pick a seed · N ends the day · M mutes.',
    '🌧️ Rain waters every bed for free. A crop left dry two days in a row wilts.',
    '🍓 Crops pay double in their favourite season — watch the calendar up top.',
    `🪙 Goal: earn ${GOAL_COINS} coins before Winter ends.`,
  ];
  lines.forEach((line, i) => text(ctx, line, FIELD.width / 2, y + 150 + i * 34, 16, PALETTE.text, 'center'));
  const pulse = 0.6 + Math.sin(t * 3) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'Click or press Enter to start', FIELD.width / 2, y + 360, 20, '#2f7d32', 'center', true);
  ctx.globalAlpha = 1;
  if (state.best > 0) text(ctx, `Best year so far: ${state.best} coins earned`, FIELD.width / 2, y + 400, 14, PALETTE.muted, 'center');
}

function drawYearEnd(ctx, state) {
  ctx.fillStyle = 'rgba(58,42,24,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 640;
  const h = 420;
  const x = (FIELD.width - w) / 2;
  const y = 140;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  text(ctx, '❄️ The year is over', FIELD.width / 2, y + 56, 34, PALETTE.text, 'center', true);
  text(ctx, 'Winter has closed the garden gate. Here is how your year went:', FIELD.width / 2, y + 96, 16, PALETTE.muted, 'center');
  const rows = [
    ['Coins earned', `${state.earned}`],
    ['Crops harvested', `${state.harvested}`],
    ['Seeds planted', `${state.planted}`],
    ['Beds watered', `${state.watered}`],
    ['Crops wilted', `${state.wilted}`],
    ['Goal', state.goalReached ? `Reached! (${GOAL_COINS} coins)` : `Not quite (${state.earned} / ${GOAL_COINS})`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 140 + i * 34;
    text(ctx, label, FIELD.width / 2 - 160, ry, 17, PALETTE.text, 'left');
    text(ctx, value, FIELD.width / 2 + 160, ry, 17, PALETTE.text, 'right', true);
  });
  text(ctx, 'Press Enter to plant another year', FIELD.width / 2, y + 366, 18, '#2f7d32', 'center', true);
}

export function render(ctx, state, screen, mouse, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawGarden(ctx, state, screen === SCREEN_PLAY ? mouse : null, t);
  drawTopBar(ctx, state);
  drawSeedBar(ctx, state, mouse);
  if (screen === SCREEN_TITLE) drawTitle(ctx, state, t);
  if (screen === SCREEN_YEAR) drawYearEnd(ctx, state);
}
