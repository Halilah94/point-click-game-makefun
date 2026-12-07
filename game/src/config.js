// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// Layout bands: scene 0..560, dialogue 560..640, inventory 640..720.
export const DIALOGUE_Y = 560;
export const INVENTORY_Y = 640;

export const PALETTE = {
  wall: '#4a3423',
  wallDark: '#3a281a',
  beam: '#2e1f12',
  floor: '#5d4126',
  floorDark: '#4a3018',
  rug: '#7a2e2e',
  rugTrim: '#c9a227',
  sky: '#1c2b4a',
  skyGlow: '#e8b64c',
  moon: '#f4ead0',
  desk: '#6b4423',
  deskTop: '#7d5230',
  chest: '#5a3a1e',
  chestTrim: '#c9a227',
  paper: '#e8dcc0',
  ink: '#2b2118',
  lampGlass: '#f2c94c',
  flame: '#ff9d2e',
  keeperCoat: '#2e4a5a',
  keeperSkin: '#d9a878',
  keeperHat: '#22303a',
  cat: '#8a8f98',
  text: '#f2ead8',
  muted: '#b8a888',
  gold: '#e8b64c',
  panel: '#241a10',
  panelEdge: '#6b5233',
  hint: '#ffd97a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Hotspots: id, rect in logical coords, label shown on hover.
export const HOTSPOTS = [
  { id: 'window', x: 60, y: 60, w: 170, h: 170, label: 'Round window' },
  { id: 'map', x: 1010, y: 90, w: 200, h: 150, label: 'Old sea chart' },
  { id: 'lamp', x: 760, y: 130, w: 110, h: 150, label: 'Oil lamp' },
  { id: 'oilcan', x: 900, y: 200, w: 80, h: 80, label: 'Oil can' },
  { id: 'drawer', x: 330, y: 330, w: 150, h: 90, label: 'Desk drawer' },
  { id: 'chest', x: 180, y: 420, w: 190, h: 120, label: 'Locked chest' },
  { id: 'keeper', x: 1060, y: 260, w: 150, h: 280, label: 'Marlow, the keeper' },
  { id: 'cat', x: 560, y: 470, w: 130, h: 70, label: 'Brine the cat' },
];

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', color: '#e8b64c' },
  oil: { id: 'oil', name: 'Oil can', color: '#7a9ab0' },
  letter: { id: 'letter', name: 'Storm letter', color: '#e8dcc0' },
};

// Marlow's lines, chosen by progress.
export const KEEPER_LINES = {
  start: '"Evening, traveller. The storm is coming, and my lamp is dark. Help an old keeper, will you?"',
  key: '"A brass key! That opens the sea chest by the door. Whatever is inside, guard it well."',
  oil: '"Oil! Pour it into the lamp and the attic will remember what light looks like."',
  lit: '"There she burns. Now read the chart — the light shows what the dark was hiding."',
  chest: '"The storm letter! With the lamp lit and the letter safe, the ships will find their way home."',
  done: '"You did it, traveller. The light is lit, the letter is safe. Stay for tea?"',
};

export const BEST_KEY = 'lantern-keepers-attic.best';
