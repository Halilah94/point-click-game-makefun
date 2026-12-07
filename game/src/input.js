// Mouse input: maps window coords to the 1280x720 logical field, tracks hover
// for the tooltip, and forwards clicks to the world.
import { FIELD } from './config.js';
import { click, hotspotAt } from './world.js';

export function attachInput(canvas, state) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    state.hover = state.screen === 'play' ? hotspotAt(p.x, p.y) : null;
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => {
    state.hover = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    click(state, p.x, p.y);
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && state.screen === 'title') click(state, 640, 360);
  });
  canvas.tabIndex = 0;
}
