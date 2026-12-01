// Emberleaf Garden — input: mouse and keyboard. Clicking is the whole game:
// a seed packet, then a bed; the can, then a bed; a ripe crop, to harvest.
// Every click answers at once with particles and sound (see main.js).

import { CROPS, cropById, isMature } from './crops.js';
import { buySeed, compostBed, harvestBed, plantSeed, waterBed } from './state.js';
import { bedRect, layout } from './render.js';

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function bedAtPoint(x, y) {
  for (let i = 0; i < 12; i++) {
    if (inside({ x, y }, bedRect(i))) return i;
  }
  return -1;
}

// Apply the current tool to a bed. Returns a small event for main.js to
// turn into particles/sound/floats, or null when nothing happened.
export function applyTool(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return null;
  // A ripe crop is always harvested on click, whatever the tool in hand.
  if (bed.cropId && isMature(cropById(bed.cropId), bed.daysGrown)) {
    const res = harvestBed(state, bedIndex);
    if (res.ok) return { type: 'harvest', bed: bedIndex, crop: res.crop, value: res.value };
    return null;
  }
  if (state.tool === 'can') {
    const res = waterBed(state, bedIndex);
    if (res.ok && res.gained > 0) return { type: 'water', bed: bedIndex };
    if (res.ok) return { type: 'wet', bed: bedIndex };
    return null;
  }
  if (state.tool === 'compost') {
    const res = compostBed(state, bedIndex);
    if (res.ok) return { type: 'compost', bed: bedIndex };
    return { type: 'deny', bed: bedIndex, why: res.why };
  }
  const crop = cropById(state.tool);
  if (crop) {
    const res = plantSeed(state, bedIndex);
    if (res.ok) return { type: 'plant', bed: bedIndex, crop };
    return { type: 'deny', bed: bedIndex, why: res.why };
  }
  return null;
}

// Handle a click at design-space (x, y). Returns an event for main.js.
export function handleClick(state, x, y) {
  const L = layout();
  const p = { x, y };
  if (state.screen === 'title') {
    if (x >= 490 && x <= 790 && y >= 500 && y <= 556) return { type: 'start' };
    return null;
  }
  if (state.screen === 'summary') {
    if (x >= 490 && x <= 790 && y >= 500 && y <= 552) return { type: 'continue' };
    return null;
  }
  if (state.screen === 'end') {
    if (x >= 490 && x <= 790 && y >= 500 && y <= 556) return { type: 'restart' };
    return null;
  }
  if (inside(p, L.mute)) return { type: 'mute' };
  if (inside(p, L.endDay)) return { type: 'endday' };
  for (const pkt of L.packets) {
    if (inside(p, pkt.buy)) {
      const res = buySeed(state, pkt.cropId);
      return res.ok ? { type: 'buy', crop: cropById(pkt.cropId) } : { type: 'deny', why: res.why };
    }
    if (inside(p, pkt)) {
      state.tool = pkt.cropId;
      return { type: 'select', tool: pkt.cropId };
    }
  }
  if (inside(p, L.tools.can)) {
    state.tool = 'can';
    return { type: 'select', tool: 'can' };
  }
  if (inside(p, L.tools.compost)) {
    state.tool = 'compost';
    return { type: 'select', tool: 'compost' };
  }
  const bed = bedAtPoint(x, y);
  if (bed >= 0) return applyTool(state, bed);
  return null;
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (state.screen === 'end' && k === 'r') return { type: 'restart' };
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) return { type: 'start' };
  if (state.screen === 'summary' && (k === 'enter' || k === ' ')) return { type: 'continue' };
  if (state.screen !== 'play') return null;
  if (k >= '1' && k <= '5') {
    const crop = CROPS[Number(k) - 1];
    if (crop) {
      state.tool = crop.id;
      return { type: 'select', tool: crop.id };
    }
  }
  if (k === 'w') {
    state.tool = 'can';
    return { type: 'select', tool: 'can' };
  }
  if (k === 'c') {
    state.tool = 'compost';
    return { type: 'select', tool: 'compost' };
  }
  if (k === 'b') {
    const crop = cropById(state.tool);
    if (crop) {
      const res = buySeed(state, crop.id);
      return res.ok ? { type: 'buy', crop } : { type: 'deny', why: res.why };
    }
  }
  if (k === 'e') return { type: 'endday' };
  if (k === 'm') return { type: 'mute' };
  return null;
}
