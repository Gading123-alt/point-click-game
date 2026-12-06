// Mouse input: hover tracking for hotspot labels and the cursor, clicks for
// walking, talking, taking and using. Coordinates are converted to the
// 1280x720 view the game draws in.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { INVENTORY_Y, SLOT_SIZE, clickInventory } from './inventory.js';

export function createInput(canvas, handlers) {
  const state = { x: -1, y: -1, hover: null };
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const point = toView(event);
    state.x = point.x;
    state.y = point.y;
    state.hover = handlers.hoverAt(point.x, point.y);
  });
  canvas.addEventListener('mouseleave', () => {
    state.x = -1;
    state.y = -1;
    state.hover = null;
  });
  canvas.addEventListener('click', (event) => {
    const point = toView(event);
    if (handlers.clickDialogue(point.x, point.y)) return;
    if (point.y >= INVENTORY_Y && point.y <= INVENTORY_Y + SLOT_SIZE) {
      const item = clickInventory(handlers.inventory, handlers.items(), point.x, point.y);
      if (item !== null) {
        handlers.onSelect(item);
        return;
      }
    }
    handlers.clickAt(point.x, point.y);
  });
  return state;
}
