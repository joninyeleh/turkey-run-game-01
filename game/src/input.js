// Gobble Run — keyboard and mouse input.
// Held keys steer every frame; pressed keys fire once (jump, pause, restart).

export function createInput() {
  return {
    held: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false },
  };
}

export function bindInput(input, canvas) {
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', Space: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Enter: 'confirm', KeyP: 'pause', KeyR: 'restart', KeyM: 'mute',
  };
  window.addEventListener('keydown', (event) => {
    const key = KEYMAP[event.code];
    if (!key) return;
    event.preventDefault();
    if (!event.repeat) input.pressed.add(key);
    input.held.add(key);
  });
  window.addEventListener('keyup', (event) => {
    const key = KEYMAP[event.code];
    if (key) input.held.delete(key);
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouse.clicked = true;
    input.pressed.add('confirm');
  });
}

export function isHeld(input, key) {
  return input.held.has(key);
}

export function wasPressed(input, key) {
  return input.pressed.has(key);
}

// Call once at the end of every frame: pressed keys are one-frame events.
export function clearPressed(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}
