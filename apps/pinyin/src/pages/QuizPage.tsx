import { useEffect, useRef, useState } from 'react';
import { Buddy } from '../components/Buddy';
import { Confetti } from '../components/Confetti';
import { Icon } from '../components/Icon';
import { Illustration } from '../components/Illustration';
import { Mascot } from '../components/Mascot';
import { PageHero } from '../components/PageHero';
import { SpeakerButton } from '../components/SpeakerButton';
import { motionForWord } from '../lib/pictures';
import { buildRound, QUIZ_LENGTH, type QuizQuestion } from '../lib/quiz';
import { addReview, loadReview, removeReview } from '../lib/review';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';

interface QuizPageProps {
  quizBest: number;
  recentScores: number[];
  onQuizComplete: (score: number, total: number) => void;
}

const RESULT_MESSAGES = [
  '没关系，多听多读，下一次一定会更棒！',
  '不错哦，继续加油！',
  '很棒！再努力一点点就满分啦！',
  '太厉害啦，你是拼音小达人！',
];

const EASY_ACCURACY = 0.65;

function isEasyRound(scores: number[]): boolean {
  if (scores.length === 0) return false;
  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  return average / QUIZ_LENGTH < EASY_ACCURACY;
}

function makeRound(scores: number[]): QuizQuestion[] {
  return buildRound({ reviewIds: loadReview(), easy: isEasyRound(scores) });
}

export function QuizPage({ quizBest, recentScores, onQuizComplete }: QuizPageProps) {
  const [round, setRound] = useState<QuizQuestion[]>(() => makeRound(recentScores));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const autoReadRef = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollOnChangeRef = useRef(false);

  useEffect(() => {
    if (autoReadRef.current) return;
    autoReadRef.current = true;
    speak(round[0].blend.word);
    // Auto-read the first question once on entry; next() reads later questions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const question = round[index];
  const answered = picked !== null;
  const isCorrect = picked === question.answer;
  const lastQuestion = index + 1 >= round.length;
  const hasReview = round.some((item) => item.fromReview);

  function pick(optionId: string) {
    if (answered) return;
    setPicked(optionId);
    if (optionId === question.answer) {
      const nextStreak = streak + 1;
      setCorrectCount((count) => count + 1);
      setStreak(nextStreak);
      if (nextStreak % 3 === 0) {
        sfx.star();
        setConfettiKey(Date.now());
      } else {
        sfx.correct();
      }
      if (question.fromReview) removeReview(question.blend.id);
    } else {
      setStreak(0);
      sfx.wrong();
      addReview(question.blend.id);
    }
    speak(question.blend.word);
  }

  function next() {
    if (lastQuestion) {
      const earnedStars = correctCount >= 9 ? 3 : correctCount >= 7 ? 2 : correctCount >= 5 ? 1 : 0;
      setFinished(true);
      onQuizComplete(correctCount, round.length);
      if (earnedStars >= 2) {
        sfx.star();
        setConfettiKey(Date.now());
      } else {
        sfx.correct();
      }
      speak(correctCount >= 7 ? '太棒了' : '继续加油');
      return;
    }
    sfx.tap();
    const nextQuestion = round[index + 1];
    scrollOnChangeRef.current = true;
    setIndex(index + 1);
    setPicked(null);
    speak(nextQuestion.blend.word);
  }

  function restart() {
    sfx.pop();
    const nextRound = makeRound(recentScores);
    scrollOnChangeRef.current = true;
    setRound(nextRound);
    setIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setStreak(0);
    setFinished(false);
    speak(nextRound[0].blend.word);
  }

  useEffect(() => {
    if (finished) {
      scrollOnChangeRef.current = false;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    if (!scrollOnChangeRef.current) return;
    scrollOnChangeRef.current = false;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    cardRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, [finished, index]);

  if (finished) {
    const stars = correctCount >= 9 ? 3 : correctCount >= 7 ? 2 : correctCount >= 5 ? 1 : 0;
    const reviewLeft = loadReview().length;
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
        <Buddy className="result-mascot" />
        <p className="result-score">
          <span className="visually-hidden">答对了 </span>
          <strong>{correctCount}</strong> / {round.length}
          <span className="visually-hidden"> 题</span>
        </p>
        <p className="result-message">{RESULT_MESSAGES[stars]}</p>
        <p className="result-best">
          最好成绩：{Math.max(quizBest, correctCount)} / {QUIZ_LENGTH}
        </p>
        {reviewLeft > 0 && (
          <p className="result-review">
            <Icon name="refresh" />
            <span>还有 {reviewLeft} 个拼音在待复习，下次会优先出现</span>
          </p>
        )}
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
        {hasReview && (
          <span className="quiz-review-chip" aria-label="这一轮包含待复习的拼音">
            <Icon name="refresh" />
            <span aria-hidden="true">复习</span>
          </span>
        )}
        {streak >= 2 && (
          <span className="quiz-streak" aria-label={`连续答对 ${streak} 题`}>
            <span aria-hidden="true">🔥 {streak}</span>
          </span>
        )}
        <span className="quiz-best">
          <Icon name="trophy" />
          <span aria-hidden="true">
            {quizBest}/{QUIZ_LENGTH}
          </span>
          <span className="visually-hidden">最好成绩</span>
        </span>
      </div>

      <div className="quiz-card" ref={cardRef}>
        <Mascot className="quiz-buddy" />
        {question.kind === 'listen-picture' ? (
          <div className="quiz-visual">
            <span
              key={`${index}-listen`}
              className="quiz-listen-mark motion motion-wiggle is-playing"
              aria-hidden="true"
            >
              <Illustration word="耳朵" />
            </span>
          </div>
        ) : question.kind === 'picture-pinyin' ? (
          <div className="quiz-visual">
            <span
              key={`${index}-${question.blend.id}`}
              className={`quiz-emoji motion motion-${motionForWord(question.blend.word)} is-playing`}
              aria-hidden="true"
            >
              <Illustration word={question.blend.word} />
            </span>
          </div>
        ) : (
          <div className="quiz-visual quiz-equation" aria-hidden="true">
            <span className="quiz-part">
              {question.kind === 'fill-initial' ? '?' : question.blend.initial}
            </span>
            <span className="quiz-op">+</span>
            <span className="quiz-part">
              {question.kind === 'fill-final' ? '?' : question.blend.final}
            </span>
            <span className="quiz-op">=</span>
            <span
              key={`${index}-${question.blend.id}`}
              className={`quiz-emoji motion motion-${motionForWord(question.blend.word)} is-playing`}
            >
              <Illustration word={question.blend.word} />
            </span>
          </div>
        )}
        <h3 className="visually-hidden" aria-live="polite" aria-atomic="true">
          {question.prompt}
        </h3>

        <SpeakerButton
          className="icon-action icon-action-primary icon-action-xl"
          text={question.blend.word}
          label="听一听"
          caption="听一听"
        />

        <div
          className={`quiz-options${question.options.length === 3 ? ' is-three' : ''}`}
        >
          {question.options.map((option) => {
            let state = '';
            if (answered) {
              if (option.id === question.answer) state = ' is-correct';
              else if (option.id === picked) state = ' is-wrong';
              else state = ' is-dim';
            }
            const picture = question.kind === 'listen-picture';
            return (
              <button
                key={option.id}
                type="button"
                className={`quiz-option${picture ? ' is-picture' : ''}${state}`}
                disabled={answered}
                aria-label={picture ? option.label : undefined}
                onClick={() => pick(option.id)}
              >
                {picture ? (
                  <>
                    <span className="quiz-option-pic" aria-hidden="true">
                      <Illustration word={option.word ?? option.label} />
                    </span>
                    <span className="quiz-option-word" aria-hidden="true">
                      {option.label}
                    </span>
                  </>
                ) : (
                  option.label
                )}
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
