// Every picture in Lanternlight is painted here, in code: warm dusk palettes,
// wooden cottage, cliff and sea, and the great lamp itself. No image files.
import { FLOOR_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

const WOOD_DARK = '#5a3d24';
const WOOD = '#7a5230';
const WOOD_LIGHT = '#9c6f42';
const STONE = '#6b6f7a';
const AMBER = '#ffb347';
const AMBER_DEEP = '#e88f1e';
const TEAL = '#2e6f73';
const DUSK_TOP = '#1b2340';
const DUSK_MID = '#4a3a63';
const DUSK_LOW = '#c96f3f';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function radialGlow(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 4, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function duskSky(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, DUSK_TOP);
  gradient.addColorStop(0.55, DUSK_MID);
  gradient.addColorStop(0.85, DUSK_LOW);
  gradient.addColorStop(1, '#2a1f33');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Stars, steady in the upper sky.
  ctx.fillStyle = '#ffffff';
  for (const star of window.__lanternStars ?? []) {
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + star.phase));
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  // Low sun sinking into the sea.
  radialGlow(ctx, 1080, 470, 190, '#ff9a3d', 0.55);
  ctx.fillStyle = '#ffd9a0';
  ellipse(ctx, 1080, 470, 46, 46);
}

// Mira, the apprentice: teal cloak, red scarf, a hand lantern that glows.
export function drawMira(ctx, x, y, facing, walking, time, lampLit) {
  const bob = walking ? Math.sin(time * 14) * 3 : Math.sin(time * 2) * 1.2;
  const legSwing = walking ? Math.sin(time * 14) * 7 : 0;
  ctx.save();
  ctx.translate(x, y + bob * 0.3);
  ctx.scale(facing, 1);
  // Cloak.
  ctx.fillStyle = TEAL;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -58, -8, -66);
  ctx.lineTo(8, -66);
  ctx.quadraticCurveTo(20, -58, 16, 0);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#2a5a5e';
  ellipse(ctx, 0, -72, 15, 15);
  ctx.fillStyle = '#f2c9a0';
  ellipse(ctx, 3, -70, 9, 10);
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(3, -74, 9, Math.PI, 0);
  ctx.fill();
  // Red scarf.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-11, -62, 22, 7);
  ctx.fillRect(8, -58, 6, 16);
  // Boots stepping.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-12 + legSwing, -8, 9, 8);
  ctx.fillRect(3 - legSwing, -8, 9, 8);
  // Hand lantern, always glowing.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -46);
  ctx.lineTo(26, -38);
  ctx.stroke();
  ctx.fillStyle = '#2a2a2a';
  roundRect(ctx, 22, -38, 12, 16, 3);
  ctx.fill();
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#ffd27a';
  ellipse(ctx, 28, -30, 4, 5);
  radialGlow(ctx, 28, -30, 34, '#ffb347', 0.5);
  ctx.restore();
}

// Old Tomas in his armchair: round, white-bearded, flat cap, blanket.
export function drawTomas(ctx, x, y, time) {
  const breathe = Math.sin(time * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // Armchair.
  ctx.fillStyle = '#6e2f26';
  roundRect(ctx, -52, -86, 104, 86, 14);
  ctx.fill();
  ctx.fillStyle = '#7d362c';
  roundRect(ctx, -58, -30, 116, 30, 10);
  ctx.fill();
  // Body and blanket.
  ctx.fillStyle = '#4a6741';
  ellipse(ctx, 0, -38 + breathe, 34, 30);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(-30, -18);
  ctx.quadraticCurveTo(0, -4, 30, -18);
  ctx.lineTo(30, 0);
  ctx.lineTo(-30, 0);
  ctx.closePath();
  ctx.fill();
  // Head, beard, cap.
  ctx.fillStyle = '#f2c9a0';
  ellipse(ctx, 0, -78, 20, 20);
  ctx.fillStyle = '#f5f5f0';
  ctx.beginPath();
  ctx.ellipse(0, -64, 17, 14, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.arc(0, -90, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-22, -92, 44, 5);
  ctx.fillStyle = '#2a2a2a';
  ellipse(ctx, -7, -80, 2, 2);
  ellipse(ctx, 7, -80, 2, 2);
  ctx.restore();
}

// Soot the cat, curled asleep on the rug.
export function drawCat(ctx, x, y, time) {
  const breathe = Math.sin(time * 2.2) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d97b2e';
  ellipse(ctx, 0, -8 + breathe * 0.4, 34, 12);
  ellipse(ctx, -28, -14, 12, 11);
  ctx.beginPath();
  ctx.moveTo(-36, -24);
  ctx.lineTo(-32, -32);
  ctx.lineTo(-28, -23);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-24, -25);
  ctx.lineTo(-20, -33);
  ctx.lineTo(-16, -24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d97b2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(26, -6, 12, -0.6, 1.4);
  ctx.stroke();
  ctx.restore();
}

function paintWoodWall(ctx) {
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(0, 0, VIEW_WIDTH, 560);
  ctx.fillStyle = WOOD;
  for (let y = 0; y < 560; y += 56) ctx.fillRect(0, y, VIEW_WIDTH, 50);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 0; y < 560; y += 56) ctx.fillRect(0, y + 50, VIEW_WIDTH, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 120; x < VIEW_WIDTH; x += 240) ctx.fillRect(x, 0, 4, 560);
}

function paintFireplace(ctx, time) {
  ctx.fillStyle = STONE;
  ctx.fillRect(52, 300, 132, 260);
  ctx.fillStyle = '#565a66';
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      ctx.fillRect(60 + col * 42, 308 + row * 50, 36, 44);
    }
  }
  ctx.fillStyle = '#1a1a1a';
  roundRect(ctx, 78, 420, 80, 140, 8);
  ctx.fill();
  const flicker = 0.75 + 0.25 * Math.sin(time * 9) * Math.sin(time * 5.3);
  radialGlow(ctx, 118, 480, 120 * flicker, '#ff7a1e', 0.5);
  ctx.fillStyle = '#ff9a3d';
  ctx.beginPath();
  ctx.moveTo(96, 540);
  ctx.quadraticCurveTo(104, 470 + 14 * Math.sin(time * 7), 118, 448);
  ctx.quadraticCurveTo(132, 470 + 12 * Math.sin(time * 6.1), 140, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.moveTo(106, 540);
  ctx.quadraticCurveTo(112, 500, 118, 482);
  ctx.quadraticCurveTo(124, 500, 130, 540);
  ctx.closePath();
  ctx.fill();
  // Mantel with a ship in a bottle.
  ctx.fillStyle = WOOD_LIGHT;
  ctx.fillRect(44, 288, 148, 14);
  ctx.fillStyle = '#9fd8e8';
  roundRect(ctx, 92, 258, 44, 24, 10);
  ctx.fill();
  ctx.fillRect(136, 266, 12, 8);
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.moveTo(102, 274);
  ctx.lineTo(112, 264);
  ctx.lineTo(122, 274);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(110, 274, 2, 6);
}

function paintWindow(ctx, time) {
  ctx.fillStyle = '#2a1f33';
  roundRect(ctx, 700, 150, 130, 140, 60);
  ctx.fill();
  const gradient = ctx.createLinearGradient(0, 160, 0, 280);
  gradient.addColorStop(0, '#3a2a5e');
  gradient.addColorStop(1, '#c96f3f');
  ctx.fillStyle = gradient;
  roundRect(ctx, 708, 158, 114, 124, 54);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ellipse(ctx, 786, 250, 16, 16);
  ctx.strokeStyle = '#2a1f33';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(765, 158);
  ctx.lineTo(765, 282);
  ctx.moveTo(708, 220);
  ctx.lineTo(822, 220);
  ctx.stroke();
  void time;
}

function paintShelf(ctx, hasOil) {
  ctx.fillStyle = WOOD_LIGHT;
  ctx.fillRect(880, 300, 220, 12);
  ctx.fillRect(880, 210, 220, 12);
  // Jars and books.
  ctx.fillStyle = '#7fb069';
  roundRect(ctx, 896, 248, 26, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#c96f3f';
  roundRect(ctx, 930, 252, 24, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#5b7fa6';
  ctx.fillRect(1000, 262, 10, 38);
  ctx.fillRect(1012, 262, 10, 38);
  ctx.fillRect(1024, 262, 10, 38);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(1052, 258, 34, 42);
  if (hasOil) {
    // The red oil can, the quest's first prize.
    ctx.fillStyle = '#b03a2e';
    roundRect(ctx, 952, 158, 44, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#8e2f24';
    ctx.beginPath();
    ctx.moveTo(996, 168);
    ctx.lineTo(1016, 150);
    ctx.lineTo(1022, 158);
    ctx.lineTo(1002, 176);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(968, 158, 10, Math.PI, 0);
    ctx.stroke();
  }
}

function paintDrawer(ctx, locked) {
  ctx.fillStyle = WOOD;
  roundRect(ctx, 1080, 380, 150, 180, 8);
  ctx.fill();
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(1080, 440, 150, 4);
  ctx.fillRect(1080, 500, 150, 4);
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, 1155, 412, 10, 4);
  ellipse(ctx, 1155, 472, 10, 4);
  ellipse(ctx, 1155, 532, 10, 4);
  if (locked) {
    ctx.fillStyle = '#d8b45a';
    ellipse(ctx, 1155, 412, 8, 10);
    ctx.fillStyle = '#2a2a2a';
    ellipse(ctx, 1155, 410, 3, 3);
  }
}

function paintDoor(ctx) {
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, 540, 300, 110, 260, 6);
  ctx.fill();
  ctx.fillStyle = WOOD;
  roundRect(ctx, 550, 310, 90, 240, 4);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, 628, 440, 6, 6);
  ctx.fillStyle = '#f5e6c8';
  roundRect(ctx, 566, 330, 58, 40, 4);
  ctx.fill();
  ctx.fillStyle = '#2e6f73';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL', 595, 348);
  ctx.fillText('ROCK', 595, 363);
}

function paintRug(ctx) {
  ctx.fillStyle = '#7d362c';
  ellipse(ctx, 640, 585, 330, 34);
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, 640, 585, 280, 26);
  ctx.fillStyle = '#7d362c';
  ellipse(ctx, 640, 585, 220, 18);
}

export function paintCottage(ctx, state, time) {
  paintWoodWall(ctx);
  paintFireplace(ctx, time);
  paintWindow(ctx, time);
  paintShelf(ctx, !state.flags.hasOil);
  paintDrawer(ctx, !state.flags.drawerOpen);
  paintDoor(ctx);
  paintRug(ctx);
  drawCat(ctx, 420, 548, time);
  drawTomas(ctx, 250, 548, time);
  drawMira(ctx, state.mira.x, FLOOR_Y, state.mira.facing, state.mira.walking, time, state.flags.lampLit);
}

function paintSea(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 430, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, '#274b63');
  gradient.addColorStop(1, '#12283a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 430, VIEW_WIDTH, 290);
  ctx.strokeStyle = 'rgba(255,217,160,0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 470 + row * 44;
    for (let col = 0; col < 6; col += 1) {
      const x = 60 + col * 220 + Math.sin(time * 0.8 + row * 2 + col) * 18;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 40, y - 6, x + 90, y);
      ctx.stroke();
    }
  }
}

function paintLighthouse(ctx, state, time) {
  // Tower with red bands.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(900, 600);
  ctx.lineTo(930, 130);
  ctx.lineTo(1030, 130);
  ctx.lineTo(1060, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.moveTo(914, 420);
  ctx.lineTo(922, 330);
  ctx.lineTo(1038, 330);
  ctx.lineTo(1046, 420);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(922, 250);
  ctx.lineTo(928, 190);
  ctx.lineTo(1032, 190);
  ctx.lineTo(1038, 250);
  ctx.closePath();
  ctx.fill();
  // Lamp room and gallery.
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(912, 96, 136, 40);
  ctx.fillStyle = '#ffd27a';
  for (let x = 922; x < 1040; x += 24) ctx.fillRect(x, 102, 14, 28);
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(900, 136, 160, 8);
  // Door at the base and the key hook beside it.
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, 946, 470, 68, 130, 6);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, 1002, 540, 5, 5);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(906, 428, 22, 6);
  if (!state.flags.hasKey) {
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(917, 452, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(917, 459);
    ctx.lineTo(917, 468);
    ctx.moveTo(917, 464);
    ctx.lineTo(922, 464);
    ctx.stroke();
  }
  void time;
}

function paintGulls(ctx, time) {
  ctx.strokeStyle = '#f5f5f0';
  ctx.lineWidth = 2;
  for (const gull of window.__lanternGulls ?? []) {
    const x = (gull.x + time * gull.speed) % 1300 - 20;
    const flap = Math.sin(time * 6 + gull.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 12, gull.y + flap);
    ctx.quadraticCurveTo(x - 4, gull.y - 6, x, gull.y);
    ctx.quadraticCurveTo(x + 4, gull.y - 6, x + 12, gull.y + flap);
    ctx.stroke();
  }
}

export function paintCliff(ctx, state, time) {
  duskSky(ctx, time);
  paintSea(ctx, time);
  // Rocky cliff the path runs along.
  ctx.fillStyle = '#4a3a2e';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 500);
  ctx.quadraticCurveTo(300, 470, 620, 520);
  ctx.quadraticCurveTo(900, 560, 1280, 500);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4a38';
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.quadraticCurveTo(400, 590, 800, 630);
  ctx.quadraticCurveTo(1050, 650, 1280, 620);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Wooden sign.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(180, 520, 8, 60);
  ctx.fillStyle = WOOD_LIGHT;
  roundRect(ctx, 140, 486, 96, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#2a1f14';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK', 188, 502);
  ctx.fillText('LIGHT', 188, 518);
  paintGulls(ctx, time);
  // The little rowboat, tied fast below the cliff.
  ctx.fillStyle = '#6e4526';
  ctx.beginPath();
  ctx.moveTo(250, 600);
  ctx.lineTo(420, 600);
  ctx.lineTo(400, 628);
  ctx.lineTo(272, 628);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(250, 596, 170, 8);
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(330, 540, 6, 60);
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath();
  ctx.moveTo(336, 544);
  ctx.lineTo(336, 592);
  ctx.lineTo(376, 592);
  ctx.closePath();
  ctx.fill();
  paintLighthouse(ctx, state, time);
  drawMira(ctx, state.mira.x, 640, state.mira.facing, state.mira.walking, time, state.flags.lampLit);
}

function paintLens(ctx, lit, time) {
  const cx = 640;
  const cy = 300;
  if (lit) {
    const sweep = Math.sin(time * 0.9) * 0.5;
    const beam = ctx.createLinearGradient(cx, cy, cx + 620, cy - 120 * sweep);
    beam.addColorStop(0, 'rgba(255,220,130,0.75)');
    beam.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 620, cy - 150);
    ctx.lineTo(cx + 620, cy + 40);
    ctx.closePath();
    ctx.fill();
    radialGlow(ctx, cx, cy, 320, '#ffcf5e', 0.65);
  }
  // Fresnel rings.
  ctx.strokeStyle = lit ? '#ffe9a8' : '#8a97a8';
  ctx.lineWidth = 3;
  for (const radius of [46, 74, 102, 130]) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = lit ? '#fff3c4' : '#6b7686';
  ctx.lineWidth = 2;
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 46, cy + Math.sin(angle) * 46);
    ctx.lineTo(cx + Math.cos(angle) * 130, cy + Math.sin(angle) * 130);
    ctx.stroke();
  }
  // The lamp itself.
  ctx.fillStyle = '#2a2a2a';
  roundRect(ctx, cx - 26, cy - 22, 52, 44, 8);
  ctx.fill();
  ctx.fillStyle = lit ? '#fff3c4' : '#3a3a3a';
  ellipse(ctx, cx, cy, 16, 16);
}

export function paintLampRoom(ctx, state, time) {
  // Dark iron room with tall windows on the storm sea.
  ctx.fillStyle = '#23202c';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (const wx of [120, 1060]) {
    ctx.fillStyle = '#101018';
    roundRect(ctx, wx, 90, 100, 320, 12);
    ctx.fill();
    const gradient = ctx.createLinearGradient(0, 100, 0, 400);
    gradient.addColorStop(0, '#3a2a5e');
    gradient.addColorStop(1, '#274b63');
    ctx.fillStyle = gradient;
    roundRect(ctx, wx + 8, 98, 84, 304, 8);
    ctx.fill();
    ctx.strokeStyle = '#101018';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(wx + 50, 98);
    ctx.lineTo(wx + 50, 402);
    ctx.moveTo(wx + 8, 250);
    ctx.lineTo(wx + 92, 250);
    ctx.stroke();
  }
  // Brass pedestal and crank.
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(600, 470, 80, 90);
  ctx.fillStyle = '#6e5228';
  ctx.fillRect(580, 560, 120, 16);
  ctx.strokeStyle = '#d8b45a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(760, 500, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(760, 500);
  ctx.lineTo(790, 470);
  ctx.stroke();
  // Steps down.
  ctx.fillStyle = '#3a3340';
  for (let index = 0; index < 4; index += 1) ctx.fillRect(60 + index * 46, 560 - index * 8, 40, 8);
  paintLens(ctx, state.flags.lampLit, time);
  drawMira(ctx, state.mira.x, 600, state.mira.facing, state.mira.walking, time, state.flags.lampLit);
}

// Inventory icons, drawn small in the strip and as floating pickups.
export function drawItemIcon(ctx, itemId, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (itemId === 'oil') {
    ctx.fillStyle = '#b03a2e';
    roundRect(ctx, -14, -16, 28, 32, 5);
    ctx.fill();
    ctx.fillStyle = '#8e2f24';
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(24, -18);
    ctx.lineTo(28, -12);
    ctx.lineTo(18, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-2, -16, 6, Math.PI, 0);
    ctx.stroke();
  } else if (itemId === 'key') {
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-4, -8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.lineTo(16, 14);
    ctx.moveTo(10, 8);
    ctx.lineTo(16, 4);
    ctx.moveTo(14, 12);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#7a7f8a';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(-6, -14);
    ctx.lineTo(10, -12);
    ctx.lineTo(16, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(16, -16);
    ctx.lineTo(20, -6);
    ctx.lineTo(24, -16);
    ctx.lineTo(28, -6);
    ctx.lineTo(26, -18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
