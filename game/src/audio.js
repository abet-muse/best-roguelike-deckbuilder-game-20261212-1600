// Ember Vault — tiny WebAudio synth SFX, no external files. Safe if audio is blocked.
let ctx = null;
function ac() { try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; } catch { return null; } }
function tone(freq, dur, type = 'square', vol = 0.05, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  play()  { tone(520, 0.08, 'square', 0.04, 160); },
  hit()   { tone(160, 0.12, 'sawtooth', 0.06, -90); },
  block() { tone(300, 0.09, 'triangle', 0.05); },
  hurt()  { tone(110, 0.18, 'sawtooth', 0.07, -50); },
  draw()  { tone(700, 0.05, 'sine', 0.03, 120); },
  win()   { [440, 554, 659, 880].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.05), i * 110)); },
  lose()  { [330, 262, 196, 131].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.05), i * 130)); },
  click() { tone(880, 0.04, 'sine', 0.025); },
};
