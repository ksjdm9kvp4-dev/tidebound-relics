// Tiny WebAudio synth: no audio files, every sound is an oscillator blip.
// Starts on the first user gesture; M toggles mute.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.06, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.07, -90),
  kill: () => { tone(300, 0.25, 'square', 0.05, -220); tone(90, 0.35, 'sine', 0.1, -40); },
  hurt: () => tone(110, 0.22, 'sawtooth', 0.09, -50),
  block: () => tone(340, 0.1, 'triangle', 0.05),
  reward: () => { tone(660, 0.14, 'sine', 0.06); setTimeout(() => tone(880, 0.2, 'sine', 0.06), 110); },
  turn: () => tone(440, 0.1, 'sine', 0.04),
  bell: () => { tone(196, 1.1, 'sine', 0.12); tone(294, 0.9, 'sine', 0.05); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
