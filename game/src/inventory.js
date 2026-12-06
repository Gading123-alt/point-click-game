// The inventory strip: the objects Mira carries, drawn as icons in slots.
// Clicking an item selects it (to use on a hotspot); clicking again deselects.
import { ITEM_NAMES } from './world.js';

export const INVENTORY_Y = 636;
export const SLOT_SIZE = 56;

export function createInventory() {
  return { selected: null };
}

export function slotFor(index) {
  return { x: 500 + index * (SLOT_SIZE + 10), y: INVENTORY_Y, size: SLOT_SIZE };
}

export function clickInventory(inventory, items, x, y) {
  for (let index = 0; index < items.length; index += 1) {
    const slot = slotFor(index);
    if (x >= slot.x && x <= slot.x + slot.size && y >= slot.y && y <= slot.y + slot.size) {
      const itemId = items[index];
      inventory.selected = inventory.selected === itemId ? null : itemId;
      return itemId;
    }
  }
  return null;
}

export function itemLabel(itemId) {
  return ITEM_NAMES[itemId] ?? itemId;
}
