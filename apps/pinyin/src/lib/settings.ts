import { useCallback, useEffect, useState } from 'react';

const SETTINGS_KEY = 'pinyin.settings.v1';
const THEME_KEY = 'pinyin.theme.v1';

export type ThemeMode = 'candy' | 'space';
export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface SettingsState {
  speechSpeed: SpeechSpeed;
  soundEnabled: boolean;
  themeMode: ThemeMode;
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

function loadSettings(): SettingsState {
  const defaults: SettingsState = {
    speechSpeed: 'normal',
    soundEnabled: true,
    themeMode: legacyThemeMode(),
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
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
    return { speechSpeed, soundEnabled, themeMode };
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
