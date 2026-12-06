// Boot and the one loop for Lanternlight: input is read every frame, Mira walks
// in fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and win.
//
// ?seed=N fixes the sky and gulls. ?shot=cover|cliff|lamp|win (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, arrive, clickHotspot, hotspotsFor, resetWorld, updateMira } from './world.js';
import { clickDialogue, createDialogue, say, updateDialogue } from './dialogue.js';
import { createInventory } from './inventory.js';
import { createInput } from './input.js';
import { createRenderer, drawWorld, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const random = createRandom(seed);
// Ambient sky data, fixed per seed so screenshots never differ.
window.__lanternStars = [];
for (let index = 0; index < 90; index += 1) {
  window.__lanternStars.push({
    x: random() * 1280,
    y: random() * 300,
    size: random() < 0.8 ? 2 : 3,
    phase: random() * Math.PI * 2,
  });
}
window.__lanternGulls = [];
for (let index = 0; index < 5; index += 1) {
  window.__lanternGulls.push({
    x: random() * 1280,
    y: 90 + random() * 160,
    speed: 12 + random() * 18,
    phase: random() * Math.PI * 2,
  });
}

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const dialogue = createDialogue();
const inventory = createInventory();
const audio = createAudio();
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best then lasts this visit only.
  }
}

let screen = SCREEN_TITLE;
let best = readBest();

// Where hotspots overlap (the key hangs on the lighthouse wall), the
// smallest one wins: a click on the key must reach the key, not the tower.
function smallestSpotAt(spots, x, y) {
  let found = null;
  for (const spot of spots) {
    if (x >= spot.x && x <= spot.x + spot.width && y >= spot.y && y <= spot.y + spot.height) {
      if (found === null || spot.width * spot.height < found.width * found.height) found = spot;
    }
  }
  return found;
}

function sayLine(speaker, text) {
  say(dialogue, speaker, text);
  announce(`${speaker}: ${text}`);
}

function runShot(name) {
  screen = stageShot(name, world, dialogue);
  world.__spots = hotspotsFor(world);
  let painted = 0;
  function paint() {
    drawWorld(renderer.ctx, world, screen, dialogue, inventory, null, 1.6);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, {
    inventory,
    items: () => world.inventory,
    hoverAt(x, y) {
      return smallestSpotAt(hotspotsFor(world), x, y);
    },
    clickDialogue(x, y) {
      if (!dialogue.active) return false;
      if (y >= 16 && y <= 120) return clickDialogue(dialogue);
      return false;
    },
    onSelect(item) {
      audio.click();
      announce(`${item} selected. Click something to use it on.`);
    },
    clickAt(x, y) {
      if (screen === SCREEN_TITLE) {
        screen = SCREEN_PLAY;
        world.startedAt = performance.now();
        sayLine('Tomas', 'Mira! The lamp is dark and the storm is coming. The ships need our light tonight.');
        audio.click();
        return;
      }
      if (screen === SCREEN_WIN) {
        resetWorld(world);
        screen = SCREEN_TITLE;
        return;
      }
      const spot = smallestSpotAt(hotspotsFor(world), x, y);
      if (spot !== null) {
        clickHotspot(world, spot, inventory.selected, sayLine);
        inventory.selected = null;
        return;
      }
      // Clicked empty ground: walk there.
      world.mira.targetX = Math.max(60, Math.min(1220, x));
      world.mira.pending = null;
      audio.click();
    },
  });

  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      updateDialogue(dialogue, STEP);
      const arrived = updateMira(world, STEP);
      if (arrived && world.mira.pending !== null) arrive(world, sayLine, audio);
      if (world.flags.won && screen === SCREEN_PLAY) {
        screen = SCREEN_WIN;
        if (best === 0 || world.steps < best) {
          best = world.steps;
          saveBest(best);
        }
        announce('The light is lit! You win.');
      }
    }
    world.__spots = hotspotsFor(world);
    drawWorld(renderer.ctx, world, screen, dialogue, inventory, input.hover, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
