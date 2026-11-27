// Turkey Run — bootstrap and game loop. Wires input, audio, HUD, world and
// renderer together; owns the menus and the restart.
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createHud } from './hud.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const menuEl = document.getElementById('menu');
const endEl = document.getElementById('end');
const pauseEl = document.getElementById('pause');
const statusEl = document.getElementById('status');
const endTitleEl = document.getElementById('end-title');
const endTextEl = document.getElementById('end-text');
const endScoreEl = document.getElementById('end-score');
const endDistanceEl = document.getElementById('end-distance');
const endCornEl = document.getElementById('end-corn');

const input = createInput();
const audio = createAudio();
const hud = createHud();
const renderer = createRenderer(canvas);

const world = createWorld(audio, hud, {
  onMode(mode) {
    menuEl.classList.toggle('hidden', mode !== 'title');
    endEl.classList.toggle('hidden', mode !== 'caught' && mode !== 'escaped');
    pauseEl.classList.toggle('hidden', mode !== 'paused');
    statusEl.textContent =
      mode === 'title' ? 'Turkey Run. Title screen. Press Enter to start the escape.'
      : mode === 'play' ? 'Running. Jump with Space, slide with S, hide with H.'
      : mode === 'paused' ? 'Paused.'
      : mode === 'escaped' ? 'Escaped! You reached the forest gate.'
      : 'Caught! The farmer got the turkey.';
  },
  onEnd(escaped, stats) {
    endTitleEl.textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
    endTextEl.textContent = escaped
      ? 'You made it to the forest gate — no Thanksgiving dinner for you this year. The farmer is still looking.'
      : 'The farmer caught up. The oven was already warm… but every great escape deserves a second try.';
    endScoreEl.textContent = String(stats.score);
    endDistanceEl.textContent = `${stats.distanceM} m`;
    endCornEl.textContent = String(stats.corn);
  },
  onPause(paused) { /* overlay handled by onMode */ },
  onMute(muted) { statusEl.textContent = muted ? 'Sound muted.' : 'Sound on.'; },
});

// Debug handle for automated play-tests (read-only from the page's own console).
window.__turkeyRun = world;

document.getElementById('btn-start').addEventListener('click', () => world.start(1));
document.getElementById('btn-restart').addEventListener('click', () => world.start(1));

// Shot presets for reproducible screenshots (?shot=title|play|kitchen|end).
const query = new URLSearchParams(location.search);
const shot = applyShotPreset(world, query);
if (shot === 'end') {
  world.mode = 'escaped';
  endTitleEl.textContent = 'ESCAPED!';
  endTextEl.textContent = 'You made it to the forest gate — no Thanksgiving dinner for you this year. The farmer is still looking.';
  endScoreEl.textContent = '16240';
  endDistanceEl.textContent = '1500 m';
  endCornEl.textContent = '14';
  hud.hide();
  menuEl.classList.add('hidden');
  endEl.classList.remove('hidden');
} else if (shot) {
  // The title shot keeps its menu visible; the others hide it.
  if (shot !== 'title') menuEl.classList.add('hidden');
  if (shot === 'play' || shot === 'kitchen') hud.show();
  hud.update(world);
}

let last = performance.now();
// A shot preset freezes the world: the screenshot shows the staged moment,
// not whatever the run drifts to seconds later.
const frozen = shot !== null;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  input.update();
  const click = input.consumeClick();
  if (world.mode === 'title' && (input.start || click.x >= 0)) world.start(1);
  else if ((world.mode === 'caught' || world.mode === 'escaped') && (input.restart || input.start || click.x >= 0)) world.start(1);
  else if (world.mode === 'paused' && (input.pause || input.start || click.x >= 0)) {
    world.resume();
    input.pause = false; // same-frame edge: without this, world.update re-pauses at once
  }
  if (!frozen) world.update(dt, input);
  renderer.draw(world, frozen ? 1.2 : world.time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
