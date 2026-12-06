// The world of Lanternlight: three scenes, their hotspots, and the puzzle chain.
// Mira must talk to Tomas, take the oil can, fetch the brass key from the
// lighthouse door, unlock the drawer for the flint, then oil and light the lamp.
import { FLOOR_Y } from './config.js';

export const ITEM_OIL = 'oil';
export const ITEM_KEY = 'key';
export const ITEM_FLINT = 'flint';

export const ITEM_NAMES = {
  [ITEM_OIL]: 'Oil can',
  [ITEM_KEY]: 'Brass key',
  [ITEM_FLINT]: 'Flint',
};

export function createWorld() {
  return {
    scene: 'cottage',
    mira: { x: 640, targetX: 640, facing: 1, walking: false, pending: null },
    flags: {
      metTomas: false,
      hasOil: false,
      hasKey: false,
      drawerOpen: false,
      hasFlint: false,
      lampOiled: false,
      lampLit: false,
      won: false,
      pettedCat: false,
    },
    inventory: [],
    steps: 0,
    startedAt: 0,
  };
}

export function resetWorld(world) {
  const fresh = createWorld();
  world.scene = fresh.scene;
  world.mira = fresh.mira;
  world.flags = fresh.flags;
  world.inventory = fresh.inventory;
  world.steps = 0;
  world.startedAt = performance.now();
}

function giveItem(world, itemId) {
  if (!world.inventory.includes(itemId)) world.inventory.push(itemId);
}

function setFlag(world, name) {
  world.flags[name] = true;
}

// Every hotspot: where it is, what the cursor calls it, and what happens.
// `use` runs when the player clicks it while holding an inventory item.
function hotspot(id, x, y, width, height, label, examine, action, use) {
  return { id, x, y, width, height, label, examine, action, use: use ?? null };
}

export function hotspotsFor(world) {
  if (world.scene === 'cottage') {
    return [
      hotspot('tomas', 190, 440, 130, 120, 'Old Tomas', 'Tomas has kept this light for forty years. His hands shake now, but his eyes do not.', (w, say) => {
        if (!w.flags.metTomas) {
          setFlag(w, 'metTomas');
          say('Tomas', 'Mira! The lamp is dark and the storm is coming. The ships need our light tonight. The oil can is on the shelf — take it, child.');
        } else if (!w.flags.hasOil) {
          say('Tomas', 'The oil can, Mira. On the shelf, beside the blue jars. Quick now.');
        } else if (!w.flags.hasFlint) {
          say('Tomas', 'Oil! Good. The lamp is dark, the storm is coming, and the ships need our light. The flint is locked in my drawer — the brass key hangs by the lighthouse door.');
        } else if (!w.flags.lampLit) {
          say('Tomas', 'That is the flint! Climb to the lamp room. Oil first, then the spark. I will watch the light from here.');
        } else {
          say('Tomas', 'Look at her shine, Mira. Gull Rock is awake again — because of you.');
        }
      }),
      hotspot('fireplace', 52, 300, 132, 260, 'Fireplace', 'The fire crackles low. It has warmed this cottage through forty winters.', (w, say) => say('Mira', 'Warmth for the cottage, but it cannot light the lamp. That needs the great lens.')),
      hotspot('shelf', 880, 150, 220, 170, 'Shelf', 'Jars of jam, three blue books, and — there — the red oil can.', (w, say) => {
        if (w.flags.hasOil) say('Mira', 'Only jars and books left on the shelf now.');
        else {
          setFlag(w, 'hasOil');
          giveItem(w, ITEM_OIL);
          say('Mira', 'Got it — the oil can. Heavy, and full. One down.');
          return 'pickup';
        }
        return null;
      }),
      hotspot('drawer', 1080, 380, 150, 180, 'Drawer', 'Tomas keeps his drawer locked. Something small and important rattles inside.', (w, say) => {
        if (w.flags.drawerOpen) say('Mira', 'The drawer stands open. The flint is gone — it is in my pocket now.');
        else say('Mira', 'Locked tight. The key must be somewhere in this house... or outside it.');
      }, (w, say, item) => {
        if (item === ITEM_KEY && !w.flags.drawerOpen) {
          setFlag(w, 'drawerOpen');
          setFlag(w, 'hasFlint');
          giveItem(w, ITEM_FLINT);
          say('Mira', 'The key turns! Inside: the flint, wrapped in oilcloth. Now I can light the lamp.');
          return 'unlock';
        }
        return null;
      }),
      hotspot('cat', 380, 500, 90, 60, 'Soot the cat', 'Soot sleeps on the rug, one ear always listening for mice.', (w, say) => {
        if (!w.flags.pettedCat) {
          setFlag(w, 'pettedCat');
          say('Mira', 'Good luck, Soot. Keep the mice away while I light the lamp.');
        } else {
          say('Mira', 'Soot purrs in her sleep. Somebody has to stay calm around here.');
        }
      }),
      hotspot('window', 700, 150, 130, 140, 'Window', 'Through the round window the sea turns the colour of bruised plums. The storm is close.', (w, say) => say('Mira', 'The clouds are piling up over the water. I have to hurry.')),
      hotspot('door', 540, 300, 110, 260, 'Door to the cliff', 'The cottage door, salt-worn and honest. Beyond it: the cliff path and the lighthouse.', (w, say) => {
        w.scene = 'cliff';
        w.mira.x = 120;
        w.mira.targetX = 120;
        say('Mira', 'The wind smells of rain. The lighthouse stands ahead.');
        return 'walk';
      }),
    ];
  }
  if (world.scene === 'cliff') {
    return [
      hotspot('lighthouse', 880, 120, 200, 300, 'Lighthouse', 'Gull Rock Light: whitewashed stone, red bands, and a dark lamp room at the top.', (w, say) => say('Mira', 'Forty years of storms and she still stands. Time to wake her up.')),
      hotspot('keyhook', 890, 400, 60, 80, 'Brass key', 'A brass key hangs on a nail by the lighthouse door, put there so no one forgets it.', (w, say) => {
        if (w.flags.hasKey) say('Mira', 'Only the empty nail now. The key is in my pocket.');
        else {
          setFlag(w, 'hasKey');
          giveItem(w, ITEM_KEY);
          say('Mira', 'The brass key! Tomas always said: the key lives by the door, never in a pocket. Today it lives in mine.');
          return 'pickup';
        }
        return null;
      }),
      hotspot('lampdoor', 940, 460, 80, 140, 'Lamp room stairs', 'The iron door to the winding stairs. One hundred and twelve steps to the lamp.', (w, say) => {
        w.scene = 'lamp';
        w.mira.x = 300;
        w.mira.targetX = 300;
        say('Mira', 'Up the stairs — one hundred and twelve of them. My legs already know the way.');
        return 'walk';
      }),
      hotspot('boat', 240, 540, 200, 90, 'Rowboat', 'The little rowboat bobs below the cliff, tied fast against the rising sea.', (w, say) => say('Mira', 'The boat can wait. Tonight the light matters more than the nets.')),
      hotspot('sign', 140, 480, 100, 100, 'Wooden sign', 'GULL ROCK LIGHT, the sign says, in paint faded by a hundred gales.', (w, say) => say('Mira', 'Gull Rock Light. My home, my lighthouse, my job.')),
      hotspot('cottage', 40, 500, 130, 120, 'Path to the cottage', 'The path winds back down to the warm cottage and Tomas.', (w, say) => {
        w.scene = 'cottage';
        w.mira.x = 590;
        w.mira.targetX = 590;
        say('Mira', 'Back inside, where it is warm.');
        return 'walk';
      }),
    ];
  }
  // Lamp room.
  return [
    hotspot('lamp', 510, 170, 260, 260, 'The great lamp', 'The great lamp: brass, glass and a cold wick. It has guided ships for forty years.', (w, say) => {
      if (w.flags.lampLit) say('Mira', 'The light sweeps the sea, steady and bright. Gull Rock is awake.');
      else if (!w.flags.lampOiled) say('Mira', 'The wick is dry as bone. It needs oil before any spark will take.');
      else say('Mira', 'Oiled and ready. Now the flint — one good strike.');
    }, (w, say, item) => {
      if (item === ITEM_OIL && !w.flags.lampOiled) {
        setFlag(w, 'lampOiled');
        say('Mira', 'Oil poured, wick soaked. Now the flint.');
        return 'pickup';
      }
      if (item === ITEM_FLINT && w.flags.lampOiled && !w.flags.lampLit) {
        setFlag(w, 'lampLit');
        setFlag(w, 'won');
        say('Mira', 'Strike — and light! The lamp is lit! The ships will see us tonight!');
        return 'chime';
      }
      if (item === ITEM_FLINT && !w.flags.lampOiled) {
        say('Mira', 'A spark on a dry wick is nothing. Oil first.');
        return 'error';
      }
      return null;
    }),
    hotspot('crank', 720, 460, 90, 80, 'Crank', 'The crank that turns the lens. It only matters when the lamp is lit.', (w, say) => {
      if (w.flags.lampLit) say('Mira', 'The lens turns on its own now, slow and sure, carrying the light around the sea.');
      else say('Mira', 'No point turning an unlit lens. First the lamp.');
    }),
    hotspot('seaview', 120, 90, 100, 320, 'Storm window', 'Through the tall window the storm sea rolls in, grey and hungry.', (w, say) => say('Mira', 'Out there, somewhere, a ship is counting on this light.')),
    hotspot('stairs', 60, 480, 170, 80, 'Stairs down', 'The winding stairs back down to the cliff.', (w, say) => {
      w.scene = 'cliff';
      w.mira.x = 980;
      w.mira.targetX = 980;
      say('Mira', 'Back down the stairs.');
      return 'walk';
    }),
  ];
}

// Walk Mira toward a hotspot, then run its action on arrival.
export function clickHotspot(world, spot, selectedItem, say) {
  const standX = Math.max(60, Math.min(1220, spot.x + spot.width / 2));
  world.mira.targetX = standX;
  world.mira.pending = { spot, selectedItem };
  world.steps += 1;
}

// Run the pending interaction once Mira arrives.
export function arrive(world, say, audio) {
  const pending = world.mira.pending;
  if (pending === null) return;
  world.mira.pending = null;
  const { spot, selectedItem } = pending;
  if (selectedItem !== null && spot.use !== null) {
    const sound = spot.use(world, say, selectedItem);
    if (sound === 'pickup') audio.pickup();
    else if (sound === 'unlock') audio.unlock();
    else if (sound === 'chime') audio.chime();
    else if (sound === 'error') audio.error();
    else if (sound === 'walk') audio.click();
    else audio.click();
    return;
  }
  if (selectedItem !== null) {
    say('Mira', 'That will not work here.');
    audio.error();
    return;
  }
  const sound = spot.action(world, say);
  if (sound === 'pickup') audio.pickup();
  else if (sound === 'unlock') audio.unlock();
  else if (sound === 'chime') audio.chime();
  else audio.click();
}

export function updateMira(world, dt) {
  const mira = world.mira;
  const distance = mira.targetX - mira.x;
  if (Math.abs(distance) < 4) {
    mira.x = mira.targetX;
    mira.walking = false;
    return true;
  }
  mira.walking = true;
  mira.facing = distance > 0 ? 1 : -1;
  mira.x += Math.sign(distance) * Math.min(Math.abs(distance), 260 * dt);
  return false;
}
