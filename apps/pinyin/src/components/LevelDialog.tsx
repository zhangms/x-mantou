import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { buildLevelOptions, LEVELS, type LevelDef } from '../lib/levels';
import { motionForWord } from '../lib/pictures';
import { sfx } from '../lib/sfx';
import { CARD_SPEAK_DELAY_MS, speak, stopSpeech } from '../lib/speech';
import { Confetti } from './Confetti';
import { Icon } from './Icon';
import { Illustration } from './Illustration';
import { Mascot } from './Mascot';
import { SpeakerButton } from './SpeakerButton';
import { TracingBoard } from './TracingBoard';

type Phase = 'learn' | 'play' | 'success' | 'trace';

interface LevelDialogProps {
  level: LevelDef;
  isCleared: boolean;
  nextUnlocked: boolean;
  allCleared: boolean;
  onClose: () => void;
  onComplete: (id: string) => void;
  onNext: (index: number) => void;
}

export function LevelDialog({
  level,
  isCleared,
  nextUnlocked,
  allCleared,
  onClose,
  onComplete,
  onNext,
}: LevelDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const gameRef = useRef<HTMLDivElement>(null);
  const autoTimerRef = useRef<number | null>(null);
  const replayTimerRef = useRef<number | null>(null);
  const learnIntroDoneRef = useRef(false);
  const [phase, setPhase] = useState<Phase>('learn');
  const [options] = useState(() => buildLevelOptions(level));
  const [wrongOption, setWrongOption] = useState<string | null>(null);
  const [wrongTick, setWrongTick] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [motionTick, setMotionTick] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);

  const { pinyin, say, example } = level.item;
  const nextLevel = LEVELS[level.index + 1];
  const canTrace = level.group.id === 'simple-finals' || level.group.id === 'initials';

  function clearTimers() {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      gameRef.current?.focus({ preventScroll: true });
    }
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    clearTimers();
    if (phase === 'play') {
      autoTimerRef.current = window.setTimeout(() => {
        autoTimerRef.current = null;
        speak(say, 0.85, pinyin);
      }, 320);
    } else if (phase === 'learn' && !learnIntroDoneRef.current) {
      autoTimerRef.current = window.setTimeout(() => {
        autoTimerRef.current = null;
        learnIntroDoneRef.current = true;
        speak(say, 0.85, pinyin);
      }, CARD_SPEAK_DELAY_MS);
    }
    return clearTimers;
  }, [phase, say, pinyin]);

  useEffect(
    () => () => {
      clearTimers();
      stopSpeech();
    },
    [],
  );

  function playPinyin() {
    clearTimers();
    sfx.tap();
    speak(say, 0.85, pinyin);
  }

  function playExample() {
    clearTimers();
    setMotionTick((tick) => tick + 1);
    sfx.tap();
    speak(example.word);
  }

  function startChallenge() {
    learnIntroDoneRef.current = true;
    clearTimers();
    sfx.pop();
    setWrongOption(null);
    setFeedback('');
    setPhase('play');
  }

  function choose(option: string) {
    if (phase !== 'play') return;
    clearTimers();
    if (option === pinyin) {
      sfx.star();
      setFeedback('答对了！');
      setConfettiKey(Date.now());
      onComplete(level.id);
      setPhase('success');
      return;
    }
    setWrongOption(option);
    setWrongTick((tick) => tick + 1);
    setFeedback('再听一听，再试一次');
    sfx.wrong();
    replayTimerRef.current = window.setTimeout(() => {
      replayTimerRef.current = null;
      speak(say, 0.85, pinyin);
    }, 750);
  }

  function close() {
    clearTimers();
    onClose();
  }

  function backToLearn() {
    learnIntroDoneRef.current = true;
    clearTimers();
    sfx.tap();
    setPhase('learn');
  }

  function dismiss() {
    if (phase === 'trace') backToLearn();
    else close();
  }

  const titleText =
    phase === 'play'
      ? '听一听，选出正确的拼音'
      : phase === 'success'
        ? '闯关成功！'
        : phase === 'trace'
          ? `写一写 · ${pinyin}`
          : `第 ${level.index + 1} 关，认识 ${pinyin}`;

  return (
    <dialog
      ref={dialogRef}
      className={`level-dialog tone-${level.group.tone}`}
      aria-labelledby="level-title"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) dismiss();
      }}
    >
      <div ref={gameRef} tabIndex={-1} className={`level-game level-phase-${phase}`}>
        <div className="level-top">
          <span className="level-chip">
            <span className="level-chip-dot" style={{ background: level.theme.color }} aria-hidden="true" />
            第 {level.index + 1} 关 · {level.group.title}
          </span>
          {isCleared && phase !== 'success' && (
            <span className="level-clear-badge">
              <Icon name="star" />
              已通关
            </span>
          )}
          <button
            type="button"
            className="dialog-close level-close"
            onClick={dismiss}
            aria-label={phase === 'trace' ? '返回' : '关闭'}
          >
            <Icon name="close" />
          </button>
        </div>

        {phase === 'learn' && (
          <>
            <h2 id="level-title" className="visually-hidden">
              {titleText}
            </h2>
            <div
              className="level-showcase"
              style={{ '--level-accent': level.theme.color } as CSSProperties}
            >
              <p className="level-pinyin">{pinyin}</p>
              <button
                type="button"
                className="dialog-picture level-picture"
                aria-label={`点一点，看${example.word}动一动，听词语`}
                onClick={playExample}
              >
                <span
                  key={motionTick}
                  className={`dialog-emoji level-emoji motion motion-${motionForWord(example.word)} is-playing`}
                  aria-hidden="true"
                >
                  <Illustration word={example.word} />
                </span>
                <span className="dialog-picture-badge" aria-hidden="true">
                  <Icon name="speaker" />
                </span>
              </button>
              <p className="dialog-example level-example">
                <strong>{example.word}</strong>
                <span>{example.pinyin}</span>
              </p>
            </div>

            <div className="level-learn-actions">
              <SpeakerButton
                className="icon-action icon-action-primary level-listen-button"
                text={say}
                label={`听一听 ${pinyin}`}
                caption="听一听"
                clipKey={pinyin}
                onPlay={clearTimers}
              />
              {canTrace && (
                <button
                  type="button"
                  className="icon-action icon-action-collect icon-action-write level-trace-button"
                  aria-label="写一写"
                  onClick={() => {
                    learnIntroDoneRef.current = true;
                    clearTimers();
                    sfx.tap();
                    setPhase('trace');
                  }}
                >
                  <Icon name="pencil" className="icon-glyph" />
                  <span className="icon-caption" aria-hidden="true">
                    写一写
                  </span>
                </button>
              )}
            </div>

            <button type="button" className="level-primary-button" onClick={startChallenge}>
              开始闯关
              <Icon name="arrowRight" />
            </button>
          </>
        )}

        {phase === 'play' && (
          <>
            <h2 id="level-title" className="level-question">
              听一听，选出正确的拼音
            </h2>
            <p className="level-question-sub">听清楚声音，再点一点下面的拼音宝宝。</p>
            <button
              type="button"
              className="level-listen-big"
              aria-label={`再听一次 ${pinyin}`}
              onClick={playPinyin}
            >
              <span className="level-listen-icon" aria-hidden="true">
                <Icon name="speaker" />
              </span>
              <span>听一听</span>
            </button>
            <div className="level-options" role="group" aria-label="选择拼音">
              {options.map((option) => (
                <button
                  key={`${option}-${wrongOption === option ? wrongTick : 0}`}
                  type="button"
                  className={`level-option pinyin-${option.length}${wrongOption === option ? ' is-wrong' : ''}`}
                  aria-label={option}
                  onClick={() => choose(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <p className={`level-feedback${wrongOption ? ' is-wrong' : ''}`} role="status" aria-live="polite">
              {feedback || '听一听，选一选'}
            </p>
            <div className="level-play-links">
              <button
                type="button"
                className="level-link"
                onClick={() => {
                  learnIntroDoneRef.current = true;
                  clearTimers();
                  setWrongOption(null);
                  setFeedback('');
                  setPhase('learn');
                }}
              >
                <Icon name="arrowLeft" />
                再看一遍
              </button>
            </div>
          </>
        )}

        {phase === 'success' && (
          <div className="level-success">
            {confettiKey > 0 && <Confetti contained key={confettiKey} onDone={() => setConfettiKey(0)} />}
            <h2 id="level-title" className="level-success-title">
              闯关成功！
            </h2>
            <div className="level-success-stars" aria-hidden="true">
              <span><Icon name="star" /></span>
              <span><Icon name="star" /></span>
              <span><Icon name="star" /></span>
            </div>
            <Mascot className="level-success-mascot" />
            <p className="level-success-word">
              <strong>{pinyin}</strong>
              <span>{example.word}</span>
            </p>
            {nextUnlocked && nextLevel ? (
              <p className="level-success-unlock">
                下一关 <strong>{nextLevel.item.pinyin}</strong> 解锁啦！
              </p>
            ) : allCleared ? (
              <p className="level-success-unlock">{LEVELS.length} 关全部通关，你是拼音小达人！</p>
            ) : (
              <p className="level-success-unlock">这个拼音你已经很熟啦！</p>
            )}
            <div className="level-success-actions">
              {nextUnlocked && nextLevel ? (
                <button
                  type="button"
                  className="level-primary-button"
                  onClick={() => {
                    clearTimers();
                    sfx.pop();
                    onNext(level.index + 1);
                  }}
                >
                  下一关
                  <Icon name="arrowRight" />
                </button>
              ) : null}
              <button type="button" className="level-secondary-button" onClick={close}>
                回到地图
              </button>
            </div>
          </div>
        )}

        {phase === 'trace' && (
          <>
            <h2 id="level-title" className="visually-hidden">
              {titleText}
            </h2>
            <TracingBoard pinyin={pinyin} onBack={backToLearn} />
          </>
        )}
      </div>
    </dialog>
  );
}
