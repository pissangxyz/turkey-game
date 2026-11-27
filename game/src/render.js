// Canvas scene drawing: dusk sky, parallax hills and props, ground, entities.
// Everything is procedural — the game ships no image files.
import { CONFIG } from './config.js';
import { STAGE_ART } from './stages.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawObstacle } from './obstacles.js';
import { drawParticles } from './particles.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = CONFIG.width, H = CONFIG.height, GY = CONFIG.groundY;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // Parallax prop placement, deterministic per stage.
  function propX(i, layer) {
    return ((i * 397 + layer * 173) % 1600) - 160;
  }

  function drawBackground(art, scroll, time, stageIndex) {
    if (stageIndex === 2) { drawKitchenWall(art, time); return; }
    const sky = ctx.createLinearGradient(0, 0, 0, GY);
    sky.addColorStop(0, art.skyTop);
    sky.addColorStop(0.55, art.skyMid);
    sky.addColorStop(1, art.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GY + 4);
    // Sun.
    const sx = art.sunX * W, sy = art.sunY * H;
    const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 130);
    glow.addColorStop(0, art.sun);
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 140, sy - 140, 280, 280);
    ctx.fillStyle = art.sun;
    ctx.beginPath(); ctx.arc(sx, sy, 44, 0, Math.PI * 2); ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,240,210,0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 420 + time * 12 + scroll * 0.05) % (W + 300)) - 150;
      const cy = 70 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 50, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far hills.
    ctx.fillStyle = art.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GY);
    for (let x = 0; x <= W; x += 40) {
      const hx = x - (scroll * 0.12 % 320);
      ctx.lineTo(x, GY - 90 - Math.sin((hx + scroll * 0.12) * 0.008) * 46);
    }
    ctx.lineTo(W, GY); ctx.closePath(); ctx.fill();
    // Near hills + trees (outdoor stages only).
    ctx.fillStyle = art.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GY);
    for (let x = 0; x <= W; x += 40) {
      const hx = x - (scroll * 0.3 % 260);
      ctx.lineTo(x, GY - 40 - Math.sin((hx + scroll * 0.3) * 0.012) * 26);
    }
    ctx.lineTo(W, GY); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const tx = propX(i, 2) - (scroll * 0.3 % 1600);
      const x = ((tx % 1600) + 1600) % 1600 - 160;
      drawTree(ctx, x, GY - 30 - Math.sin((x + scroll * 0.3) * 0.012) * 26, art);
    }
  }

  // The kitchen is indoors: tiled wall, a moonlit window, hanging pots and a
  // pendant lamp — no hills, no trees, so the stage reads at a glance.
  function drawKitchenWall(art, time) {
    const wall = ctx.createLinearGradient(0, 0, 0, GY);
    wall.addColorStop(0, '#7a3a1a');
    wall.addColorStop(0.6, '#5f2c12');
    wall.addColorStop(1, '#4a2410');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, GY + 4);
    // Tile lines.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
    for (let y = 60; y < GY; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 0; x < W; x += 96) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GY); ctx.stroke(); }
    // Big moonlit window.
    ctx.fillStyle = '#2b1608';
    ctx.fillRect(120, 90, 200, 240);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(132, 102, 176, 216);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(220, 170, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(220, 102); ctx.lineTo(220, 318); ctx.moveTo(132, 210); ctx.lineTo(308, 210); ctx.stroke();
    // Hanging pots and pans.
    for (let i = 0; i < 4; i++) {
      const px = 480 + i * 150;
      ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 74); ctx.stroke();
      ctx.fillStyle = i % 2 ? '#3a3a44' : '#8a6a3b';
      ctx.beginPath(); ctx.arc(px, 96, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8c8d0';
      ctx.beginPath(); ctx.arc(px, 96, 12, 0, Math.PI * 2); ctx.fill();
    }
    // Pendant lamp glow.
    const lx = W * 0.72, ly = 120;
    const glow = ctx.createRadialGradient(lx, ly, 8, lx, ly, 220);
    glow.addColorStop(0, 'rgba(255,214,107,0.9)');
    glow.addColorStop(1, 'rgba(255,214,107,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 230, ly - 230, 460, 460);
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 20); ctx.stroke();
    ctx.fillStyle = '#d8a93c';
    ctx.beginPath(); ctx.moveTo(lx - 34, ly - 20); ctx.lineTo(lx + 34, ly - 20); ctx.lineTo(lx + 18, ly + 8); ctx.lineTo(lx - 18, ly + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(lx, ly + 12, 14, 0, Math.PI * 2); ctx.fill();
    // Wall shelf with plates and cups — fills the bare band between the
    // window and the floor so the kitchen reads denser at a glance.
    ctx.fillStyle = '#5f3a16';
    ctx.fillRect(380, 396, 500, 10);
    ctx.fillStyle = '#4a2c12';
    ctx.fillRect(400, 406, 8, 26); ctx.fillRect(852, 406, 8, 26);
    for (let i = 0; i < 3; i++) {
      const px = 450 + i * 110;
      ctx.fillStyle = '#fff3dd';
      ctx.beginPath(); ctx.arc(px, 374, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c96f3f';
      ctx.beginPath(); ctx.arc(px, 374, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(790, 356, 22, 40);
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(828, 360, 20, 36);
  }

  function drawTree(ctx, x, y, art) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#5f3d12';
    ctx.fillRect(-5, -46, 10, 46);
    ctx.fillStyle = art.accent;
    ctx.beginPath(); ctx.arc(0, -58, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c96f3f';
    ctx.beginPath(); ctx.arc(-16, -44, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -44, 16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawGround(art, scroll, stageIndex) {
    if (stageIndex === 2) {
      // Wooden kitchen floor: planks.
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(0, GY, W, H - GY);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
      for (let y = GY + 26; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (let x = 40; x < W; x += 130) { ctx.beginPath(); ctx.moveTo(x, GY); ctx.lineTo(x, H); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,214,107,0.12)';
      ctx.fillRect(0, GY, W, 10);
      return;
    }
    ctx.fillStyle = art.ground;
    ctx.fillRect(0, GY, W, H - GY);
    ctx.fillStyle = art.groundDark;
    ctx.fillRect(0, GY, W, 6);
    // Dirt speckles scrolling with the world.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 173 - scroll) % (W + 40) + W + 40) % (W + 40) - 20;
      const sy = GY + 14 + ((i * 47) % (H - GY - 24));
      ctx.beginPath(); ctx.ellipse(sx, sy, 5 + (i % 3), 2.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Grass tufts at the ground line.
    ctx.strokeStyle = '#7a9a3a'; ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 211 - scroll * 1.0) % (W + 60) + W + 60) % (W + 60) - 30;
      ctx.beginPath(); ctx.moveTo(sx, GY + 2); ctx.lineTo(sx - 4, GY - 10); ctx.moveTo(sx + 4, GY + 2); ctx.lineTo(sx + 8, GY - 9); ctx.stroke();
    }
  }

  function drawProps(art, scroll, stageIndex) {
    // Stage props scroll at world speed behind the entities.
    for (let i = 0; i < 5; i++) {
      const base = propX(i, 5);
      const x = ((base - scroll) % 1600 + 1600) % 1600 - 160;
      const kind = art.props[i % art.props.length];
      if (kind === 'fence') {
        ctx.fillStyle = '#7a4a22';
        ctx.fillRect(x, GY - 52, 6, 52); ctx.fillRect(x + 46, GY - 52, 6, 52);
        ctx.fillStyle = '#9a622e';
        ctx.fillRect(x - 6, GY - 46, 64, 6); ctx.fillRect(x - 6, GY - 26, 64, 6);
      } else if (kind === 'pumpkinPatch') {
        ctx.fillStyle = '#e8701a';
        for (const dx of [0, 26, 52]) { ctx.beginPath(); ctx.ellipse(x + dx, GY - 12, 16, 12, 0, 0, Math.PI * 2); ctx.fill(); }
      } else if (kind === 'barn') {
        ctx.fillStyle = '#8a2f1d';
        ctx.fillRect(x, GY - 120, 130, 120);
        ctx.fillStyle = '#5f1f10';
        ctx.beginPath(); ctx.moveTo(x - 8, GY - 120); ctx.lineTo(x + 65, GY - 168); ctx.lineTo(x + 138, GY - 120); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe9c4';
        ctx.fillRect(x + 50, GY - 88, 30, 30);
      } else if (kind === 'hayStack') {
        ctx.fillStyle = '#d8a93c';
        ctx.beginPath(); ctx.arc(x + 30, GY - 30, 34, Math.PI, 0); ctx.fill();
        ctx.fillRect(x - 4, GY - 30, 68, 30);
      } else if (kind === 'barrel') {
        ctx.fillStyle = '#7a4a22';
        ctx.fillRect(x, GY - 52, 44, 52);
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, GY - 38); ctx.lineTo(x + 44, GY - 38); ctx.moveTo(x, GY - 16); ctx.lineTo(x + 44, GY - 16); ctx.stroke();
      } else if (kind === 'table') {
        ctx.fillStyle = '#6d4420';
        ctx.fillRect(x, GY - 60, 120, 10);
        ctx.fillRect(x + 8, GY - 50, 8, 50); ctx.fillRect(x + 104, GY - 50, 8, 50);
        ctx.fillStyle = '#c8c8d0';
        ctx.beginPath(); ctx.arc(x + 30, GY - 76, 14, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'pot') {
        ctx.fillStyle = '#3a3a44';
        ctx.beginPath(); ctx.ellipse(x + 20, GY - 20, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff8c2e';
        ctx.beginPath(); ctx.ellipse(x + 20, GY - 30, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'window') {
        ctx.fillStyle = '#2b1608';
        ctx.fillRect(x, GY - 150, 90, 110);
        ctx.fillStyle = '#ffd76b';
        ctx.fillRect(x + 8, GY - 142, 74, 94);
        ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x + 45, GY - 142); ctx.lineTo(x + 45, GY - 48); ctx.moveTo(x + 8, GY - 95); ctx.lineTo(x + 82, GY - 95); ctx.stroke();
      }
    }
    // Forest gate at the end of the kitchen (the escape).
    if (stageIndex === 2) {
      const gx = W - 180;
      ctx.fillStyle = '#3a6b1f';
      ctx.fillRect(gx - 8, GY - 190, 16, 190);
      ctx.fillRect(gx + 92, GY - 190, 16, 190);
      ctx.fillStyle = '#2e5520';
      ctx.beginPath(); ctx.ellipse(gx + 50, GY - 190, 70, 34, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffe9c4'; ctx.font = 'bold 17px Trebuchet MS, sans-serif';
      ctx.fillText('FOREST →', gx - 12, GY - 204);
    }
  }

  // The escape ending: the turkey made it through the forest gate, so the
  // backdrop behind the ESCAPED! panel is a forest clearing at dusk — never
  // the kitchen the bird just fled. The farmer searches in the distance.
  function drawForestEscape(state, time) {
    // Deep green dusk sky with a warm low sun behind the gate.
    const sky = ctx.createLinearGradient(0, 0, 0, GY);
    sky.addColorStop(0, '#12351f');
    sky.addColorStop(0.55, '#2e5d33');
    sky.addColorStop(1, '#7a9a4a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GY + 4);
    const sx = W * 0.78, sy = 190;
    const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 260);
    glow.addColorStop(0, 'rgba(255,220,140,0.95)');
    glow.addColorStop(0.4, 'rgba(255,190,90,0.35)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 280, sy - 280, 560, 560);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(sx, sy, 42, 0, Math.PI * 2); ctx.fill();
    // God-ray shafts through the canopy.
    ctx.fillStyle = 'rgba(255,230,150,0.07)';
    for (let i = 0; i < 3; i++) {
      const rx = 300 + i * 300;
      ctx.beginPath();
      ctx.moveTo(rx, 0); ctx.lineTo(rx + 90, 0); ctx.lineTo(rx + 190, GY); ctx.lineTo(rx + 40, GY);
      ctx.closePath(); ctx.fill();
    }
    // Far tree line (dark green silhouettes).
    ctx.fillStyle = '#1d4526';
    ctx.beginPath();
    ctx.moveTo(0, GY);
    for (let x = 0; x <= W; x += 30) {
      ctx.lineTo(x, GY - 150 - Math.sin(x * 0.011) * 60 - Math.sin(x * 0.004 + 2) * 40);
    }
    ctx.lineTo(W, GY); ctx.closePath(); ctx.fill();
    // Near trees framing the scene at both edges.
    drawBigTree(ctx, 70, GY, 1.25);
    drawBigTree(ctx, W - 60, GY, 1.4);
    drawBigTree(ctx, 220, GY, 0.8);
    // The forest gate: two thick posts, a vine-draped arch, a wooden sign.
    const gx = 980;
    ctx.fillStyle = '#4a2c12';
    ctx.fillRect(gx - 78, GY - 210, 22, 210);
    ctx.fillRect(gx + 56, GY - 210, 22, 210);
    ctx.fillStyle = '#5f3a16';
    ctx.fillRect(gx - 92, GY - 226, 184, 22);
    ctx.strokeStyle = '#3a6b1f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(gx, GY - 226, 46, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#3a6b1f';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(gx - 60 + i * 30, GY - 232, 16, 9, -0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#8a622e';
    ctx.fillRect(gx - 52, GY - 196, 104, 34);
    ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 3;
    ctx.strokeRect(gx - 52, GY - 196, 104, 34);
    ctx.fillStyle = '#ffe9c4'; ctx.font = 'bold 20px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FOREST', gx, GY - 172);
    ctx.textAlign = 'left';
    // Mossy forest floor.
    ctx.fillStyle = '#3a5a26';
    ctx.fillRect(0, GY, W, H - GY);
    ctx.fillStyle = '#2a4218';
    ctx.fillRect(0, GY, W, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let i = 0; i < 30; i++) {
      const sx2 = ((i * 173) % (W + 40)) - 20;
      const sy2 = GY + 16 + ((i * 47) % (H - GY - 26));
      ctx.beginPath(); ctx.ellipse(sx2, sy2, 6 + (i % 3), 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Fallen leaves + grass tufts.
    ctx.fillStyle = '#e8701a';
    for (let i = 0; i < 16; i++) {
      const lx = ((i * 211 + 40) % (W + 40)) - 20;
      const ly = GY + 24 + ((i * 61) % (H - GY - 34));
      ctx.beginPath(); ctx.ellipse(lx, ly, 7, 4, 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#7a9a3a'; ctx.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      const tx2 = ((i * 229 + 90) % (W + 60)) - 30;
      ctx.beginPath(); ctx.moveTo(tx2, GY + 2); ctx.lineTo(tx2 - 4, GY - 10); ctx.moveTo(tx2 + 4, GY + 2); ctx.lineTo(tx2 + 8, GY - 9); ctx.stroke();
    }
    // Fireflies drifting in the clearing.
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 173 + Math.sin(time * 0.7 + i * 2.1) * 40) % (W + 80) + W + 80) % (W + 80) - 40;
      const fy = 120 + ((i * 97) % 380) + Math.sin(time * 1.1 + i) * 14;
      const tw = 0.45 + 0.4 * Math.sin(time * 2.4 + i * 1.7);
      ctx.fillStyle = `rgba(255,230,120,${tw})`;
      ctx.beginPath(); ctx.arc(fx, fy, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,230,120,${tw * 0.25})`;
      ctx.beginPath(); ctx.arc(fx, fy, 9, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawBigTree(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = '#2a1c0e';
    ctx.fillRect(-9, -190, 18, 190);
    ctx.fillStyle = '#1d4526';
    ctx.beginPath(); ctx.arc(0, -210, 72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e5d33';
    ctx.beginPath(); ctx.arc(-38, -180, 44, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(40, -184, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a6b2a';
    ctx.beginPath(); ctx.arc(0, -248, 40, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawGroundShadow(x, w) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(x, GY + 10, w, 7, 0, 0, Math.PI * 2); ctx.fill();
  }

  function draw(state, time) {
    // The escape ending gets its own scene — the forest the bird ran to.
    if (state.mode === 'escaped') {
      drawForestEscape(state, time);
      drawGroundShadow(state.farmer.x(state.turkey.x), 46);
      drawGroundShadow(state.turkey.x, 52);
      drawFarmer(ctx, state.farmer, state.turkey.x, time);
      drawTurkey(ctx, state.turkey, time);
      drawParticles(ctx, state.particles, time);
      return;
    }
    const art = STAGE_ART[state.stageIndex];
    ctx.clearRect(0, 0, W, H);
    drawBackground(art, state.scroll, time, state.stageIndex);
    drawProps(art, state.scroll, state.stageIndex);
    drawGround(art, state.scroll, state.stageIndex);
    // Soft shadows pin the actors to the ground (cheap depth).
    drawGroundShadow(state.farmer.x(state.turkey.x), 46);
    for (const o of state.obstacles) drawGroundShadow(o.x, Math.min(60, o.w / 2 + 14));
    drawGroundShadow(state.turkey.x, 52);
    // Farmer first (behind), then obstacles, then the turkey on top.
    drawFarmer(ctx, state.farmer, state.turkey.x, time);
    // Hiding behind hay: the bale is drawn over the crouched bird, so only
    // the head and tail fan peek out — the hide reads in the frame itself,
    // instead of the bird standing fully visible beside the bale.
    if (state.turkey.hiding) {
      for (const o of state.obstacles) if (o.kind !== 'hay') drawObstacle(ctx, o, time);
      if (state.invuln > 0) ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 22);
      drawTurkey(ctx, state.turkey, time);
      ctx.globalAlpha = 1;
      for (const o of state.obstacles) if (o.kind === 'hay') drawObstacle(ctx, o, time);
    } else {
      for (const o of state.obstacles) drawObstacle(ctx, o, time);
      // Brief blink while the post-hit grace is active.
      if (state.invuln > 0) ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 22);
      drawTurkey(ctx, state.turkey, time);
      ctx.globalAlpha = 1;
    }
    drawParticles(ctx, state.particles, time);
    // Ambient drift: leaves outdoors, fireflies in the kitchen.
    if (state.stageIndex === 2) drawFireflies(time);
    else drawDriftingLeaves(state.scroll, time);
    // Stage banner — never on the title screen: reset() arms it, and a shot
    // taken right after reset would otherwise show the ghost "FARMYARD — run!"
    // line over the title art.
    if (state.mode !== 'title' && state.bannerTimer > 0 && state.bannerText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.bannerTimer);
      ctx.fillStyle = '#fff3dd';
      ctx.font = 'bold 36px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 12;
      ctx.fillText(state.bannerText, W / 2, 120);
      ctx.restore();
    }
    // Hide hint.
    if (state.turkey.hiding) {
      ctx.save();
      ctx.fillStyle = '#fff3dd'; ctx.font = 'bold 20px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HIDDEN… the farmer is searching', W / 2, 210);
      ctx.restore();
    }
  }

  // Drifting autumn leaves outdoors — a slow mid-ground layer for depth.
  function drawDriftingLeaves(scroll, time) {
    for (let i = 0; i < 9; i++) {
      const lx = ((i * 337 - scroll * 0.55 + Math.sin(time * 0.9 + i * 1.9) * 30) % (W + 120) + W + 120) % (W + 120) - 60;
      const ly = 90 + ((i * 113) % 380) + Math.sin(time * 1.3 + i * 2.3) * 18;
      ctx.save();
      ctx.translate(lx, ly); ctx.rotate(Math.sin(time + i) * 0.6);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = i % 2 ? '#e8701a' : '#d8a93c';
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // Fireflies in the kitchen's warm dark — the stage reads less flat at a glance.
  function drawFireflies(time) {
    for (let i = 0; i < 8; i++) {
      const fx = ((i * 197 + Math.sin(time * 0.6 + i * 2.4) * 26) % (W + 80) + W + 80) % (W + 80) - 40;
      const fy = 130 + ((i * 89) % 300) + Math.sin(time + i) * 12;
      const tw = 0.3 + 0.35 * Math.sin(time * 2.2 + i * 1.9);
      ctx.fillStyle = `rgba(255,220,120,${tw})`;
      ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  return { draw, resize };
}
