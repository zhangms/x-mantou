import { useRef, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { Icon } from '../components/Icon';
import { PageHero } from '../components/PageHero';
import { SpeakerButton } from '../components/SpeakerButton';
import type { GroupTone, PinyinGroup, PinyinItem } from '../data/pinyin';
import { motionFor } from '../lib/motion';
import { sfx } from '../lib/sfx';
import { speak, speechSupported } from '../lib/speech';

interface LearnPageProps {
  groups: PinyinGroup[];
  learned: Set<string>;
  onToggleLearned: (id: string) => void;
}

interface Selection {
  item: PinyinItem;
  groupTitle: string;
  tone: GroupTone;
}

export function LearnPage({ groups, learned, onToggleLearned }: LearnPageProps) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [motionTick, setMotionTick] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openItem(item: PinyinItem, group: PinyinGroup) {
    setSelection({ item, groupTitle: group.title, tone: group.tone });
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    sfx.tap();
    speak(`${item.say}，${item.example.word}`);
  }

  function toggleSelectedLearned() {
    if (!selection) return;
    const willLearn = !learned.has(selection.item.id);
    onToggleLearned(selection.item.id);
    if (willLearn) {
      sfx.star();
      setConfettiKey(Date.now());
    } else {
      sfx.tap();
    }
  }

  function closeDialog() {
    dialogRef.current?.close();
    setSelection(null);
  }

  const isLearned = selection ? learned.has(selection.item.id) : false;

  return (
    <>
      <PageHero
        theme="sky"
        icon="book"
        title="认一认"
        subtitle="点卡片听读音 · 学会点亮小星星"
        art="learn"
      />
      {!speechSupported && (
        <p className="notice">当前浏览器不能朗读，可以看着拼音，跟爸爸妈妈一起读哦。</p>
      )}

      {groups.map((group) => (
        <section key={group.id} className={`group tone-${group.tone}`} aria-labelledby={`group-${group.id}`}>
          <div className="group-head">
            <h3 id={`group-${group.id}`} className="group-title">
              {group.title}
              <span className="group-count">{group.items.length} 个</span>
            </h3>
            <p className="group-hint">{group.hint}</p>
          </div>
          <ul className="card-grid" role="list">
            {group.items.map((item) => {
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
                      {item.example.emoji}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <dialog
        ref={dialogRef}
        className={`learn-dialog tone-${selection?.tone ?? 'blue'}`}
        aria-labelledby="learn-dialog-title"
        onClose={() => setSelection(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        {selection && (
          <div className="dialog-body">
            <button type="button" className="dialog-close" onClick={closeDialog} aria-label="关闭">
              <Icon name="close" />
            </button>
            <h2 id="learn-dialog-title" className="dialog-label">
              {selection.groupTitle}
            </h2>
            <p className="dialog-pinyin">{selection.item.pinyin}</p>
            <button
              type="button"
              className="dialog-picture"
              aria-label={`点一点，看${selection.item.example.word}动一动，听词语`}
              onClick={() => {
                setMotionTick((tick) => tick + 1);
                sfx.tap();
                speak(selection.item.example.word);
              }}
            >
              <span
                key={motionTick}
                className={`dialog-emoji motion motion-${motionFor(selection.item.example.emoji)} is-playing`}
                aria-hidden="true"
              >
                {selection.item.example.emoji}
              </span>
            </button>
            <p className="dialog-example">
              <strong>{selection.item.example.word}</strong>
              <span>{selection.item.example.pinyin}</span>
            </p>
            <div className="dialog-actions">
              <SpeakerButton
                className="icon-action icon-action-primary icon-action-xl"
                text={`${selection.item.say}，${selection.item.example.word}`}
                label={`听一听 ${selection.item.pinyin}，${selection.item.example.word}`}
                caption="听一听"
              />
              <button
                type="button"
                className="icon-action icon-action-xl icon-action-star"
                aria-pressed={isLearned}
                aria-label="我学会啦"
                onClick={toggleSelectedLearned}
              >
                <Icon name={isLearned ? 'star' : 'starOutline'} className="icon-glyph" />
                <span className="icon-caption" aria-hidden="true">
                  我学会啦
                </span>
              </button>
            </div>
            {confettiKey > 0 && (
              <Confetti contained key={confettiKey} onDone={() => setConfettiKey(0)} />
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
