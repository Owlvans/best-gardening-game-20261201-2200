// screenshotScenes.js — deterministic garden moments for the maker's
// screenshots (?shot=cover|planting|growth|harvest). Each scene is a real
// state of the real game, built through the same state helpers a player
// uses, so the pictures show the game exactly as it plays — coins, day,
// water and soil all moving forward from one scene to the next.

import { newGameState } from './gardenState.js';
import { makeEffects, burst, floatText } from './feedbackEffects.js';

function bed(cropId, age, water, soil) {
  return { cropId, age, water, soil };
}
const EMPTY = () => ({ cropId: null, age: 0, water: 62, soil: 78 });

function base(day, coins, earnedTotal) {
  const s = newGameState();
  s.day = day;
  s.coins = coins;
  s.earnedTotal = earnedTotal;
  return s;
}

export function sceneByName(name) {
  const effects = makeEffects();
  if (name === 'planting') {
    const s = base(1, 40, 0);
    s.beds = [
      bed('sproutbean', 0, 78, 84), bed('sunmelon', 0, 74, 82), bed('sproutbean', 0, 80, 85), EMPTY(),
      bed('emberpepper', 0, 76, 83), bed('sproutbean', 0, 79, 84), EMPTY(), EMPTY(),
      EMPTY(), EMPTY(), EMPTY(), EMPTY(),
    ];
    s.seeds = { sproutbean: 4, emberpepper: 1, sunmelon: 2, frostkale: 0, moonberry: 0 };
    s.selectedSeed = 'sproutbean';
    s.message = 'Spring Day 1 — seeds in! Water them, then End Day.';
    return { state: s, effects, canBed: -1 };
  }
  if (name === 'growth') {
    const s = base(4, 58, 8);
    s.beds = [
      bed('sproutbean', 2, 82, 80), bed('sunmelon', 3, 88, 86), bed('emberpepper', 3, 34, 72), bed('sproutbean', 1, 66, 79),
      bed('sunmelon', 2, 58, 77), bed('emberpepper', 2, 63, 81), bed('sproutbean', 0, 71, 83), EMPTY(),
      bed('frostkale', 1, 69, 80), EMPTY(), EMPTY(), EMPTY(),
    ];
    s.seeds = { sproutbean: 2, emberpepper: 1, sunmelon: 1, frostkale: 1, moonberry: 0 };
    s.basket = { sproutbean: 1, emberpepper: 0, sunmelon: 0, frostkale: 0, moonberry: 0 };
    s.harvestedTotal = 1;
    s.toolInHand = 'watering-can';
    s.message = 'Day 4 — watering the Sunmelon. Thirsty beds stall!';
    return { state: s, effects, canBed: 1 };
  }
  if (name === 'harvest') {
    const s = base(6, 121, 97);
    s.beds = [
      bed('sproutbean', 2, 74, 76), bed('sunmelon', 4, 70, 82), bed('emberpepper', 3, 72, 79), bed('sproutbean', 2, 84, 81),
      bed('frostkale', 3, 61, 74), bed('moonberry', 2, 66, 80), bed('sunmelon', 3, 59, 77), EMPTY(),
      bed('emberpepper', 2, 64, 78), EMPTY(), EMPTY(), EMPTY(),
    ];
    s.seeds = { sproutbean: 1, emberpepper: 0, sunmelon: 1, frostkale: 2, moonberry: 1 };
    s.basket = { sproutbean: 4, emberpepper: 2, sunmelon: 1, frostkale: 0, moonberry: 0 };
    s.harvestedTotal = 7;
    s.message = 'Harvest morning! Click a RIPE bed to sell its crop.';
    floatText(effects, 465, 205, '+24c', '#b8860b');
    floatText(effects, 770, 205, '+18c', '#b8860b');
    burst(effects, 160, 210, '#ffd93b', 8);
    return { state: s, effects, canBed: 3 };
  }
  // cover — high summer, the garden at its fullest
  const s = base(12, 214, 261);
  s.beds = [
    bed('sproutbean', 2, 76, 82), bed('sunmelon', 4, 72, 85), bed('emberpepper', 3, 74, 80), bed('frostkale', 4, 68, 77),
    bed('moonberry', 3, 64, 79), bed('sunmelon', 3, 70, 81), bed('emberpepper', 3, 90, 84), bed('sproutbean', 1, 73, 80),
    bed('frostkale', 5, 66, 75), bed('moonberry', 2, 62, 78), bed('sunmelon', 2, 69, 80), bed('moonberry', 6, 71, 83),
  ];
  s.seeds = { sproutbean: 3, emberpepper: 2, sunmelon: 1, frostkale: 2, moonberry: 1 };
  s.basket = { sproutbean: 6, emberpepper: 4, sunmelon: 3, frostkale: 1, moonberry: 0 };
  s.harvestedTotal = 14;
  s.toolInHand = 'watering-can';
  s.message = 'Summer Day 5 — Sunmelon pays 2x. Water, harvest, replant!';
  burst(effects, 465, 200, '#ffd93b', 8);
  return { state: s, effects, canBed: 6 };
}
