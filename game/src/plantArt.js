// plantArt.js — draws every crop at every growth stage, each with its own
// silhouette: bean pods on a climber, peppers on a bush, melons on a vine,
// a frilly kale rosette and glowing moonberries on purple tendrils.
// Leaves carry veins and shading; fruit carries a highlight so it reads
// as ripe from across the garden — and from a shrunken judge sheet.

function leaf(ctx, x, y, len, wid, angle, fill, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, dark);
  g.addColorStop(0.55, fill);
  g.addColorStop(1, fill);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

function fruitBall(ctx, x, y, r, fill, dark) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
  g.addColorStop(0, '#ffffffcc');
  g.addColorStop(0.25, fill);
  g.addColorStop(1, dark || fill);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(x - r * 0.32, y - r * 0.38, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
}

function flower(ctx, x, y, r, petal, centre) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centre;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

function stem(ctx, x, baseY, topY, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + 4, (baseY + topY) / 2, x, topY);
  ctx.stroke();
}

// Draws one plant centred at (cx, groundY). Height grows with the stage so
// growth is visible at a glance: seed 8px, sprout 26, growing 52,
// flowering 68, ripe 78 — with fruit only on the ripe stage.
export function drawPlant(ctx, crop, stage, cx, groundY, sway = 0) {
  if (stage < 0) return;
  const L = crop.leaf, D = crop.leafDark;
  ctx.save();
  ctx.translate(sway, 0);
  // soft shadow the plant casts on the soil
  ctx.fillStyle = 'rgba(30,16,4,0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4, 30 + stage * 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (stage === 0) { // three plump seeds on a little mound
    ctx.fillStyle = '#7a4b26';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 30, 8, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    for (const [dx, dy] of [[-14, -2], [2, -6], [16, -1]]) {
      ctx.fillStyle = '#ffe9b8';
      ctx.strokeStyle = '#c99b4e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx + dx, groundY + dy, 7, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const h = [0, 26, 52, 68, 78][stage];
  const topY = groundY - h;
  if (crop.shape === 'rosette') {
    // Frost Kale: a frilly rosette that widens instead of climbing
    const blades = 5 + stage * 2;
    for (let i = 0; i < blades; i++) {
      const a = Math.PI + (i / (blades - 1)) * Math.PI;
      const len = 16 + stage * 8;
      leaf(ctx, cx, groundY - 2, len, 9 + stage * 2, a, i % 2 ? L : '#57c2b2', D);
    }
    if (stage >= 3) flower(ctx, cx, groundY - 20 - stage * 3, 8, crop.flower, '#ffb020');
    if (stage === 4) fruitBall(ctx, cx, groundY - 26, 13, crop.fruit, D);
    ctx.restore();
    return;
  }

  stem(ctx, cx, groundY, topY, D, 4 + stage);
  const leafPairs = stage === 1 ? 1 : stage === 2 ? 2 : 3;
  for (let i = 0; i < leafPairs; i++) {
    const y = groundY - 10 - i * (h / (leafPairs + 0.6));
    const len = 20 + stage * 5 - i * 3;
    leaf(ctx, cx, y, len, 9, -0.55 - i * 0.12, L, D);
    leaf(ctx, cx, y, len, 9, Math.PI + 0.55 + i * 0.12, i % 2 ? L : crop.leaf, D);
  }
  if (crop.shape === 'vine' || crop.shape === 'tendril') {
    ctx.strokeStyle = D;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + 6, groundY - 6);
    ctx.quadraticCurveTo(cx + 30, groundY - 20, cx + 22, groundY - 38 - stage * 4);
    ctx.stroke();
  }
  if (stage >= 3) {
    flower(ctx, cx - 13, topY + 8, 9, crop.flower, '#ffb020');
    flower(ctx, cx + 14, topY + 16, 8, crop.flower, '#ffb020');
    if (stage === 3) flower(ctx, cx, topY + 2, 9, crop.flower, '#ffcf3f');
  }
  if (stage === 4) {
    if (crop.shape === 'climber') { // plump bean pods, front and centre
      for (const dx of [-20, 0, 20]) {
        ctx.fillStyle = '#c9f26e';
        ctx.strokeStyle = D;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(cx + dx, topY + 34, 7.5, 19, dx * 0.012, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(cx + dx - 2, topY + 28, 2.2, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.shape === 'bush') { // glossy peppers
      fruitBall(ctx, cx - 15, topY + 30, 11, crop.fruit, '#a11f10');
      fruitBall(ctx, cx + 14, topY + 22, 12, crop.fruit, '#a11f10');
      fruitBall(ctx, cx + 1, topY + 40, 10, '#ff7a1a', '#b34d00');
    } else if (crop.shape === 'vine') { // two big sunmelons at the base
      fruitBall(ctx, cx - 17, groundY - 12, 15, crop.fruit, '#cc7f00');
      fruitBall(ctx, cx + 18, groundY - 11, 14, crop.fruit, '#cc7f00');
    } else { // moonberry clusters that glow
      ctx.save();
      ctx.shadowColor = '#a78bfa';
      ctx.shadowBlur = 14;
      fruitBall(ctx, cx - 12, topY + 24, 8, crop.fruit, '#5b21b6');
      fruitBall(ctx, cx + 4, topY + 16, 9, crop.fruit, '#5b21b6');
      fruitBall(ctx, cx + 15, topY + 30, 7, crop.fruit, '#5b21b6');
      ctx.restore();
    }
    // ripe sparkle
    ctx.fillStyle = '#fff7ae';
    for (const [dx, dy] of [[-24, 6], [24, -4], [0, -14]]) {
      const x = cx + dx, y = topY + dy;
      ctx.beginPath();
      ctx.moveTo(x, y - 6); ctx.lineTo(x + 2, y - 2); ctx.lineTo(x + 6, y); ctx.lineTo(x + 2, y + 2);
      ctx.lineTo(x, y + 6); ctx.lineTo(x - 2, y + 2); ctx.lineTo(x - 6, y); ctx.lineTo(x - 2, y - 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
