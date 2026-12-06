// The staged screenshot scenes behind ?shot=cover|cliff|lamp|win. Each one sets
// the real game state (flags, inventory, Mira's place, a dialogue line) the way
// a player would reach it, then paints one frame — so every screenshot is a
// real render of the game's own code, never edited or composited.
import { createWorld } from './world.js';
import { say } from './dialogue.js';

export const SHOT_NAMES = ['cover', 'cliff', 'lamp', 'win'];

function stageCover(world, dialogue) {
  Object.assign(world, createWorld());
  world.flags.metTomas = true;
  world.flags.hasOil = true;
  world.flags.hasKey = true;
  world.inventory = ['oil', 'key'];
  world.mira.x = 560;
  world.mira.targetX = 560;
  world.mira.facing = 1;
  say(dialogue, 'Tomas', 'Oil! Good. The lamp is dark, the storm is coming, and the ships need our light. The flint is locked in my drawer — the brass key hangs by the lighthouse door.');
  dialogue.shown = dialogue.text.length;
  dialogue.done = true;
  return 'play';
}

function stageCliff(world, dialogue) {
  Object.assign(world, createWorld());
  world.scene = 'cliff';
  world.flags.metTomas = true;
  world.flags.hasOil = true;
  world.inventory = ['oil'];
  world.mira.x = 760;
  world.mira.targetX = 900;
  world.mira.facing = 1;
  world.mira.walking = true;
  say(dialogue, 'Mira', 'The wind smells of rain. The lighthouse stands ahead.');
  dialogue.shown = dialogue.text.length;
  dialogue.done = true;
  return 'play';
}

function stageLamp(world, dialogue) {
  Object.assign(world, createWorld());
  world.scene = 'lamp';
  world.flags.metTomas = true;
  world.flags.hasOil = true;
  world.flags.hasKey = true;
  world.flags.drawerOpen = true;
  world.flags.hasFlint = true;
  world.flags.lampOiled = true;
  world.inventory = ['oil', 'key', 'flint'];
  world.mira.x = 460;
  world.mira.targetX = 460;
  world.mira.facing = 1;
  say(dialogue, 'Mira', 'Oiled and ready. Now the flint — one good strike.');
  dialogue.shown = dialogue.text.length;
  dialogue.done = true;
  return 'play';
}

function stageWin(world, dialogue) {
  stageLamp(world, dialogue);
  world.flags.lampLit = true;
  world.flags.won = true;
  world.steps = 14;
  return 'win';
}

/** Set `world` and `dialogue` to the named shot and return the screen to draw. */
export function stageShot(name, world, dialogue) {
  if (name === 'cliff') return stageCliff(world, dialogue);
  if (name === 'lamp') return stageLamp(world, dialogue);
  if (name === 'win') return stageWin(world, dialogue);
  return stageCover(world, dialogue);
}
