// The Cauldron's Debt — dialogue. Marmalade, the witch's cat familiar,
// speaks for his mistress and remembers everything the player has done.
// Every line is original to this game.
import { setDialogue } from './state.js';

export function catGreeting(state) {
  const f = state.flags;
  f.askedCat += 1;
  if (state.solved) {
    setDialogue(state, 'Marmalade', '“The debt is paid, little spark. She will wake at dawn — and for once, she will not be cross.”');
    return;
  }
  if (f.brewRuined > 0 && f.frogFed && !f.tearGot) {
    setDialogue(state, 'Marmalade', '“You ruined a brew and you still have no tear. The frog sulks, the cauldron sulks, I sulk. Read the book. Slowly. With your eyes.”');
    return;
  }
  if (f.brewRuined > 0) {
    setDialogue(state, 'Marmalade', '“That was not the order. The book says moonpetal, mushroom, tear — and you gave the pot whatever came to hand. It remembers. So do I.”');
    return;
  }
  if (f.frogWrong > 0) {
    setDialogue(state, 'Marmalade', '“You fed him a redcap. He turned the colour of a sunset and hid. The blue moonshroom, apprentice. Blue. Like the night you were born under.”');
    return;
  }
  if (f.candlesFailed > 0) {
    setDialogue(state, 'Marmalade', '“West, east, middle. The rhyme is pinned right there. You lit them like a drunk moth. Try again — and this time, listen.”');
    return;
  }
  if (f.candlesDone && !f.frogFed) {
    setDialogue(state, 'Marmalade', '“Candles done. The pantry approves. Now the frog: he will only weep for a moonshroom, and only if you ask him nicely.”');
    return;
  }
  if (f.readBook && f.askedCat === 1) {
    setDialogue(state, 'Marmalade', '“So you read the book. Good. Moonpetal first, ember mushroom second, a frog’s tear last. And light the candles — west, east, middle — or the pot will not listen.”');
    return;
  }
  if (f.askedCat >= 3) {
    setDialogue(state, 'Marmalade', '“You keep asking me. I keep answering. The book has the recipe, the shelf has the mushrooms, the frog has the tear. Go. Brew.”');
    return;
  }
  setDialogue(state, 'Marmalade', '“The witch lent the dawn three years ago, and the debt comes due tonight. Brew the Dawn Remedy before first light — or she wakes as a toad, and I shall blame you.”');
}

export function bookText(state) {
  state.flags.readBook = true;
  state.bookOpen = true;
  setDialogue(state, 'Recipe Book', '“THE DAWN REMEDY: moonpetal, then ember mushroom, then one frog’s tear, freely given. Stir thrice. Never twice. Never four.”');
}

export function shelfText(state) {
  if (state.flags.mushroomTaken && state.flags.moonshroomTaken) {
    setDialogue(state, 'Apprentice', '“The shelf is picked clean — ember mushroom and moonshroom both. The redcap can stay. I have learned my lesson about redcaps.”');
  } else if (state.flags.mushroomTaken) {
    setDialogue(state, 'Apprentice', '“The ember mushroom is mine. There is still a blue moonshroom up there — the frog’s favourite, if the cat is to be believed.”');
  } else {
    setDialogue(state, 'Apprentice', '“Ember mushrooms, moonshrooms, and one smug redcap. The recipe wants the ember one. The frog wants the blue one.”');
  }
}

export function frogText(state) {
  const f = state.flags;
  if (f.frogSulking) {
    setDialogue(state, 'Frog', '“…croak. (He is hiding behind the pebbles. The redcap did that.)”');
  } else if (f.frogFed) {
    setDialogue(state, 'Frog', '“Croak! (He blinks at you, grateful. The tear was freely given — the book was right.)”');
  } else {
    setDialogue(state, 'Frog', '“Croak. (He eyes the shelf. Blue, he seems to say. Blue, blue, blue.)”');
  }
}

export function cauldronText(state) {
  const f = state.flags;
  if (state.solved) {
    setDialogue(state, 'Apprentice', '“The Dawn Remedy. Gold as sunrise, sweet as forgiveness. The debt is paid.”');
  } else if (f.brewed.length === 0) {
    setDialogue(state, 'Apprentice', '“The cauldron waits, dark and patient. Moonpetal first — the book is very clear about that.”');
  } else {
    setDialogue(state, 'Apprentice', `“The brew holds ${f.brewed.length} of 3 ingredients. The book says: moonpetal, mushroom, tear — in that order.”`);
  }
}

export function candleText(state) {
  const f = state.flags;
  if (f.candlesDone) {
    setDialogue(state, 'Apprentice', '“West, east, middle — all three burn steady. The pantry feels… listened-to.”');
  } else if (f.candlesLit.length > 0) {
    setDialogue(state, 'Apprentice', `“${f.candlesLit.length} candle${f.candlesLit.length > 1 ? 's' : ''} lit. The rhyme: west first, then east, the middle last.”`);
  } else {
    setDialogue(state, 'Apprentice', '“Three candles, one rhyme: west first, then east, the middle last, when the cat has yawned.”');
  }
}
