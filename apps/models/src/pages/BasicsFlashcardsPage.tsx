import { useState } from 'react';
import { BASIC_CONCEPTS, BASIC_CONCEPT_ORDER } from '../basicsConcepts';
import { BASIC_GUIDES } from '../basicsGuides';
import { readMasteredConcepts, writeMasteredConcepts } from '../basicsProgress';

const CORE_SLUGS = BASIC_CONCEPT_ORDER.filter(
  (slug) => BASIC_GUIDES[slug]?.level === 'core',
);

type BasicsFlashcardsPageProps = {
  onSelectConcept: (conceptId: string) => void;
};

export function BasicsFlashcardsPage({ onSelectConcept }: BasicsFlashcardsPageProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [mastered, setMastered] = useState<Set<string>>(() => readMasteredConcepts());
  const finished = index >= CORE_SLUGS.length;
  const slug = finished ? '' : CORE_SLUGS[index];
  const concept = BASIC_CONCEPTS.find((item) => item.slug === slug);
  const guide = BASIC_GUIDES[slug];

  const advance = () => {
    setRevealed(false);
    setIndex((value) => value + 1);
  };

  const markMastered = () => {
    if (!slug) {
      return;
    }
    const next = new Set(mastered);
    next.add(slug);
    setMastered(next);
    writeMasteredConcepts(next);
    advance();
  };

  const restart = () => {
    setIndex(0);
    setRevealed(false);
  };

  const masteredCount = CORE_SLUGS.filter((item) => mastered.has(item)).length;

  return (
    <article className="model-page basics-page">
      <header className="hero">
        <span className="eyebrow">基础概念 · 闪卡复习 Flashcards</span>
        <h1>
          翻卡记概念
          <span>Core Concept Flashcards</span>
        </h1>
        <p className="lead">
          一张卡回忆一个核心概念：先看标题想它的含义与用处，再翻面核对一句话记忆和新手易错。
        </p>
      </header>

      <section className="flashcard-panel" aria-label="核心概念闪卡">
        <div className="quiz-progress-head">
          <span>
            {finished ? '本轮完成' : `第 ${index + 1} / ${CORE_SLUGS.length} 张`}
          </span>
          <strong>
            已掌握 {masteredCount} / {CORE_SLUGS.length}
          </strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${(Math.min(index, CORE_SLUGS.length) / CORE_SLUGS.length) * 100}%` }}
          />
        </div>

        {finished || !concept || !guide ? (
          <div className="flashcard-finished">
            <strong>本轮核心概念闪卡完成</strong>
            <p>
              已掌握 {masteredCount} / {CORE_SLUGS.length} 个核心概念，可以回到学习路线查看进度或进入基础小测检验。
            </p>
            <button type="button" className="secondary" onClick={restart}>
              重新复习
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className={revealed ? 'flashcard-card flashcard-card-revealed' : 'flashcard-card'}
              onClick={() => setRevealed((value) => !value)}
              aria-expanded={revealed}
            >
              <span className="eyebrow">
                {guide.level === 'core' ? '核心必学 Core' : '进阶 Advanced'}
              </span>
              <strong className="flashcard-title">{concept.title}</strong>
              <span className="category-card-english">{concept.english}</span>
              {!revealed ? (
                <p className="flashcard-prompt">
                  先自己想：它是什么？有什么用？最容易错在哪？点击卡片查看答案。
                </p>
              ) : (
                <div className="flashcard-answer">
                  <div>
                    <span className="brief-label">一句话记住 Memory</span>
                    <p>{guide.memory}</p>
                  </div>
                  <div>
                    <span className="brief-label">新手易错 Pitfall</span>
                    <p>{guide.pitfall}</p>
                  </div>
                  <div>
                    <span className="brief-label">有什么用 Usage</span>
                    <p>{concept.tagline}</p>
                  </div>
                </div>
              )}
            </button>

            <div className="flashcard-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => onSelectConcept(concept.slug)}
              >
                查看概念页 →
              </button>
              <button type="button" className="secondary" onClick={() => setRevealed((value) => !value)}>
                {revealed ? '收起答案' : '翻面查看'}
              </button>
              <button
                type="button"
                className="secondary flashcard-forgot"
                onClick={advance}
              >
                还没记住，下一张
              </button>
              <button type="button" className="primary flashcard-mastered" onClick={markMastered}>
                已掌握 ✓ 下一张
              </button>
            </div>
          </>
        )}
      </section>
    </article>
  );
}
