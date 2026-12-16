// Tiny WebAudio bleeps — no audio files, created on first user gesture.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startOffset, duration, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + startOffset;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// A bright two-note chime; pitch climbs with the streak.
export function playFound(streak) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.16, 'sine', 0.14);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.12);
}

export function playWrong() {
  tone(196, 0, 0.2, 'triangle', 0.12);
  tone(155, 0.08, 0.26, 'triangle', 0.1);
}

export function playHint() {
  tone(880, 0, 0.12, 'sine', 0.08);
  tone(1174, 0.09, 0.16, 'sine', 0.08);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'sine', 0.13));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.32, 'triangle', 0.11));
}
