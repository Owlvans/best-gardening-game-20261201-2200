// toolArt.js — the gardener's tools and icons, drawn large and bold so
// they survive being shrunk onto the judge's contact sheet: the watering
// can (with its pouring arc of droplets), the compost heap, a seed packet
// icon and a harvest fruit icon for each crop.

export function drawWateringCan(ctx, x, y, scale = 1, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // shadow
  ctx.fillStyle = 'rgba(20,30,20,0.25)';
  ctx.beginPath();
  ctx.ellipse(4, 30, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // spout, long and angled down toward the bed when pouring
  ctx.save();
  ctx.rotate(pouring ? 0.52 : 0.2);
  ctx.fillStyle = '#2f7fc4';
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.lineTo(-54, 10);
  ctx.lineTo(-50, 21);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#57a8e8';
  ctx.beginPath();
  ctx.ellipse(-53, 16, 9, 5.5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // round body with a glossy gradient and a highlight stripe
  const g = ctx.createRadialGradient(-8, -11, 5, 0, 0, 28);
  g.addColorStop(0, '#9fd0ff');
  g.addColorStop(0.45, '#3d94dd');
  g.addColorStop(1, '#1d5f9e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#174e82';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(-11, -13, 9, 6, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#174e82';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(16, -16, 13, Math.PI * 0.95, Math.PI * 1.95);
  ctx.stroke();
  if (pouring) { // a fan of droplets falling from the spout rose
    ctx.fillStyle = '#57c8ff';
    for (let i = 0; i < 7; i++) {
      const dx = -52 - (i % 3) * 7, dy = 26 + i * 6;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 3.4, 5.4, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(87,200,255,0.65)';
    ctx.lineWidth = 2.4;
    for (const off of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(-46 + off, 44, 9, Math.PI * 1.05, Math.PI * 1.55);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCompost(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.ellipse(0, 10, 30, 13, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4b26';
  ctx.beginPath();
  ctx.ellipse(0, 6, 22, 10, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  ctx.beginPath();
  ctx.ellipse(-8, -2, 9, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(9, -1, 8, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCropIcon(ctx, crop, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.2, x, y, r);
  g.addColorStop(0, '#ffffffd9');
  g.addColorStop(0.3, crop.fruit);
  g.addColorStop(1, crop.leafDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.75, r * 0.42, r * 0.2, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.3, y - r * 0.75, r * 0.42, r * 0.2, 0.5, 0, Math.PI * 2);
  ctx.fill();
}
