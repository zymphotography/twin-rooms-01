// audio.js — small synthesized sounds, no audio files.
// A soft chime climbs with the streak; a low thud for a wrong mark;
// a little arpeggio when a room is cleared.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = .12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + .015);
  amp.gain.exponentialRampToValueAtTime(.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + .05);
}

export function foundSound(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, .35, 'sine', .14);
  tone(base * 1.5, .07, .4, 'sine', .10);
}

export function wrongSound() {
  tone(140, 0, .25, 'triangle', .16);
  tone(98, .05, .3, 'triangle', .12);
}

export function hintSound() {
  tone(880, 0, .3, 'sine', .08);
  tone(1174, .12, .35, 'sine', .08);
}

export function clearedSound() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .11, .5, 'sine', .12));
}

export function timeupSound() {
  [392, 330, 262].forEach((f, i) => tone(f, i * .16, .45, 'triangle', .11));
}
