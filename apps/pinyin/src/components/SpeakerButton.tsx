import { speak } from '../lib/speech';
import { Icon } from './Icon';

interface SpeakerButtonProps {
  text: string;
  label: string;
  caption?: string;
  className?: string;
}

export function SpeakerButton({ text, label, caption, className = 'icon-action' }: SpeakerButtonProps) {
  return (
    <button type="button" className={className} aria-label={label} onClick={() => speak(text)}>
      <Icon name="speaker" className="icon-glyph" />
      {caption && (
        <span className="icon-caption" aria-hidden="true">
          {caption}
        </span>
      )}
    </button>
  );
}
