// playerInput.js — mouse and keyboard play: click a seed packet to hold
// it, click a bed to plant / water / compost / harvest (a ripe bed always
// harvests first), W and C switch the tool in hand, Space or the End Day
// button ends the day. Every action fires its effect and sound at once.

import { CROPS } from './cropCatalog.js';
import { plantSeed, waterBed, compostBed, harvestBed, buySeed, endDay, stageOf } from './gardenState.js';
import { bedRect, seedRect, toolRect, END_DAY_RECT, MUTE_RECT } from './gardenRender.js';
import { burst, splash, floatText } from './feedbackEffects.js';
import { playPlant, playWater, playHarvest, playDawn, playClick, toggleMute } from './soundEffects.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state, effects, hooks) {
  const pos = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (canvas.width / rect.width),
      y: (ev.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  canvas.addEventListener('mousemove', (ev) => {
    const p = pos(ev);
    state.cursor = p;
    state.hoverBed = -1;
    for (let i = 0; i < 12; i++) if (inside(p.x, p.y, bedRect(i))) state.hoverBed = i;
    hooks.redraw();
  });

  canvas.addEventListener('click', (ev) => {
    const p = pos(ev);
    if (inside(p.x, p.y, END_DAY_RECT)) {
      endDay(state);
      playDawn();
      hooks.redraw();
      return;
    }
    if (inside(p.x, p.y, MUTE_RECT)) {
      hooks.setMuted(toggleMute());
      hooks.redraw();
      return;
    }
    for (let i = 0; i < CROPS.length; i++) {
      const r = seedRect(i);
      if (inside(p.x, p.y, r)) {
        // the little price pill buys a seed; the rest of the packet selects it
        if (p.x > r.x + r.w - 58 && p.y > r.y + r.h - 36) buySeed(state, CROPS[i].id);
        else state.selectedSeed = CROPS[i].id;
        playClick();
        hooks.redraw();
        return;
      }
    }
    const tools = ['watering-can', 'compost'];
    for (let i = 0; i < tools.length; i++) {
      if (inside(p.x, p.y, toolRect(i))) {
        state.toolInHand = tools[i];
        playClick();
        hooks.redraw();
        return;
      }
    }
    for (let i = 0; i < 12; i++) {
      const r = bedRect(i);
      if (!inside(p.x, p.y, r)) continue;
      const cx = r.x + r.w / 2, gy = r.y + r.h - 40;
      const bed = state.beds[i];
      if (bed.cropId && stageOf(bed) === 4) {
        const res = harvestBed(state, i);
        if (res) {
          burst(effects, cx, gy - 30, '#ffd93b', 12);
          floatText(effects, cx, gy - 66, `+${res.paid}c${res.inStarSeason ? ' ★2x!' : ''}`);
          playHarvest();
        }
      } else if (!bed.cropId) {
        const res = plantSeed(state, i);
        if (res) {
          burst(effects, cx, gy, '#a8e063', 7);
          playPlant();
        }
      } else if (state.toolInHand === 'compost') {
        if (compostBed(state, i)) {
          burst(effects, cx, gy, '#7ec850', 8);
          playClick();
        }
      } else {
        waterBed(state, i);
        splash(effects, cx, gy - 6);
        playWater();
        hooks.setCanBed(i);
        setTimeout(() => { hooks.setCanBed(-1); hooks.redraw(); }, 650);
      }
      hooks.redraw();
      return;
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'w' || ev.key === 'W') state.toolInHand = 'watering-can';
    else if (ev.key === 'c' || ev.key === 'C') state.toolInHand = 'compost';
    else if (ev.key === ' ') {
      ev.preventDefault();
      endDay(state);
      playDawn();
    } else if (/^[1-5]$/.test(ev.key)) state.selectedSeed = CROPS[Number(ev.key) - 1].id;
    else return;
    hooks.redraw();
  });
}
