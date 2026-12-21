// NOON SHADOWS — procedural WebAudio: brass clicks, water, shears, chain.
// No audio files, no network; the room sounds like itself.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.05, freq = 1200) {
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sounds = {
  click: () => tone(880, 0.07, 'triangle', 0.06),
  brass: () => { tone(1320, 0.16, 'triangle', 0.07); tone(1980, 0.1, 'sine', 0.04); },
  dial: () => { noise(0.35, 0.04, 500); tone(220, 0.35, 'sine', 0.05, 160); },
  water: () => noise(0.6, 0.07, 900),
  snip: () => { noise(0.08, 0.09, 3200); setTimeout(() => noise(0.08, 0.07, 2600), 120); },
  chain: () => { noise(0.25, 0.08, 2400); tone(660, 0.2, 'square', 0.02); },
  unlock: () => { tone(523, 0.14, 'triangle', 0.08); setTimeout(() => tone(784, 0.22, 'triangle', 0.08), 130); },
  refuse: () => tone(196, 0.22, 'sawtooth', 0.035),
  bloom: () => { tone(659, 0.2, 'sine', 0.06); setTimeout(() => tone(988, 0.3, 'sine', 0.05), 160); },
  spectrum: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sine', 0.05), i * 110)),
};
