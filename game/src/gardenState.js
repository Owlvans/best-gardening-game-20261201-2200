// gardenState.js — the living garden: coins, day, twelve beds, the seed
// store and the harvest basket. Water and soil health carry between days;
// a thirsty bed stalls instead of growing, rich soil speeds a crop up.

import { CROPS, cropById, stageOf } from './cropCatalog.js';
import { seasonOfDay, weatherOfDay } from './seasonCalendar.js';

export function emptyBed() {
  return { cropId: null, age: 0, water: 62, soil: 78 };
}

export function newGameState() {
  return {
    day: 1,
    coins: 40,
    earnedTotal: 0,
    beds: Array.from({ length: 12 }, emptyBed),
    seeds: { sproutbean: 4, emberpepper: 1, sunmelon: 2, frostkale: 0, moonberry: 0 },
    basket: { sproutbean: 0, emberpepper: 0, sunmelon: 0, frostkale: 0, moonberry: 0 },
    harvestedTotal: 0,
    selectedSeed: 'sproutbean',
    toolInHand: 'watering-can',
    hoverBed: -1,
    message: 'Pick a seed packet, then click a bed to plant.',
  };
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const crop = cropById(state.selectedSeed);
  if (bed.cropId || state.seeds[crop.id] <= 0) return null;
  state.seeds[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.age = 0;
  return { kind: 'plant', bedIndex, crop };
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  bed.water = Math.min(100, bed.water + 48);
  return { kind: 'water', bedIndex };
}

export function compostBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.coins < 5) return null;
  state.coins -= 5;
  bed.soil = Math.min(100, bed.soil + 34);
  return { kind: 'compost', bedIndex };
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.cropId || stageOf(bed) !== 4) return null;
  const crop = cropById(bed.cropId);
  const inStarSeason = seasonOfDay(state.day).starCrop === crop.name;
  const paid = crop.sellPrice * (inStarSeason ? 2 : 1);
  state.coins += paid;
  state.earnedTotal += paid;
  state.basket[crop.id] += 1;
  state.harvestedTotal += 1;
  if (Math.random() < 0.35) state.seeds[crop.id] += 1; // a ripe crop drops a seed back
  const result = { kind: 'harvest', bedIndex, crop, paid, inStarSeason };
  bed.cropId = null;
  bed.age = 0;
  bed.soil = Math.max(30, bed.soil - 18); // harvesting tires the soil a little
  return result;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.selectedSeed = cropId;
  return true;
}

// Ending the day is the heartbeat: weather lands, water is drunk, and only
// a watered bed grows. Rich soil (75+) grows a bonus half-step every day.
export function endDay(state) {
  const weather = weatherOfDay(state.day + 1);
  for (const bed of state.beds) {
    if (weather === 'Rain') bed.water = Math.min(100, bed.water + 55);
    if (weather === 'Sunny') bed.water = Math.max(0, bed.water - 26);
    else if (weather === 'Cloudy') bed.water = Math.max(0, bed.water - 14);
    if (bed.cropId && bed.water >= 20) {
      bed.age += bed.soil >= 75 ? 1 : 0.6;
      const crop = cropById(bed.cropId);
      if (bed.age > crop.days) bed.age = crop.days;
      bed.water = Math.max(0, bed.water - 18);
    }
  }
  state.day += 1;
  state.message = weather === 'Rain'
    ? 'Rain overnight — every bed drank deep. Growth surged!'
    : `A new morning. ${seasonOfDay(state.day).name} rewards ${seasonOfDay(state.day).starCrop}.`;
  return weather;
}

export { CROPS, stageOf };
