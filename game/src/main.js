// Boot and frame loop. Reads ?shot=start|play|end to stage a screenshot
// scene (see shots.js); otherwise plays interactively.
import { FIELD } from './config.js';
import { newState } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fit() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', fit);
fit();

const state = newState();
attachInput(canvas, state);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const frozen = shot !== null;
if (shot) {
  stageShot(shot, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!frozen) state.elapsed += dt;
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  const ox = (canvas.width - FIELD.width * scale) / 2;
  const oy = (canvas.height - FIELD.height * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  draw(ctx, state, frozen ? 1.6 : state.elapsed);
  if (status) status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
