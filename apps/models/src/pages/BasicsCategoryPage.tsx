import { useState } from 'react';
import { BASIC_CONCEPT_ORDER, BASIC_CONCEPTS, type BasicGroup } from '../basicsConcepts';
import { BASIC_GUIDES } from '../basicsGuides';

type BasicsCategoryPageProps = {
  group: BasicGroup;
  onSelectConcept: (conceptId: string) => void;
};

export function BasicsCategoryPage({
  group,
  onSelectConcept,
}: BasicsCategoryPageProps) {
  const [coreOnly, setCoreOnly] = useState(false);
  const concepts = group.concepts
    .map((slug) => BASIC_CONCEPTS.find((concept) => concept.slug === slug))
    .filter((concept): concept is (typeof BASIC_CONCEPTS)[number] => concept !== undefined);
  const displayedConcepts = coreOnly
    ? concepts.filter((concept) => BASIC_GUIDES[concept.slug]?.level === 'core')
    : concepts;
  const pathSections = (
    group.sections ?? [
      {
        id: group.id,
        label: '',
        english: '',
        description: '',
        concepts: group.concepts,
      },
    ]
  )
    .map((section) => ({
      ...section,
      concepts: section.concepts
        .map((slug) => concepts.find((concept) => concept.slug === slug))
        .filter((concept): concept is (typeof BASIC_CONCEPTS)[number] => concept !== undefined),
    }))
    .filter((section) => section.concepts.length > 0);
  const sections = group.sections
    ?.map((section) => ({
      ...section,
      concepts: section.concepts
        .map((slug) => concepts.find((concept) => concept.slug === slug))
        .filter((concept): concept is (typeof BASIC_CONCEPTS)[number] => concept !== undefined)
        .filter((concept) => !coreOnly || BASIC_GUIDES[concept.slug]?.level === 'core'),
    }))
    .filter((section) => section.concepts.length > 0);
  const renderConceptCard = (concept: (typeof BASIC_CONCEPTS)[number]) => {
    const guide = BASIC_GUIDES[concept.slug];
    return (
      <button
        type="button"
        className="category-card"
        key={concept.slug}
        onClick={() => onSelectConcept(concept.slug)}
      >
        <span className="eyebrow">
          基础概念 ·{' '}
          {String(BASIC_CONCEPT_ORDER.indexOf(concept.slug) + 1).padStart(2, '0')} /{' '}
          {BASIC_CONCEPT_ORDER.length}
        </span>
        <strong>{concept.title}</strong>
        <span className="category-card-english">{concept.english}</span>
        <span className={`level-pill level-pill-${guide?.level ?? 'advanced'}`}>
          {guide?.level === 'core' ? '核心必学 Core' : '进阶 Advanced'}
        </span>
        <p>{concept.tagline}</p>
      </button>
    );
  };

  return (
    <article className="model-page">
      <header className="hero">
        <span className="eyebrow">基础概念</span>
        <h1>
          {group.label}
          <span>{group.english}</span>
        </h1>
        <p className="intro">{group.description}</p>
      </header>

      <section className="section" aria-labelledby="category-concepts-heading">
        <div className="section-head">
          <h2 id="category-concepts-heading">学习路径</h2>
        </div>
        <div className="learning-path-sections" aria-label="建议学习顺序">
          {pathSections.map((section, sectionIndex) => (
            <div className="learning-path-section" key={section.id}>
              {section.label && (
                <div className="learning-path-section-head">
                  <span className="category-section-index">
                    {String(sectionIndex + 1).padStart(2, '0')}
                  </span>
                  <strong>{section.label}</strong>
                  <span>{section.english}</span>
                </div>
              )}
              <div className="learning-path">
                {section.concepts.map((concept, index) => {
                  const groupIndex = group.concepts.indexOf(concept.slug);
                  return (
                    <span className="learning-step" key={concept.slug}>
                      <button
                        type="button"
                        className="learning-node"
                        onClick={() => onSelectConcept(concept.slug)}
                      >
                        <span className="learning-index">
                          {String(groupIndex + 1).padStart(2, '0')}
                        </span>
                        <span>{concept.title}</span>
                      </button>
                      {index < section.concepts.length - 1 && (
                        <span className="learning-arrow" aria-hidden="true">
                          {group.transitions[groupIndex] && (
                            <span className="learning-relation">
                              {group.transitions[groupIndex]}
                            </span>
                          )}
                          →
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="section-head basics-section-head">
          <h2>包含的概念</h2>
          <button
            type="button"
            className={coreOnly ? 'filter-toggle filter-toggle-active' : 'filter-toggle'}
            aria-pressed={coreOnly}
            onClick={() => setCoreOnly((value) => !value)}
          >
            {coreOnly ? '显示全部概念' : '只看核心必学 Core'}
          </button>
        </div>
        {sections && sections.length > 0 ? (
          <div className="category-sections">
            {sections.map((section, sectionIndex) => (
              <section className="category-section" key={section.id}>
                <div className="category-section-head">
                  <span className="category-section-index">
                    {String(sectionIndex + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3>
                      {section.label}
                      <span>{section.english}</span>
                    </h3>
                    <p>{section.description}</p>
                  </div>
                </div>
                <div className="category-grid">
                  {section.concepts.map((concept) => renderConceptCard(concept))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="category-grid">{displayedConcepts.map((concept) => renderConceptCard(concept))}</div>
        )}
      </section>
    </article>
  );
}
