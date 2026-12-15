// Original synthesized sound: every effect is a few WebAudio oscillators,
// so the game ships no audio files and makes no network request.

let ctx = null;
let muted = false;
let ambientTimer = null;

export function setMuted(value) {
  muted = value;
  if (muted) stopAmbient();
}
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sfx = {
  unlock() { ensure(); },
  found(streak = 1) {
    const base = 660 + Math.min(streak, 6) * 60;
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
    tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
  },
  wrong() {
    tone(180, 0, 0.22, 'square', 0.07, 120);
    tone(140, 0.05, 0.24, 'square', 0.05, 95);
  },
  hint() {
    tone(1180, 0, 0.35, 'sine', 0.1, 1760);
    tone(1760, 0.12, 0.3, 'sine', 0.07, 2340);
  },
  tick() { tone(980, 0, 0.06, 'square', 0.045); },
  click() { tone(520, 0, 0.07, 'triangle', 0.09); },
  levelClear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.15));
  },
  gameClear() {
    [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.15));
  },
  timeUp() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, 'sawtooth', 0.06));
  },
};

// A gentle plucked pentatonic loop under play; starts only after a user gesture.
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
let step = 0;
export function startAmbient() {
  if (ambientTimer || muted) return;
  const play = () => {
    if (muted) return;
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 3, 2];
    tone(SCALE[pattern[step % pattern.length]], 0, 0.9, 'triangle', 0.035);
    if (step % 4 === 0) tone(SCALE[pattern[step % pattern.length]] / 2, 0, 1.6, 'sine', 0.03);
    step++;
  };
  play();
  ambientTimer = setInterval(play, 620);
}
export function stopAmbient() {
  if (ambientTimer) { clearInterval(ambientTimer); ambientTimer = null; }
}
