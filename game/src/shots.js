// Screenshot scenes. Each one plays the real game forward from a fresh world
// through the same click() the player uses, so every frame is what a short
// game really looks like — and the same seed always gives the same frame.
//   ?shot=start  — title screen over the attic
//   ?shot=play   — mid-game: key and oil collected, lamp lit, chest still locked
//   ?shot=mid    — earlier: key and oil can both in the inventory, lamp still dark
//   ?shot=end    — the win screen: lamp lit, chest open, letter safe
import { click } from './world.js';

// Hotspot centres (logical coords), from config.js HOTSPOTS.
const AT = {
  drawer: [405, 375],
  oilcan: [940, 240],
  lamp: [815, 180],
  chest: [275, 480],
  map: [1110, 165],
};

function doClick(state, name) {
  const [x, y] = AT[name];
  click(state, x, y);
}

function selectInventory(state, slot) {
  // Inventory slots: x = 24 + slot*96 + 130, y = 640..720.
  click(state, 24 + slot * 96 + 130 + 42, 680);
}

export function stageShot(name, state) {
  if (name === 'mid') {
    click(state, 640, 360); // leave the title screen
    state.elapsed = 25;
    doClick(state, 'drawer'); // get the brass key
    doClick(state, 'oilcan'); // get the oil can
    return state.screen;
  }
  if (name === 'play' || name === 'end') {
    click(state, 640, 360); // leave the title screen
    state.elapsed = 42; // a plausible mid-game clock
    doClick(state, 'drawer'); // get the brass key
    doClick(state, 'oilcan'); // get the oil can
    selectInventory(state, 1); // select the oil can (slot 1)
    doClick(state, 'lamp'); // light the lamp
    if (name === 'end') {
      state.elapsed = 118;
      selectInventory(state, 0); // select the brass key (slot 0, oil spent)
      doClick(state, 'chest'); // open the chest, win
    }
    return state.screen;
  }
  // start (and any unknown name): title screen over the attic.
  state.elapsed = 0;
  return state.screen;
}
