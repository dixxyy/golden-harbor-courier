const AudioContext = window.AudioContext || window.webkitAudioContext;
let ctx = null;

export function initAudio() {
  if (ctx) return;
  ctx = new AudioContext();
}

function playTone(freq, duration, volume = 0.1, type = 'sine') {
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export const SFX = {
  step: (surface) => {
    const f = surface === 'COAST' ? 100 : surface === 'HIGHLAND' ? 150 : 200;
    playTone(f, 0.05, 0.03, 'triangle');
  },
  engine: (rpm) => {
    // Throttled engine sound
    if (Math.random() > 0.1) return;
    playTone(40 + rpm * 60, 0.2, 0.02, 'sawtooth');
  },
  enter: () => playTone(440, 0.2, 0.1, 'square'),
  exit: () => playTone(220, 0.2, 0.1, 'square'),
  pickup: () => {
    playTone(523.25, 0.1, 0.1); // C5
    setTimeout(() => playTone(659.25, 0.1, 0.1), 100); // E5
    setTimeout(() => playTone(783.99, 0.2, 0.1), 200); // G5
  }
};
