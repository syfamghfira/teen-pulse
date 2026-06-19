// Web Audio API Synthesizer to create futuristic/pastel sound effects programmatically.
// Avoids external file dependencies and plays instantly on user gesture.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    // Lazy initialize to avoid browser autoplays blocking
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

// 1. Soft hover/tap click sound (Warm digital pop)
export function playClickSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
  osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.05); // High Pop

  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 0.07);
}

// 2. Skincare 100% or Goal Completed! (Beautiful sparkly ascending chime)
export function playSparkleSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
  const duration = 0.08;

  notes.forEach((freq, index) => {
    const time = ctx.currentTime + index * 0.07;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.1, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + duration + 0.02);
  });
}

// 3. Pomodoro completed chime (Chirpy alarm rhythm)
export function playAlarmSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const timeNode = ctx.currentTime;
  const numBeeps = 3;

  for (let i = 0; i < numBeeps; i++) {
    const beepTime = timeNode + i * 0.25;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, beepTime); // Sound of chime
    osc.frequency.setValueAtTime(1200, beepTime + 0.05); // Higher pitch swing

    gain.gain.setValueAtTime(0.12, beepTime);
    gain.gain.exponentialRampToValueAtTime(0.001, beepTime + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(beepTime);
    osc.stop(beepTime + 0.2);
  }
}
