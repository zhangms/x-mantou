import { Fragment, useEffect, useRef, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { Icon } from '../components/Icon';
import { Illustration } from '../components/Illustration';
import { PageHero } from '../components/PageHero';
import { SpeakerButton } from '../components/SpeakerButton';
import { ToneSection } from '../components/ToneSection';
import { TracingBoard } from '../components/TracingBoard';
import type { GroupTone, PinyinGroup, PinyinItem } from '../data/pinyin';
import { motionForWord } from '../lib/pictures';
import { sfx } from '../lib/sfx';
import { CARD_SPEAK_DELAY_MS, speak, speechSupported } from '../lib/speech';

const PREVIEW_LIMIT = 12;

interface LearnPageProps {
  groups: PinyinGroup[];
  learned: Set<string>;
  onToggleLearned: (id: string) => void;
  variant?: 'basic' | 'advanced';
}

interface Selection {
  item: PinyinItem;
  groupId: string;
  groupTitle: string;
  tone: GroupTone;
}

function initialOpenGroupIds(groups: PinyinGroup[], learned: Set<string>): Set<string> {
  const firstIncomplete = groups.find((group) => group.items.some((item) => !learned.has(item.id)));
  if (firstIncomplete) return new Set([firstIncomplete.id]);
  return new Set(groups.length > 0 ? [groups[groups.length - 1].id] : []);
}

export function LearnPage({ groups, learned, onToggleLearned, variant = 'basic' }: LearnPageProps) {
  const isAdvanced = variant === 'advanced';
  const showTones = !isAdvanced;
  const [selection, setSelection] = useState<Selection | null>(null);
  const [writing, setWriting] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [motionTick, setMotionTick] = useState(0);
  const [openGroups, setOpenGroups] = useState<Set<string>>(() =>
    initialOpenGroupIds(groups, learned),
  );
  const [expandedAll, setExpandedAll] = useState<Set<string>>(new Set());
  const [badgeToast, setBadgeToast] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollTargetRef = useRef<string | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  function clearPendingSpeak() {
    if (speakTimerRef.current === null) return;
    window.clearTimeout(speakTimerRef.current);
    speakTimerRef.current = null;
  }

  useEffect(() => {
    if (!badgeToast) return;
    const timer = window.setTimeout(() => setBadgeToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [badgeToast]);

  useEffect(() => {
    if (!selection || writing) return;
    clearPendingSpeak();
    speakTimerRef.current = window.setTimeout(() => {
      speakTimerRef.current = null;
      speak(selection.item.say, 0.85, selection.item.pinyin);
    }, CARD_SPEAK_DELAY_MS);
    return clearPendingSpeak;
  }, [selection, writing]);

  function toggleGroup(id: string) {
    setOpenGroups((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openItem(item: PinyinItem, group: PinyinGroup) {
    setSelection({ item, groupId: group.id, groupTitle: group.title, tone: group.tone });
    setWriting(false);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    sfx.tap();
  }

  function toggleSelectedLearned() {
    if (!selection) return;
    const targetItem = selection.item;
    const targetGroup = groups.find((group) => group.items.some((item) => item.id === targetItem.id));
    const willLearn = !learned.has(targetItem.id);
    onToggleLearned(targetItem.id);
    if (!willLearn) {
      sfx.tap();
      return;
    }
    const groupDone =
      !!targetGroup &&
      targetGroup.items.every((item) => item.id === targetItem.id || learned.has(item.id));
    const nextCount = learned.size + 1;
    if (groupDone || nextCount % 10 === 0) {
      sfx.star();
      setConfettiKey(Date.now());
      if (groupDone && targetGroup) {
        setBadgeToast(`${targetGroup.title}全部学会啦！`);
        if (showTones && groups.indexOf(targetGroup) === 0) {
          scrollTargetRef.current = 'tone';
        } else {
          const nextGroup = groups
            .slice(groups.indexOf(targetGroup) + 1)
            .find((group) => group.items.some((item) => !learned.has(item.id) && item.id !== targetItem.id));
          if (nextGroup) {
            setOpenGroups((previous) => new Set(previous).add(nextGroup.id));
            scrollTargetRef.current = nextGroup.id;
          }
        }
      }
    } else {
      sfx.collect();
    }
  }

  function closeDialog() {
    clearPendingSpeak();
    dialogRef.current?.close();
  }

  function handleDialogClosed() {
    clearPendingSpeak();
    setSelection(null);
    setWriting(false);
    const target = scrollTargetRef.current;
    scrollTargetRef.current = null;
    if (!target) return;
    window.setTimeout(() => {
      const group = document.getElementById(`group-panel-${target}`)?.closest('.group');
      if (!group) return;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      group.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, 60);
  }

  const isLearned = selection ? learned.has(selection.item.id) : false;
  const canTrace =
    !!selection && (selection.groupId === 'simple-finals' || selection.groupId === 'initials');

  return (
    <>
      <PageHero
        theme={isAdvanced ? 'mint' : 'sky'}
        icon={isAdvanced ? 'cards' : 'book'}
        title={isAdvanced ? '进阶认读' : '认一认'}
        art="learn"
      />
      {!speechSupported && (
        <p className="notice">当前浏览器不能朗读，可以看着拼音，跟爸爸妈妈一起读哦。</p>
      )}

      {groups.map((group, groupIndex) => {
        const isOpen = openGroups.has(group.id);
        const showAll = expandedAll.has(group.id) || group.items.length <= PREVIEW_LIMIT;
        const visibleItems = showAll ? group.items : group.items.slice(0, PREVIEW_LIMIT);
        return (
          <Fragment key={group.id}>
          <section
            className={`group tone-${group.tone}${isOpen ? ' is-open' : ''}`}
            aria-labelledby={`group-${group.id}`}
          >
            <div className="group-head">
              <h3 id={`group-${group.id}`} className="group-title">
                <span className="group-title-text">{group.title}</span>
              </h3>
              <span className="group-peek" aria-hidden="true">
                <span className="group-peek-pic">
                  <Illustration word={group.items[0].example.word} />
                </span>
                <span className="group-peek-letters">
                  {group.items.slice(0, 8).map((item) => (
                    <span key={item.id} className="peek-letter">
                      {item.pinyin}
                    </span>
                  ))}
                </span>
              </span>
              <button
                type="button"
                className="group-toggle"
                aria-expanded={isOpen}
                aria-controls={`group-panel-${group.id}`}
                aria-label={`${isOpen ? '收起' : '展开'}${group.title}`}
                onClick={() => toggleGroup(group.id)}
              >
                <Icon name="chevronDown" className="group-chevron" />
              </button>
            </div>
            <div
              id={`group-panel-${group.id}`}
              className={`group-collapse${isOpen ? ' is-open' : ''}`}
              inert={!isOpen}
            >
              <div className="group-collapse-inner">
                <div className="group-body">
                  <p className="group-hint">{group.hint}</p>
                  <ul className="card-grid" role="list">
                  {visibleItems.map((item) => {
                    const done = learned.has(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="pinyin-card"
                          aria-label={`${item.pinyin}，${group.title}，${item.example.word}${done ? '，已学会' : ''}`}
                          onClick={() => openItem(item, group)}
                        >
                          {done && (
                            <span className="learned-star" aria-hidden="true">
                              <Icon name="star" />
                            </span>
                          )}
                          <span className="pinyin-text">{item.pinyin}</span>
                          <span className="card-emoji" aria-hidden="true">
                            <Illustration word={item.example.word} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                  {!showAll && (
                    <button
                      type="button"
                      className="show-more"
                      onClick={() => setExpandedAll((previous) => new Set(previous).add(group.id))}
                    >
                      展开全部 {group.items.length} 个
                      <Icon name="chevronDown" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
          {showTones && groupIndex === 0 && <ToneSection />}
          </Fragment>
        );
      })}

      <dialog
        ref={dialogRef}
        className={`learn-dialog tone-${selection?.tone ?? 'blue'}`}
        aria-labelledby="learn-dialog-title"
        onClose={handleDialogClosed}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        {selection && (
          <div className={`dialog-body${writing ? ' is-writing' : ''}`}>
            <button type="button" className="dialog-close" onClick={closeDialog} aria-label="关闭">
              <Icon name="close" />
            </button>
            {writing ? (
              <>
                <h2 id="learn-dialog-title" className="dialog-label">
                  写一写 · {selection.groupTitle}
                </h2>
                <TracingBoard
                  pinyin={selection.item.pinyin}
                  onBack={() => {
                    sfx.tap();
                    setWriting(false);
                  }}
                />
              </>
            ) : (
              <>
                <h2 id="learn-dialog-title" className="dialog-label">
                  {selection.groupTitle}
                </h2>
                <p className="dialog-pinyin">{selection.item.pinyin}</p>
                <button
                  type="button"
                  className="dialog-picture"
                  aria-label={`点一点，看${selection.item.example.word}动一动，听词语`}
                  onClick={() => {
                    clearPendingSpeak();
                    setMotionTick((tick) => tick + 1);
                    sfx.tap();
                    speak(selection.item.example.word);
                  }}
                >
                  <span
                    key={motionTick}
                    className={`dialog-emoji motion motion-${motionForWord(selection.item.example.word)} is-playing`}
                    aria-hidden="true"
                  >
                    <Illustration word={selection.item.example.word} />
                  </span>
                  <span className="dialog-picture-badge" aria-hidden="true">
                    <Icon name="speaker" />
                  </span>
                </button>
                <p className="dialog-example">
                  <strong>{selection.item.example.word}</strong>
                  <span>{selection.item.example.pinyin}</span>
                </p>
                <div className="dialog-actions">
                  <SpeakerButton
                    className="icon-action icon-action-primary icon-action-xl"
                    text={selection.item.say}
                    label={`听一听 ${selection.item.pinyin}`}
                    caption="听一听"
                    clipKey={selection.item.pinyin}
                    onPlay={clearPendingSpeak}
                  />
                </div>
                <div className="dialog-secondary">
                  <button
                    type="button"
                    className="icon-action icon-action-collect icon-action-star"
                    aria-pressed={isLearned}
                    aria-label="我学会啦"
                    onClick={toggleSelectedLearned}
                  >
                    <Icon name={isLearned ? 'star' : 'starOutline'} className="icon-glyph" />
                    <span className="icon-caption" aria-hidden="true">
                      我学会啦
                    </span>
                  </button>
                  {canTrace && (
                    <button
                      type="button"
                      className="icon-action icon-action-collect icon-action-write"
                      aria-label="写一写"
                      onClick={() => {
                        sfx.tap();
                        setWriting(true);
                      }}
                    >
                      <Icon name="pencil" className="icon-glyph" />
                      <span className="icon-caption" aria-hidden="true">
                        写一写
                      </span>
                    </button>
                  )}
                </div>
                {confettiKey > 0 && (
                  <Confetti contained key={confettiKey} onDone={() => setConfettiKey(0)} />
                )}
              </>
            )}
          </div>
        )}
      </dialog>

      {badgeToast && (
        <div className="badge-toast" role="status" aria-live="polite">
          <span aria-hidden="true">🎉</span> {badgeToast}
        </div>
      )}
    </>
  );
}
