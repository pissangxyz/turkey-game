// Canvas scene drawing: dusk sky, parallax hills and props, ground, entities.
// Everything is procedural — the game ships no image files.
import { CONFIG } from './config.js';
import { STAGE_ART } from './stages.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawObstacle } from './obstacles.js';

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

  function draw(state, time) {
    const art = STAGE_ART[state.stageIndex];
    ctx.clearRect(0, 0, W, H);
    drawBackground(art, state.scroll, time, state.stageIndex);
    drawProps(art, state.scroll, state.stageIndex);
    drawGround(art, state.scroll, state.stageIndex);
    // Farmer first (behind), then obstacles, then the turkey on top.
    drawFarmer(ctx, state.farmer, state.turkey.x, time);
    for (const o of state.obstacles) drawObstacle(ctx, o, time);
    // Brief blink while the post-hit grace is active.
    if (state.invuln > 0) ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 22);
    drawTurkey(ctx, state.turkey, time);
    ctx.globalAlpha = 1;
    // Stage banner.
    if (state.bannerTimer > 0 && state.bannerText) {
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

  return { draw, resize };
}
