// The renderer: paints the current scene, Mira, the hotspot glow and labels,
// the dialogue bar and the inventory strip, plus the title and win screens.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { drawItemIcon, paintCliff, paintCottage, paintLampRoom } from './art.js';
import { INVENTORY_Y, SLOT_SIZE, itemLabel, slotFor } from './inventory.js';
import { visibleText } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    canvas.width = VIEW_WIDTH;
    canvas.height = VIEW_HEIGHT;
  }
  resize();
  return { ctx, resize };
}

function drawHotspotGlow(ctx, spot, time, hovered) {
  const pulse = 0.55 + 0.35 * Math.sin(time * 3);
  ctx.save();
  if (hovered) {
    ctx.fillStyle = 'rgba(255,233,168,0.14)';
    ctx.beginPath();
    ctx.roundRect(spot.x, spot.y, spot.width, spot.height, 10);
    ctx.fill();
  }
  ctx.strokeStyle = hovered ? '#ffe9a8' : `rgba(255,233,168,${pulse})`;
  ctx.lineWidth = hovered ? 5 : 2.5;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.roundRect(spot.x, spot.y, spot.width, spot.height, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  // A small sparkle marker above each usable thing.
  ctx.fillStyle = hovered ? '#ffe9a8' : `rgba(255,233,168,${pulse})`;
  const cx = spot.x + spot.width / 2;
  const cy = spot.y - 8 + Math.sin(time * 2) * 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 8);
  ctx.lineTo(cx + 4, cy);
  ctx.lineTo(cx, cy + 8);
  ctx.lineTo(cx - 4, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHoverLabel(ctx, label, x, y) {
  ctx.font = 'bold 17px Georgia, serif';
  const width = ctx.measureText(label).width + 24;
  const lx = Math.max(8, Math.min(VIEW_WIDTH - width - 8, x - width / 2));
  const ly = Math.max(8, y - 44);
  ctx.fillStyle = 'rgba(20,16,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, width, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + width / 2, ly + 16);
  ctx.textBaseline = 'alphabetic';
}

// Puzzle hotspots that still hold something the player needs get a small
// persistent label, so the three usable things read at a glance even
// before the player hovers them. Once the item is taken (or the lamp lit),
// the label goes away with the job done.
function puzzleLabelFor(world, spot) {
  if (spot.id === 'shelf' && !world.flags.hasOil) return 'Oil can';
  if (spot.id === 'keyhook' && !world.flags.hasKey) return 'Brass key';
  if (spot.id === 'lamp' && !world.flags.lampLit) return 'The great lamp';
  return null;
}

function drawPuzzleLabel(ctx, spot, label) {
  ctx.font = 'bold 13px Georgia, serif';
  const width = ctx.measureText(label).width + 20;
  const cx = spot.x + spot.width / 2;
  const lx = Math.max(8, Math.min(VIEW_WIDTH - width - 8, cx - width / 2));
  const ly = spot.y + 2;
  ctx.fillStyle = 'rgba(20,16,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, width, 22, 11);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + width / 2, ly + 12);
  ctx.textBaseline = 'alphabetic';
}

function drawDialogueBar(ctx, dialogue) {
  // The bar sits at the top, like a subtitle: the whole scene, the characters
  // and the floor stay visible beneath it while a line is spoken.
  if (!dialogue.active) return;
  ctx.fillStyle = 'rgba(16,12,24,0.88)';
  ctx.beginPath();
  ctx.roundRect(90, 16, 1100, 104, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(dialogue.speaker, 116, 48);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '18px Georgia, serif';
  const words = visibleText(dialogue).split(' ');
  let line = '';
  let y = 80;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > 1040 && line !== '') {
      ctx.fillText(line, 116, y);
      line = word;
      y += 24;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, 116, y);
  if (dialogue.done) {
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', 1164, 106);
    ctx.textAlign = 'left';
  }
}

function drawInventoryStrip(ctx, items, selected, time) {
  ctx.fillStyle = 'rgba(16,12,24,0.82)';
  ctx.beginPath();
  ctx.roundRect(470, INVENTORY_Y - 10, 340, SLOT_SIZE + 20, 12);
  ctx.fill();
  ctx.strokeStyle = '#5a4a2a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c9b896';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('INVENTORY', 640, INVENTORY_Y - 18);
  for (let index = 0; index < items.length; index += 1) {
    const slot = slotFor(index);
    const isSelected = selected === items[index];
    ctx.fillStyle = isSelected ? 'rgba(255,179,71,0.35)' : 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.size, slot.size, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#ffb347' : '#8a7a5a';
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, items[index], slot.x + slot.size / 2, slot.y + slot.size / 2 + 4, 1.15);
    if (isSelected) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(itemLabel(items[index]), 640, INVENTORY_Y - 18);
    }
  }
  void time;
}

function drawTitle(ctx, time) {
  ctx.fillStyle = '#14101c';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, '#1b2340');
  gradient.addColorStop(0.6, '#4a3a63');
  gradient.addColorStop(1, '#c96f3f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // The lighthouse silhouette and its beam.
  ctx.fillStyle = '#14101c';
  ctx.beginPath();
  ctx.moveTo(880, 720);
  ctx.lineTo(920, 220);
  ctx.lineTo(980, 220);
  ctx.lineTo(1020, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(928, 180, 44, 34);
  const beam = ctx.createLinearGradient(900, 197, 300, 120);
  beam.addColorStop(0, 'rgba(255,220,130,0.5)');
  beam.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(928, 197);
  ctx.lineTo(300, 90);
  ctx.lineTo(300, 260);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5ead2';
  ctx.textAlign = 'center';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('LANTERNLIGHT', 560, 260);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('The Keeper’s Last Night', 560, 310);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('A point-and-click tale. Click to walk, click things to use them,', 560, 420);
  ctx.fillText('talk to Tomas, and light the great lamp before the storm.', 560, 448);
  const pulse = 0.65 + 0.35 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— click anywhere to begin —', 560, 540);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawWin(ctx, world, time) {
  ctx.fillStyle = 'rgba(16,12,24,0.5)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT!', 640, 300);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The beam sweeps the storm sea, and somewhere out there', 640, 360);
  ctx.fillText('a ship turns for home. Gull Rock is awake again.', 640, 392);
  ctx.fillStyle = '#ffb347';
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Finished in ${world.steps} steps. Mira did it — keeper of Gull Rock, at last.`, 640, 450);
  const pulse = 0.65 + 0.35 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#f5ead2';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— click anywhere to play again —', 640, 520);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, world, screen, dialogue, inventory, hover, time) {
  if (screen === SCREEN_TITLE) {
    drawTitle(ctx, time);
    return;
  }
  if (world.scene === 'cottage') paintCottage(ctx, world, time);
  else if (world.scene === 'cliff') paintCliff(ctx, world, time);
  else paintLampRoom(ctx, world, time);
  if (screen === SCREEN_PLAY) {
    const spots = world.__spots ?? [];
    for (const spot of spots) drawHotspotGlow(ctx, spot, time, hover !== null && hover.id === spot.id);
    for (const spot of spots) {
      const label = puzzleLabelFor(world, spot);
      if (label !== null) drawPuzzleLabel(ctx, spot, label);
    }
    if (hover !== null) {
      const label = inventory.selected !== null ? `Use ${itemLabel(inventory.selected)} on ${hover.label}` : hover.label;
      // Hotspots near the top get their label underneath, clear of the dialogue bar.
      const labelY = hover.y < 200 ? hover.y + hover.height + 44 : hover.y;
      drawHoverLabel(ctx, label, hover.x + hover.width / 2, labelY);
    }
    drawDialogueBar(ctx, dialogue);
    drawInventoryStrip(ctx, world.inventory, inventory.selected, time);
  }
  if (screen === SCREEN_WIN) drawWin(ctx, world, time);
}
