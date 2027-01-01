import { AUDIO_MANIFEST } from './audioManifest';
import { getSpeechScale } from './settings';

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
const canUseAudio = typeof Audio !== 'undefined' && Object.keys(AUDIO_MANIFEST).length > 0;

export const speechSupported = synth !== null || canUseAudio;

let zhVoice: SpeechSynthesisVoice | null = null;
let voiceResolved = false;

const AVOID_VOICE =
  /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bad news|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|bahh|boing|bells|fred|junior|kathy|ralph|compact|espeak|festival/i;

function voiceScore(voice: SpeechSynthesisVoice): number {
  let score = 0;
  if (/^zh[-_]CN$/i.test(voice.lang)) score += 100;
  else if (/^zh[-_]Hans/i.test(voice.lang)) score += 80;
  else if (/^zh([-_]|$)/i.test(voice.lang)) score += 20;
  else return -1;
  if (/(xiaoxiao|xiaoyi|yunxi|yunyang|xiaomo|natural|neural|premium|enhanced)/i.test(voice.name)) {
    score += 60;
  }
  if (/(tingting|婷婷|google.*普通话|普通话.*google|huihui|yaoyao|kangkang|meijia|美佳)/i.test(voice.name)) {
    score += 50;
  }
  if (voice.localService) score += 10;
  if (AVOID_VOICE.test(voice.name)) score -= 120;
  return score;
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (!synth) return null;
  if (voiceResolved) return zhVoice;
  const voices = synth.getVoices();
  if (!voices.length) return null;
  const ranked = voices
    .map((voice) => ({ voice, score: voiceScore(voice) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score);
  zhVoice = ranked[0]?.voice ?? null;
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
  utterance.pitch = 1;
  const voice = pickVoice();
  if (voice) utterance.voice = voice;
  return utterance;
}

function audioBase(): string {
  const base = import.meta.env.BASE_URL || './';
  return base.endsWith('/') ? `${base}audio/` : `${base}/audio/`;
}

const PINYIN_GAP_MS = 40;

function clipUrls(key: string): string[] | null {
  const files = AUDIO_MANIFEST[key];
  if (!files || files.length === 0) return null;
  return files.map((file) => `${audioBase()}${file}`);
}

/** Clips are mastered quiet, so lift the whole app output a bit. */
const OUTPUT_GAIN = 1.8;

let sharedAudio: HTMLAudioElement | null = null;
let audioContext: AudioContext | null = null;
let audioToken = 0;

function routeThroughGain(audio: HTMLAudioElement): void {
  if (audioContext || typeof window === 'undefined') return;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return;
  try {
    const ctx = new Ctor();
    const source = ctx.createMediaElementSource(audio);
    const gain = ctx.createGain();
    gain.gain.value = OUTPUT_GAIN;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.1;
    source.connect(gain);
    gain.connect(limiter);
    limiter.connect(ctx.destination);
    audioContext = ctx;
  } catch {
    // Keep the plain element output when Web Audio is unavailable.
  }
}

function resumeAudioContext(): void {
  if (audioContext && audioContext.state === 'suspended') {
    void audioContext.resume();
  }
}

function ensureAudio(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
    routeThroughGain(sharedAudio);
  }
  return sharedAudio;
}

function setAudioRate(audio: HTMLAudioElement): void {
  const rate = Math.min(1.6, Math.max(0.5, getSpeechScale()));
  const pitchAudio = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
    mozPreservesPitch?: boolean;
  };
  pitchAudio.preservesPitch = true;
  pitchAudio.webkitPreservesPitch = true;
  pitchAudio.mozPreservesPitch = true;
  audio.playbackRate = rate;
  audio.defaultPlaybackRate = rate;
}

function quietAudio(): void {
  audioToken += 1;
  const audio = sharedAudio;
  if (!audio) return;
  audio.onended = null;
  audio.onerror = null;
  audio.onloadedmetadata = null;
  audio.pause();
}

interface ClipPlayback {
  cancel: () => void;
}

function playClip(
  clipKey: string,
  onEnd: () => void,
  onError: () => void,
): ClipPlayback | null {
  if (!canUseAudio) return null;
  const urls = clipUrls(clipKey);
  if (!urls || urls.length === 0) return null;
  const audio = ensureAudio();
  if (!audio) return null;
  quietAudio();
  const token = audioToken;
  let settled = false;
  let index = 0;
  let safetyTimer: number | null = null;
  let gapTimer: number | null = null;

  const clearTimers = () => {
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (gapTimer !== null) {
      window.clearTimeout(gapTimer);
      gapTimer = null;
    }
  };
  const cleanup = () => {
    clearTimers();
    audio.onended = null;
    audio.onerror = null;
    audio.onloadedmetadata = null;
  };
  const finish = (ok: boolean) => {
    if (settled || token !== audioToken) return;
    settled = true;
    cleanup();
    if (ok) onEnd();
    else onError();
  };
  const armSafety = (ms: number) => {
    if (safetyTimer !== null) window.clearTimeout(safetyTimer);
    safetyTimer = window.setTimeout(() => advance(), ms);
  };
  const advance = () => {
    if (settled || token !== audioToken) return;
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    index += 1;
    if (index >= urls.length) {
      finish(true);
      return;
    }
    const gap = PINYIN_GAP_MS / Math.max(0.5, getSpeechScale());
    gapTimer = window.setTimeout(() => {
      gapTimer = null;
      playIndex();
    }, gap);
  };
  const playIndex = () => {
    if (settled || token !== audioToken) return;
    audio.src = urls[index];
    audio.currentTime = 0;
    setAudioRate(audio);
    resumeAudioContext();
    armSafety(5000);
    const promise = audio.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => finish(false));
    }
  };

  audio.onended = advance;
  audio.onerror = () => finish(false);
  audio.onloadedmetadata = () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      armSafety((audio.duration / Math.max(0.5, audio.playbackRate)) * 1000 + 1400);
    }
  };
  playIndex();
  return {
    cancel: () => {
      if (settled) return;
      settled = true;
      clearTimers();
      audio.onended = null;
      audio.onerror = null;
      audio.onloadedmetadata = null;
      if (token === audioToken) audio.pause();
    },
  };
}

let activeCancel: (() => void) | null = null;

function stopActive(): void {
  const cancel = activeCancel;
  activeCancel = null;
  if (cancel) {
    cancel();
    return;
  }
  synth?.cancel();
  quietAudio();
}

export function stopSpeech(): void {
  stopActive();
}

/** Give children a moment to look at a card before it starts reading. */
export const CARD_SPEAK_DELAY_MS = 450;

let unlocked = false;

/**
 * Browsers such as iOS Safari only allow audio after a user gesture.
 * Prime both engines once from a click so later automatic prompts can speak.
 */
export function unlockSpeech(): void {
  if (unlocked) return;
  unlocked = true;
  ensureAudio();
  resumeAudioContext();
  if (synth) {
    try {
      const utterance = makeUtterance(' ', 1);
      utterance.volume = 0;
      synth.speak(utterance);
    } catch {
      // Speech is optional; ignore engines that reject the priming utterance.
    }
  }
  if (canUseAudio) {
    try {
      const primer = new Audio(`${audioBase()}silence.mp3`);
      primer.muted = true;
      const promise = primer.play();
      if (promise && typeof promise.then === 'function') {
        promise.then(() => primer.pause()).catch(() => {});
      }
    } catch {
      // Audio is optional; ignore engines that reject the priming clip.
    }
  }
}

function speakSynth(text: string, rate: number): void {
  if (!synth) return;
  const utterance = makeUtterance(text, rate);
  let settled = false;
  const clear = () => {
    if (activeCancel === cancel) activeCancel = null;
  };
  const cancel = () => {
    if (settled) return;
    settled = true;
    utterance.onend = null;
    utterance.onerror = null;
    synth.cancel();
  };
  utterance.onend = () => {
    if (settled) return;
    settled = true;
    clear();
  };
  utterance.onerror = () => {
    if (settled) return;
    settled = true;
    clear();
  };
  activeCancel = cancel;
  synth.speak(utterance);
}

/** Read a word or syllable aloud; cancels anything already playing. */
export function speak(text: string, rate = 0.85, clipKey?: string): void {
  if (!synth && !canUseAudio) return;
  stopActive();
  let clipCancel: (() => void) | null = null;
  const clip = playClip(
    clipKey ?? text,
    () => {
      if (activeCancel === clipCancel) activeCancel = null;
    },
    () => {
      if (activeCancel === clipCancel) activeCancel = null;
      speakSynth(text, rate);
    },
  );
  if (clip) {
    clipCancel = clip.cancel;
    activeCancel = clipCancel;
    return;
  }
  speakSynth(text, rate);
}

export interface SpeechStep {
  /** Empty text makes a silent visual pause. */
  text?: string;
  /** Optional manifest key when the audio key differs from the spoken fallback text. */
  clipKey?: string;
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
  let stepClipCancel: (() => void) | null = null;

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
    if (stepClipCancel) {
      stepClipCancel();
      stepClipCancel = null;
    }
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

    if (!step.text) {
      schedule(advance, synth || canUseAudio ? 0 : pause + 450);
      return;
    }

    const text = step.text;
    const rate = step.rate ?? 0.85;
    let settled = false;
    const settle = () => {
      if (settled || cancelled) return;
      settled = true;
      stepClipCancel = null;
      advance();
    };

    const speakStepSynth = () => {
      if (!synth) {
        settle();
        return;
      }
      const utterance = makeUtterance(text, rate);
      utterance.onend = settle;
      utterance.onerror = settle;
      schedule(settle, Math.max(1600, text.length * 800));
      synth.speak(utterance);
    };

    const clip = playClip(step.clipKey ?? text, settle, () => {
      if (settled || cancelled) return;
      speakStepSynth();
    });
    if (clip) {
      stepClipCancel = clip.cancel;
      return;
    }
    speakStepSynth();
  };

  activeCancel = cancel;
  run(0);
  return cancel;
}
