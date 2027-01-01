import { isSoundEnabled } from './settings';

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!context) context = new Ctor();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(
  frequency: number,
  offset: number,
  duration: number,
  type: OscillatorType,
  volume: number,
): void {
  if (!isSoundEnabled()) return;
  const ctx = audio();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + offset;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, start);
    filter.Q.setValueAtTime(0.7, start);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  } catch {
    // Audio is a nicety; never let it break the interaction.
  }
}

export const sfx = {
  tap(): void {
    tone(600, 0, 0.08, 'sine', 0.055);
  },
  collect(): void {
    tone(830, 0, 0.14, 'sine', 0.075);
  },
  pop(): void {
    tone(480, 0, 0.12, 'sine', 0.065);
    tone(720, 0.05, 0.12, 'sine', 0.045);
  },
  correct(): void {
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      tone(frequency, index * 0.09, 0.24, 'sine', 0.09);
    });
  },
  wrong(): void {
    tone(300, 0, 0.18, 'sine', 0.075);
    tone(220, 0.13, 0.24, 'sine', 0.067);
  },
  star(): void {
    [784, 988, 1175, 1568].forEach((frequency, index) => {
      tone(frequency, index * 0.07, 0.28, 'sine', 0.075);
    });
  },
};
