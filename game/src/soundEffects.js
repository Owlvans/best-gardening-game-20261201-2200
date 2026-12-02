// soundEffects.js — tiny WebAudio chimes made in code, no audio files:
// a plip for planting, a pour for watering, a coin arpeggio for harvest
// and a soft two-note dawn when a new day begins.

let audioCtx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + at;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* sound is a garnish, never a blocker */ }
}

export function playPlant() { tone(392, 0, 0.12, 'triangle'); tone(523, 0.07, 0.14, 'triangle'); }
export function playWater() { tone(740, 0, 0.1, 'sine', 0.05); tone(620, 0.08, 0.1, 'sine', 0.05); tone(880, 0.16, 0.12, 'sine', 0.05); }
export function playHarvest() { tone(659, 0, 0.1, 'square', 0.05); tone(784, 0.08, 0.1, 'square', 0.05); tone(1046, 0.16, 0.18, 'square', 0.05); }
export function playDawn() { tone(440, 0, 0.16, 'sine'); tone(554, 0.14, 0.22, 'sine'); }
export function playClick() { tone(520, 0, 0.06, 'triangle', 0.05); }
