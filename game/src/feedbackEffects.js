// feedbackEffects.js — the juice: splash rings when water lands, sparkle
// bursts on harvest, and floating "+24c" text that rises and fades. Every
// action answers at once, in the same frame the player clicks.

export function makeEffects() {
  return { particles: [], floaters: [] };
}

export function burst(effects, x, y, colour, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const sp = 0.6 + Math.random() * 1.8;
    effects.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8,
      life: 1, colour, r: 2.5 + Math.random() * 2.5, kind: 'spark',
    });
  }
}

export function splash(effects, x, y) {
  for (let i = 0; i < 8; i++) {
    effects.particles.push({
      x: x - 18 + Math.random() * 36, y: y - Math.random() * 8,
      vx: (Math.random() - 0.5) * 1.2, vy: -1 - Math.random(),
      life: 1, colour: '#57c8ff', r: 3, kind: 'drop',
    });
  }
  effects.particles.push({ x, y, vx: 0, vy: 0, life: 1, colour: '#57c8ff', r: 6, kind: 'ring' });
}

export function floatText(effects, x, y, text, colour = '#b8860b') {
  effects.floaters.push({ x, y, text, colour, life: 1 });
}

export function stepEffects(effects, dt) {
  for (const p of effects.particles) {
    p.x += p.vx * dt * 3;
    p.y += p.vy * dt * 3;
    if (p.kind !== 'ring') p.vy += 0.05 * dt;
    if (p.kind === 'ring') p.r += dt * 1.6;
    p.life -= dt * 0.03;
  }
  effects.particles = effects.particles.filter((p) => p.life > 0);
  for (const f of effects.floaters) {
    f.y -= dt * 0.9;
    f.life -= dt * 0.022;
  }
  effects.floaters = effects.floaters.filter((f) => f.life > 0);
}

export function drawEffects(ctx, effects) {
  for (const p of effects.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    if (p.kind === 'ring') {
      ctx.strokeStyle = p.colour;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.7, p.r * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of effects.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fff8e1';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
