// Emberleaf Garden — plants: how every crop looks at every growth stage.
// Each crop has its own silhouette and fruit, so a bed reads at a glance:
// seed dots, a sprout, a young plant, a flowering plant, then fruiting.

import { PALETTE } from './config.js';

// Draw a leaf: an ellipse rotated around (x, y), two-tone for depth.
export function leaf(ctx, x, y, len, wid, angle, color, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, wid / 2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -len + 2);
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x, y, h, color, w = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3, y - h * 0.6, x - 2, y - h);
  ctx.stroke();
}

function fruitDot(ctx, x, y, r, color, dark) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function flower(ctx, x, y, r, petal, center) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.55, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = center;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

// Draw one plant of `crop` at `stage` (0..4), rooted at (x, y) on the soil,
// scaled to fit a bed of width `w`. `t` is a slow animation clock (seconds).
export function drawPlant(ctx, crop, stage, x, y, w, t) {
  const s = w / 170; // scale: beds are ~170px wide at design size
  const sway = Math.sin(t * 1.2 + x * 0.05) * 1.5 * s;
  ctx.save();
  ctx.translate(sway, 0);
  if (stage === 0) {
    // Seeds: three pale dots pressed into the soil, easy to see.
    for (const [dx, dy, r] of [[-14, 0, 3.4], [0, -3, 3.8], [14, 1, 3.4]]) {
      ctx.fillStyle = '#e8dcc0';
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a2415';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves on a short stem.
    stem(ctx, x, y, 16 * s, PALETTE.leafDark, 2.5 * s);
    leaf(ctx, x - 5 * s, y - 14 * s, 12 * s, 8 * s, -0.7, PALETTE.sprout, PALETTE.leafDark);
    leaf(ctx, x + 5 * s, y - 14 * s, 12 * s, 8 * s, 0.7, PALETTE.sprout, PALETTE.leafDark);
    ctx.restore();
    return;
  }
  if (stage === 2) {
    // Young plant: taller stem, a fan of leaves. Shape differs by crop.
    if (crop.id === 'melon' || crop.id === 'bean') {
      stem(ctx, x, y, 26 * s, crop.leaf, 3 * s);
      leaf(ctx, x - 12 * s, y - 18 * s, 20 * s, 12 * s, -0.9, crop.leaf, PALETTE.leafDark);
      leaf(ctx, x + 12 * s, y - 18 * s, 20 * s, 12 * s, 0.9, crop.leaf, PALETTE.leafDark);
      leaf(ctx, x, y - 26 * s, 18 * s, 11 * s, 0, PALETTE.leafLight, PALETTE.leafDark);
    } else {
      stem(ctx, x, y, 24 * s, crop.leaf, 3.5 * s);
      for (let i = -2; i <= 2; i++) {
        leaf(ctx, x + i * 9 * s, y - 16 * s, 18 * s, 10 * s, i * 0.45, i % 2 ? crop.leaf : PALETTE.leafLight, PALETTE.leafDark);
      }
    }
    ctx.restore();
    return;
  }
  if (stage === 3) {
    // Flowering: full plant with blossoms.
    drawBush(ctx, crop, x, y, s, false);
    const petals = crop.id === 'berry' ? '#f2e6ff' : crop.id === 'pepper' ? '#fff3d6' : crop.id === 'kale' ? '#e6f2ec' : '#fff8d6';
    flower(ctx, x - 16 * s, y - 34 * s, 7 * s, petals, PALETTE.gold);
    flower(ctx, x + 14 * s, y - 40 * s, 7 * s, petals, PALETTE.gold);
    flower(ctx, x + 2 * s, y - 46 * s, 6 * s, petals, PALETTE.gold);
    ctx.restore();
    return;
  }
  // Stage 4: fruiting / mature — full plant, heavy with fruit, gentle glow.
  ctx.save();
  ctx.shadowColor = 'rgba(242, 205, 126, 0.9)';
  ctx.shadowBlur = 14 * s;
  ctx.fillStyle = 'rgba(242, 205, 126, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y - 30 * s, 42 * s, 34 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawBush(ctx, crop, x, y, s, true);
  if (crop.id === 'melon') {
    fruitDot(ctx, x - 16 * s, y - 12 * s, 13 * s, crop.fruit, crop.fruitDark);
    fruitDot(ctx, x + 15 * s, y - 10 * s, 11 * s, crop.fruit, crop.fruitDark);
    fruitDot(ctx, x + 2 * s, y - 26 * s, 9 * s, crop.fruit, crop.fruitDark);
  } else if (crop.id === 'bean') {
    for (const [dx, dy] of [[-18, -14], [-6, -26], [8, -18], [18, -28]]) {
      ctx.strokeStyle = crop.fruitDark;
      ctx.lineWidth = 2.5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y + dy * s);
      ctx.lineTo(x + (dx + 4) * s, y + (dy + 12) * s);
      ctx.stroke();
      fruitDot(ctx, x + (dx + 2) * s, y + (dy + 6) * s, 3.5 * s, crop.fruit, crop.fruitDark);
    }
  } else if (crop.id === 'kale') {
    for (let i = -2; i <= 2; i++) {
      leaf(ctx, x + i * 10 * s, y - 20 * s, 26 * s, 14 * s, i * 0.4, i % 2 ? crop.fruit : crop.leaf, crop.fruitDark);
    }
    fruitDot(ctx, x, y - 30 * s, 6 * s, '#eaf6ee', crop.fruitDark);
  } else {
    fruitDot(ctx, x - 18 * s, y - 14 * s, 8 * s, crop.fruit, crop.fruitDark);
    fruitDot(ctx, x + 16 * s, y - 20 * s, 8.5 * s, crop.fruit, crop.fruitDark);
    fruitDot(ctx, x + 2 * s, y - 32 * s, 7 * s, crop.fruit, crop.fruitDark);
    fruitDot(ctx, x - 4 * s, y - 8 * s, 6 * s, crop.fruit, crop.fruitDark);
  }
  ctx.restore();
}

function drawBush(ctx, crop, x, y, s, fruiting) {
  if (crop.id === 'melon' || crop.id === 'bean') {
    // Sprawling vine: low, wide leaves.
    stem(ctx, x, y, 18 * s, crop.leaf, 3 * s);
    leaf(ctx, x - 26 * s, y - 12 * s, 24 * s, 16 * s, -0.8, crop.leaf, PALETTE.leafDark);
    leaf(ctx, x + 26 * s, y - 12 * s, 24 * s, 16 * s, 0.8, crop.leaf, PALETTE.leafDark);
    leaf(ctx, x - 10 * s, y - 26 * s, 22 * s, 14 * s, -0.3, PALETTE.leafLight, PALETTE.leafDark);
    leaf(ctx, x + 10 * s, y - 26 * s, 22 * s, 14 * s, 0.3, crop.leaf, PALETTE.leafDark);
    leaf(ctx, x, y - 34 * s, 20 * s, 13 * s, 0, PALETTE.leafLight, PALETTE.leafDark);
  } else if (crop.id === 'kale') {
    // Upright rosette.
    for (let i = -2; i <= 2; i++) {
      leaf(ctx, x + i * 11 * s, y - 18 * s, 30 * s, 15 * s, i * 0.42, i % 2 ? crop.leaf : PALETTE.leafLight, PALETTE.leafDark);
    }
    leaf(ctx, x, y - 34 * s, 26 * s, 13 * s, 0, crop.fruit, crop.fruitDark);
  } else {
    // Bushy pepper / berry cane.
    stem(ctx, x, y, 26 * s, crop.leaf, 3.5 * s);
    leaf(ctx, x - 22 * s, y - 16 * s, 24 * s, 14 * s, -0.85, crop.leaf, PALETTE.leafDark);
    leaf(ctx, x + 22 * s, y - 16 * s, 24 * s, 14 * s, 0.85, PALETTE.leafLight, PALETTE.leafDark);
    leaf(ctx, x - 12 * s, y - 30 * s, 22 * s, 13 * s, -0.4, PALETTE.leafLight, PALETTE.leafDark);
    leaf(ctx, x + 12 * s, y - 30 * s, 22 * s, 13 * s, 0.4, crop.leaf, PALETTE.leafDark);
    leaf(ctx, x, y - 40 * s, 22 * s, 13 * s, 0, fruiting ? crop.leaf : PALETTE.leafLight, PALETTE.leafDark);
  }
}
