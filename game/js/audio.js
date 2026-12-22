/* LOWWATER sound: every noise is synthesised with WebAudio —
   drips, clunks, keypad blips and the river under the floor. */
"use strict";

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function tone(freq, seconds, type, gainValue, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  gain.gain.setValueAtTime(gainValue || 0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}
function noiseBurst(seconds, gainValue, filterFreq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq || 600;
  const gain = ctx.createGain();
  gain.gain.value = gainValue || 0.12;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}
const sfx = {
  click()    { tone(660, 0.06, "triangle", 0.05); },
  pickup()   { tone(523, 0.12, "triangle", 0.08); setTimeout(() => tone(784, 0.14, "triangle", 0.08), 70); },
  clue()     { tone(392, 0.3, "sine", 0.07, 330); noiseBurst(0.5, 0.05, 900); },
  drip()     { tone(1200, 0.16, "sine", 0.06, 500); },
  keypad()   { tone(880, 0.08, "square", 0.035); },
  wrong()    { tone(160, 0.35, "sawtooth", 0.07, 110); noiseBurst(0.3, 0.06, 500); },
  unlock()   { noiseBurst(0.12, 0.16, 1800); setTimeout(() => tone(1046, 0.25, "triangle", 0.09), 90); },
  chain()    { noiseBurst(0.45, 0.14, 2600); setTimeout(() => noiseBurst(0.3, 0.1, 2000), 160); },
  dialTurn() { tone(240, 0.1, "triangle", 0.06, 320); },
  creak()    { tone(90, 0.8, "sawtooth", 0.05, 55); noiseBurst(0.8, 0.05, 400); },
  splash()   { noiseBurst(0.9, 0.16, 1100); },
  win()      { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.09), i * 150)); },
  drown()    { tone(220, 1.6, "sine", 0.1, 55); noiseBurst(1.6, 0.14, 700); }
};
