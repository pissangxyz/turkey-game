// Tiny particle system: corn sparkles, landing dust, stumble feathers and
// drifting leaves. Procedural, capped, no assets — the game stays fully offline.
import { CONFIG } from './config.js';

const MAX_PARTICLES = 120;

// kind: spark (gold, corn pickup) | dust (landing / stumble) |
// feather (stumble) | leaf (ambient drift, spawned by the renderer)
export function createParticles() {
  const p = {
    list: [],
    spawn(x, y, kind, n, spread = 1) {
      for (let i = 0; i < n; i++) {
        if (p.list.length >= MAX_PARTICLES) p.list.shift();
        const a = Math.random() * Math.PI * 2;
        const sp = (kind === 'spark' ? 90 : kind === 'dust' ? 60 : kind === 'feather' ? 70 : 26) * spread;
        p.list.push({
          kind,
          x, y,
          vx: Math.cos(a) * sp + (kind === 'leaf' ? -30 : 0),
          vy: (kind === 'spark' ? -Math.abs(Math.sin(a)) * sp - 30 : kind === 'leaf' ? 14 : -Math.abs(Math.sin(a)) * sp * 0.7),
          life: 0,
          maxLife: kind === 'spark' ? 0.7 : kind === 'dust' ? 0.55 : kind === 'feather' ? 1.1 : 2.4,
          size: kind === 'spark' ? 3.5 : kind === 'dust' ? 6 : kind === 'feather' ? 7 : 5,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 6,
        });
      }
    },
    burst(x, y, kind, n) { p.spawn(x, y, kind, n); },
    update(dt) {
      for (const q of p.list) {
        q.life += dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.rot += q.spin * dt;
        if (q.kind === 'dust' || q.kind === 'feather') q.vy += 260 * dt; // settle
        if (q.kind === 'leaf') { q.vx += Math.sin(q.life * 5 + q.rot) * 12 * dt; q.vy = Math.min(q.vy + 8 * dt, 26); }
        if (q.kind === 'spark') q.vy += 60 * dt;
        q.vx *= (1 - 1.6 * dt);
      }
      p.list = p.list.filter((q) => q.life < q.maxLife && q.y < CONFIG.height + 20);
    },
  };
  return p;
}

export function drawParticles(ctx, particles, time) {
  for (const q of particles.list) {
    const a = Math.max(0, 1 - q.life / q.maxLife);
    ctx.save();
    ctx.globalAlpha = a * (q.kind === 'spark' ? 0.95 : 0.8);
    if (q.kind === 'spark') {
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (1 - q.life / q.maxLife * 0.5), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(q.x, q.y, q.size * 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (q.kind === 'dust') {
      ctx.fillStyle = '#c8a06a';
      ctx.beginPath(); ctx.ellipse(q.x, q.y, q.size * (1 + q.life), q.size * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (q.kind === 'feather') {
      ctx.translate(q.x, q.y); ctx.rotate(q.rot);
      ctx.fillStyle = '#a0662f';
      ctx.beginPath(); ctx.ellipse(0, 0, q.size, q.size * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath(); ctx.ellipse(0, -1, q.size * 0.5, q.size * 0.25, 0, 0, Math.PI * 2); ctx.fill();
    } else { // leaf
      ctx.translate(q.x, q.y); ctx.rotate(q.rot + Math.sin(time * 2 + q.rot) * 0.3);
      ctx.fillStyle = '#e8701a';
      ctx.beginPath(); ctx.ellipse(0, 0, q.size, q.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c96f3f';
      ctx.beginPath(); ctx.ellipse(0, 0, q.size * 0.5, q.size * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
