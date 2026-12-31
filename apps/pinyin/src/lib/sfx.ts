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
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  } catch {
    // Audio is a nicety; never let it break the interaction.
  }
}

export const sfx = {
  tap(): void {
    tone(660, 0, 0.09, 'triangle', 0.06);
  },
  collect(): void {
    tone(880, 0, 0.14, 'sine', 0.06);
  },
  pop(): void {
    tone(520, 0, 0.12, 'sine', 0.08);
    tone(780, 0.05, 0.12, 'sine', 0.05);
  },
  correct(): void {
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      tone(frequency, index * 0.09, 0.24, 'sine', 0.09);
    });
  },
  wrong(): void {
    tone(320, 0, 0.18, 'sine', 0.07);
    tone(230, 0.13, 0.24, 'sine', 0.06);
  },
  star(): void {
    [784, 988, 1175, 1568].forEach((frequency, index) => {
      tone(frequency, index * 0.07, 0.28, 'sine', 0.07);
    });
  },
};
