// Emberleaf Garden — render: everything the player sees, drawn on one canvas.
// One palette (see config.js), soft shadows and gradients throughout so the
// garden has depth instead of flat vector colour. Layout is fixed at
// 1280x800 design pixels and scaled to the window.

import { PALETTE, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, RANKS } from './config.js';
import { CROPS, cropById, isMature, salePrice, stageFor } from './crops.js';
import { seasonIndex, seasonDay } from './state.js';
import { drawPlant } from './plants.js';

export const W = 1280;
export const H = 800;

// --- layout ---------------------------------------------------------------

export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return { x: 104 + col * 274, y: 104 + row * 152, w: 250, h: 122 };
}

export function layout() {
  const packets = CROPS.map((c, i) => ({
    cropId: c.id,
    x: 24 + i * 132,
    y: 668,
    w: 124,
    h: 108,
    buy: { x: 24 + i * 132 + 86, y: 668 + 86, w: 32, h: 18 },
  }));
  return {
    topBar: { x: 0, y: 0, w: W, h: 78 },
    calendar: { x: 330, y: 12, w: 616, h: 54 },
    endDay: { x: 1118, y: 16, w: 146, h: 46 },
    mute: { x: 1070, y: 20, w: 40, h: 38 },
    toolbar: { x: 0, y: 646, w: W, h: 154 },
    packets,
    tools: {
      can: { x: 712, y: 668, w: 92, h: 108 },
      compost: { x: 812, y: 668, w: 92, h: 108 },
    },
    harvest: { x: 924, y: 660, w: 340, h: 124 },
    beds: Array.from({ length: 12 }, (_, i) => bedRect(i)),
  };
}

// --- helpers --------------------------------------------------------------

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, r = 12) {
  ctx.save();
  ctx.shadowColor = 'rgba(46,42,35,0.18)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
}

function txt(ctx, s, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(s, x, y);
}

function coin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9822a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#8a6414';
  ctx.font = `bold ${Math.round(r * 1.1)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¢', x, y + 0.5);
}

// --- sky, hills, beds ------------------------------------------------------

function drawSky(ctx, state, t) {
  const season = SEASONS[seasonIndex(state.day)];
  const g = ctx.createLinearGradient(0, 0, 0, 660);
  g.addColorStop(0, season.sky);
  g.addColorStop(1, '#f6efdc');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 660);
  // Sun with soft halo.
  const sunX = 1180;
  const sunY = 96;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 70);
  halo.addColorStop(0, 'rgba(242,205,126,0.9)');
  halo.addColorStop(1, 'rgba(242,205,126,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 70, sunY - 70, 140, 140);
  ctx.fillStyle = PALETTE.goldSoft;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  // Rolling hills.
  ctx.fillStyle = season.hill;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 560 + Math.sin(t * 0.2) * 2, 640, 620);
  ctx.quadraticCurveTo(960, 668, 1280, 600);
  ctx.lineTo(1280, 660);
  ctx.lineTo(0, 660);
  ctx.closePath();
  ctx.fill();
  // Fence posts along the back.
  ctx.fillStyle = '#8a6a4a';
  for (let x = 60; x < W; x += 120) {
    ctx.fillRect(x, 596, 8, 44);
  }
  ctx.fillRect(0, 606, W, 5);
}

function drawBed(ctx, state, i, t) {
  const bed = state.beds[i];
  const r = bedRect(i);
  const wet = bed.moisture / 100;
  const hovered = state.hoverBed === i;
  ctx.save();
  if (hovered) {
    ctx.shadowColor = 'rgba(201,111,63,0.7)';
    ctx.shadowBlur = 16;
  }
  const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  g.addColorStop(0, wet > 0.5 ? PALETTE.soil : PALETTE.soilLight);
  g.addColorStop(1, wet > 0.5 ? PALETTE.soilDark : PALETTE.soilDry);
  ctx.fillStyle = g;
  rr(ctx, r.x, r.y, r.w, r.h, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = hovered ? PALETTE.terracotta : 'rgba(74,47,30,0.55)';
  ctx.lineWidth = hovered ? 3 : 2;
  rr(ctx, r.x, r.y, r.w, r.h, 16);
  ctx.stroke();
  // Soil speckles.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  const seed = i * 37 + 11;
  for (let k = 0; k < 14; k++) {
    const px = r.x + 14 + ((seed * (k + 3) * 53) % (r.w - 28));
    const py = r.y + 12 + ((seed * (k + 7) * 29) % (r.h - 46));
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dry cracks when thirsty.
  if (bed.moisture < 30 && !bed.cropId) {
    ctx.strokeStyle = 'rgba(58,36,21,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 60, r.y + 40);
    ctx.lineTo(r.x + 84, r.y + 62);
    ctx.lineTo(r.x + 76, r.y + 84);
    ctx.moveTo(r.x + 170, r.y + 34);
    ctx.lineTo(r.x + 150, r.y + 58);
    ctx.lineTo(r.x + 164, r.y + 78);
    ctx.stroke();
  }
  // The plant itself.
  if (bed.cropId) {
    const crop = cropById(bed.cropId);
    const stage = stageFor(crop, bed.daysGrown);
    drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, r.w, t);
    // Crop name + days.
    const label = isMature(crop, bed.daysGrown)
      ? `${crop.name} — ripe!`
      : `${crop.name} · day ${bed.daysGrown + 1}/${crop.growDays}`;
    txt(ctx, label, r.x + r.w / 2, r.y + r.h - 8, 'bold 12px "Trebuchet MS", Verdana, sans-serif', isMature(crop, bed.daysGrown) ? PALETTE.goldSoft : '#f6efdc', 'center');
  } else {
    txt(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h - 8, 'italic 12px Georgia, serif', 'rgba(246,239,220,0.75)', 'center');
  }
  // Moisture + fertility bars along the TOP of the bed, clear of the plant
  // and of the crop name at the bottom.
  const barW = 105;
  const bx = r.x + 10;
  const by = r.y + 16;
  txt(ctx, 'water', bx + barW / 2, by - 4, '9px "Trebuchet MS", Verdana, sans-serif', 'rgba(246,239,220,0.85)', 'center');
  txt(ctx, 'soil', bx + 125 + barW / 2, by - 4, '9px "Trebuchet MS", Verdana, sans-serif', 'rgba(246,239,220,0.85)', 'center');
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, bx, by, barW, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = bed.moisture < 30 ? PALETTE.danger : PALETTE.water;
  rr(ctx, bx, by, Math.max(7, barW * (bed.moisture / 100)), 7, 3.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, bx + 125, by, barW, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = bed.fertility < 50 ? PALETTE.gold : PALETTE.leaf;
  rr(ctx, bx + 125, by, Math.max(7, barW * (bed.fertility / 100)), 7, 3.5);
  ctx.fill();
  // Mature sparkle.
  if (bed.cropId && isMature(cropById(bed.cropId), bed.daysGrown)) {
    const tw = 0.6 + 0.4 * Math.sin(t * 4 + i);
    ctx.fillStyle = `rgba(255, 244, 200, ${tw})`;
    for (const [dx, dy] of [[-40, -52], [36, -64], [0, -78]]) {
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 + dx, r.y + 60 + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// --- top bar: title, season calendar, weather, coins, End Day --------------

function drawCalendar(ctx, state) {
  const L = layout();
  const cal = L.calendar;
  panel(ctx, cal.x - 8, cal.y - 4, cal.w + 16, cal.h + 8, 10);
  const cellW = 20;
  const cellH = 20;
  const gap = 2;
  for (let s = 0; s < 4; s++) {
    const season = SEASONS[s];
    const sx = cal.x + s * (7 * (cellW + gap)) + s * 10;
    txt(ctx, season.name, sx + (7 * (cellW + gap)) / 2 - gap / 2, cal.y + 10, 'bold 10px "Trebuchet MS", Verdana, sans-serif', season.accent, 'center');
    for (let d = 0; d < 7; d++) {
      const dayNum = s * 7 + d + 1;
      const cx = sx + d * (cellW + gap);
      const cy = cal.y + 16;
      const isToday = dayNum === state.day;
      const isPast = dayNum < state.day;
      ctx.fillStyle = isToday ? PALETTE.gold : isPast ? season.accent : season.sky;
      ctx.globalAlpha = isPast && !isToday ? 0.55 : 1;
      rr(ctx, cx, cy, cellW, cellH, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (isToday) {
        ctx.strokeStyle = PALETTE.terracottaDark;
        ctx.lineWidth = 2.5;
        rr(ctx, cx, cy, cellW, cellH, 4);
        ctx.stroke();
      }
      txt(ctx, String(d + 1), cx + cellW / 2, cy + 14, 'bold 10px "Trebuchet MS", Verdana, sans-serif', isToday ? '#fff' : PALETTE.ink, 'center');
    }
  }
  // The gold-outlined cell is today; the season name sits by the weather.
}

function drawTopBar(ctx, state) {
  const L = layout();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, W, 78);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(0, 76, W, 2);
  txt(ctx, 'Emberleaf Garden', 20, 32, 'bold 28px Georgia, serif', PALETTE.ink);
  coin(ctx, 30, 58, 11);
  txt(ctx, `${state.coins}`, 46, 62, 'bold 18px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink);
  txt(ctx, `earned ${state.totalEarned} total`, 96, 62, '13px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft);
  drawCalendar(ctx, state);
  // Weather: a small drawn icon + word (no emoji font needed).
  // Icon centred at x=988, label left-aligned at x=1012.
  const wx = 1050;
  const wy = 26;
  if (state.weather === 'sunny') {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(wx - 62, wy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(wx - 62 + Math.cos(a) * 12, wy + Math.sin(a) * 12);
      ctx.lineTo(wx - 62 + Math.cos(a) * 16, wy + Math.sin(a) * 16);
      ctx.stroke();
    }
  } else if (state.weather === 'cloudy') {
    ctx.fillStyle = '#9aa5a0';
    ctx.beginPath();
    ctx.ellipse(wx - 62, wy, 13, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(wx - 52, wy + 2, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7d99a8';
    ctx.beginPath();
    ctx.ellipse(wx - 62, wy - 2, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.water;
    ctx.lineWidth = 2;
    for (const dx of [-8, -2, 4]) {
      ctx.beginPath();
      ctx.moveTo(wx - 62 + dx, wy + 8);
      ctx.lineTo(wx - 64 + dx, wy + 14);
      ctx.stroke();
    }
  }
  const w = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain' }[state.weather] || state.weather;
  txt(ctx, w, wx - 38, 34, 'bold 15px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'left');
  txt(ctx, SEASONS[seasonIndex(state.day)].name, wx - 38, 58, '13px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft, 'left');
  // Mute.
  ctx.fillStyle = PALETTE.creamDark;
  rr(ctx, L.mute.x, L.mute.y, L.mute.w, L.mute.h, 8);
  ctx.fill();
  txt(ctx, state.muted ? '×' : '♪', L.mute.x + 20, L.mute.y + 25, 'bold 18px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  // End Day button.
  const e = L.endDay;
  ctx.save();
  ctx.shadowColor = 'rgba(46,42,35,0.25)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = PALETTE.terracotta;
  rr(ctx, e.x, e.y, e.w, e.h, 10);
  ctx.fill();
  ctx.restore();
  txt(ctx, 'End Day  ▸', e.x + e.w / 2, e.y + 29, 'bold 17px "Trebuchet MS", Verdana, sans-serif', '#fff', 'center');
}

// --- bottom toolbar: seeds, tools, harvest ---------------------------------

function drawSeedPacket(ctx, state, p) {
  const crop = cropById(p.cropId);
  const count = state.seeds[p.cropId] || 0;
  const selected = state.tool === p.cropId;
  ctx.save();
  if (selected) {
    ctx.shadowColor = 'rgba(201,111,63,0.8)';
    ctx.shadowBlur = 12;
  }
  ctx.fillStyle = count > 0 ? PALETTE.paper : '#efe8d2';
  rr(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = selected ? PALETTE.terracotta : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 3 : 1.5;
  rr(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.stroke();
  // Seed dots in crop colour, centred below the name.
  ctx.fillStyle = crop.fruit;
  for (const [dx, dy] of [[-14, 0], [0, -4], [14, 0]]) {
    ctx.beginPath();
    ctx.arc(p.x + 62 + dx * 0.7, p.y + 44 + dy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  txt(ctx, crop.name, p.x + 10, p.y + 22, 'bold 12px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'left');
  txt(ctx, `${crop.growDays}d · ${crop.sellPrice}¢${seasonIndex(state.day) === crop.starSeason ? ' ★2×' : ''}`, p.x + 62, p.y + 62, '11px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft, 'center');
  txt(ctx, `seeds: ${count}`, p.x + 62, p.y + 80, 'bold 13px "Trebuchet MS", Verdana, sans-serif', count > 0 ? PALETTE.good : PALETTE.danger, 'center');
  // Buy button, bottom right.
  ctx.fillStyle = state.coins >= crop.seedCost ? PALETTE.leaf : '#b9ac8d';
  rr(ctx, p.buy.x, p.buy.y, p.buy.w, p.buy.h, 6);
  ctx.fill();
  txt(ctx, `+${crop.seedCost}¢`, p.buy.x + 16, p.buy.y + 13, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#fff', 'center');
  txt(ctx, selected ? 'selected' : 'click to plant', p.x + 10, p.y + 99, '11px "Trebuchet MS", Verdana, sans-serif', selected ? PALETTE.terracotta : PALETTE.inkSoft);
}

function drawTools(ctx, state) {
  const L = layout();
  txt(ctx, 'TOOLS', L.tools.can.x + 46, 660, 'bold 11px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft, 'center');
  // Watering can.
  const can = L.tools.can;
  const canSel = state.tool === 'can';
  ctx.fillStyle = canSel ? '#dcebd2' : PALETTE.paper;
  rr(ctx, can.x, can.y, can.w, can.h, 10);
  ctx.fill();
  ctx.strokeStyle = canSel ? PALETTE.terracotta : PALETTE.panelEdge;
  ctx.lineWidth = canSel ? 3 : 1.5;
  rr(ctx, can.x, can.y, can.w, can.h, 10);
  ctx.stroke();
  drawCan(ctx, can.x + 46, can.y + 48, 1);
  txt(ctx, 'Watering can', can.x + 46, can.y + 88, 'bold 12px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  txt(ctx, canSel ? 'in hand' : 'click / W', can.x + 46, can.y + 102, '11px "Trebuchet MS", Verdana, sans-serif', canSel ? PALETTE.terracotta : PALETTE.inkSoft, 'center');
  // Compost.
  const comp = L.tools.compost;
  const compSel = state.tool === 'compost';
  ctx.fillStyle = compSel ? '#dcebd2' : PALETTE.paper;
  rr(ctx, comp.x, comp.y, comp.w, comp.h, 10);
  ctx.fill();
  ctx.strokeStyle = compSel ? PALETTE.terracotta : PALETTE.panelEdge;
  ctx.lineWidth = compSel ? 3 : 1.5;
  rr(ctx, comp.x, comp.y, comp.w, comp.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.soil;
  ctx.beginPath();
  ctx.ellipse(comp.x + 46, comp.y + 48, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.leaf;
  ctx.beginPath();
  ctx.ellipse(comp.x + 38, comp.y + 40, 8, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(comp.x + 52, comp.y + 38, 8, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  txt(ctx, 'Compost', comp.x + 46, comp.y + 88, 'bold 12px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  txt(ctx, compSel ? 'in hand' : `click / C · ${5}¢`, comp.x + 46, comp.y + 102, '11px "Trebuchet MS", Verdana, sans-serif', compSel ? PALETTE.terracotta : PALETTE.inkSoft, 'center');
}

// The watering can, drawn at (x, y) as its centre, at scale `s`.
// Terracotta body, brass spout, a hand-grip: the can the gardener holds.
export function drawCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.12);
  ctx.fillStyle = PALETTE.waterDark;
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.ellipse(-2, -1, 24, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.waterDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, -6);
  ctx.quadraticCurveTo(38, -14, 44, -26);
  ctx.stroke();
  ctx.fillStyle = PALETTE.waterDark;
  ctx.beginPath();
  ctx.ellipse(45, -28, 7, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.terracottaDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-6, -12, 14, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(-8, -6, 8, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHarvest(ctx, state) {
  const L = layout();
  const hv = L.harvest;
  panel(ctx, hv.x, hv.y, hv.w, hv.h, 12);
  txt(ctx, 'HARVEST BASKET', hv.x + 16, hv.y + 22, 'bold 12px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft);
  let x = hv.x + 16;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] || 0;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 8, hv.y + 46, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    txt(ctx, `×${n}`, x + 20, hv.y + 50, 'bold 14px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink);
    x += 62;
  }
  txt(ctx, `Harvested: ${state.totalHarvested} crops`, hv.x + 16, hv.y + 84, '13px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft);
  txt(ctx, `Star-season crops pay double — plant for the season!`, hv.x + 16, hv.y + 106, 'italic 12px Georgia, serif', PALETTE.terracottaDark);
}

function drawToolbar(ctx, state) {
  const L = layout();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 646, W, 154);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(0, 646, W, 2);
  txt(ctx, 'SEEDS — click a packet, then a bed', 24, 660, 'bold 11px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft);
  for (const p of L.packets) drawSeedPacket(ctx, state, p);
  drawTools(ctx, state);
  drawHarvest(ctx, state);
}

// --- particles, floats, cursor ----------------------------------------------

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'drop') {
      ctx.fillStyle = PALETTE.water;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = PALETTE.goldSoft;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    txt(ctx, f.text, f.x, f.y, 'bold 18px "Trebuchet MS", Verdana, sans-serif', f.color, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawCursor(ctx, state) {
  const m = state.mouse;
  if (m.x < 0 || state.screen !== 'play') return;
  const L = layout();
  const inGarden = m.y > 78 && m.y < 646;
  if (state.tool === 'can' && inGarden) {
    drawCan(ctx, m.x, m.y - 6, 1);
    if (m.down) {
      ctx.fillStyle = PALETTE.water;
      for (let i = 0; i < 5; i++) {
        const dx = 30 + i * 6;
        ctx.beginPath();
        ctx.ellipse(m.x + dx, m.y + 26 + ((i * 7) % 12), 2, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (cropById(state.tool) && inGarden) {
    const crop = cropById(state.tool);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(m.x, m.y - 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    txt(ctx, crop.name, m.x, m.y - 22, 'bold 12px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  } else if (state.tool === 'compost' && inGarden) {
    ctx.fillStyle = PALETTE.soil;
    ctx.beginPath();
    ctx.ellipse(m.x, m.y - 6, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hover ring on the bed under the cursor.
  if (inGarden) {
    for (let i = 0; i < 12; i++) {
      const r = bedRect(i);
      if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) {
        ctx.strokeStyle = 'rgba(201,111,63,0.9)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 18);
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
    }
  }
}

// --- overlays -----------------------------------------------------------------

function dim(ctx) {
  ctx.fillStyle = 'rgba(46,42,35,0.55)';
  ctx.fillRect(0, 0, W, H);
}

function drawTitle(ctx, state) {
  dim(ctx);
  panel(ctx, 240, 120, 800, 560, 18);
  txt(ctx, 'Emberleaf Garden', 640, 200, 'bold 54px Georgia, serif', PALETTE.ink, 'center');
  txt(ctx, 'A hillside garden, four seasons, twenty-eight days.', 640, 244, 'italic 20px Georgia, serif', PALETTE.inkSoft, 'center');
  const lines = [
    'Plant seeds in the beds — each crop ripens on its own schedule.',
    'Water every day: thirsty soil stops growth, rain waters for free.',
    'Soil wears out with each harvest — rest it, or feed it compost.',
    'Star-season crops pay DOUBLE. Plant for the season, not just today.',
    'Click a seed packet, then a bed. Click the can to water.',
    'Click a ripe crop to harvest it. End Day to turn the season.',
  ];
  lines.forEach((line, i) => {
    txt(ctx, line, 640, 300 + i * 30, '16px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  });
  ctx.fillStyle = PALETTE.terracotta;
  rr(ctx, 490, 500, 300, 56, 12);
  ctx.fill();
  txt(ctx, 'Start planting  ▸', 640, 536, 'bold 20px "Trebuchet MS", Verdana, sans-serif', '#fff', 'center');
  txt(ctx, 'Keys: 1–5 seeds · W water · C compost · E end day · M mute', 640, 612, '13px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft, 'center');
  txt(ctx, 'Best gardeners earn 1,000¢ in a season. How green is your thumb?', 640, 644, 'italic 14px Georgia, serif', PALETTE.terracottaDark, 'center');
}

function drawSummary(ctx, state) {
  dim(ctx);
  const s = state.lastSummary;
  panel(ctx, 340, 200, 600, 380, 18);
  txt(ctx, `Day ${s.day} done`, 640, 268, 'bold 40px Georgia, serif', PALETTE.ink, 'center');
  const weatherLine = { sunny: 'The sun shone all day.', cloudy: 'Soft clouds drifted by.', rain: 'Rain fell — every bed drank deep.' }[s.weather];
  txt(ctx, weatherLine, 640, 310, 'italic 18px Georgia, serif', PALETTE.inkSoft, 'center');
  txt(ctx, `${s.grown} bed${s.grown === 1 ? '' : 's'} grew a stage`, 640, 360, '18px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  if (s.thirsty > 0) txt(ctx, `${s.thirsty} bed${s.thirsty === 1 ? '' : 's'} went thirsty — water them!`, 640, 392, '18px "Trebuchet MS", Verdana, sans-serif', PALETTE.danger, 'center');
  if (s.seasonChanged) txt(ctx, `A new season begins — ${SEASONS[seasonIndex(state.day)].name}!`, 640, 424, 'bold 18px "Trebuchet MS", Verdana, sans-serif', PALETTE.terracottaDark, 'center');
  txt(ctx, `Coins: ${state.coins}¢  ·  Harvested: ${state.totalHarvested}`, 640, 462, '16px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft, 'center');
  ctx.fillStyle = PALETTE.leaf;
  rr(ctx, 490, 500, 300, 52, 12);
  ctx.fill();
  txt(ctx, 'Next day  ▸', 640, 534, 'bold 19px "Trebuchet MS", Verdana, sans-serif', '#fff', 'center');
}

function drawEnd(ctx, state) {
  dim(ctx);
  panel(ctx, 280, 130, 720, 540, 18);
  txt(ctx, 'The season ends', 640, 210, 'bold 46px Georgia, serif', PALETTE.ink, 'center');
  const rank = rankFor(state.totalEarned);
  txt(ctx, rank.title, 640, 268, 'bold 30px Georgia, serif', PALETTE.terracottaDark, 'center');
  txt(ctx, rank.blurb, 640, 300, 'italic 18px Georgia, serif', PALETTE.inkSoft, 'center');
  txt(ctx, `Coins earned: ${state.totalEarned}¢`, 640, 360, 'bold 22px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  txt(ctx, `Crops harvested: ${state.totalHarvested}`, 640, 396, '20px "Trebuchet MS", Verdana, sans-serif', PALETTE.ink, 'center');
  txt(ctx, `Seasons tended: Spring, Summer, Autumn, Winter`, 640, 428, '18px "Trebuchet MS", Verdana, sans-serif', PALETTE.inkSoft, 'center');
  ctx.fillStyle = PALETTE.terracotta;
  rr(ctx, 490, 500, 300, 56, 12);
  ctx.fill();
  txt(ctx, 'Play again  (R)', 640, 536, 'bold 20px "Trebuchet MS", Verdana, sans-serif', '#fff', 'center');
  txt(ctx, 'Your garden kept every drop of water and every handful of soil.', 640, 612, 'italic 14px Georgia, serif', PALETTE.inkSoft, 'center');
}

function rankFor(earned) {
  for (const r of RANKS) if (earned >= r.min) return r;
  return RANKS[RANKS.length - 1];
}

// --- main entry ---------------------------------------------------------------

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, state, t);
  for (let i = 0; i < 12; i++) drawBed(ctx, state, i, t);
  drawParticles(ctx, state);
  drawToolbar(ctx, state);
  drawTopBar(ctx, state);
  drawCursor(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'summary') drawSummary(ctx, state);
  else if (state.screen === 'end') drawEnd(ctx, state);
}
