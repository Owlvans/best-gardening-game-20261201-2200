// Emberleaf Garden — audio: tiny synthesised sounds, no audio files.
// Everything is a short oscillator blip (or a burst of filtered noise for
// water), created only after the player has clicked, so browsers allow it.

let actx = null;

function ctx() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
  }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

function blip(muted, freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + dur);
}

export const sounds = {
  plant(muted) { blip(muted, 320, 0.12, 'triangle', 0.14, 120); },
  water(muted) {
    if (muted) return;
    const ac = ctx();
    if (!ac) return;
    const len = ac.sampleRate * 0.35;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1200;
    const g = ac.createGain();
    g.gain.value = 0.12;
    src.connect(f).connect(g).connect(ac.destination);
    src.start();
  },
  harvest(muted) {
    blip(muted, 520, 0.1, 'sine', 0.14);
    setTimeout(() => blip(muted, 780, 0.14, 'sine', 0.14), 70);
  },
  coin(muted) { blip(muted, 880, 0.1, 'square', 0.05, 220); },
  deny(muted) { blip(muted, 140, 0.15, 'sawtooth', 0.06, -40); },
  day(muted) {
    blip(muted, 392, 0.12, 'triangle', 0.1);
    setTimeout(() => blip(muted, 523, 0.16, 'triangle', 0.1), 110);
  },
  click(muted) { blip(muted, 600, 0.05, 'sine', 0.08); },
};
