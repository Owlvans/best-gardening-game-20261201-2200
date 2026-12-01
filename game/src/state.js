// Emberleaf Garden — state: the whole game in one plain object, plus the
// rules that move it forward a day. Water and soil carry between days:
// moisture falls (or rain tops it up) and fertility only recovers on a
// fallow bed or with compost.

import {
  BEDS, COMPOST_COST, COMPOST_FERTILITY, DAYS_PER_SEASON, FALLOW_RECOVERY,
  FERTILITY_HARVEST_COST, LOW_FERTILITY_YIELD, MOISTURE_MIN_FOR_GROWTH,
  SEASONS, START_COINS, TOTAL_DAYS, WATER_AMOUNT, WEATHER,
} from './config.js';
import { CROPS, cropById, isMature, salePrice } from './crops.js';

export function makeBed() {
  return {
    cropId: null, // null = empty bed
    daysGrown: 0,
    moisture: 60,
    fertility: 80,
    plantedDay: -1,
  };
}

export function newGame() {
  return {
    screen: 'title', // title | play | summary | end
    day: 1, // 1..28
    coins: START_COINS,
    totalEarned: 0,
    totalHarvested: 0,
    seeds: { bean: 4, pepper: 1, melon: 2, kale: 0, berry: 0 },
    harvest: { bean: 0, pepper: 0, melon: 0, kale: 0, berry: 0 },
    beds: Array.from({ length: BEDS }, () => makeBed()),
    tool: 'can', // 'can' | 'compost' | crop id
    weather: 'sunny',
    lastSummary: null,
    hoverBed: -1,
    mouse: { x: -100, y: -100, down: false },
    particles: [],
    floats: [], // floating +coin texts
    selectedBed: -1,
    muted: false,
    dayStartedAt: 0,
  };
}

export function seasonIndex(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonDay(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function pickWeather(rng) {
  const roll = rng();
  let acc = 0;
  for (const [key, w] of Object.entries(WEATHER)) {
    acc += w.chance;
    if (roll <= acc) return key;
  }
  return 'sunny';
}

// --- actions (each answers at once: state changes, particles, sound) ---

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const cropId = state.tool;
  if (!bed || bed.cropId) return { ok: false, why: 'bed busy' };
  const crop = cropById(cropId);
  if (!crop) return { ok: false, why: 'pick a seed first' };
  if ((state.seeds[cropId] || 0) <= 0) return { ok: false, why: 'no seeds' };
  state.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.daysGrown = 0;
  bed.plantedDay = state.day;
  return { ok: true, crop };
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return { ok: false };
  const before = bed.moisture;
  bed.moisture = Math.min(100, bed.moisture + WATER_AMOUNT);
  return { ok: true, gained: bed.moisture - before };
}

export function compostBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.cropId) return { ok: false, why: 'needs an empty bed' };
  if (state.coins < COMPOST_COST) return { ok: false, why: 'not enough coins' };
  if (bed.fertility >= 100) return { ok: false, why: 'already rich soil' };
  state.coins -= COMPOST_COST;
  bed.fertility = Math.min(100, bed.fertility + COMPOST_FERTILITY);
  return { ok: true };
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.cropId) return { ok: false };
  const crop = cropById(bed.cropId);
  if (!isMature(crop, bed.daysGrown)) return { ok: false, why: 'not ripe yet' };
  const rich = bed.fertility >= 50;
  const price = salePrice(crop, seasonIndex(state.day));
  const value = Math.max(1, Math.round(price * (rich ? 1 : LOW_FERTILITY_YIELD)));
  state.coins += value;
  state.totalEarned += value;
  state.totalHarvested += 1;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  bed.cropId = null;
  bed.daysGrown = 0;
  bed.fertility = Math.max(0, bed.fertility - FERTILITY_HARVEST_COST);
  return { ok: true, crop, value, rich };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false };
  if (state.coins < crop.seedCost) return { ok: false, why: 'not enough coins' };
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return { ok: true, crop };
}

// --- the day turns over: weather, moisture, growth, fallow recovery ---

export function endDay(state, rng = Math.random) {
  const weather = pickWeather(rng);
  state.weather = weather;
  const delta = WEATHER[weather].moisture;
  let grown = 0;
  let thirsty = 0;
  let earned = 0;
  for (const bed of state.beds) {
    bed.moisture = Math.max(0, Math.min(100, bed.moisture + delta));
    if (!bed.cropId) {
      bed.fertility = Math.min(100, bed.fertility + FALLOW_RECOVERY);
      continue;
    }
    const crop = cropById(bed.cropId);
    if (bed.moisture >= MOISTURE_MIN_FOR_GROWTH) {
      if (!isMature(crop, bed.daysGrown)) {
        bed.daysGrown += 1;
        grown += 1;
      }
    } else {
      thirsty += 1;
    }
  }
  const summary = {
    day: state.day,
    weather,
    grown,
    thirsty,
    earned,
    seasonChanged: seasonIndex(state.day + 1) !== seasonIndex(state.day),
  };
  state.lastSummary = summary;
  if (state.day >= TOTAL_DAYS) {
    state.screen = 'end';
  } else {
    state.day += 1;
    state.screen = 'summary';
  }
  return summary;
}

export function seedCount(state) {
  return CROPS.reduce((n, c) => n + (state.seeds[c.id] || 0), 0);
}

export function harvestCount(state) {
  return CROPS.reduce((n, c) => n + (state.harvest[c.id] || 0), 0);
}
