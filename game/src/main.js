// Emberleaf Garden — main: boot, game loop, and the screen flow
// (title -> play -> day summary -> final season report). Wires mouse and
// keyboard into input.js and turns every action into particles + sound.

import { newGame, endDay } from './state.js';
import { render, W, H, bedRect } from './render.js';
import { handleClick, handleKey, bedAtPoint } from './input.js';
import { sounds } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotState = shotName ? applyShot(shotName) : null;

let state = shotState || newGame();
// In shot mode the clock is frozen, so every render of the same shot is
// the same picture; in play the clock runs.
let fixedT = shotState ? 1.6 : null;
let last = performance.now();

function toDesign(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

function burst(x, y, kind, color, n = 10) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      kind,
      color,
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 60,
      vy: kind === 'drop' ? 80 + Math.random() * 60 : -20 - Math.random() * 40,
      rot: Math.random() * Math.PI,
      life: 0.6,
      maxLife: 0.6,
    });
  }
}

function floatText(x, y, text, color) {
  state.floats.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

function bedCenter(i) {
  const r = bedRect(i);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function onEvent(ev) {
  if (!ev) return;
  const muted = state.muted;
  switch (ev.type) {
    case 'start':
      state.screen = 'play';
      sounds.click(muted);
      break;
    case 'continue':
      state.screen = 'play';
      sounds.click(muted);
      break;
    case 'restart':
      state = newGame();
      state.screen = 'play';
      sounds.day(muted);
      break;
    case 'mute':
      state.muted = !state.muted;
      break;
    case 'endday': {
      const s = endDay(state);
      sounds.day(muted);
      if (state.screen === 'summary' || state.screen === 'end') break;
      break;
    }
    case 'select':
      sounds.click(muted);
      break;
    case 'buy':
      sounds.coin(muted);
      break;
    case 'deny':
      sounds.deny(muted);
      break;
    case 'plant': {
      const c = bedCenter(ev.bed);
      burst(c.x, c.y - 10, 'leaf', '#5d8a4a', 8);
      sounds.plant(muted);
      break;
    }
    case 'water': {
      const c = bedCenter(ev.bed);
      burst(c.x, c.y - 20, 'drop', '#5fa8c9', 12);
      sounds.water(muted);
      break;
    }
    case 'wet':
      sounds.deny(muted);
      break;
    case 'compost': {
      const c = bedCenter(ev.bed);
      burst(c.x, c.y - 10, 'leaf', '#8a5f42', 10);
      sounds.plant(muted);
      break;
    }
    case 'harvest': {
      const c = bedCenter(ev.bed);
      burst(c.x, c.y - 20, 'leaf', ev.crop.fruit, 12);
      burst(c.x, c.y - 20, 'spark', '#e2a93e', 6);
      floatText(c.x, c.y - 60, `+${ev.value}¢`, '#b9822a');
      sounds.harvest(muted);
      break;
    }
    default:
      break;
  }
}

canvas.addEventListener('mousemove', (e) => {
  const p = toDesign(e);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.hoverBed = state.screen === 'play' ? bedAtPoint(p.x, p.y) : -1;
});

canvas.addEventListener('mousedown', (e) => {
  const p = toDesign(e);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.mouse.down = true;
});

window.addEventListener('mouseup', () => {
  state.mouse.down = false;
});

canvas.addEventListener('click', (e) => {
  const p = toDesign(e);
  onEvent(handleClick(state, p.x, p.y));
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  onEvent(handleKey(state, e.key));
});

function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = fixedT !== null ? fixedT : now / 1000;
  if (fixedT === null) {
    for (const p of state.particles) {
      p.life -= dt;
      p.x += (p.vx || 0) * dt;
      p.y += (p.vy || 0) * dt;
      p.rot = (p.rot || 0) + dt * 2;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floats) {
      f.life -= dt;
      f.y -= 30 * dt;
    }
    state.floats = state.floats.filter((f) => f.life > 0);
  }
  render(ctx, state, t);
  if (!window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(step);
}

requestAnimationFrame(step);
