// The Cauldron's Debt — input: mouse hover (pointer cursor over hotspots),
// clicks, inventory selection, keyboard shortcuts. Instant responses:
// every click does something visible on the same frame.
import { HOTSPOTS, W, H } from './config.js';
import { CANDLES, MUSHROOMS, clickCandle, clickHotspot, clickMushroom } from './world.js';
import { itemSlotRect } from './render.js';
import { sfx, toggleMute } from './audio.js';

export function toWorld(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = W / rect.width;
  const scaleY = H / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hotspotAt(state, x, y) {
  if (state.screen !== 'play' || state.bookOpen) return null;
  for (const hs of HOTSPOTS) {
    if (inside(x, y, hs)) return hs.id;
  }
  return null;
}

function candleAt(x, y) {
  for (const c of CANDLES) if (inside(x, y, c)) return c.id;
  return null;
}

function mushroomAt(x, y) {
  for (const m of MUSHROOMS) if (inside(x, y, m)) return m.id;
  return null;
}

function inventoryAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    if (inside(x, y, itemSlotRect(i))) return state.inventory[i].id;
  }
  return null;
}

export function attachInput(canvas, state) {
  const status = document.getElementById('status');

  function setCursor(x, y) {
    const hov = hotspotAt(state, x, y)
      || (state.screen === 'play' && !state.bookOpen && (candleAt(x, y) || mushroomAt(x, y) || inventoryAt(state, x, y)) ? 'use' : null);
    state.hover = hotspotAt(state, x, y);
    canvas.style.cursor = state.screen === 'title' ? 'pointer' : hov ? 'pointer' : 'default';
    if (state.hover) {
      const hs = HOTSPOTS.find((h) => h.id === state.hover);
      status.textContent = `${hs.verb} — ${hs.label}`;
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toWorld(canvas, e.clientX, e.clientY);
    setCursor(p.x, p.y);
  });

  canvas.addEventListener('click', (e) => {
    const p = toWorld(canvas, e.clientX, e.clientY);
    handleClick(state, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      const m = toggleMute();
      state.toast = m ? 'Sound muted.' : 'Sound on.';
      state.toastTimer = 2;
    }
    if (e.key === 'Escape' && state.bookOpen) {
      state.bookOpen = false;
      sfx('page');
    }
    if ((e.key === 'Enter' || e.key === ' ') && state.screen === 'title') {
      startGame(state);
    }
  });
}

export function startGame(state) {
  state.screen = 'play';
  state.started = true;
  state.dialogue = {
    speaker: 'Marmalade',
    text: '“The witch lent the dawn three years ago, and the debt comes due tonight. Brew the Dawn Remedy before first light — or she wakes as a toad, and I shall blame you.”',
  };
  state.dialogueTimer = 8;
  sfx('chime');
}

export function handleClick(state, x, y) {
  if (state.screen === 'title') {
    // Start button, or anywhere on the title screen.
    startGame(state);
    return;
  }
  if (state.bookOpen) {
    state.bookOpen = false;
    sfx('page');
    return;
  }
  if (state.screen === 'solved') {
    // After the ending, clicking the cauldron or cat replays their lines.
    const hs = hotspotAt(state, x, y);
    if (hs) clickHotspot(state, hs, sfx);
    return;
  }
  // Inventory first: selecting an item, or deselecting it.
  const itemId = inventoryAt(state, x, y);
  if (itemId) {
    state.selected = state.selected === itemId ? null : itemId;
    sfx('click');
    return;
  }
  // Precise sub-hotspots: candles and mushrooms.
  const candle = candleAt(x, y);
  if (candle) { clickCandle(state, candle, sfx); return; }
  const mushroom = mushroomAt(x, y);
  if (mushroom) { clickMushroom(state, mushroom, sfx); return; }
  // Whole hotspots.
  const hs = hotspotAt(state, x, y);
  if (hs) { clickHotspot(state, hs, sfx); return; }
  // Clicking empty floor: a small nudge, never silence.
  state.toast = 'Dust, cobwebs, and one very judgemental cat.';
  state.toastTimer = 2;
  sfx('tap');
}
