// Keyboard and mouse input for Sunnybrook Garden. WASD / arrows walk the
// gardener, 1-6 pick a seed, N ends the day, M mutes, and the mouse clicks
// plots, seed slots and buttons. The module only records state; main.js acts
// on it once a frame.

export function createInput(canvas) {
  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    mouseX: 0,
    mouseY: 0,
    clicked: null, // {x, y} in field coordinates, consumed by main.js
    pressedKeys: new Set(),
  };

  const KEY_ACTIONS = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  function fieldPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  window.addEventListener('keydown', (event) => {
    const action = KEY_ACTIONS[event.code];
    if (action) {
      input[action] = true;
      event.preventDefault();
    }
    input.pressedKeys.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    const action = KEY_ACTIONS[event.code];
    if (action) input[action] = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const point = fieldPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    input.clicked = fieldPoint(event);
  });
  return input;
}

/** True once for the frame the key was pressed, then forgotten. */
export function wasPressed(input, code) {
  if (!input.pressedKeys.has(code)) return false;
  input.pressedKeys.delete(code);
  return true;
}
