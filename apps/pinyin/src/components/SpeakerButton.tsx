import { speak } from '../lib/speech';
import { Icon } from './Icon';

interface SpeakerButtonProps {
  text: string;
  label: string;
  caption?: string;
  className?: string;
  clipKey?: string;
  onPlay?: () => void;
}

export function SpeakerButton({
  text,
  label,
  caption,
  className = 'icon-action',
  clipKey,
  onPlay,
}: SpeakerButtonProps) {
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onClick={() => {
        onPlay?.();
        speak(text, 0.85, clipKey);
      }}
    >
      <Icon name="speaker" className="icon-glyph" />
      {caption && (
        <span className="icon-caption" aria-hidden="true">
          {caption}
        </span>
      )}
    </button>
  );
}
