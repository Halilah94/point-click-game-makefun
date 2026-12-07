// The attic's state and every rule of the game. Pure logic: no drawing here,
// no DOM here, so the same code drives real clicks and the screenshot scenes.
import { HOTSPOTS, ITEMS, KEEPER_LINES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_WIN = 2;

export function newState() {
  return {
    screen: SCREEN_TITLE,
    startedAt: 0,
    elapsed: 0,
    clicks: 0,
    // progress flags
    drawerOpen: false,
    hasKey: false,
    hasOil: false,
    lampLit: false,
    chestOpen: false,
    hasLetter: false,
    mapRead: false,
    catPetted: 0,
    // inventory: array of item ids, in pickup order
    inventory: [],
    selected: null,
    // dialogue: { speaker, text } shown in the dialogue box
    dialogue: { speaker: 'Marlow', text: KEEPER_LINES.start },
    // objectives, in order
    objectives: [
      { id: 'key', text: 'Find something to open the sea chest', done: false },
      { id: 'oil', text: 'Find oil for the lamp', done: false },
      { id: 'lamp', text: 'Light the oil lamp', done: false },
      { id: 'letter', text: 'Open the chest and save the storm letter', done: false },
    ],
    hover: null,
    wonAt: 0,
  };
}

export function inventoryItems(state) {
  return state.inventory.map((id) => ITEMS[id]);
}

function markDone(state, id) {
  const o = state.objectives.find((x) => x.id === id);
  if (o) o.done = true;
}

function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function maybeWin(state) {
  if (state.lampLit && state.chestOpen && state.screen !== SCREEN_WIN) {
    state.screen = SCREEN_WIN;
    state.wonAt = state.elapsed;
    say(state, 'Marlow', KEEPER_LINES.done);
    return EVENT_WIN;
  }
  return EVENT_NONE;
}

// The one click entry point: logical coords (x, y) inside the 1280x720 field.
// Returns an event flag. Inventory clicks select/deselect; scene clicks act.
export function click(state, x, y) {
  if (state.screen === SCREEN_TITLE) {
    state.screen = SCREEN_PLAY;
    state.startedAt = state.elapsed;
    return EVENT_NONE;
  }
  if (state.screen === SCREEN_WIN) {
    // Clicking the win screen restarts the story.
    const fresh = newState();
    fresh.screen = SCREEN_PLAY;
    Object.assign(state, fresh);
    return EVENT_NONE;
  }
  state.clicks += 1;

  // Inventory strip: y 640..720; slots drawn at x = 154 + slot*96 (see render).
  if (y >= 640) {
    const slot = Math.floor((x - 154) / 96);
    if (slot >= 0 && slot < state.inventory.length) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      say(state, 'You', state.selected ? `You hold the ${ITEMS[id].name}.` : 'You put it away.');
    }
    return EVENT_NONE;
  }

  const hot = HOTSPOTS.find((h) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
  if (!hot) {
    state.selected = null;
    return EVENT_NONE;
  }
  return actOn(state, hot.id);
}

function actOn(state, id) {
  const sel = state.selected;
  switch (id) {
    case 'drawer': {
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        state.hasKey = true;
        addItem(state, 'key');
        markDone(state, 'key');
        say(state, 'You', 'The drawer sticks, then gives. Inside: a brass key, warm as if it was just held.');
        return EVENT_PICKUP;
      }
      say(state, 'You', 'The drawer is empty now — just dust and a bent nail.');
      return EVENT_NONE;
    }
    case 'oilcan': {
      if (!state.hasOil) {
        state.hasOil = true;
        addItem(state, 'oil');
        markDone(state, 'oil');
        say(state, 'You', 'A dented oil can, still half full. The lamp will drink gladly.');
        return EVENT_PICKUP;
      }
      say(state, 'You', 'The oil can is empty now.');
      return EVENT_NONE;
    }
    case 'lamp': {
      if (state.lampLit) {
        say(state, 'Marlow', '"Steady now. That flame has guided forty years of ships."');
        return EVENT_NONE;
      }
      if (sel === 'oil') {
        state.lampLit = true;
        state.inventory = state.inventory.filter((i) => i !== 'oil');
        state.selected = null;
        markDone(state, 'lamp');
        say(state, 'You', 'You pour the oil, strike the match — and the attic wakes up in gold.');
        return maybeWin(state) | EVENT_PICKUP;
      }
      say(state, 'Marlow', '"The lamp is dry as a bone. It needs oil before it will burn."');
      return EVENT_NONE;
    }
    case 'chest': {
      if (state.chestOpen) {
        say(state, 'You', 'The chest stands open, its velvet lining empty. The letter is safe with you.');
        return EVENT_NONE;
      }
      if (sel === 'key') {
        state.chestOpen = true;
        state.hasLetter = true;
        addItem(state, 'letter');
        state.selected = null;
        markDone(state, 'letter');
        say(state, 'You', 'The key turns with a deep click. Inside, wrapped in oilcloth: the storm letter.');
        return maybeWin(state) | EVENT_PICKUP;
      }
      say(state, 'You', 'Locked. The keyhole is brass, old, and shaped like a tiny lighthouse.');
      return EVENT_NONE;
    }
    case 'map': {
      if (state.lampLit) {
        state.mapRead = true;
        say(state, 'Marlow', '"See? In lamplight the chart shows the safe channel — between the two rocks, straight home."');
      } else {
        say(state, 'You', 'An old sea chart, but in this gloom the ink is only shadows. It needs lamplight to read.');
      }
      return EVENT_NONE;
    }
    case 'window': {
      say(state, 'Marlow', '"That window has watched a hundred storms roll in. Tonight\'s will be the worst of them."');
      return EVENT_NONE;
    }
    case 'keeper': {
      if (state.lampLit && state.chestOpen) say(state, 'Marlow', KEEPER_LINES.done);
      else if (state.hasKey && !state.hasOil) say(state, 'Marlow', KEEPER_LINES.key);
      else if (state.hasOil && !state.lampLit) say(state, 'Marlow', KEEPER_LINES.oil);
      else if (state.lampLit) say(state, 'Marlow', KEEPER_LINES.lit);
      else say(state, 'Marlow', KEEPER_LINES.start);
      return EVENT_NONE;
    }
    case 'cat': {
      state.catPetted += 1;
      if (state.catPetted === 1) say(state, 'Brine', 'Purrr. The cat allows one (1) chin scratch, then returns to guarding the rug.');
      else if (state.catPetted === 2) say(state, 'Brine', 'Purrr. Brine kneads the rug and pretends not to care about you at all.');
      else say(state, 'Brine', 'Purrr. Brine is asleep again. The rug is hers. It was always hers.');
      return EVENT_NONE;
    }
    default:
      return EVENT_NONE;
  }
}

// Hover lookup for the cursor and tooltip.
export function hotspotAt(x, y) {
  if (y >= 560) return null;
  return HOTSPOTS.find((h) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) || null;
}

export function hintFor(state) {
  if (state.lampLit && state.chestOpen) return 'The light is lit and the letter is safe.';
  if (!state.hasKey) return 'Something in this attic opens the sea chest…';
  if (!state.hasOil) return 'The lamp needs oil. Where would a keeper store it?';
  if (!state.lampLit) return 'Select the oil can, then click the lamp.';
  if (!state.chestOpen) return 'Select the brass key, then click the chest.';
  return '';
}
