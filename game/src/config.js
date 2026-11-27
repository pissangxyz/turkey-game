// Turkey Run — tuning constants. One place for every number that shapes the feel.
export const CONFIG = {
  width: 1280,
  height: 800,
  groundY: 660,           // y of the ground line in logical pixels
  gravity: 2600,          // px/s^2
  jumpVelocity: -1150,     // px/s — apex ~254 px: clears the 135 px oven, barely the line
  slideTime: 0.8,         // seconds a slide lasts — long enough to pass under a line
  baseSpeed: 300,         // px/s at distance 0
  maxSpeed: 640,          // px/s at the kitchen
  speedRamp: 0.22,        // px/s gained per metre run
  farmerStartGap: 230,    // px behind the turkey at the start
  farmerCatchGap: 46,     // px: closer than this and the farmer grabs the turkey
  farmerGainOnHit: 30,    // px the farmer gains when the turkey stumbles
  farmerGainOnLife: 40,   // px the farmer gains when a life is lost
  invulnTime: 1.2,        // seconds of no-hit grace after a stumble (one mistake = one life)
  farmerRecover: 26,      // px the turkey pulls away per clean 50 m stretch
  hideSearchTime: 1.6,    // seconds the farmer searches while the turkey hides
  hideFarmerGain: 34,     // px the farmer gains after a hide (he is onto you)
  escapeDistance: 1500,   // metres: reach the forest gate and you are free
  startLives: 3,
  cornScore: 50,
  nearMissScore: 25,
  stageClearScore: 250,
  stages: [
    { name: 'Farmyard', from: 0,    to: 500,  spawnEvery: [1.15, 0.75] },
    { name: 'Barn',     from: 500,  to: 1000, spawnEvery: [0.95, 0.62] },
    { name: 'Kitchen',  from: 1000, to: 1500, spawnEvery: [0.8, 0.52] },
  ],
};
