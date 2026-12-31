import { Fragment, type RefObject } from 'react';
import { useI18n } from './i18n';
import type { MessageKey } from './i18n';
import styles from './StarSystemScene.module.css';
import type { BodyInfoEntry, BodyInfoValue } from './spec';
import type { MoonPhaseState } from './scene';

type BodyInfoPanelProps = {
  info: readonly BodyInfoEntry[] | null;
  title: string;
  parentNameKey: MessageKey | null;
  retrograde: boolean | null;
  phaseKeys: readonly MessageKey[] | undefined;
  moonPhase: MoonPhaseState | null;
  canEnterSelectedView: boolean;
  showCurrentControls: boolean;
  showLongitude: boolean;
  showAxis: boolean;
  subsystemView: boolean;
  enterViewLabel: string;
  backLabel: string;
  longitudeRef: RefObject<HTMLElement | null>;
  onEnterView: () => void;
  onExitSystem: () => void;
  onResetView: () => void;
  onNorthPole: () => void;
  onSouthPole: () => void;
  onToggleAxis: () => void;
};

export function BodyInfoPanel({
  info,
  title,
  parentNameKey,
  retrograde,
  phaseKeys,
  moonPhase,
  canEnterSelectedView,
  showCurrentControls,
  showLongitude,
  showAxis,
  subsystemView,
  enterViewLabel,
  backLabel,
  longitudeRef,
  onEnterView,
  onExitSystem,
  onResetView,
  onNorthPole,
  onSouthPole,
  onToggleAxis,
}: BodyInfoPanelProps) {
  const { locale, t } = useI18n();
  if (!info) return null;
  const formatNumber = (value: number, digits = 2) =>
    value.toLocaleString(locale, {
      maximumFractionDigits: digits,
    });
  const formatValue = (value: BodyInfoValue) => {
    switch (value.kind) {
      case 'key':
        return t(value.key);
      case 'text':
        return value.text;
      case 'number': {
        const formatted = formatNumber(value.value, value.digits);
        return value.unitKey
          ? t(value.unitKey, { value: formatted })
          : `${formatted}${value.suffix ?? ''}`;
      }
      case 'range': {
        const digits = value.digits ?? 2;
        const min = formatNumber(value.min, digits);
        const max = formatNumber(value.max, digits);
        return value.unitKey
          ? t(value.unitKey, { min, max })
          : `${min}–${max}`;
      }
    }
  };
  return (
    <aside className={styles.infoPanel}>
      <strong className={styles.title}>{title}</strong>
      <div className={styles.infoBody}>
        <dl className={styles.rows}>
          {parentNameKey && (
            <>
              <dt>{t('starSystem.moon.parent')}</dt>
              <dd>{t(parentNameKey)}</dd>
            </>
          )}
          {info.map((entry, index) => (
            <Fragment key={`${entry.key}-${index}`}>
              <dt>{t(entry.key)}</dt>
              <dd>{formatValue(entry.value)}</dd>
            </Fragment>
          ))}
          {retrograde !== null && (
            <>
              <dt>{t('starSystem.moon.direction')}</dt>
              <dd>
                {retrograde
                  ? t('starSystem.moon.retrograde')
                  : t('starSystem.moon.prograde')}
              </dd>
            </>
          )}
          {showLongitude && (
            <>
              <dt>{t('starSystem.info.longitude')}</dt>
              <dd ref={longitudeRef} className={styles.longitude}>
                —
              </dd>
            </>
          )}
          {phaseKeys && (
            <>
              <dt>{t('starSystem.info.moonPhase')}</dt>
              <dd>
                {moonPhase
                  ? `${t(phaseKeys[moonPhase.index])} ${moonPhase.percent}%`
                  : '—'}
              </dd>
            </>
          )}
        </dl>
      </div>
      <div className={styles.infoActions}>
        {canEnterSelectedView && (
          <button
            type="button"
            className={`${styles.moonView} ${styles.viewPrimary}`}
            onClick={onEnterView}
          >
            {enterViewLabel}
          </button>
        )}
        {subsystemView && (
          <button
            type="button"
            className={`${styles.moonView} ${styles.viewSecondary}`}
            onClick={onExitSystem}
          >
            {backLabel}
          </button>
        )}
        {showCurrentControls && (
          <button
            type="button"
            className={`${styles.moonView} ${
              showAxis ? styles.viewPrimary : styles.viewSecondary
            }`}
            onClick={onToggleAxis}
          >
            {t('starSystem.action.rotationAxis')}
          </button>
        )}
        {showCurrentControls && (
          <>
            <button
              type="button"
              className={`${styles.moonView} ${styles.viewSecondary}`}
              onClick={onNorthPole}
            >
              {t('starSystem.action.northPoleView')}
            </button>
            <button
              type="button"
              className={`${styles.moonView} ${styles.viewSecondary}`}
              onClick={onSouthPole}
            >
              {t('starSystem.action.southPoleView')}
            </button>
          </>
        )}
        {showCurrentControls && (
          <button
            type="button"
            className={`${styles.moonView} ${styles.viewSecondary}`}
            onClick={onResetView}
          >
            {t('starSystem.action.resetView')}
          </button>
        )}
      </div>
    </aside>
  );
}
