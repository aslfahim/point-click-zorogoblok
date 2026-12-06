// The Cauldron's Debt — bootstrap: canvas setup, the animation loop, the
// dialogue/toast timers, and ?shot= / ?seed= staging for screenshots.
import { H, SEED_DEFAULT, W } from './config.js';
import { createState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || SEED_DEFAULT) || SEED_DEFAULT;
const state = createState(seed);
applyShot(state, null, seed);
attachInput(canvas, state);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (state.dialogueTimer > 0 && state.dialogueTimer < 900) {
    state.dialogueTimer -= dt;
    if (state.dialogueTimer <= 0) state.dialogue = null;
  }
  if (state.toastTimer > 0 && state.toastTimer < 900) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) state.toast = '';
  }
  state.bubble += dt;
  state.frogHop += dt;
  state.catBlink += dt;
  render(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Expose the state for debugging and for the playtest harness.
window.__cauldron = state;
