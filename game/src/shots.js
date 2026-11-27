// Deterministic shot presets: ?shot=title|play|kitchen|end&seed=N sets the game
// to a fixed, photogenic moment so screenshots are reproducible.
import { spawnObstacle } from './obstacles.js';

export function applyShotPreset(world, query) {
  const shot = query.get('shot');
  if (!shot) return null;
  const seed = Number(query.get('seed') || '1');
  if (shot === 'title') {
    world.reset(seed);
    world.mode = 'title';
    return 'title';
  }
  if (shot === 'play') {
    world.reset(seed);
    world.mode = 'play';
    world.distanceM = 120;
    world.score = 1240;
    world.corn = 3;
    // A fence to jump right under the turkey, corn ahead, the farmer close behind.
    world.obstacles = [
      spawnObstacle(world.rng, 0, 340),
      spawnObstacle(world.rng, 0, 700),
    ];
    world.obstacles[0].kind = 'fence'; world.obstacles[0].w = 26; world.obstacles[0].h = 74;
    world.obstacles[1].kind = 'corn'; world.obstacles[1].w = 44; world.obstacles[1].h = 56; world.obstacles[1].bob = 1;
    world.farmer.gap = 200; // clear of the barn prop behind him
    world.farmer.runPhase = 1.1; // mid-stride, not standing still
    world.turkey.runPhase = 0.9;
    world.turkey.y = 595; world.turkey.vy = -200; world.turkey.onGround = false;
    return 'play';
  }
  if (shot === 'kitchen') {
    world.reset(seed);
    world.mode = 'play';
    world.distanceM = 1120;
    world.stageIndex = 2;
    world.score = 11840;
    world.corn = 11;
    world.speed = 560;
    world.obstacles = [
      spawnObstacle(world.rng, 2, 600),
      spawnObstacle(world.rng, 2, 880),
      spawnObstacle(world.rng, 2, 1060),
    ];
    world.obstacles[0].kind = 'oven'; world.obstacles[0].w = 140; world.obstacles[0].h = 150;
    world.obstacles[1].kind = 'knife'; world.obstacles[1].w = 30; world.obstacles[1].h = 96; world.obstacles[1].dropping = true; world.obstacles[1].dropY = -40;
    world.obstacles[2].kind = 'corn'; world.obstacles[2].w = 44; world.obstacles[2].h = 56;
    world.farmer.gap = 100;
    world.farmer.runPhase = 1.3;
    world.turkey.runPhase = 0.7;
    world.turkey.sliding = true; world.turkey.slideTimer = 0.4;
    world.bannerText = '';
    world.bannerTimer = 0;
    return 'kitchen';
  }
  if (shot === 'end') {
    world.reset(seed);
    world.mode = 'escaped';
    world.distanceM = 1500;
    world.score = 16240;
    world.corn = 14;
    world.stageIndex = 2;
    world.bannerText = ''; // no stage banner ghosting through the end screen
    world.bannerTimer = 0;
    return 'end';
  }
  return null;
}
