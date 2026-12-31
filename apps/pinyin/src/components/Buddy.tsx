import { Icon } from './Icon';
import { Mascot } from './Mascot';

interface BuddyProps {
  className?: string;
}

/** Theme-aware buddy: star in candy theme, rocket in space theme. */
export function Buddy({ className }: BuddyProps) {
  return (
    <span className={className ? `buddy ${className}` : 'buddy'} aria-hidden="true">
      <Mascot className="buddy-star" />
      <Icon name="rocket" className="buddy-rocket" />
    </span>
  );
}
