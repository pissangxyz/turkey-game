// Game state machine: title → play → caught / escaped, plus scoring, lives,
// collisions, difficulty and the farmer chase. The one file that knows the rules.
import { CONFIG } from './config.js';
import { makeRandom } from './random.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { spawnObstacle, updateObstacle, obstacleBox } from './obstacles.js';
import { stageFor, stageBanner } from './stages.js';
import { createParticles } from './particles.js';

export function createWorld(audio, hud, callbacks) {
  const world = {
    mode: 'title', // title | play | paused | caught | escaped
    turkey: createTurkey(),
    farmer: createFarmer(),
    obstacles: [],
    score: 0, distanceM: 0, lives: CONFIG.startLives, corn: 0,
    stageIndex: 0, scroll: 0, speed: CONFIG.baseSpeed,
    spawnTimer: 1.0, bannerTimer: 0, bannerText: '',
    cleanStretch: 0, time: 0, invuln: 0,
    particles: createParticles(),
    rng: makeRandom(1),
    seed: 1,
  };

  function setMode(mode) {
    world.mode = mode;
    if (mode === 'play') { hud.show(); }
    else { hud.hide(); }
    callbacks.onMode(mode);
  }

  function reset(seed = 1) {
    world.rng = makeRandom(seed);
    world.seed = seed;
    world.turkey.reset();
    world.farmer.reset();
    world.obstacles = [];
    world.score = 0; world.distanceM = 0; world.lives = CONFIG.startLives; world.corn = 0;
    world.stageIndex = 0; world.scroll = 0; world.speed = CONFIG.baseSpeed;
    world.spawnTimer = 1.2; world.cleanStretch = 0; world.invuln = 0;
    world.particles.list = [];
    world.bannerText = stageBanner(0);
    world.bannerTimer = 2.2;
  }

  function start(seed = 1) {
    reset(seed);
    setMode('play');
    audio.ensure();
    audio.gobble();
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function endRun(escaped) {
    hud.update(world); // the fatal frame skips the end-of-update HUD refresh
    setMode(escaped ? 'escaped' : 'caught');
    if (escaped) audio.escaped(); else audio.caught();
    callbacks.onEnd(escaped, {
      score: Math.floor(world.score),
      distanceM: Math.floor(world.distanceM),
      corn: world.corn,
    });
  }

  function hitObstacle(o) {
    world.lives -= 1;
    world.invuln = CONFIG.invulnTime; // one mistake = one life, never a chain
    world.turkey.stumble();
    world.particles.burst(world.turkey.x, world.turkey.y - 50, 'feather', 8);
    world.particles.burst(world.turkey.x, CONFIG.groundY, 'dust', 6);
    world.farmer.gain(CONFIG.farmerGainOnLife);
    audio.hit();
    if (world.lives <= 0 || world.farmer.caught) endRun(false);
  }

  world.start = start;
  world.reset = reset;

  world.update = function update(dt, input) {
    world.time += dt;
    if (world.bannerTimer > 0) world.bannerTimer -= dt;
    if (world.mode === 'title') {
      // Idle run behind the title: the turkey trots in place.
      world.turkey.runPhase += dt * 8;
      return;
    }
    if (world.mode !== 'play') return;
    if (world.invuln > 0) world.invuln -= dt;
    if (input.pause) {
      setMode('paused');
      callbacks.onPause(true);
      return;
    }
    if (input.mute) { const m = audio.toggleMute(); callbacks.onMute(m); }

    // Speed and distance.
    world.speed = Math.min(CONFIG.maxSpeed, CONFIG.baseSpeed + world.distanceM * CONFIG.speedRamp);
    const distStep = (world.speed * dt) / 40; // px → metres (40 px ≈ 1 m)
    world.distanceM += distStep;
    world.score += distStep * 10;
    world.scroll += world.speed * dt;

    // Stage changes.
    const stage = stageFor(world.distanceM);
    if (stage !== world.stageIndex) {
      world.stageIndex = stage;
      world.score += CONFIG.stageClearScore;
      world.bannerText = stageBanner(stage);
      world.bannerTimer = 2.2;
      world.particles.burst(world.turkey.x, world.turkey.y - 70, 'leaf', 10);
      audio.stage();
    }

    // Escape!
    if (world.distanceM >= CONFIG.escapeDistance) { endRun(true); return; }

    // Spawn obstacles ahead of the screen.
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      const [lo, hi] = CONFIG.stages[world.stageIndex].spawnEvery;
      world.spawnTimer = lo + world.rng() * (hi - lo);
      const x = CONFIG.width + 120 + world.rng() * 160;
      // Never stack two obstacles closer than the turkey can clear.
      const last = world.obstacles[world.obstacles.length - 1];
      if (!last || last.x < CONFIG.width - 40) world.obstacles.push(spawnObstacle(world.rng, world.stageIndex, x));
    }

    // Move + collide.
    const t = world.turkey;
    const wasAirborne = !t.onGround;
    t.update(dt, world.speed, input, audio);
    if (wasAirborne && t.onGround) world.particles.burst(t.x, CONFIG.groundY, 'dust', 6);
    world.particles.update(dt);
    world.farmer.update(dt, world.speed, t);
    // Spotted! The farmer's search ended — he found the turkey again.
    if (world.farmer.spotted) {
      world.farmer.spotted = false;
      world.bannerText = 'SPOTTED!';
      world.bannerTimer = 1.2;
      audio.spotted();
    }
    const tBox = t.box();
    let clean = true;
    for (const o of world.obstacles) {
      updateObstacle(o, dt, world.speed, t.x);
      const b = obstacleBox(o);
      if (!o.passed && o.x + o.w / 2 < t.x - 40) {
        o.passed = true;
        if (!o.hit && o.kind !== 'corn' && !t.hiding) { world.score += CONFIG.nearMissScore; audio.nearMiss(); }
      }
      if (o.collected || o.hit) continue;
      if (o.kind === 'corn') {
        if (boxesOverlap(tBox, b)) {
          o.collected = true;
          world.corn += 1;
          world.score += CONFIG.cornScore;
          world.particles.burst(o.x, CONFIG.groundY - 120, 'spark', 10);
          audio.corn();
        }
        continue;
      }
      // Hiding behind hay: the hay blocks the farmer's line of sight, so a
      // knife or fence behind it cannot hit you while you hide.
      if (t.hiding && o.kind === 'hay' && Math.abs(o.x - t.x) < 120) continue;
      // Post-hit grace: one mistake costs one life, never a chain.
      if (world.invuln > 0) continue;
      if (boxesOverlap(tBox, b)) {
        o.hit = true;
        clean = false;
        hitObstacle(o);
        if (world.mode !== 'play') return;
      }
    }
    world.obstacles = world.obstacles.filter((o) => o.x > -220 && !o.collected);

    // Clean stretch: pull away from the farmer.
    if (clean) {
      world.cleanStretch += distStep;
      if (world.cleanStretch >= 50) { world.cleanStretch = 0; world.farmer.recover(CONFIG.farmerRecover); }
    } else {
      world.cleanStretch = 0;
      world.farmer.gain(CONFIG.farmerGainOnHit);
    }
    if (world.farmer.caught) { endRun(false); return; }

    hud.update(world);
  };

  world.resume = function resume() {
    setMode('play');
    callbacks.onPause(false);
  };

  world.toTitle = function toTitle() {
    reset(1);
    setMode('title');
  };

  return world;
}
