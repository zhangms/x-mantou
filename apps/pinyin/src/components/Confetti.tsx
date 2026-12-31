import { useEffect, useMemo, type CSSProperties } from 'react';

const COLORS = ['#ff6b81', '#ffd45e', '#5cc8ff', '#3fd0b0', '#9b7bff', '#ff9f5a', '#ff8fc7'];

interface ConfettiProps {
  onDone?: () => void;
  contained?: boolean;
}

export function Confetti({ onDone, contained = false }: ConfettiProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 30 }, (_, index) => ({
        id: index,
        x: 6 + Math.random() * 88,
        dx: (Math.random() - 0.5) * 220,
        w: 8 + Math.random() * 8,
        h: 10 + Math.random() * 10,
        color: COLORS[index % COLORS.length],
        delay: Math.random() * 0.25,
        duration: 1.8 + Math.random() * 1.1,
        rotation: 360 + Math.random() * 720,
        round: Math.random() > 0.5,
      })),
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => onDone?.(), 3200);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div className={contained ? 'confetti is-contained' : 'confetti'} aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className={`confetti-piece${piece.round ? ' is-round' : ''}`}
          style={
            {
              '--x': `${piece.x}%`,
              '--dx': `${piece.dx}px`,
              '--w': `${piece.w}px`,
              '--h': `${piece.h}px`,
              '--c': piece.color,
              '--delay': `${piece.delay}s`,
              '--d': `${piece.duration}s`,
              '--rot': `${piece.rotation}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
