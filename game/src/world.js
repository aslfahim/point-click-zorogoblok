// The Cauldron's Debt — world logic: clicking hotspots, the candle rhyme,
// the frog's taste, and the brew order. Puzzles are solved from the story
// (recipe book + rhyme + the cat's hints), never by combining everything
// with everything.
import { CANDLE_ORDER, FROG_FOOD, FROG_WRONG_FOOD, ITEMS, RECIPE } from './config.js';
import { addItem, hasItem, removeItem, setDialogue, setToast } from './state.js';import { bookText, candleText, cauldronText, catGreeting, frogText, shelfText } from './dialogue.js';

// Candle hit boxes inside the candle hotspot (west / middle / east).
export const CANDLES = [
  { id: 'west',   x: 545, y: 215, w: 40, h: 80 },
  { id: 'middle', x: 620, y: 215, w: 40, h: 80 },
  { id: 'east',   x: 695, y: 215, w: 40, h: 80 },
];

// Mushroom hit boxes inside the shelf hotspot.
export const MUSHROOMS = [
  { id: 'mushroom',   x: 905, y: 185, w: 60, h: 90, item: ITEMS.mushroom },
  { id: 'moonshroom', x: 985, y: 185, w: 60, h: 90, item: ITEMS.moonshroom },
  { id: 'redcap',     x: 1065, y: 185, w: 60, h: 90, item: ITEMS.redcap },
];

export function clickHotspot(state, id, sfx) {
  const f = state.flags;
  switch (id) {
    case 'cat':
      catGreeting(state);
      sfx('meow');
      break;
    case 'book':
      bookText(state);
      sfx('page');
      break;
    case 'shelf':
      shelfText(state);
      sfx('rustle');
      break;
    case 'frog':
      feedOrTalkFrog(state, sfx);
      break;
    case 'candles':
      candleText(state);
      break;
    case 'cauldron':
      brewOrTalk(state, sfx);
      break;
    default:
      break;
  }
}

export function clickCandle(state, candleId, sfx) {
  const f = state.flags;
  if (f.candlesDone) { candleText(state); return; }
  const expected = CANDLE_ORDER[f.candlesLit.length];
  if (candleId === expected) {
    f.candlesLit.push(candleId);
    sfx('flame');
    if (f.candlesLit.length === 3) {
      f.candlesDone = true;
      setDialogue(state, 'Apprentice', '“West, east, middle — the last flame catches, and the pantry sighs like a held breath let go. The cauldron is listening now.”');
      setToast(state, 'All three candles burn. The cauldron is listening.');
      state.log.push('Lit the candles in the rhyme’s order.');
    } else {
      setToast(state, `The ${candleId} candle catches. ${3 - f.candlesLit.length} to go.`);
    }
  } else {
    f.candlesFailed += 1;
    f.candlesLit = [];
    sfx('puff');
    setDialogue(state, 'Marmalade', '“No — the rhyme says west first, then east, the middle last. You lit them out of order and the flames went out in protest.”');
    setToast(state, 'Wrong order — the candles gutter out.');
  }
}

export function clickMushroom(state, mushroomId, sfx) {
  const f = state.flags;
  const m = MUSHROOMS.find((x) => x.id === mushroomId);
  if (!m) return;
  const takenKey = mushroomId === 'mushroom' ? 'mushroomTaken' : mushroomId === 'moonshroom' ? 'moonshroomTaken' : 'redcapTaken';
  if (f[takenKey]) {
    setToast(state, `You already took the ${m.item.name.toLowerCase()}.`);
    return;
  }
  f[takenKey] = true;
  addItem(state, m.item);
  sfx('pluck');
  setToast(state, `Picked the ${m.item.name}.`);
  if (mushroomId === 'redcap') {
    setDialogue(state, 'Marmalade', '“You took the redcap. Of course you did. If the frog eats that, he will sulk for an hour. Do not say I did not warn you.”');
  }
}

export function feedOrTalkFrog(state, sfx) {
  const f = state.flags;
  const sel = state.selected;
  if (sel === FROG_FOOD) {
    if (f.frogSulking) {
      setDialogue(state, 'Frog', '“…croak. (He will not come out yet. The redcap did that. Give him a moment — or a song.)”');
      f.frogSulking = false;
      setToast(state, 'The frog peeks out again.');
      return;
    }
    removeItem(state, FROG_FOOD);
    f.frogFed = true;
    f.tearGot = true;
    addItem(state, ITEMS.tear);
    state.selected = null;
    sfx('croak');
    setDialogue(state, 'Frog', '“Croak! (He eats the blue moonshroom, sighs happily, and weeps one bright tear into your vial. Freely given — just as the book said.)”');
    setToast(state, 'The frog wept a tear — freely given.');
    state.log.push('Fed the frog a moonshroom; he gave a tear.');
  } else if (sel === FROG_WRONG_FOOD) {
    removeItem(state, FROG_WRONG_FOOD);
    f.frogWrong += 1;
    f.wasted += 1;
    f.frogSulking = true;
    state.selected = null;
    sfx('croak');
    setDialogue(state, 'Marmalade', '“A redcap! He has gone the colour of a sunset and hidden behind the pebbles. Click him again when he peeks out — and bring the blue one next time.”');
    setToast(state, 'The frog ate the redcap and hid, sulking.');
  } else if (sel) {
    setToast(state, 'The frog is not interested in that.');
    sfx('tap');
  } else {
    frogText(state);
    sfx('croak');
  }
}

export function brewOrTalk(state, sfx) {
  const f = state.flags;
  const sel = state.selected;
  if (!sel) { cauldronText(state); sfx('bubble'); return; }
  if (!hasItem(state, sel)) { state.selected = null; return; }
  if (!RECIPE.brewOrder.includes(sel)) {
    setToast(state, 'That does not belong in the remedy.');
    sfx('tap');
    return;
  }
  const expected = RECIPE.brewOrder[f.brewed.length];
  if (sel !== expected) {
    f.brewRuined += 1;
    f.wasted += 1;
    f.brewed = [];
    removeItem(state, sel);
    state.selected = null;
    sfx('fizzle');
    setDialogue(state, 'Marmalade', `“Wrong order! The book says moonpetal, mushroom, tear — and you threw in the ${ITEMS[sel].name.toLowerCase()} early. The brew turned to purple sludge. Start again.”`);
    setToast(state, 'Wrong order — the brew is ruined.');
    state.log.push('Ruined a brew by adding ingredients out of order.');
    return;
  }
  removeItem(state, sel);
  f.brewed.push(sel);
  state.selected = null;
  if (f.brewed.length === 3) {
    if (!f.candlesDone) {
      // The brew works, but the candles were the seal: it still counts —
      // the cat just notes the shortcut.
      f.brewed = [];
      f.brewRuined += 1;
      sfx('fizzle');
      setDialogue(state, 'Marmalade', '“The brew was right and the candles were dark — the pot spat it back out. Light the candles first, west, east, middle, then brew again.”');
      setToast(state, 'The cauldron refuses an unlit brew.');
      return;
    }
    finishBrew(state, sfx);
  } else {
    sfx('bubble');
    setToast(state, `The ${ITEMS[sel].name.toLowerCase()} sinks in. ${3 - f.brewed.length} ingredient${3 - f.brewed.length > 1 ? 's' : ''} to go.`);
  }
}

function finishBrew(state, sfx) {
  const f = state.flags;
  f.solved = true;
  f.debtPaid = true;
  state.solved = true;
  state.screen = 'solved';
  removeItem(state, 'vial');
  addItem(state, ITEMS.remedy);
  sfx('chime');
  setDialogue(state, 'Marmalade', '“Gold as sunrise. Stirred thrice, never twice, never four. The debt is paid, little spark — she will wake at dawn, and she will not be a toad.”');
  setToast(state, 'The Dawn Remedy is brewed. The debt is paid!');
  state.log.push('Brewed the Dawn Remedy: moonpetal, mushroom, tear.');
}
