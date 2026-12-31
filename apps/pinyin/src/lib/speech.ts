import { getSpeechScale } from './settings';

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

export const speechSupported = synth !== null;

let zhVoice: SpeechSynthesisVoice | null = null;
let voiceResolved = false;

function pickVoice(): SpeechSynthesisVoice | null {
  if (!synth) return null;
  if (voiceResolved) return zhVoice;
  const voices = synth.getVoices();
  if (!voices.length) return null;
  const chinese = voices.filter((voice) => /^zh([-_]|$)/i.test(voice.lang));
  zhVoice = chinese.find((voice) => /^zh[-_]CN$/i.test(voice.lang)) ?? chinese[0] ?? null;
  voiceResolved = true;
  return zhVoice;
}

if (synth) {
  synth.getVoices();
  synth.addEventListener?.('voiceschanged', () => {
    voiceResolved = false;
    zhVoice = null;
  });
}

function makeUtterance(text: string, rate: number): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = Math.min(1.6, Math.max(0.5, rate * getSpeechScale()));
  utterance.pitch = 1.05;
  const voice = pickVoice();
  if (voice) utterance.voice = voice;
  return utterance;
}

let activeCancel: (() => void) | null = null;

function stopActive(): void {
  const cancel = activeCancel;
  activeCancel = null;
  if (cancel) cancel();
  else synth?.cancel();
}

export function stopSpeech(): void {
  stopActive();
}

let unlocked = false;

/**
 * Browsers such as iOS Safari only allow speech after a user gesture.
 * Prime the engine once from a click so later automatic prompts can speak.
 */
export function unlockSpeech(): void {
  if (!synth || unlocked) return;
  unlocked = true;
  try {
    const utterance = makeUtterance(' ', 1);
    utterance.volume = 0;
    synth.speak(utterance);
  } catch {
    // Speech is optional; ignore engines that reject the priming utterance.
  }
}

/** Read a word or syllable aloud; cancels anything already playing. */
export function speak(text: string, rate = 0.85): void {
  if (!synth) return;
  stopActive();
  const utterance = makeUtterance(text, rate);
  const clear = () => {
    if (activeCancel === cancel) activeCancel = null;
  };
  const cancel = () => {
    synth.cancel();
  };
  utterance.onend = clear;
  utterance.onerror = clear;
  activeCancel = cancel;
  synth.speak(utterance);
}

export interface SpeechStep {
  /** Empty text makes a silent visual pause. */
  text?: string;
  rate?: number;
  pauseAfter?: number;
}

/**
 * Walk through steps, highlighting each one and speaking its text.
 * Returns a cancel function. Without speech support the steps still animate
 * silently so the visual blending lesson keeps working.
 */
export function speakSequence(
  steps: SpeechStep[],
  onStep?: (index: number) => void,
  onEnd?: () => void,
): () => void {
  stopActive();
  let cancelled = false;
  const timers = new Set<number>();

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  const cancel = () => {
    cancelled = true;
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    synth?.cancel();
    if (activeCancel === cancel) activeCancel = null;
  };

  const run = (index: number) => {
    if (cancelled) return;
    if (index >= steps.length) {
      if (activeCancel === cancel) activeCancel = null;
      onEnd?.();
      return;
    }
    const step = steps[index];
    onStep?.(index);
    const pause = step.pauseAfter ?? 500;
    const advance = () => {
      schedule(() => run(index + 1), pause);
    };

    if (!synth || !step.text) {
      schedule(advance, synth ? 0 : pause + 450);
      return;
    }

    const utterance = makeUtterance(step.text, step.rate ?? 0.85);
    let settled = false;
    const settle = () => {
      if (settled || cancelled) return;
      settled = true;
      advance();
    };
    utterance.onend = settle;
    utterance.onerror = settle;
    // Safety net for engines that never fire onend.
    schedule(settle, Math.max(1600, step.text.length * 800));
    synth.speak(utterance);
  };

  activeCancel = cancel;
  run(0);
  return cancel;
}
