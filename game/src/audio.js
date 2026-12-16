// Tiny WebAudio synth: every sound is an oscillator, no audio files.
// The context is created lazily on the first user gesture, as browsers ask.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export const sfx = {
  unlock() { ensureContext(); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  found(streak = 0) {
    const base = 523 * Math.pow(1.059, Math.min(streak, 8));
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
    tone(base * 2, 0.14, 0.26, 'triangle', 0.10);
  },
  wrong() {
    tone(196, 0, 0.22, 'square', 0.07, 147);
    tone(147, 0.05, 0.24, 'square', 0.06, 110);
  },
  hint() {
    tone(880, 0, 0.3, 'sine', 0.12, 1318);
    tone(1318, 0.18, 0.34, 'sine', 0.10, 1760);
  },
  tick() { tone(1046, 0, 0.06, 'square', 0.05); },
  win() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.16));
    tone(1318, 0.82, 0.6, 'sine', 0.14);
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.36, 'triangle', 0.14));
  },
};
