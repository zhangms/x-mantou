import { useEffect, useState } from 'react';
import { BASIC_CONCEPTS } from '../basicsConcepts';
import { BASICS_QUIZ } from '../basicsQuiz';

type BasicsQuizPageProps = {
  onSelectConcept: (conceptId: string) => void;
};

const BEST_SCORE_KEY = 'models.basics.quiz.best.v1';

export function BasicsQuizPage({ onSelectConcept }: BasicsQuizPageProps) {
  const [index, setIndex] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const value = Number(window.localStorage.getItem(BEST_SCORE_KEY));
      return Number.isFinite(value) ? value : 0;
    } catch {
      return 0;
    }
  });
  const [answers, setAnswers] = useState<Array<number | null>>(() =>
    BASICS_QUIZ.map(() => null),
  );
  const question = BASICS_QUIZ[index];
  const selected = answers[index];
  const concept = BASIC_CONCEPTS.find((item) => item.slug === question.concept);
  const answeredCount = answers.filter((value) => value !== null).length;
  const correctCount = answers.filter(
    (value, position) => value !== null && value === BASICS_QUIZ[position].answer,
  ).length;
  const finished = answeredCount === BASICS_QUIZ.length;
  const wrongQuestions = BASICS_QUIZ.filter(
    (item, position) => answers[position] !== null && answers[position] !== item.answer,
  );

  useEffect(() => {
    if (finished && correctCount > bestScore) {
      setBestScore(correctCount);
      try {
        window.localStorage.setItem(BEST_SCORE_KEY, String(correctCount));
      } catch {
        return;
      }
    }
  }, [finished, correctCount, bestScore]);

  const choose = (option: number) => {
    if (selected !== null) {
      return;
    }
    const next = [...answers];
    next[index] = option;
    setAnswers(next);
  };

  const restart = () => {
    setAnswers(BASICS_QUIZ.map(() => null));
    setIndex(0);
  };

  return (
    <article className="model-page basics-page">
      <header className="hero">
        <span className="eyebrow">基础概念 · 小测 Quiz</span>
        <h1>
          学完就测
          <span>Quick Self-Check</span>
        </h1>
        <p className="lead">
          {BASICS_QUIZ.length} 道核心概念题，选完立刻看解析，答错的题可以直接点回对应概念页复习。
        </p>
      </header>

      <section className="quiz-panel" aria-label="基础概念小测">
        <div className="quiz-progress-head">
          <span>
            第 {index + 1} / {BASICS_QUIZ.length} 题
          </span>
          <strong>
            已答 {answeredCount} · 正确 {correctCount} · 最佳 {bestScore}/{BASICS_QUIZ.length}
          </strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${(answeredCount / BASICS_QUIZ.length) * 100}%` }}
          />
        </div>

        <div className="quiz-question-head">
          <h2>{question.question}</h2>
          {concept && (
            <button
              type="button"
              className="filter-toggle"
              onClick={() => onSelectConcept(question.concept)}
            >
              复习：{concept.title} →
            </button>
          )}
        </div>

        <div className="quiz-options">
          {question.options.map((option, optionIndex) => {
            const isCorrect = optionIndex === question.answer;
            const isSelected = selected === optionIndex;
            let className = 'quiz-option';
            if (selected !== null) {
              if (isCorrect) {
                className = 'quiz-option quiz-option-correct';
              } else if (isSelected) {
                className = 'quiz-option quiz-option-wrong';
              }
            }
            return (
              <button
                type="button"
                className={className}
                key={option}
                onClick={() => choose(optionIndex)}
                disabled={selected !== null}
              >
                <span>{String.fromCharCode(65 + optionIndex)}</span>
                {option}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div
            className={
              selected === question.answer
                ? 'quiz-explanation quiz-explanation-correct'
                : 'quiz-explanation quiz-explanation-wrong'
            }
          >
            <strong>{selected === question.answer ? '回答正确' : '再想想'}</strong>
            <p>{question.explanation}</p>
          </div>
        )}

        <div className="quiz-nav">
          <button
            type="button"
            className="secondary"
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            disabled={index === 0}
          >
            ← 上一题
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => setIndex((value) => Math.min(BASICS_QUIZ.length - 1, value + 1))}
            disabled={index === BASICS_QUIZ.length - 1 || selected === null}
          >
            下一题 →
          </button>
        </div>

        {finished && (
          <div className="quiz-result">
            <strong>
              完成！得分 {correctCount} / {BASICS_QUIZ.length} · 历史最佳 {bestScore}/{BASICS_QUIZ.length}
            </strong>
            <p>
              {correctCount === BASICS_QUIZ.length
                ? '全部答对，可以继续探索进阶概念了。'
                : '答错的题可以点下面的概念链接回到对应概念页复习。'}
            </p>
            {wrongQuestions.length > 0 && (
              <div className="quiz-wrong-list">
                {wrongQuestions.map((item) => {
                  const itemConcept = BASIC_CONCEPTS.find(
                    (entry) => entry.slug === item.concept,
                  );
                  return (
                    <button
                      type="button"
                      className="filter-toggle"
                      key={item.id}
                      onClick={() => onSelectConcept(item.concept)}
                    >
                      复习：{itemConcept?.title ?? item.concept} →
                    </button>
                  );
                })}
              </div>
            )}
            <button type="button" className="secondary" onClick={restart}>
              再做一次
            </button>
          </div>
        )}
      </section>
    </article>
  );
}
