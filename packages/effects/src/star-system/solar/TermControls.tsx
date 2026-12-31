import {
  useRef,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { useI18n } from '../i18n';
import styles from '../StarSystemScene.module.css';
import { TERM_KEYS, polarPoint, termSector } from './terms';

type TermControlsProps = {
  displayTerm: number;
  simulating: boolean;
  simulationSpeed: number;
  solarLongitudeRef: RefObject<HTMLSpanElement | null>;
  onSelectTerm: (value: string) => void;
  onSimulate: () => void;
  onSpeed: () => void;
};

export function TermControls({
  displayTerm,
  simulating,
  simulationSpeed,
  solarLongitudeRef,
  onSelectTerm,
  onSimulate,
  onSpeed,
}: TermControlsProps) {
  const { t } = useI18n();
  const dialTermRef = useRef<string | null>(null);

  const selectFromPointer = (
    event: ReactPointerEvent<SVGSVGElement>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 72;
    const y = ((event.clientY - rect.top) / rect.height) * 72;
    let value: string;
    if (Math.hypot(x - 36, y - 36) < 11) {
      value = 'current';
    } else {
      const angle = (Math.atan2(y - 36, x - 36) * 180) / Math.PI;
      const longitude = (((-angle - 90) % 360) + 360) % 360;
      value = String(Math.floor(longitude / 15) % 24);
    }
    if (dialTermRef.current === value) return;
    dialTermRef.current = value;
    onSelectTerm(value);
  };

  const handlePointerDown = (
    event: ReactPointerEvent<SVGSVGElement>,
  ) => {
    if (!event.isPrimary) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    dialTermRef.current = null;
    selectFromPointer(event);
  };

  const handlePointerMove = (
    event: ReactPointerEvent<SVGSVGElement>,
  ) => {
    if (
      !event.isPrimary ||
      !event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      return;
    }
    selectFromPointer(event);
  };

  const handlePointerUp = (
    event: ReactPointerEvent<SVGSVGElement>,
  ) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dialTermRef.current = null;
  };

  return (
    <>
      <div className={styles.terms}>
        <svg
          className={styles.termsDial}
          viewBox="0 0 72 72"
          role="slider"
          tabIndex={0}
          aria-label={t('solar.terms.select')}
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={displayTerm}
          aria-valuetext={t(TERM_KEYS[displayTerm])}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              onSelectTerm('current');
              event.preventDefault();
              return;
            }
            let next = displayTerm;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              next = (displayTerm + 23) % 24;
            } else if (
              event.key === 'ArrowRight' ||
              event.key === 'ArrowDown'
            ) {
              next = (displayTerm + 1) % 24;
            } else {
              return;
            }
            event.preventDefault();
            onSelectTerm(String(next));
          }}
        >
          <circle
            cx="36"
            cy="36"
            r="28"
            fill="none"
            stroke="var(--g-edge)"
            strokeWidth="1"
          />
          <circle
            cx="36"
            cy="36"
            r="9"
            fill="none"
            stroke="var(--g-edge)"
            strokeWidth="1"
          />
          {TERM_KEYS.map((_key, index) => {
            const inner = polarPoint(24, index * 15);
            const outer = polarPoint(28, index * 15);
            return (
              <line
                key={index}
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="var(--muted)"
                strokeWidth="1"
                opacity="0.55"
              />
            );
          })}
          <path
            d={termSector(
              displayTerm * 15,
              displayTerm * 15 + 15,
              24,
              28,
            )}
            fill="currentColor"
            stroke="none"
            opacity="0.35"
          />
          <circle
            cx={polarPoint(26, displayTerm * 15 + 7.5).x}
            cy={polarPoint(26, displayTerm * 15 + 7.5).y}
            r="2.6"
            fill="currentColor"
          />
        </svg>
      </div>
      <div className={styles.termsInfo}>
        <div className={styles.termsText}>
          <span className={styles.termsInterval}>
            {t('solar.terms.interval', {
              from: t(TERM_KEYS[displayTerm]),
              to: t(TERM_KEYS[(displayTerm + 1) % 24]),
            })}
          </span>
          <span className={styles.termsLongitude}>
            {t('solar.terms.longitude')}{' '}
            <span ref={solarLongitudeRef}>—</span>
          </span>
          <div className={styles.termsActions}>
            <button
              type="button"
              className={styles.termsSimulate}
              aria-pressed={simulating}
              onClick={onSimulate}
            >
              <span className={styles.simulateIcon} aria-hidden="true" />
              {simulating
                ? t('solar.terms.stopSimulation')
                : t('solar.terms.startSimulation')}
            </button>
            <button
              type="button"
              className={styles.termsSpeed}
              aria-label={`${t('solar.terms.speed')}: ${simulationSpeed}×`}
              title={`${t('solar.terms.speed')}: ${simulationSpeed}×`}
              onClick={onSpeed}
            >
              {simulationSpeed}×
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
