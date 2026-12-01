// Emberleaf Garden — shots: deterministic game states for the screenshots.
// ?shot=start|growth|harvest|cover opens the game mid-play in a fixed state
// (no title screen, no randomness), so each screenshot is a real render of
// the game's own code showing the garden at a different moment. Together the
// four shots show beds at several growth stages, the watering can in hand,
// the seed and harvest inventory, and the season calendar — with growth
// visibly progressing from shot to shot.

import { newGame } from './state.js';

function setBed(state, i, cropId, daysGrown, moisture, fertility) {
  const bed = state.beds[i];
  bed.cropId = cropId;
  bed.daysGrown = daysGrown;
  bed.moisture = moisture;
  bed.fertility = fertility;
  bed.plantedDay = 1;
}

function base(state, day, coins, weather) {
  state.screen = 'play';
  state.day = day;
  state.coins = coins;
  state.weather = weather;
  state.particles = [];
  state.floats = [];
}

// Day 1, Spring: fresh beds, first seeds in the ground.
export function shotStart() {
  const s = newGame();
  base(s, 1, 40, 'sunny');
  s.tool = 'bean';
  s.mouse = { x: 777, y: 165, down: false }; // seed in hand over an empty bed
  setBed(s, 0, 'bean', 0, 80, 85);
  setBed(s, 1, 'melon', 0, 75, 85);
  setBed(s, 4, 'pepper', 0, 70, 80);
  setBed(s, 5, 'bean', 0, 65, 80);
  s.beds[2].moisture = 55;
  s.beds[3].moisture = 60;
  s.beds[6].moisture = 58;
  s.beds[7].moisture = 62;
  return s;
}

// Day 4, Spring: crops at stages 1–3, the can in hand over a thirsty bed.
export function shotGrowth() {
  const s = newGame();
  base(s, 4, 58, 'sunny');
  s.tool = 'can';
  s.mouse = { x: 512, y: 185, down: true }; // can in hand over a young melon
  s.seeds = { bean: 2, pepper: 1, melon: 1, kale: 1, berry: 0 };
  s.harvest = { bean: 1, pepper: 0, melon: 0, kale: 0, berry: 0 };
  s.totalHarvested = 1;
  s.totalEarned = 8;
  setBed(s, 0, 'bean', 2, 55, 70); // mature
  setBed(s, 1, 'melon', 2, 45, 75);
  setBed(s, 2, 'pepper', 2, 28, 70); // thirsty
  setBed(s, 3, 'bean', 1, 70, 80);
  setBed(s, 4, 'melon', 1, 65, 80);
  setBed(s, 5, 'pepper', 1, 60, 75);
  setBed(s, 6, 'bean', 0, 80, 85);
  setBed(s, 8, 'kale', 1, 72, 80);
  s.particles = [
    { kind: 'drop', x: 540, y: 250, life: 0.5, maxLife: 0.6, vy: 90 },
    { kind: 'drop', x: 552, y: 262, life: 0.4, maxLife: 0.6, vy: 90 },
    { kind: 'drop', x: 528, y: 258, life: 0.55, maxLife: 0.6, vy: 90 },
  ];
  return s;
}

// Day 6, Spring: first big harvest — ripe beans, peppers and melons.
export function shotHarvest() {
  const s = newGame();
  base(s, 6, 121, 'cloudy');
  s.tool = 'can';
  s.mouse = { x: 1051, y: 165, down: false }; // can in hand over a ripe bed
  s.seeds = { bean: 1, pepper: 0, melon: 1, kale: 2, berry: 1 };
  s.harvest = { bean: 4, pepper: 2, melon: 1, kale: 0, berry: 0 };
  s.totalHarvested = 7;
  s.totalEarned = 97;
  setBed(s, 0, 'bean', 2, 60, 60); // mature
  setBed(s, 1, 'melon', 4, 55, 60); // mature
  setBed(s, 2, 'pepper', 3, 50, 55); // mature
  setBed(s, 3, 'bean', 2, 62, 60); // mature
  setBed(s, 4, 'kale', 2, 70, 80);
  setBed(s, 5, 'berry', 1, 68, 80);
  setBed(s, 6, 'melon', 2, 66, 75);
  setBed(s, 8, 'pepper', 1, 74, 80);
  return s;
}

// Day 12, Summer: the cover — every stage on screen at once, can in hand,
// a full basket, and the calendar deep into Summer.
export function shotCover() {
  const s = newGame();
  base(s, 12, 214, 'sunny');
  s.tool = 'can';
  s.mouse = { x: 786, y: 330, down: true }; // can in hand over a flowering bed
  s.seeds = { bean: 3, pepper: 2, melon: 1, kale: 2, berry: 1 };
  s.harvest = { bean: 6, pepper: 4, melon: 3, kale: 1, berry: 0 };
  s.totalHarvested = 14;
  s.totalEarned = 261;
  setBed(s, 0, 'bean', 2, 58, 55); // mature
  setBed(s, 1, 'melon', 4, 62, 60); // mature
  setBed(s, 2, 'pepper', 3, 55, 55); // mature
  setBed(s, 3, 'kale', 3, 70, 80); // flowering
  setBed(s, 4, 'berry', 2, 66, 80); // young cane
  setBed(s, 5, 'melon', 3, 48, 70); // flowering
  setBed(s, 6, 'pepper', 2, 42, 70);
  setBed(s, 7, 'bean', 1, 75, 85); // sprout
  setBed(s, 8, 'kale', 4, 60, 65); // mature
  setBed(s, 9, 'berry', 1, 72, 80);
  setBed(s, 10, 'melon', 2, 64, 75);
  s.beds[11].moisture = 24; // one thirsty empty bed, dry cracks
  s.beds[11].fertility = 45;
  s.particles = [
    { kind: 'drop', x: 814, y: 402, life: 0.5, maxLife: 0.6, vy: 90 },
    { kind: 'drop', x: 826, y: 414, life: 0.4, maxLife: 0.6, vy: 90 },
    { kind: 'drop', x: 802, y: 410, life: 0.55, maxLife: 0.6, vy: 90 },
    { kind: 'spark', x: 240, y: 150, life: 0.7, maxLife: 0.8, vy: -12 },
    { kind: 'spark', x: 1060, y: 300, life: 0.6, maxLife: 0.8, vy: -12 },
  ];
  return s;
}

export function applyShot(name) {
  switch (name) {
    case 'start': return shotStart();
    case 'growth': return shotGrowth();
    case 'harvest': return shotHarvest();
    case 'cover': return shotCover();
    default: return null;
  }
}
