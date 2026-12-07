// Every pixel of the attic, drawn with canvas shapes — no image files, no
// network. The scene is painted fresh each frame from state, so screenshots
// and play show exactly the same game.
import { FIELD, DIALOGUE_Y, INVENTORY_Y, PALETTE, FONT, UI_FONT, HOTSPOTS, ITEMS } from './config.js';
import { MOTES } from './random.js';
import { inventoryItems, hintFor } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, lineH, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
  return cy;
}

export function draw(ctx, state, time) {
  ctx.save();
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (state.screen === 'title') {
    drawScene(ctx, state, time);
    drawTitle(ctx, state);
  } else if (state.screen === 'win') {
    drawScene(ctx, state, time);
    drawWin(ctx, state);
  } else {
    drawScene(ctx, state, time);
  }
  ctx.restore();
}

function drawScene(ctx, state, time) {
  const P = PALETTE;
  // Wall
  ctx.fillStyle = P.wall;
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = P.wallDark;
  ctx.fillRect(0, 0, 1280, 26);
  // Roof beams
  ctx.fillStyle = P.beam;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(180, 0); ctx.lineTo(60, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 0); ctx.lineTo(1100, 0); ctx.lineTo(1220, 560); ctx.lineTo(1280, 560); ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 120, 1280, 14);
  // Floor
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 500, 1280, 60);
  ctx.fillStyle = P.floorDark;
  for (let x = 0; x < 1280; x += 160) ctx.fillRect(x, 500, 3, 60);
  ctx.fillRect(0, 528, 1280, 3);
  // Rug
  ctx.fillStyle = P.rug;
  rr(ctx, 480, 470, 320, 80, 10); ctx.fill();
  ctx.strokeStyle = P.rugTrim; ctx.lineWidth = 4; rr(ctx, 492, 480, 296, 60, 8); ctx.stroke();
  ctx.fillStyle = P.rugTrim;
  ctx.beginPath(); ctx.arc(640, 510, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.rug; ctx.beginPath(); ctx.arc(640, 510, 11, 0, Math.PI * 2); ctx.fill();

  drawWindow(ctx, state, time);
  drawMap(ctx, state);
  drawShelf(ctx, state);
  drawDesk(ctx, state);
  drawChest(ctx, state);
  drawCat(ctx, state, time);
  drawKeeper(ctx, state, time);
  drawMotes(ctx, state, time);
  if (state.lampLit) drawGlow(ctx, time);
  else drawGloom(ctx);

  drawHotspotHints(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawObjectives(ctx, state);
}

function drawWindow(ctx, state, time) {
  const P = PALETTE;
  // Round window with dusk sky, moon and rain
  ctx.save();
  ctx.beginPath(); ctx.arc(145, 145, 85, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(0, 60, 0, 230);
  g.addColorStop(0, '#2c3e63'); g.addColorStop(0.7, P.sky); g.addColorStop(1, '#3d2c4a');
  ctx.fillStyle = g; ctx.fillRect(60, 60, 170, 170);
  ctx.fillStyle = P.moon; ctx.beginPath(); ctx.arc(175, 105, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9cba6'; ctx.beginPath(); ctx.arc(168, 100, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(182, 112, 4, 0, Math.PI * 2); ctx.fill();
  // Sea at the bottom of the window
  ctx.fillStyle = '#1a2c44'; ctx.fillRect(60, 195, 170, 35);
  ctx.strokeStyle = 'rgba(232,182,76,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(75 + i * 40, 208 + i * 6); ctx.lineTo(125 + i * 40, 208 + i * 6); ctx.stroke();
  }
  // Rain streaks
  ctx.strokeStyle = 'rgba(200,215,240,0.35)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i += 1) {
    const rx = 75 + i * 18 + ((time * 30 + i * 47) % 12);
    ctx.beginPath(); ctx.moveTo(rx, 70 + ((time * 90 + i * 53) % 140)); ctx.lineTo(rx - 4, 86 + ((time * 90 + i * 53) % 140)); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = P.beam; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(145, 145, 85, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(145, 60); ctx.lineTo(145, 230); ctx.moveTo(60, 145); ctx.lineTo(230, 145); ctx.stroke();
}

function drawMap(ctx, state) {
  const P = PALETTE;
  ctx.fillStyle = P.paper;
  rr(ctx, 1010, 90, 200, 150, 4); ctx.fill();
  ctx.strokeStyle = '#8a6f3f'; ctx.lineWidth = 2; rr(ctx, 1010, 90, 200, 150, 4); ctx.stroke();
  // Coastline
  ctx.strokeStyle = '#5a6b8a'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(1025, 210); ctx.bezierCurveTo(1060, 170, 1050, 140, 1090, 120);
  ctx.bezierCurveTo(1130, 100, 1160, 130, 1195, 110); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(1085, 150, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1160, 175, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.ink;
  text(ctx, 'THE SAFE CHANNEL', 1110, 115, `bold 13px ${UI_FONT}`, P.ink, 'center');
  text(ctx, 'N 54° 12′', 1110, 225, `11px ${UI_FONT}`, P.ink, 'center');
  if (state.lampLit) {
    // Hidden writing, revealed by lamplight
    ctx.strokeStyle = '#a33'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(1085, 150); ctx.lineTo(1160, 175); ctx.stroke();
    text(ctx, 'between the two rocks', 1110, 200, `italic 12px ${FONT}`, '#a33', 'center');
  }
  // Compass rose
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(1185, 200); ctx.lineTo(1185, 228); ctx.moveTo(1171, 214); ctx.lineTo(1199, 214); ctx.stroke();
  text(ctx, 'N', 1185, 196, `bold 11px ${UI_FONT}`, P.ink, 'center');
}

function drawShelf(ctx, state) {
  const P = PALETTE;
  // Shelf with lamp and oil can
  ctx.fillStyle = P.beam; ctx.fillRect(740, 270, 260, 12);
  ctx.fillStyle = P.desk; ctx.fillRect(760, 282, 8, 26); ctx.fillRect(970, 282, 8, 26);
  if (!state.hasOil) {
    // Oil can on the shelf
    ctx.fillStyle = '#5a7a8a';
    rr(ctx, 905, 215, 60, 55, 6); ctx.fill();
    ctx.fillStyle = '#42586a';
    ctx.beginPath(); ctx.moveTo(955, 225); ctx.lineTo(975, 240); ctx.lineTo(955, 245); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.gold; ctx.fillRect(925, 205, 18, 12);
  }
  drawLamp(ctx, state, 815, 150);
}

function drawLamp(ctx, state, cx, topY) {
  const P = PALETTE;
  // Brass oil lamp hanging from the shelf
  ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, 128); ctx.lineTo(cx, 140); ctx.stroke();
  ctx.fillStyle = '#8a6f3f';
  ctx.beginPath(); ctx.arc(cx, 146, 10, 0, Math.PI * 2); ctx.fill();
  // Glass chimney
  ctx.fillStyle = state.lampLit ? P.lampGlass : 'rgba(180,190,200,0.45)';
  ctx.beginPath();
  ctx.moveTo(cx - 16, 210); ctx.lineTo(cx - 10, 155); ctx.lineTo(cx + 10, 155); ctx.lineTo(cx + 16, 210);
  ctx.closePath(); ctx.fill();
  // Flame
  if (state.lampLit) {
    ctx.fillStyle = P.flame;
    ctx.beginPath();
    ctx.moveTo(cx, 168);
    ctx.quadraticCurveTo(cx + 9, 182, cx, 196);
    ctx.quadraticCurveTo(cx - 9, 182, cx, 168);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(cx, 188, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Base
  ctx.fillStyle = '#6b5233';
  ctx.beginPath(); ctx.ellipse(cx, 216, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6f3f'; ctx.fillRect(cx - 4, 210, 8, 8);
}

function drawDesk(ctx, state) {
  const P = PALETTE;
  // Desk with drawer
  ctx.fillStyle = P.deskTop; rr(ctx, 300, 320, 260, 22, 4); ctx.fill();
  ctx.fillStyle = P.desk;
  ctx.fillRect(312, 342, 16, 158); ctx.fillRect(532, 342, 16, 158);
  ctx.fillStyle = state.drawerOpen ? '#241708' : P.desk;
  rr(ctx, 350, 345, 160, 80, 4); ctx.fill();
  ctx.strokeStyle = P.chestTrim; ctx.lineWidth = 2; rr(ctx, 350, 345, 160, 80, 4); ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = '#1a1208'; ctx.fillRect(350, 345, 160, 26);
    ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(430, 372, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(430, 385, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Inkwell and quill on the desk
  ctx.fillStyle = '#1c1c26'; ctx.beginPath(); ctx.arc(520, 330, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(520, 322); ctx.quadraticCurveTo(545, 300, 560, 285); ctx.stroke();
  // Books
  ctx.fillStyle = '#5a2e2e'; ctx.fillRect(320, 292, 60, 28);
  ctx.fillStyle = '#2e4a5a'; ctx.fillRect(322, 268, 56, 24);
  ctx.fillStyle = P.paper; ctx.fillRect(322, 292, 56, 4);
}

function drawChest(ctx, state) {
  const P = PALETTE;
  const x = 180, y = 420;
  ctx.fillStyle = P.chest;
  rr(ctx, x, y + 30, 190, 90, 6); ctx.fill();
  ctx.strokeStyle = P.chestTrim; ctx.lineWidth = 3; rr(ctx, x, y + 30, 190, 90, 6); ctx.stroke();
  // Lid
  ctx.fillStyle = state.chestOpen ? '#4a2f16' : P.chest;
  ctx.beginPath();
  ctx.moveTo(x, y + 34);
  if (state.chestOpen) { ctx.lineTo(x - 14, y - 18); ctx.lineTo(x + 176, y - 18); ctx.lineTo(x + 190, y + 34); }
  else { ctx.quadraticCurveTo(x + 95, y - 26, x + 190, y + 34); }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.chestTrim; ctx.lineWidth = 2; ctx.stroke();
  if (state.chestOpen) {
    ctx.fillStyle = '#7a1f2b'; ctx.fillRect(x + 12, y + 38, 166, 30);
    ctx.fillStyle = P.paper; ctx.save(); ctx.translate(x + 95, y + 52); ctx.rotate(-0.06); ctx.fillRect(-34, -12, 68, 24); ctx.restore();
  }
  // Lock
  ctx.fillStyle = P.gold;
  ctx.beginPath(); ctx.arc(x + 95, y + 52, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(x + 95, y + 52, 4, 0, Math.PI * 2); ctx.fill();
}

function drawCat(ctx, state, time) {
  const P = PALETTE;
  const bob = Math.sin(time * 1.2) * 1.5;
  ctx.fillStyle = P.cat;
  ctx.beginPath(); ctx.ellipse(625, 505 + bob, 62, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(678, 490 + bob, 20, 0, Math.PI * 2); ctx.fill();
  // Ears
  ctx.beginPath(); ctx.moveTo(664, 476 + bob); ctx.lineTo(670, 458 + bob); ctx.lineTo(678, 474 + bob); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(684, 474 + bob); ctx.lineTo(692, 458 + bob); ctx.lineTo(696, 478 + bob); ctx.closePath(); ctx.fill();
  // Tail
  ctx.strokeStyle = P.cat; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(568, 505 + bob); ctx.quadraticCurveTo(540, 495 + bob, 545, 470 + bob); ctx.stroke();
  // Closed eyes (asleep)
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(672, 488 + bob); ctx.quadraticCurveTo(676, 492 + bob, 680, 488 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(686, 488 + bob); ctx.quadraticCurveTo(690, 492 + bob, 694, 488 + bob); ctx.stroke();
  // Stripes
  ctx.strokeStyle = '#6a6f78'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(600, 482 + bob); ctx.lineTo(600, 500 + bob); ctx.moveTo(620, 480 + bob); ctx.lineTo(620, 500 + bob); ctx.stroke();
}

function drawKeeper(ctx, state, time) {
  const P = PALETTE;
  const x = 1135, sway = Math.sin(time * 0.8) * 2;
  // Long coat
  ctx.fillStyle = P.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(x - 42, 540); ctx.lineTo(x - 30, 360); ctx.lineTo(x + 30, 360); ctx.lineTo(x + 42, 540);
  ctx.closePath(); ctx.fill();
  // Belt and buttons
  ctx.fillStyle = P.gold; ctx.fillRect(x - 32, 440, 64, 8);
  ctx.fillStyle = P.paper;
  for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(x, 390 + i * 18, 3, 0, Math.PI * 2); ctx.fill(); }
  // Arms: one holding a small lantern
  ctx.strokeStyle = P.keeperCoat; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 28, 380); ctx.lineTo(x - 58, 440 + sway); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 28, 380); ctx.lineTo(x + 52, 430); ctx.stroke();
  // Head
  ctx.fillStyle = P.keeperSkin; ctx.beginPath(); ctx.arc(x, 320, 26, 0, Math.PI * 2); ctx.fill();
  // White beard
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.moveTo(x - 20, 330); ctx.quadraticCurveTo(x, 372, x + 20, 330); ctx.quadraticCurveTo(x + 12, 352, x, 352); ctx.quadraticCurveTo(x - 12, 352, x - 20, 330); ctx.fill();
  // Eyes and brows
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.arc(x - 9, 316, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 9, 316, 2.5, 0, Math.PI * 2); ctx.fill();
  // Wide-brim hat
  ctx.fillStyle = P.keeperHat;
  ctx.beginPath(); ctx.ellipse(x, 296, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, 288, 22, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 22, 284, 44, 8);
  // Hand lantern (unlit, brass)
  ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 58, 440 + sway); ctx.lineTo(x - 58, 452 + sway); ctx.stroke();
  ctx.fillStyle = state.lampLit ? P.lampGlass : 'rgba(180,190,200,0.4)';
  rr(ctx, x - 70, 452 + sway, 24, 30, 4); ctx.fill();
  ctx.fillStyle = '#6b5233'; ctx.fillRect(x - 72, 482 + sway, 28, 5);
}

function drawMotes(ctx, state, time) {
  ctx.fillStyle = 'rgba(232,220,190,0.35)';
  for (const m of MOTES) {
    const y = m.y + Math.sin(time * m.speed + m.phase) * 8;
    ctx.beginPath(); ctx.arc(m.x, y, m.r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGloom(ctx) {
  // The attic is dark until the lamp is lit.
  const g = ctx.createRadialGradient(815, 200, 60, 640, 300, 700);
  g.addColorStop(0, 'rgba(10,8,20,0)');
  g.addColorStop(1, 'rgba(10,8,20,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
}

function drawGlow(ctx, time) {
  const flick = 0.9 + Math.sin(time * 7) * 0.05 + Math.sin(time * 13) * 0.03;
  const g = ctx.createRadialGradient(815, 185, 20, 815, 185, 420);
  g.addColorStop(0, `rgba(255,190,90,${0.34 * flick})`);
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
}

function drawHotspotHints(ctx, state) {
  const P = PALETTE;
  if (!state.hover) return;
  const h = state.hover;
  ctx.save();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = `bold 15px ${UI_FONT}`;
  const w = ctx.measureText(h.label).width + 20;
  const tx = Math.min(Math.max(h.x + h.w / 2 - w / 2, 8), 1280 - w - 8);
  const ty = Math.max(h.y - 34, 30);
  ctx.fillStyle = 'rgba(20,14,8,0.9)';
  rr(ctx, tx, ty, w, 26, 6); ctx.fill();
  ctx.fillStyle = P.hint;
  ctx.textAlign = 'center';
  ctx.fillText(h.label, tx + w / 2, ty + 18);
  ctx.restore();
}

function drawDialogue(ctx, state) {
  const P = PALETTE;
  ctx.fillStyle = P.panel;
  ctx.fillRect(0, DIALOGUE_Y, 1280, 80);
  ctx.fillStyle = P.panelEdge;
  ctx.fillRect(0, DIALOGUE_Y, 1280, 3);
  ctx.fillStyle = P.gold;
  text(ctx, state.dialogue.speaker, 28, DIALOGUE_Y + 28, `bold 15px ${UI_FONT}`, P.gold);
  wrapText(ctx, state.dialogue.text, 28, DIALOGUE_Y + 56, 900, 22, `italic 18px ${FONT}`, P.text);
  // Hint on the right
  const hint = hintFor(state);
  if (hint && state.screen === 'play') {
    ctx.fillStyle = P.muted;
    ctx.font = `13px ${UI_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('✦ ' + hint, 1252, DIALOGUE_Y + 28);
    ctx.textAlign = 'left';
  }
}

function drawInventory(ctx, state) {
  const P = PALETTE;
  ctx.fillStyle = '#1a120a';
  ctx.fillRect(0, INVENTORY_Y, 1280, 80);
  ctx.fillStyle = P.panelEdge;
  ctx.fillRect(0, INVENTORY_Y, 1280, 3);
  text(ctx, 'INVENTORY', 28, INVENTORY_Y + 30, `bold 13px ${UI_FONT}`, P.muted);
  const items = inventoryItems(state);
  items.forEach((item, i) => {
    const x = 24 + i * 96 + 130;
    const y = INVENTORY_Y + 10;
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? '#3a2c14' : '#2a2016';
    rr(ctx, x, y, 84, 56, 8); ctx.fill();
    ctx.strokeStyle = selected ? P.gold : P.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, y, 84, 56, 8); ctx.stroke();
    drawItemIcon(ctx, item.id, x + 42, y + 22);
    text(ctx, item.name, x + 42, y + 48, `11px ${UI_FONT}`, P.text, 'center');
  });
  if (items.length === 0) {
    text(ctx, 'Empty — click things in the attic to pick them up.', 170, INVENTORY_Y + 44, `italic 15px ${FONT}`, P.muted);
  }
  text(ctx, `Clicks: ${state.clicks}`, 1252, INVENTORY_Y + 30, `13px ${UI_FONT}`, P.muted, 'right');
}

function drawItemIcon(ctx, id, cx, cy) {
  if (id === 'key') {
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx - 10, cy, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 2, cy); ctx.lineTo(cx + 16, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 10, cy + 7); ctx.moveTo(cx + 15, cy); ctx.lineTo(cx + 15, cy + 7); ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a9ab0'; rr(ctx, cx - 14, cy - 8, 28, 20, 4); ctx.fill();
    ctx.fillStyle = '#42586a'; ctx.beginPath(); ctx.moveTo(cx + 14, cy - 4); ctx.lineTo(cx + 24, cy + 2); ctx.lineTo(cx + 14, cy + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b64c'; ctx.fillRect(cx - 5, cy - 14, 10, 7);
  } else if (id === 'letter') {
    ctx.fillStyle = '#e8dcc0'; ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.08); ctx.fillRect(-16, -10, 32, 20); ctx.restore();
    ctx.strokeStyle = '#a33'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 10, cy - 3); ctx.lineTo(cx + 10, cy - 3); ctx.moveTo(cx - 10, cy + 3); ctx.lineTo(cx + 4, cy + 3); ctx.stroke();
  }
}

function drawObjectives(ctx, state) {
  const P = PALETTE;
  ctx.fillStyle = 'rgba(20,14,8,0.85)';
  rr(ctx, 24, 250, 250, 30 + state.objectives.length * 24, 8); ctx.fill();
  ctx.fillStyle = P.gold;
  text(ctx, 'TONIGHT', 40, 274, `bold 13px ${UI_FONT}`, P.gold);
  state.objectives.forEach((o, i) => {
    const y = 298 + i * 24;
    ctx.fillStyle = o.done ? '#7ab87a' : P.muted;
    ctx.font = `14px ${UI_FONT}`;
    ctx.fillText(o.done ? '✓' : '○', 40, y);
    ctx.fillStyle = o.done ? '#9ab89a' : P.text;
    ctx.fillText(o.text, 62, y);
  });
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(12,8,16,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'THE LANTERN KEEPER’S ATTIC', 640, 250, `bold 52px ${FONT}`, PALETTE.text, 'center');
  text(ctx, 'a point-and-click mystery', 640, 295, `italic 24px ${FONT}`, PALETTE.gold, 'center');
  wrapText(ctx, 'The storm is coming, the lamp is dark, and the sea chest is locked. Click around the attic, talk to Marlow, and bring the light back before the ships come home.', 340, 360, 600, 30, `18px ${FONT}`, PALETTE.text);
  text(ctx, '— click anywhere to begin —', 640, 500, `16px ${UI_FONT}`, PALETTE.muted, 'center');
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(12,8,16,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'THE LIGHT IS LIT', 640, 250, `bold 52px ${FONT}`, PALETTE.gold, 'center');
  text(ctx, 'The storm letter is safe. The ships will find their way home.', 640, 305, `italic 24px ${FONT}`, PALETTE.text, 'center');
  const secs = Math.round(state.wonAt);
  text(ctx, `Solved in ${state.clicks} clicks · ${secs}s`, 640, 360, `16px ${UI_FONT}`, PALETTE.muted, 'center');
  text(ctx, '— click anywhere to play again —', 640, 500, `16px ${UI_FONT}`, PALETTE.muted, 'center');
}
