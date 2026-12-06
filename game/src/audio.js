// The Cauldron's Debt — sound. Every effect is synthesized with WebAudio:
// no audio files, no network requests. Created lazily on the first user
// gesture so browsers allow it.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.08, when = 0, lowpass = 1200) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + when;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = c.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t0);
}

export function sfx(name) {
  try {
    switch (name) {
      case 'click': tone(660, 0.07, 'triangle', 0.08); break;
      case 'tap': tone(220, 0.06, 'square', 0.05); break;
      case 'page': noise(0.18, 0.06, 0, 3000); break;
      case 'rustle': noise(0.25, 0.07, 0, 1800); break;
      case 'pluck': tone(520, 0.09, 'triangle', 0.1); tone(780, 0.12, 'triangle', 0.08, 0.07); break;
      case 'flame': noise(0.3, 0.05, 0, 2500); tone(880, 0.2, 'sine', 0.05, 0.05); break;
      case 'puff': noise(0.35, 0.09, 0, 700); break;
      case 'bubble': tone(180, 0.25, 'sine', 0.1, 0, 320); tone(140, 0.3, 'sine', 0.08, 0.12, 260); break;
      case 'fizzle': noise(0.5, 0.1, 0, 900); tone(300, 0.4, 'sawtooth', 0.04, 0, 90); break;
      case 'croak': tone(140, 0.16, 'square', 0.09, 0, 90); tone(120, 0.2, 'square', 0.08, 0.14, 80); break;
      case 'meow': tone(620, 0.16, 'sine', 0.1, 0, 880); tone(880, 0.22, 'sine', 0.09, 0.15, 520); break;
      case 'chime':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'sine', 0.09, i * 0.12));
        break;
      default: tone(440, 0.08, 'triangle', 0.06);
    }
  } catch {
    // Audio is decoration; a failure must never break the game.
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }
