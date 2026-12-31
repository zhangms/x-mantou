import { useState } from 'react';
import { Confetti } from '../components/Confetti';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { PageHero } from '../components/PageHero';
import { SpeakerButton } from '../components/SpeakerButton';
import { motionFor } from '../lib/motion';
import { buildRound, QUIZ_LENGTH, type QuizQuestion } from '../lib/quiz';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';

interface QuizPageProps {
  quizBest: number;
  onQuizComplete: (score: number) => void;
}

const RESULT_MESSAGES = [
  '没关系，多听多读，下一次一定会更棒！',
  '不错哦，继续加油！',
  '很棒！再努力一点点就满分啦！',
  '太厉害啦，你是拼音小达人！',
];

export function QuizPage({ quizBest, onQuizComplete }: QuizPageProps) {
  const [round, setRound] = useState<QuizQuestion[]>(() => buildRound());
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const question = round[index];
  const answered = picked !== null;
  const isCorrect = picked === question.answer;
  const lastQuestion = index + 1 >= round.length;

  function pick(option: string) {
    if (answered) return;
    setPicked(option);
    if (option === question.answer) {
      setCorrectCount((count) => count + 1);
      sfx.correct();
      setConfettiKey(Date.now());
    } else {
      sfx.wrong();
    }
    speak(question.blend.char);
  }

  function next() {
    if (lastQuestion) {
      setFinished(true);
      onQuizComplete(correctCount);
      sfx.correct();
      setConfettiKey(Date.now());
      speak(correctCount >= 7 ? '太棒了' : '继续加油');
      return;
    }
    sfx.tap();
    const nextQuestion = round[index + 1];
    setIndex(index + 1);
    setPicked(null);
    speak(nextQuestion.blend.word);
  }

  function restart() {
    sfx.pop();
    const nextRound = buildRound();
    setRound(nextRound);
    setIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setFinished(false);
    speak(nextRound[0].blend.word);
  }

  if (finished) {
    const stars = correctCount >= 9 ? 3 : correctCount >= 7 ? 2 : correctCount >= 5 ? 1 : 0;
    return (
      <section className="quiz-result" aria-labelledby="quiz-result-title">
        <h2 id="quiz-result-title" className="visually-hidden">
          练习完成
        </h2>
        <p className="result-stars">
          <span aria-hidden="true" className="result-star-row">
            {[0, 1, 2].map((starIndex) => (
              <span
                key={starIndex}
                className={`result-star${starIndex < stars ? ' is-earned' : ''}`}
              >
                <Icon name="star" />
              </span>
            ))}
          </span>
          <span className="visually-hidden">获得 {stars} 颗星，满分 3 颗星</span>
        </p>
        <Mascot className="result-mascot" />
        <p className="result-score">
          <span className="visually-hidden">答对了 </span>
          <strong>{correctCount}</strong> / {round.length}
          <span className="visually-hidden"> 题</span>
        </p>
        <p className="result-message">{RESULT_MESSAGES[stars]}</p>
        <p className="result-best">
          最好成绩：{Math.max(quizBest, correctCount)} / {QUIZ_LENGTH}
        </p>
        <button
          type="button"
          className="icon-action icon-action-primary icon-action-xl"
          aria-label="再玩一次"
          onClick={restart}
        >
          <Icon name="refresh" className="icon-glyph" />
          <span className="icon-caption" aria-hidden="true">
            再玩一次
          </span>
        </button>
        {confettiKey > 0 && (
          <Confetti key={confettiKey} onDone={() => setConfettiKey(0)} />
        )}
      </section>
    );
  }

  return (
    <section className="quiz-shell" aria-labelledby="quiz-title">
      <PageHero
        theme="grape"
        icon="trophy"
        title="练一练"
        subtitle="听一听，选出正确的拼音"
        art="quiz"
        titleId="quiz-title"
      />
      <div className="quiz-meta">
        <span className="quiz-dots" aria-hidden="true">
          {round.map((item, dotIndex) => (
            <span
              key={item.blend.id}
              className={`quiz-dot${dotIndex < index ? ' is-done' : dotIndex === index ? ' is-current' : ''}`}
            />
          ))}
        </span>
        <span className="visually-hidden">
          第 {index + 1} / {round.length} 题
        </span>
        <span className="quiz-best">
          <Icon name="trophy" />
          <span aria-hidden="true">
            {quizBest}/{QUIZ_LENGTH}
          </span>
          <span className="visually-hidden">最好成绩</span>
        </span>
      </div>

      <div className="quiz-card">
        <Mascot className="quiz-buddy" />
        {question.kind === 'tone' ? (
          <div className="quiz-visual">
            <span
              key={`${index}-${question.blend.id}`}
              className={`quiz-emoji motion motion-${motionFor(question.blend.emoji)} is-playing`}
              aria-hidden="true"
            >
              {question.blend.emoji}
            </span>
          </div>
        ) : (
          <div className="quiz-visual quiz-equation" aria-hidden="true">
            <span className="quiz-part">{question.kind === 'initial' ? '?' : question.blend.initial}</span>
            <span className="quiz-op">+</span>
            <span className="quiz-part">{question.kind === 'final' ? '?' : question.blend.final}</span>
            <span className="quiz-op">=</span>
            <span
              key={`${index}-${question.blend.id}`}
              className={`quiz-emoji motion motion-${motionFor(question.blend.emoji)} is-playing`}
            >
              {question.blend.emoji}
            </span>
          </div>
        )}
        <h3 className="visually-hidden">{question.prompt}</h3>

        <SpeakerButton
          className="icon-action icon-action-primary icon-action-xl"
          text={question.blend.word}
          label="听一听"
          caption="听一听"
        />

        <div className="quiz-options">
          {question.options.map((option) => {
            let state = '';
            if (answered) {
              if (option === question.answer) state = ' is-correct';
              else if (option === picked) state = ' is-wrong';
              else state = ' is-dim';
            }
            return (
              <button
                key={option}
                type="button"
                className={`quiz-option${state}`}
                disabled={answered}
                onClick={() => pick(option)}
              >
                {option}
              </button>
            );
          })}
        </div>

        <p
          className={`quiz-feedback${answered ? (isCorrect ? ' is-good' : ' is-bad') : ''}`}
          role="status"
          aria-live="polite"
        >
          {answered && (
            <>
              <span className="feedback-icon" aria-hidden="true">
                <Icon name={isCorrect ? 'check' : 'bulb'} />
              </span>
              <span className="visually-hidden">
                {isCorrect ? '答对了' : `答案是 ${question.answer}`}
              </span>
            </>
          )}
        </p>

        {answered && (
          <button
            type="button"
            className="icon-action icon-action-primary icon-action-xl"
            aria-label={lastQuestion ? '看看成绩' : '下一题'}
            onClick={next}
          >
            <Icon name={lastQuestion ? 'trophy' : 'arrowRight'} className="icon-glyph" />
            <span className="icon-caption" aria-hidden="true">
              {lastQuestion ? '看成绩' : '下一题'}
            </span>
          </button>
        )}
      </div>
      {confettiKey > 0 && (
        <Confetti key={confettiKey} onDone={() => setConfettiKey(0)} />
      )}
    </section>
  );
}
