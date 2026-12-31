interface MascotProps {
  className?: string;
}

/** Smiling star buddy used as the app mascot. */
export function Mascot({ className }: MascotProps) {
  return (
    <svg
      className={className ? `mascot ${className}` : 'mascot'}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="60" cy="109" rx="30" ry="5.5" fill="rgb(61 51 99 / 0.12)" />
      <path
        d="M60 12l13.8 25 27.6 4.8-19.7 20.5 4 28.3L60 77.8 34.3 90.6l4-28.3L18.6 41.8l27.6-4.8z"
        fill="#FFD45E"
        stroke="#F2B233"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <ellipse cx="46" cy="53" rx="4.6" ry="5.6" fill="#3D3363" />
      <ellipse cx="74" cy="53" rx="4.6" ry="5.6" fill="#3D3363" />
      <circle cx="47.6" cy="50.8" r="1.7" fill="#fff" />
      <circle cx="75.6" cy="50.8" r="1.7" fill="#fff" />
      <ellipse cx="35" cy="64" rx="7" ry="4.2" fill="#FF9EBB" opacity="0.65" />
      <ellipse cx="85" cy="64" rx="7" ry="4.2" fill="#FF9EBB" opacity="0.65" />
      <path
        d="M52 61c2.6 4.6 5.4 6.4 8 6.4s5.4-1.8 8-6.4"
        fill="none"
        stroke="#3D3363"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path d="M102 22l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2z" fill="#FF9EBB" />
      <circle cx="14" cy="30" r="3.4" fill="#8FD3FF" />
      <circle cx="108" cy="72" r="2.8" fill="#B8A6FF" />
    </svg>
  );
}
