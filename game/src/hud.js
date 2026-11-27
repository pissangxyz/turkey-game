// DOM HUD: score, distance, stage, lives, and the farmer-danger bar.
import { CONFIG } from './config.js';

export function createHud() {
  const el = {
    root: document.getElementById('hud'),
    score: document.getElementById('hud-score'),
    distance: document.getElementById('hud-distance'),
    stage: document.getElementById('hud-stage'),
    lives: document.getElementById('hud-lives'),
    danger: document.getElementById('danger-fill'),
  };
  return {
    show() { el.root.classList.remove('hidden'); },
    hide() { el.root.classList.add('hidden'); },
    update(state) {
      el.score.textContent = String(Math.floor(state.score));
      el.distance.textContent = `${Math.floor(state.distanceM)} m`;
      el.stage.textContent = CONFIG.stages[state.stageIndex].name;
      el.lives.textContent = '♥'.repeat(Math.max(0, state.lives)) + '·'.repeat(Math.max(0, CONFIG.startLives - state.lives));
      // Danger bar: full = the farmer is on top of you.
      const danger = 1 - (state.farmer.gap - CONFIG.farmerCatchGap) / (420 - CONFIG.farmerCatchGap);
      el.danger.style.width = `${Math.round(Math.max(0, Math.min(1, danger)) * 100)}%`;
    },
  };
}
