// Keyboard + mouse/touch input. One object, edge-triggered actions.
export function createInput() {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered: cleared each frame by consume()
  const input = {
    jump: false, slide: false, hide: false, pause: false, mute: false,
    restart: false, start: false, anyKey: false,
    clickX: -1, clickY: -1,
  };

  function onKeyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    pressed.add(e.code);
    input.anyKey = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyH', 'KeyP', 'KeyM', 'KeyR', 'Enter'].includes(e.code)) e.preventDefault();
  }
  function onKeyUp(e) { keys.delete(e.code); }
  function onPointer(e) {
    input.clickX = e.clientX; input.clickY = e.clientY;
    input.anyKey = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerdown', onPointer);

  // Call once per frame: folds edges into actions, holds into state.
  input.update = function update() {
    input.jump = pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW');
    input.slide = pressed.has('ArrowDown') || pressed.has('KeyS');
    input.hide = pressed.has('KeyH');
    input.pause = pressed.has('KeyP');
    input.mute = pressed.has('KeyM');
    input.restart = pressed.has('KeyR');
    input.start = pressed.has('Enter') || pressed.has('Space');
    pressed.clear();
    input.heldJump = keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');
    input.heldDown = keys.has('ArrowDown') || keys.has('KeyS');
  };

  input.consumeClick = function consumeClick() {
    const c = { x: input.clickX, y: input.clickY };
    input.clickX = -1; input.clickY = -1;
    return c;
  };

  return input;
}
