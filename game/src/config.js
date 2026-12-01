// Sunnybrook Garden — every tuning number, crop and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 22,
  speed: 300,
  startX: 640,
  startY: 470,
};

/** Garden beds: 4 rows x 6 plots, laid out in the middle of the field. */
export const BEDS = {
  cols: 6,
  rows: 4,
  plotW: 118,
  plotH: 78,
  gapX: 26,
  gapY: 24,
  originX: 150,
  originY: 96,
};

/** Growth stages a crop passes through, by progress 0..1. */
export const STAGES = ['seed', 'sprout', 'growing', 'ready'];

/**
 * The five crops. daysToGrow is in watered days; a dry day grows nothing and
 * a second dry day in a row wilts the crop. favourite is the season that
 * pays double for it; hardy crops ignore winter's slow growth.
 */
export const CROPS = [
  { id: 'radish', name: 'Radish', seedCost: 3, sellPrice: 7, daysToGrow: 1, favourite: 'Spring', hardy: false, colour: '#e2543e', leaf: '#3f9e4d' },
  { id: 'lettuce', name: 'Lettuce', seedCost: 5, sellPrice: 13, daysToGrow: 2, favourite: 'Spring', hardy: false, colour: '#7dc383', leaf: '#4c9a52' },
  { id: 'tomato', name: 'Tomato', seedCost: 8, sellPrice: 24, daysToGrow: 3, favourite: 'Summer', hardy: false, colour: '#d9382b', leaf: '#2f7d32' },
  { id: 'sunflower', name: 'Sunflower', seedCost: 6, sellPrice: 16, daysToGrow: 2, favourite: 'Summer', hardy: true, colour: '#f2b705', leaf: '#3f9e4d' },
  { id: 'pumpkin', name: 'Pumpkin', seedCost: 12, sellPrice: 42, daysToGrow: 5, favourite: 'Autumn', hardy: false, colour: '#e8821e', leaf: '#2f7d32' },
  { id: 'strawberry', name: 'Strawberry', seedCost: 10, sellPrice: 32, daysToGrow: 4, favourite: 'Spring', hardy: false, colour: '#e83e6b', leaf: '#3f9e4d' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_DAYS = 28;

/** Weather rolled fresh each morning; rain waters every bed for free. */
export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', growth: 1, rain: false },
  { id: 'cloudy', name: 'Cloudy', growth: 1, rain: false },
  { id: 'rain', name: 'Rainy', growth: 1, rain: true },
  { id: 'breeze', name: 'Breezy', growth: 1, rain: false },
];

export const START_COINS = 40;
export const GOAL_COINS = 300;

export const PALETTE = {
  sky: '#bfe3f0',
  grass: '#8fce6e',
  grassDark: '#7cbd5e',
  path: '#e8d9a8',
  soil: '#6b4a2f',
  soilTilled: '#7d5a38',
  soilWet: '#4e3421',
  bedWood: '#a9713f',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  text: '#3a2a18',
  muted: '#7a6a52',
  gold: '#f2b705',
  water: '#4db2e8',
  heart: '#e2543e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
