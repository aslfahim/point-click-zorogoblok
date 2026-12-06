// The Cauldron's Debt — configuration: canvas size, palette, hotspots, the
// recipe, the candle rhyme and the frog's taste. Nothing here is copied from
// any other game; every name, line and number is original to this entry.
export const W = 1280;
export const H = 800;

// The pantry at dusk: warm lamplight against a violet evening.
export const PALETTE = {
  wallTop: '#3a2b52',
  wallBottom: '#241a33',
  floorTop: '#4a3226',
  floorBottom: '#2e1e15',
  wood: '#6b4a2f',
  woodDark: '#4e3420',
  woodLight: '#8a6238',
  brass: '#d9a441',
  brassDark: '#9a6f22',
  cauldron: '#2c2c38',
  cauldronRim: '#4a4a5e',
  brewGreen: '#7ee081',
  brewGold: '#ffd76a',
  brewBad: '#8a5a9e',
  candleFlame: '#ffcf5e',
  parchment: '#f2e3bb',
  ink: '#3a2a18',
  catOrange: '#e08a3c',
  catDark: '#a85f22',
  robe: '#5b4a8a',
  robeDark: '#3f3361',
  skin: '#f0c8a0',
  hair: '#2e1a12',
  dialogueBg: 'rgba(20, 12, 30, 0.92)',
  dialogueBorder: '#d9a441',
  invBg: 'rgba(24, 16, 36, 0.94)',
  hotspotGlow: 'rgba(255, 215, 106, 0.55)',
};

// Hotspots are drawn on the canvas and hit-tested in world coordinates.
export const HOTSPOTS = [
  { id: 'book',    label: 'Recipe Book',   x: 120, y: 470, w: 150, h: 110, verb: 'Read' },
  { id: 'shelf',   label: 'Mushroom Shelf', x: 880, y: 150, w: 260, h: 150, verb: 'Take' },
  { id: 'candles', label: 'Candle Row',    x: 520, y: 210, w: 240, h: 90,  verb: 'Light' },
  { id: 'frog',    label: 'Frog in a Jar', x: 1010, y: 430, w: 130, h: 150, verb: 'Feed' },
  { id: 'cauldron',label: 'The Cauldron',  x: 470, y: 430, w: 340, h: 220, verb: 'Brew' },
  { id: 'cat',     label: 'Marmalade the Cat', x: 820, y: 430, w: 130, h: 130, verb: 'Talk' },
];

// The recipe, as written in the witch's book. The brew order matters:
// moonpetal first (it opens the water), ember mushroom second (it wakes the
// fire), frog's tear last (it seals the debt).
export const RECIPE = {
  title: 'THE DAWN REMEDY',
  lines: [
    'For the witch who lent the dawn',
    'and must be paid before first light:',
    '',
    '1. Moonpetal — pale as a held breath.',
    '2. Ember mushroom — warm as a coal.',
    '3. One frog’s tear — freely given.',
    '',
    'Stir thrice. Never twice. Never four.',
  ],
  brewOrder: ['moonpetal', 'mushroom', 'tear'],
};

// The rhyme pinned above the candles. West, east, middle — in that order.
export const RHYME = '“West first, where the sun has gone, then east, where the dawn is born, the middle last, when the cat has yawned.”';

export const CANDLE_ORDER = ['west', 'east', 'middle'];

// The frog is picky: only the blue-capped moonshroom earns a tear. The red
// one makes him croak and hop away for a while.
export const FROG_FOOD = 'moonshroom';
export const FROG_WRONG_FOOD = 'redcap';

export const ITEMS = {
  moonpetal: { id: 'moonpetal', name: 'Moonpetal', color: '#e8ecff', detail: 'petal' },
  vial:      { id: 'vial',      name: 'Empty Vial', color: '#bfe8ff', detail: 'vial' },
  mushroom:  { id: 'mushroom',  name: 'Ember Mushroom', color: '#ff7a3c', detail: 'mushroom' },
  moonshroom:{ id: 'moonshroom',name: 'Moonshroom', color: '#7aa8ff', detail: 'mushroom' },
  redcap:    { id: 'redcap',    name: 'Redcap', color: '#e04040', detail: 'mushroom' },
  tear:      { id: 'tear',      name: 'Frog’s Tear', color: '#9ff5ff', detail: 'tear' },
  remedy:    { id: 'remedy',    name: 'Dawn Remedy', color: '#ffd76a', detail: 'vial' },
};

export const SEED_DEFAULT = 1;
