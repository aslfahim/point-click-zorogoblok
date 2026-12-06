// The Cauldron's Debt — staged screenshots. ?shot=start|play|solved (and
// ?seed=) render deterministic scenes so screenshots are reproducible:
//   start  — the title screen over the painted pantry
//   play   — mid-game: cat mid-dialogue, inventory holding Moonpetal + Vial,
//            candles lit, frog fed, brew half done, hotspots labelled
//   solved — the ending: golden Dawn Remedy, debt-paid banner
//   end    — alias of solved
import { ITEMS } from './config.js';
import { addItem, removeItem, setDialogue } from './state.js';

export function applyShot(state, shot, seed) {
  const params = new URLSearchParams(window.location.search);
  const s = shot ?? params.get('shot') ?? null;
  if (!s) return;
  if (s === 'start') {
    state.screen = 'title';
    state.started = false;
    return;
  }
  if (s === 'play') {
    state.screen = 'play';
    state.started = true;
    state.flags.readBook = true;
    state.flags.candlesLit = ['west', 'east', 'middle'];
    state.flags.candlesDone = true;
    state.flags.mushroomTaken = true;
    state.flags.moonshroomTaken = true;
    state.flags.frogFed = true;
    state.flags.tearGot = true;
    state.flags.brewed = ['moonpetal', 'mushroom'];
    // Inventory: the tear (just won from the frog) beside the vial, so the
    // strip shows two objects and the brew is visibly half done.
    removeItem(state, 'moonpetal');
    removeItem(state, 'mushroom');
    removeItem(state, 'moonshroom');
    if (!state.inventory.some((it) => it.id === 'tear')) addItem(state, ITEMS.tear);
    state.hover = 'cauldron';
    setDialogue(
      state,
      'Marmalade',
      '“Moonpetal, mushroom — in, and in the right order. Now the tear, last, and stir thrice. Never twice. Never four.”',
      999,
    );
    state.toast = 'The brew holds 2 of 3 ingredients.';
    state.toastTimer = 999;
    state.log.push('Lit the candles in the rhyme’s order.');
    state.log.push('Fed the frog a moonshroom; he gave a tear.');
    return;
  }
  if (s === 'solved' || s === 'end') {
    state.screen = 'solved';
    state.started = true;
    state.solved = true;
    state.flags.solved = true;
    state.flags.readBook = true;
    state.flags.candlesLit = ['west', 'east', 'middle'];
    state.flags.candlesDone = true;
    state.flags.mushroomTaken = true;
    state.flags.moonshroomTaken = true;
    state.flags.frogFed = true;
    state.flags.tearGot = true;
    state.flags.debtPaid = true;
    state.flags.brewed = ['moonpetal', 'mushroom', 'tear'];
    removeItem(state, 'moonpetal');
    removeItem(state, 'mushroom');
    removeItem(state, 'moonshroom');
    removeItem(state, 'tear');
    removeItem(state, 'vial');
    if (!state.inventory.some((it) => it.id === 'remedy')) addItem(state, ITEMS.remedy);
    if (!state.inventory.some((it) => it.id === 'vial')) addItem(state, ITEMS.vial);
    setDialogue(
      state,
      'Marmalade',
      '“Gold as sunrise. Stirred thrice, never twice, never four. The debt is paid, little spark — she will wake at dawn, and she will not be a toad.”',
      999,
    );
    state.log.push('Lit the candles in the rhyme’s order.');
    state.log.push('Fed the frog a moonshroom; he gave a tear.');
    state.log.push('Brewed the Dawn Remedy: moonpetal, mushroom, tear.');
    return;
  }
}
