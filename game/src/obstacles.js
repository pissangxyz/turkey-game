// Obstacles and pickups: what the turkey dodges, slides under, hides behind,
// and grabs. Spawning follows the stage's difficulty.
import { CONFIG } from './config.js';
import { pick, range } from './random.js';

// kind: fence (jump) | hay (jump or hide) | knife (falling, jump the timing) |
// oven (kitchen, jump over) | pumpkin (rolls, jump) | line (slide under) |
// corn (pickup) | feather (1 life)
export function spawnObstacle(rng, stageIndex, x) {
  const roll = rng();
  let kind;
  if (stageIndex === 0) kind = roll < 0.30 ? 'fence' : roll < 0.54 ? 'hay' : roll < 0.68 ? 'pumpkin' : roll < 0.84 ? 'line' : 'corn';
  else if (stageIndex === 1) kind = roll < 0.26 ? 'fence' : roll < 0.46 ? 'hay' : roll < 0.68 ? 'knife' : roll < 0.82 ? 'pumpkin' : roll < 0.92 ? 'line' : 'corn';
  else kind = roll < 0.24 ? 'oven' : roll < 0.5 ? 'knife' : roll < 0.66 ? 'hay' : roll < 0.82 ? 'pumpkin' : 'corn';
  const o = { kind, x, passed: false, hit: false, collected: false, phase: rng() * Math.PI * 2, bob: range(rng, 0, 6) };
  if (kind === 'fence') { o.w = 26; o.h = 74; }
  if (kind === 'hay') { o.w = 84; o.h = 78; }
  if (kind === 'knife') { o.w = 30; o.h = 96; o.dropY = -160; o.dropping = false; }
  // Oven hitbox matches its drawing (110 x 135): narrow enough to jump over.
  if (kind === 'oven') { o.w = 110; o.h = 135; }
  if (kind === 'pumpkin') { o.w = 52; o.h = 52; o.roll = 0; }
  // The line hangs at head height: a standing turkey runs into it, a sliding
  // turkey passes underneath. Jumping over it is possible but very tight.
  if (kind === 'line') { o.w = 80; o.h = 90; }
  if (kind === 'corn') { o.w = 44; o.h = 56; }
  return o;
}

export function obstacleBox(o) {
  const gy = CONFIG.groundY;
  if (o.kind === 'knife') return { x: o.x - 18, y: gy - 120 + (o.dropping ? o.dropY : 0), w: 36, h: 120 };
  if (o.kind === 'corn') return { x: o.x - 22, y: gy - 126 + Math.sin(o.bob) * 4, w: 44, h: 56 };
  if (o.kind === 'line') return { x: o.x - 40, y: gy - 150, w: 80, h: 90 };
  return { x: o.x - o.w / 2, y: gy - o.h, w: o.w, h: o.h };
}

export function updateObstacle(o, dt, speed, turkeyX) {
  o.x -= speed * dt;
  if (o.kind === 'pumpkin') o.roll += dt * (speed / 26);
  if (o.kind === 'knife') {
    // The knife hangs, then drops when the turkey is close — dodge the timing.
    if (!o.dropping && o.x - turkeyX < 260) o.dropping = true;
    if (o.dropping && o.dropY < 0) o.dropY = Math.min(0, o.dropY + dt * 900);
  }
}

// --- drawing: every obstacle is drawn procedurally, no image files. ---

export function drawObstacle(ctx, o, time) {
  const gy = CONFIG.groundY;
  ctx.save();
  if (o.kind === 'fence') {
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(o.x - 13, gy - 74, 8, 74);
    ctx.fillRect(o.x + 5, gy - 74, 8, 74);
    ctx.fillStyle = '#9a622e';
    ctx.fillRect(o.x - 20, gy - 66, 40, 8);
    ctx.fillRect(o.x - 20, gy - 40, 40, 8);
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#d8a93c';
    ctx.beginPath(); ctx.arc(o.x, gy - 38, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a67c1f'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(o.x, gy - 38, 40 - Math.abs(i) * 7, -0.6 + i * 0.12, 0.6 + i * 0.12); ctx.stroke();
    }
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath(); ctx.arc(o.x - 12, gy - 52, 8, 0, Math.PI * 2); ctx.fill();
  } else if (o.kind === 'knife') {
    const drop = o.dropping ? o.dropY : -160;
    const y = gy - 96 + drop;
    ctx.translate(o.x, y + 48);
    ctx.scale(1.5, 1.5); // a carving knife must read as a threat, not a sliver
    ctx.rotate(Math.sin(time * 2 + o.phase) * 0.06);
    // Motion streaks while it drops.
    if (o.dropping && o.dropY < 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-14, -70); ctx.lineTo(-14, -30); ctx.moveTo(14, -70); ctx.lineTo(14, -30); ctx.stroke();
    }
    ctx.fillStyle = '#d8d8e0'; // blade
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(11, 30); ctx.lineTo(0, 44); ctx.lineTo(-11, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a1a'; // handle
    ctx.fillRect(-7, 40, 14, 16);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-6, -30, 3, 50); // glint
  } else if (o.kind === 'oven') {
    // Kitchen oven, door glowing with heat — big and bright.
    ctx.fillStyle = '#2e2e38';
    ctx.fillRect(o.x - 55, gy - 135, 110, 135);
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(o.x - 46, gy - 124, 92, 70);
    const glow = 0.75 + Math.sin(time * 5 + o.phase) * 0.25;
    const doorGlow = ctx.createLinearGradient(o.x - 38, gy - 117, o.x - 38, gy - 58);
    doorGlow.addColorStop(0, `rgba(255, 190, 60, ${glow})`);
    doorGlow.addColorStop(1, `rgba(255, 90, 20, ${glow})`);
    ctx.fillStyle = doorGlow;
    ctx.fillRect(o.x - 38, gy - 117, 76, 52);
    ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 5;
    ctx.strokeRect(o.x - 46, gy - 124, 92, 70);
    ctx.fillStyle = '#c8c8d0';
    ctx.fillRect(o.x - 30, gy - 40, 60, 7);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath(); ctx.arc(o.x - 24 + i * 24, gy - 24, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Heat shimmer marks above the oven.
    ctx.strokeStyle = 'rgba(255,140,46,0.85)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const hx = o.x - 28 + i * 28;
      ctx.beginPath(); ctx.moveTo(hx, gy - 143); ctx.quadraticCurveTo(hx + 8, gy - 156, hx, gy - 168); ctx.stroke();
    }
  } else if (o.kind === 'line') {
    // Clothesline strung between two posts, laundry hanging at head height.
    // Slide under it — jumping over it takes a perfect jump.
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - 40, gy - 150); ctx.lineTo(o.x - 40, gy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + 40, gy - 150); ctx.lineTo(o.x + 40, gy); ctx.stroke();
    ctx.strokeStyle = '#c8b88a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(o.x - 40, gy - 150);
    ctx.quadraticCurveTo(o.x, gy - 132, o.x + 40, gy - 150); ctx.stroke();
    const sway = Math.sin(time * 2 + o.phase) * 2;
    // A sheet and a shirt on the line.
    ctx.fillStyle = '#fff3dd';
    ctx.fillRect(o.x - 26 + sway, gy - 138, 24, 34);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(o.x + 2 - sway, gy - 136, 18, 26);
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(o.x + 22 + sway, gy - 134, 12, 20);
  } else if (o.kind === 'pumpkin') {
    ctx.translate(o.x, gy - 26);
    ctx.rotate(o.roll);
    ctx.fillStyle = '#e8701a';
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b34d00'; ctx.lineWidth = 3;
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.ellipse(dx, 0, 5, 22, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#3a6b1f';
    ctx.fillRect(-3, -30, 6, 10);
  } else if (o.kind === 'corn') {
    const bobY = gy - 120 + Math.sin(time * 3 + o.bob) * 5;
    ctx.translate(o.x, bobY);
    // Glow ring so the pickup pops against any background.
    ctx.fillStyle = 'rgba(255,210,60,0.35)';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(Math.sin(time * 2 + o.bob) * 0.15);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a33d';
    for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.arc(r * 9, c * 13, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#3a8c2f';
    ctx.beginPath(); ctx.moveTo(-12, 18); ctx.lineTo(0, 38); ctx.lineTo(12, 18); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
