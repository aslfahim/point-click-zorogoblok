// The Cauldron's Debt — game state: flags, inventory, the cat's memory.
// The cat remembers: every wasted ingredient, every brew saved, every time
// the player fed the frog the wrong mushroom. Dialogue reads these flags.
import { ITEMS } from './config.js';

export function createState(seed) {
  return {
    seed,
    screen: 'title', // 'title' | 'play' | 'solved'
    started: false,
    solved: false,
    // Story flags — the cat's memory.
    flags: {
      readBook: false,
      candlesLit: [],        // e.g. ['west','east']
      candlesDone: false,
      candlesFailed: 0,     // wrong-order attempts
      mushroomTaken: false,
      moonshroomTaken: false,
      redcapTaken: false,
      frogFed: false,
      frogWrong: 0,         // times the frog got the redcap
      frogSulking: false,   // frog hides after a redcap
      tearGot: false,
      brewed: [],           // ingredients added, in order
      brewRuined: 0,        // wrong-order brews
      wasted: 0,            // ingredients wasted in total
      askedCat: 0,          // times the player talked to the cat
      debtPaid: false,
    },
    inventory: [ITEMS.moonpetal, ITEMS.vial],
    selected: null,         // id of the selected inventory item, or null
    dialogue: null,         // { speaker, text } shown in the dialogue box
    dialogueTimer: 0,
    bookOpen: false,
    toast: '',              // short feedback line under the scene
    toastTimer: 0,
    hover: null,            // hotspot id under the cursor
    bubble: 0,              // cauldron bubble animation clock
    frogHop: 0,             // frog hop animation clock
    catBlink: 0,
    log: [],                // short event log for the ending screen
  };
}

export function hasItem(state, id) {
  return state.inventory.some((it) => it.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((it) => it.id !== id);
}

export function setDialogue(state, speaker, text, seconds = 6) {
  state.dialogue = { speaker, text };
  state.dialogueTimer = seconds;
}

export function setToast(state, text, seconds = 3) {
  state.toast = text;
  state.toastTimer = seconds;
}

// Deterministic pseudo-random from the seed, for staged screenshots.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
