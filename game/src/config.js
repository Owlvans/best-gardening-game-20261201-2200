// Emberleaf Garden — config: one palette, crops, seasons, tuning.
// Every visual in the game draws from PALETTE below, so the whole garden
// shares a single warm, earthy look.

export const PALETTE = {
  ink: '#2e2a23',
  inkSoft: '#5a5142',
  cream: '#f6efdc',
  creamDark: '#e9dfc4',
  paper: '#fffaf0',
  soilDark: '#4a2f1e',
  soil: '#6b4530',
  soilLight: '#8a5f42',
  soilDry: '#9c7a58',
  leaf: '#5d8a4a',
  leafDark: '#3f6b34',
  leafLight: '#8fb573',
  sprout: '#a8c686',
  terracotta: '#c96f3f',
  terracottaDark: '#a8542c',
  gold: '#e2a93e',
  goldSoft: '#f2cd7e',
  water: '#5fa8c9',
  waterDark: '#3d7ea3',
  skySpring: '#cfe8c0',
  skySummer: '#f7e3a1',
  skyAutumn: '#f2c98f',
  skyWinter: '#cdd8e0',
  hillFar: '#9db98a',
  hillNear: '#7ba05b',
  panel: '#fbf4e2',
  panelEdge: '#d9c9a3',
  danger: '#b8452f',
  good: '#4e7d3a',
};

export const SEASONS = [
  { name: 'Spring', days: 7, sky: PALETTE.skySpring, hill: '#a8c48d', accent: '#7ba05b' },
  { name: 'Summer', days: 7, sky: PALETTE.skySummer, hill: '#c9b06a', accent: '#e2a93e' },
  { name: 'Autumn', days: 7, sky: PALETTE.skyAutumn, hill: '#c08a4e', accent: '#c96f3f' },
  { name: 'Winter', days: 7, sky: PALETTE.skyWinter, hill: '#9fb2bd', accent: '#5fa8c9' },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const BEDS = 12; // 3 rows x 4 columns
export const START_COINS = 40;
export const COMPOST_COST = 5;
export const COMPOST_FERTILITY = 50;
export const WATER_AMOUNT = 45;
export const MOISTURE_MIN_FOR_GROWTH = 30;
export const FERTILITY_HARVEST_COST = 25;
export const FALLOW_RECOVERY = 10;
export const LOW_FERTILITY_YIELD = 0.5;

// Weather: moisture change applied at the end of each day.
export const WEATHER = {
  sunny: { label: 'Sunny', moisture: -25, chance: 0.6, icon: 'sun' },
  cloudy: { label: 'Cloudy', moisture: -15, chance: 0.25, icon: 'cloud' },
  rain: { label: 'Rain', moisture: 30, chance: 0.15, icon: 'rain' },
};

export const RANKS = [
  { min: 1000, title: 'Master Gardener', blurb: 'The whole valley talks about your beds.' },
  { min: 500, title: 'Green Thumb', blurb: 'A garden to be proud of.' },
  { min: 200, title: 'Gardener', blurb: 'Solid harvests, season after season.' },
  { min: 0, title: 'Sprout', blurb: 'Every master gardener starts with one seed.' },
];
