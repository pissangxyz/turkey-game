// The farmer: he chases, he searches, he corners. His gap to the turkey is the
// game's second health bar — hit an obstacle and he gains on you.
import { CONFIG } from './config.js';

// Search the hay: the farmer stops chasing and looks for the hidden turkey.
export function startSearch(farmer) {
  farmer.searching = true;
  farmer.searchTimer = CONFIG.hideSearchTime;
}

// Spotted! The search is over — the farmer found the turkey again, shouts,
// and closes in. The world shows the SPOTTED! banner when it sees this flag.
export function spotTurkey(farmer) {
  farmer.searching = false;
  farmer.spotted = true;
  farmer.shoutTimer = 1.2;
  farmer.gap = Math.max(60, farmer.gap - CONFIG.hideFarmerGain);
}

export function createFarmer() {
  const f = {
    gap: CONFIG.farmerStartGap, // px behind the turkey
    searching: false, searchTimer: 0, spotted: false,
    runPhase: 0, shoutTimer: 0,
    update(dt, speed, turkey) {
      f.runPhase += dt * (speed / 30);
      if (f.shoutTimer > 0) f.shoutTimer -= dt;
      if (f.searching) {
        f.searchTimer -= dt;
        if (f.searchTimer <= 0) spotTurkey(f);
        return;
      }
      // While the turkey hides, the farmer stops and searches the hay.
      if (turkey.hiding) startSearch(f);
    },
    gain(px) { f.gap = Math.max(CONFIG.farmerCatchGap - 1, f.gap - px); },
    recover(px) { f.gap = Math.min(420, f.gap + px); },
    get caught() { return f.gap <= CONFIG.farmerCatchGap; },
    reset() { f.gap = CONFIG.farmerStartGap; f.searching = false; f.searchTimer = 0; f.spotted = false; },
    x(turkeyX) { return turkeyX - f.gap; },
  };
  return f;
}

// Draw the farmer at his screen position, pitchfork in hand, mid-chase.
export function drawFarmer(ctx, farmer, turkeyX, time) {
  const x = farmer.x(turkeyX);
  const y = CONFIG.groundY;
  const legSwing = Math.sin(farmer.runPhase * 2) * 16;
  const bob = Math.abs(Math.sin(farmer.runPhase * 2)) * 4;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(1.15, 1.15); // the farmer reads at a glance when the frame shrinks
  if (farmer.searching) {
    // Searching: stopped, hand shading eyes, looking around.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-14, -92, 28, 34); // torso, bent
    drawFarmerHead(ctx, 2, -104, time, true);
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, -88); ctx.lineTo(26, -104); ctx.stroke(); // shading hand
    // A "?" bubble: the search reads at a glance, even in a small frame.
    ctx.fillStyle = '#fff3dd';
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(18, -152, 36, 34, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b1608'; ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.fillText('?', 30, -126);
    ctx.restore();
    return;
  }
  // Legs.
  ctx.strokeStyle = '#2e4a7a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -46); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -46); ctx.lineTo(6 - legSwing, 0); ctx.stroke();
  // Overalls + shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-15, -88, 30, 26); // shirt
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-14, -64, 28, 22); // overalls
  ctx.fillRect(-14, -88, 6, 26); ctx.fillRect(8, -88, 6, 26); // straps
  // Arms: one pumping, one holding the pitchfork.
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-14, -82); ctx.lineTo(-26, -62 + Math.sin(farmer.runPhase * 2) * 8); ctx.stroke();
  // Pitchfork.
  ctx.save();
  ctx.translate(20, -70); ctx.rotate(0.5);
  ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(0, -34); ctx.stroke();
  ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 3;
  for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(dx, -34); ctx.lineTo(dx, -48); ctx.stroke(); }
  ctx.restore();
  // Head + straw hat.
  drawFarmerHead(ctx, 0, -102, time, false);
  // Shout bubble when he spots the turkey after a hide.
  if (farmer.shoutTimer > 0) {
    ctx.fillStyle = '#fff3dd';
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(18, -150, 92, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b1608'; ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.fillText('THERE!', 28, -130);
  }
  ctx.restore();
}

function drawFarmerHead(ctx, x, y, time, searching) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8b88a'; // face
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a1a'; // moustache
  ctx.fillRect(-9, 4, 18, 4);
  ctx.fillStyle = '#1c0f08'; // eyes
  const look = searching ? Math.sin(time * 3) * 3 : 2;
  ctx.beginPath(); ctx.arc(-5 + look, -3, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5 + look, -3, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8a93c'; // straw hat
  ctx.beginPath(); ctx.ellipse(0, -10, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -14, 13, 9, 0, Math.PI, 0); ctx.fill();
  ctx.restore();
}
