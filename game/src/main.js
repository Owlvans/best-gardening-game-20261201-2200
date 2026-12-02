// main.js — boots Glowroot Garden: builds the opening garden (or the
// requested screenshot scene), wires the player's input, and runs the
// render loop that animates water, sparkles and floating harvest text.

import { newGameState } from './gardenState.js';
import { drawGame } from './gardenRender.js';
import { makeEffects, stepEffects } from './feedbackEffects.js';
import { attachInput } from './playerInput.js';
import { sceneByName } from './screenshotScenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let state;
let effects;
let canBed = -1;
let muted = false;

if (shotName) {
  const scene = sceneByName(shotName);
  state = scene.state;
  effects = scene.effects;
  canBed = scene.canBed;
} else {
  state = newGameState();
  effects = makeEffects();
  // an opening garden that already teaches the game: a few seeds in
  state.beds[0] = { cropId: 'sproutbean', age: 0, water: 78, soil: 84 };
  state.beds[1] = { cropId: 'sunmelon', age: 0, water: 74, soil: 82 };
  state.seeds.sproutbean = 3;
  state.seeds.sunmelon = 1;
}

attachInput(canvas, state, effects, {
  redraw: () => drawGame(ctx, state, effects, canBed, muted),
  setCanBed: (i) => { canBed = i; },
  setMuted: (m) => { muted = m; },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  if (!shotName) stepEffects(effects, dt / 16.7);
  drawGame(ctx, state, effects, canBed, muted);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
