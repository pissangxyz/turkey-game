// The player turkey: run, jump, slide, hide — and the drawing of the bird itself.
import { CONFIG } from './config.js';

export function createTurkey() {
  const t = {
    x: 300, y: CONFIG.groundY, vy: 0,
    w: 74, h: 84,           // standing hitbox
    onGround: true, sliding: false, slideTimer: 0,
    hiding: false, hideTimer: 0,
    runPhase: 0, flap: 0, hurtTimer: 0,
    update(dt, speed, input, audio) {
      t.runPhase += dt * (speed / 28);
      if (t.hurtTimer > 0) t.hurtTimer -= dt;
      if (t.hiding) {
        t.hideTimer -= dt;
        if (t.hideTimer <= 0) t.hiding = false;
        return;
      }
      if (t.sliding) {
        t.slideTimer -= dt;
        if (t.slideTimer <= 0) t.sliding = false;
      }
      if (input.jump && t.onGround && !t.sliding) {
        t.vy = CONFIG.jumpVelocity;
        t.onGround = false;
        audio.jump();
      }
      if (input.slide && t.onGround && !t.sliding) {
        t.sliding = true; t.slideTimer = CONFIG.slideTime;
        audio.slide();
      }
      if (input.hide && t.onGround && !t.sliding) {
        t.hiding = true; t.hideTimer = 1.6;
      }
      t.vy += CONFIG.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= CONFIG.groundY) { t.y = CONFIG.groundY; t.vy = 0; t.onGround = true; }
    },
    // Hitbox in world coords (turkey runs in place; the world scrolls).
    box() {
      if (t.sliding) return { x: t.x - 34, y: t.y - 34, w: 76, h: 34 };
      if (t.hiding) return { x: t.x - 30, y: t.y - 40, w: 60, h: 40 };
      return { x: t.x - 32, y: t.y - t.h, w: 64, h: t.h };
    },
    stumble() { t.hurtTimer = 0.9; },
    reset() {
      t.x = 300; // shot presets may move the bird; a fresh run always starts here
      t.y = CONFIG.groundY; t.vy = 0; t.onGround = true;
      t.sliding = false; t.hiding = false; t.hurtTimer = 0; t.runPhase = 0;
    },
  };
  return t;
}

// Draw the turkey at its screen position. All procedural — no image files.
export function drawTurkey(ctx, t, time) {
  const x = t.x, ground = CONFIG.groundY;
  const bob = t.onGround ? Math.sin(t.runPhase * 2) * 3 : 0;
  const legSwing = t.onGround ? Math.sin(t.runPhase * 2) * 14 : 8;
  ctx.save();
  ctx.translate(x, t.y - bob);
  ctx.scale(1.3, 1.3); // the bird reads at a glance when the frame shrinks
  if (t.hurtTimer > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  if (t.sliding) {
    // Low slide: body horizontal, legs tucked.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.ellipse(0, -18, 40, 16, 0, 0, Math.PI * 2); ctx.fill();
    drawTurkeyHead(ctx, 34, -30, 1);
    ctx.fillStyle = '#6d4420';
    ctx.beginPath(); ctx.ellipse(-28, -14, 26, 10, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  if (t.hiding) {
    // Crouched behind hay: only the head and tail fan peek out. The head
    // sits high (its centre clears the 78 px bale's top) so it shows over
    // the bale when the bale is drawn in front of the bird.
    ctx.fillStyle = '#a0662f';
    ctx.beginPath(); ctx.ellipse(0, -26, 30, 20, 0, 0, Math.PI * 2); ctx.fill();
    drawTailFan(ctx, -26, -30, 0.7);
    drawTurkeyHead(ctx, 26, -72, 0.8);
    ctx.restore();
    return;
  }
  // Legs (two, alternating).
  ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const lift = t.onGround ? 0 : 14;
  ctx.beginPath(); ctx.moveTo(-8, -26); ctx.lineTo(-8 + legSwing, -lift); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(8 - legSwing, -lift); ctx.stroke();
  // Tail fan.
  drawTailFan(ctx, -30, -58, 1);
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(0, -52, 34, 30, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a0662f';
  ctx.beginPath(); ctx.ellipse(4, -46, 26, 22, -0.15, 0, Math.PI * 2); ctx.fill();
  // Wing (flaps while running).
  const wingFlap = Math.sin(t.runPhase * 2) * 0.35;
  ctx.save();
  ctx.translate(-6, -52); ctx.rotate(-0.5 + wingFlap);
  ctx.fillStyle = '#6d4420';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Head + wattle + beak.
  drawTurkeyHead(ctx, 30, -84, 1);
  ctx.restore();
}

function drawTailFan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  const colors = ['#7a4a1f', '#96591f', '#b5772a'];
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.fillStyle = colors[Math.abs(i) % 3];
    ctx.beginPath(); ctx.ellipse(0, -22, 9, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath(); ctx.arc(0, -40, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawTurkeyHead(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#c96f3f'; // head
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff5a3c'; // wattle
  ctx.beginPath(); ctx.ellipse(4, 10, 5, 9, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb84d'; // beak
  ctx.beginPath(); ctx.moveTo(10, -3); ctx.lineTo(26, 2); ctx.lineTo(10, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c0f08'; // eye
  ctx.beginPath(); ctx.arc(4, -4, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(5, -5, 1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
