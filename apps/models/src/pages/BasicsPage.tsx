import { useState, type ComponentType } from 'react';
import { BASIC_CONCEPTS, BASIC_CONCEPT_ORDER } from '../basicsConcepts';
import { BASIC_GUIDES } from '../basicsGuides';
import { readMasteredConcepts, writeMasteredConcepts } from '../basicsProgress';
import { BASIC_EXAMPLES } from '../lifeExamples';
import { LifeExample } from '../components/LifeExample';
import { MODEL_CATALOG } from '../modelCatalog';
import { BasicsFlow } from '../components/BasicsFlow';
import { DATA_CARD_COMPONENTS } from './basics/dataCards';
import { LINEAR_ALGEBRA_COMPONENTS } from './basics/linearAlgebraCards';
import { CALCULUS_COMPONENTS } from './basics/calculusCards';
import { PROBABILITY_COMPONENTS } from './basics/probabilityCards';
import { LAYER_COMPONENTS } from './basics/layerCards';
import { TRANSFORMER_COMPONENTS } from './basics/transformerCards';
import { TRAINING_COMPONENTS } from './basics/trainingCards';
import { EVALUATION_COMPONENTS } from './basics/evaluationCards';
import { RL_COMPONENTS } from './basics/rlCards';
import { ShapesCard } from './basics/shapesCard';



































































































































































































const CONCEPT_COMPONENTS: Record<string, ComponentType> = {
  ...DATA_CARD_COMPONENTS,
  ...LINEAR_ALGEBRA_COMPONENTS,
  ...CALCULUS_COMPONENTS,
  ...PROBABILITY_COMPONENTS,
  ...LAYER_COMPONENTS,
  ...TRANSFORMER_COMPONENTS,
  ...TRAINING_COMPONENTS,
  ...EVALUATION_COMPONENTS,
  ...RL_COMPONENTS,
};

export function BasicsPage({
  conceptId,
  onSelectConcept,
  onSelectModel,
}: {
  conceptId: string;
  onSelectConcept: (conceptId: string) => void;
  onSelectModel: (page: number) => void;
}) {
  const openModel = (slug: string) => {
    const page = MODEL_CATALOG.findIndex((model) => model.slug === slug);
    if (page >= 0) {
      onSelectModel(page + 1);
    }
  };
  const [mastered, setMastered] = useState<Set<string>>(() => readMasteredConcepts());
  const [showAnswer, setShowAnswer] = useState(false);
  const concept =
    BASIC_CONCEPTS.find((item) => item.slug === conceptId) ?? BASIC_CONCEPTS[0];
  const isMastered = mastered.has(concept.slug);
  const toggleMastered = () => {
    const next = new Set(mastered);
    if (next.has(concept.slug)) {
      next.delete(concept.slug);
    } else {
      next.add(concept.slug);
    }
    setMastered(next);
    writeMasteredConcepts(next);
  };
  const guide = BASIC_GUIDES[concept.slug] ?? {
    level: 'core' as const,
    memory: concept.tagline,
    pitfall: '注意不要把概念和相似术语混淆。',
    selfCheck: '能用自己的话复述这个概念的作用吗？',
  };
  const ConceptComponent = CONCEPT_COMPONENTS[concept.slug] ?? ShapesCard;
  const example = BASIC_EXAMPLES[concept.slug];
  const index = BASIC_CONCEPT_ORDER.indexOf(concept.slug);
  const previous =
    index > 0
      ? BASIC_CONCEPTS.find((item) => item.slug === BASIC_CONCEPT_ORDER[index - 1])
      : undefined;
  const next =
    index >= 0 && index < BASIC_CONCEPT_ORDER.length - 1
      ? BASIC_CONCEPTS.find((item) => item.slug === BASIC_CONCEPT_ORDER[index + 1])
      : undefined;
  return (
    <article className="model-page basics-page">
      <header className="hero">
        <span className="eyebrow">
          基础概念 · {String(index + 1).padStart(2, '0')} / {BASIC_CONCEPT_ORDER.length}
        </span>
        <h1>
          {concept.title}
          <span>{concept.english}</span>
        </h1>
        {example && <LifeExample text={example} />}
        <p className="lead">{concept.tagline}</p>
      </header>

      <div className="basics-level-row">
        <span className={`level-pill level-pill-${guide.level}`}>
          {guide.level === 'core' ? '核心必学 Core' : '进阶 Advanced'}
        </span>
        <span>先记住一句话，再操作图示，最后用自测题检查自己是否真的理解。</span>
        <button
          type="button"
          className={isMastered ? 'mastered-toggle mastered-toggle-done' : 'mastered-toggle'}
          aria-pressed={isMastered}
          onClick={toggleMastered}
        >
          {isMastered ? '已掌握 ✓' : '标记已掌握'}
        </button>
      </div>

      <BasicsFlow activeConceptId={concept.slug} onSelectConcept={onSelectConcept} />

      <section className="basics-quick-guide" aria-label="初学者速记">
        <article className="guide-card">
          <span className="brief-label">一句话记住 Memory</span>
          <p>{guide.memory}</p>
        </article>
        <article className="guide-card guide-card-pitfall">
          <span className="brief-label">新手易错 Pitfall</span>
          <p>{guide.pitfall}</p>
        </article>
        <article className="guide-card guide-card-check">
          <span className="brief-label">学完自测 Self Check</span>
          <p>{guide.selfCheck}</p>
          <button
            type="button"
            className="guide-reveal"
            aria-expanded={showAnswer}
            onClick={() => setShowAnswer((value) => !value)}
          >
            {showAnswer ? '收起参考' : '查看参考'}
          </button>
          {showAnswer && <p className="guide-answer">{concept.why}</p>}
        </article>
      </section>

      <section className="concept-brief" aria-label="概念的作用与意义">
        <div className="concept-brief-card">
          <span className="brief-label">有什么用 Usage</span>
          <div className="brief-uses">
            {concept.uses.map((use) => {
              const model = use.model
                ? MODEL_CATALOG.find((item) => item.slug === use.model)
                : undefined;
              return (
                <button
                  type="button"
                  className="brief-use"
                  key={use.label}
                  disabled={!use.model}
                  onClick={() => use.model && openModel(use.model)}
                >
                  <i
                    aria-hidden="true"
                    style={{ background: model?.accent ?? 'var(--accent-2)' }}
                  />
                  <span>{use.label}</span>
                  {model && <small>{model.english}</small>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="concept-brief-card concept-brief-why">
          <span className="brief-label">为什么重要 Why</span>
          <p>{concept.why}</p>
        </div>
      </section>

      <section className="basics-single" aria-label={concept.title}>
        <ConceptComponent />
      </section>

      <nav className="basics-nav" aria-label="概念学习顺序">
        {previous ? (
          <button
            type="button"
            className="secondary"
            onClick={() => onSelectConcept(previous.slug)}
          >
            ← {previous.title}
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button
            type="button"
            className="secondary"
            onClick={() => onSelectConcept(next.slug)}
          >
            {next.title} →
          </button>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
