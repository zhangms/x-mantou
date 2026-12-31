import type { ReactNode } from 'react';

export type IconName =
  | 'book'
  | 'puzzle'
  | 'music'
  | 'trophy'
  | 'speaker'
  | 'play'
  | 'arrowLeft'
  | 'arrowRight'
  | 'star'
  | 'starOutline'
  | 'close'
  | 'refresh'
  | 'check'
  | 'bulb';

const ICONS: Record<IconName, ReactNode> = {
  book: (
    <>
      <path d="M12 6.5C10.2 5 7.8 4.2 5 4.2v14c2.8 0 5.2.8 7 2.3 1.8-1.5 4.2-2.3 7-2.3v-14c-2.8 0-5.2.8-7 2.3z" />
      <path d="M12 6.5v14" />
    </>
  ),
  puzzle: (
    <path d="M9.5 4.5a2 2 0 1 1 4 0V6h2.8a1 1 0 0 1 1 1v2.8h1.2a2 2 0 1 1 0 4h-1.2V17a1 1 0 0 1-1 1h-3.1v-.8a2 2 0 1 0-4 0V18H6.5a1 1 0 0 1-1-1v-3.1h-.8a2 2 0 1 1 0-4h.8V6.8a1 1 0 0 1 1-1h3z" />
  ),
  music: (
    <>
      <path d="M9 17V6l10.5-2v11" />
      <circle cx="6.5" cy="17" r="2.8" />
      <circle cx="17" cy="15" r="2.8" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4.5h8v4.8a4 4 0 0 1-8 0z" />
      <path d="M8 6.2H5.4a2.8 2.8 0 0 0 2.7 3.6" />
      <path d="M16 6.2h2.6a2.8 2.8 0 0 1-2.7 3.6" />
      <path d="M12 13.3V17" />
      <path d="M8.5 20.2h7" />
      <path d="M9.5 17h5v3.2h-5z" />
    </>
  ),
  speaker: (
    <>
      <path d="M4 9.3v5.4h3.7L13 18.6V5.4L7.7 9.3z" fill="currentColor" stroke="none" />
      <path d="M16.3 8.6a4.8 4.8 0 0 1 0 6.8" />
      <path d="M19 6a8.4 8.4 0 0 1 0 12" />
    </>
  ),
  play: (
    <path
      d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z"
      fill="currentColor"
      stroke="none"
    />
  ),
  arrowLeft: (
    <>
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  star: (
    <path
      d="M12 3.4l2.7 5.5 6 .9-4.3 4.2 1 6L12 17.2 6.6 20l1-6L3.3 9.8l6-.9z"
      fill="currentColor"
      stroke="none"
    />
  ),
  starOutline: (
    <path d="M12 3.4l2.7 5.5 6 .9-4.3 4.2 1 6L12 17.2 6.6 20l1-6L3.3 9.8l6-.9z" />
  ),
  close: (
    <>
      <path d="M6.5 6.5l11 11" />
      <path d="M17.5 6.5l-11 11" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.6-4.3L4 8.2" />
      <path d="M4 4.2v4h4" />
      <path d="M4 13a8 8 0 0 0 14.6 4.3L20 15.8" />
      <path d="M20 19.8v-4h-4" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  bulb: (
    <>
      <path d="M9.2 18h5.6" />
      <path d="M10.4 21h3.2" />
      <path d="M12 3a6 6 0 0 0-4 10.4c.7.6 1 1.4 1 2.6h6c0-1.2.3-2 1-2.6A6 6 0 0 0 12 3z" />
    </>
  ),
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}
