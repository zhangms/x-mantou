import { useCallback, useEffect, useState } from 'react';

const SETTINGS_KEY = 'pinyin.settings.v2';
const LEGACY_SETTINGS_KEY = 'pinyin.settings.v1';
const THEME_KEY = 'pinyin.theme.v1';

export type ThemeMode = 'candy' | 'space';
export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface SettingsState {
  speechSpeed: SpeechSpeed;
  soundEnabled: boolean;
  themeMode: ThemeMode;
  unlockAll: boolean;
}

export const SPEECH_SCALE: Record<SpeechSpeed, number> = {
  slow: 0.78,
  normal: 1,
  fast: 1.22,
};

function legacyThemeMode(): ThemeMode {
  try {
    if (localStorage.getItem(THEME_KEY) === 'space') return 'space';
  } catch {
    // Storage may be unavailable; use the default theme.
  }
  return 'candy';
}

function parseSettings(raw: string, defaults: SettingsState): SettingsState {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null) return defaults;
  const record = parsed as Record<string, unknown>;
  const speechSpeed =
    record.speechSpeed === 'slow' || record.speechSpeed === 'fast' || record.speechSpeed === 'normal'
      ? record.speechSpeed
      : defaults.speechSpeed;
  const soundEnabled =
    typeof record.soundEnabled === 'boolean' ? record.soundEnabled : defaults.soundEnabled;
  const themeMode =
    record.themeMode === 'candy' || record.themeMode === 'space'
      ? record.themeMode
      : defaults.themeMode;
  const unlockAll =
    typeof record.unlockAll === 'boolean' ? record.unlockAll : defaults.unlockAll;
  return { speechSpeed, soundEnabled, themeMode, unlockAll };
}

function loadSettings(): SettingsState {
  const defaults: SettingsState = {
    speechSpeed: 'slow',
    soundEnabled: true,
    themeMode: legacyThemeMode(),
    unlockAll: false,
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return parseSettings(raw, defaults);
    // v1 auto-saved the old default ('normal'); move it to the new slow default once.
    const legacyRaw = localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (legacyRaw) {
      const legacy = parseSettings(legacyRaw, defaults);
      return legacy.speechSpeed === 'normal' ? { ...legacy, speechSpeed: 'slow' } : legacy;
    }
    return defaults;
  } catch {
    return defaults;
  }
}

let current = loadSettings();

export function getSettings(): SettingsState {
  return current;
}

export function getSpeechScale(): number {
  return SPEECH_SCALE[current.speechSpeed] ?? 1;
}

export function isSoundEnabled(): boolean {
  return current.soundEnabled;
}

export function saveSettingsState(next: SettingsState): void {
  current = next;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable; settings still apply for this session.
  }
}

export interface SettingsApi {
  settings: SettingsState;
  updateSettings: (patch: Partial<SettingsState>) => void;
}

export function useSettings(): SettingsApi {
  const [settings, setSettings] = useState<SettingsState>(() => getSettings());

  useEffect(() => {
    saveSettingsState(settings);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<SettingsState>) => {
    const next = { ...current, ...patch };
    current = next;
    setSettings(next);
  }, []);

  return { settings, updateSettings };
}
