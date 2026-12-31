import { useEffect, useRef } from 'react';
import { type SettingsState, type SpeechSpeed, type ThemeMode } from '../lib/settings';
import { sfx } from '../lib/sfx';
import { Icon } from './Icon';

interface SettingsDialogProps {
  settings: SettingsState;
  onChange: (patch: Partial<SettingsState>) => void;
  onClose: () => void;
}

const SPEEDS: { id: SpeechSpeed; label: string }[] = [
  { id: 'slow', label: '慢一点' },
  { id: 'normal', label: '适中' },
  { id: 'fast', label: '快一点' },
];

const THEME_MODES: { id: ThemeMode; label: string }[] = [
  { id: 'candy', label: '糖果' },
  { id: 'space', label: '太空' },
];

export function SettingsDialog({ settings, onChange, onClose }: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="settings-dialog"
      aria-labelledby="settings-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="settings-body">
        <button type="button" className="dialog-close" onClick={close} aria-label="关闭设置">
          <Icon name="close" />
        </button>
        <h2 id="settings-title" className="settings-title">
          <Icon name="settings" />
          设置
        </h2>

        <section className="settings-section">
          <h3>朗读语速</h3>
          <div className="segmented" role="group" aria-label="朗读语速">
            {SPEEDS.map((speed) => (
              <button
                key={speed.id}
                type="button"
                className="seg-btn"
                aria-pressed={settings.speechSpeed === speed.id}
                onClick={() => {
                  sfx.tap();
                  onChange({ speechSpeed: speed.id });
                }}
              >
                {speed.label}
              </button>
            ))}
          </div>
        </section>

        <section className="settings-section">
          <h3>声音</h3>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            className="switch-row"
            onClick={() => {
              onChange({ soundEnabled: !settings.soundEnabled });
              if (!settings.soundEnabled) sfx.tap();
            }}
          >
            <span>音效</span>
            <span className="switch" aria-hidden="true" />
          </button>
        </section>

        <section className="settings-section">
          <h3>主题</h3>
          <div className="segmented" role="group" aria-label="主题">
            {THEME_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                className="seg-btn"
                aria-pressed={settings.themeMode === mode.id}
                onClick={() => {
                  sfx.tap();
                  onChange({ themeMode: mode.id });
                }}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </section>

      </div>
    </dialog>
  );
}
