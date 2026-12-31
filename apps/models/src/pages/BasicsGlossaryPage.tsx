import { useMemo, useState } from 'react';
import { BASIC_CONCEPTS, BASIC_GROUPS } from '../basicsConcepts';
import { BASIC_GUIDES } from '../basicsGuides';
import { readMasteredConcepts } from '../basicsProgress';

type BasicsGlossaryPageProps = {
  onSelectConcept: (conceptId: string) => void;
};

export function BasicsGlossaryPage({ onSelectConcept }: BasicsGlossaryPageProps) {
  const [query, setQuery] = useState('');
  const [mastered] = useState<Set<string>>(() => readMasteredConcepts());
  const keyword = query.trim().toLowerCase();
  const matched = useMemo(
    () =>
      BASIC_CONCEPTS.filter((concept) => {
        if (keyword.length === 0) {
          return true;
        }
        const guide = BASIC_GUIDES[concept.slug];
        return (
          concept.title.toLowerCase().includes(keyword) ||
          concept.english.toLowerCase().includes(keyword) ||
          concept.tagline.toLowerCase().includes(keyword) ||
          guide?.memory.toLowerCase().includes(keyword)
        );
      }),
    [keyword],
  );
  const groups = BASIC_GROUPS.map((group) => ({
    group,
    concepts: group.concepts
      .map((slug) => matched.find((concept) => concept.slug === slug))
      .filter((concept): concept is (typeof BASIC_CONCEPTS)[number] => concept !== undefined),
  })).filter((item) => item.concepts.length > 0);
  return (
    <article className="model-page basics-page">
      <header className="hero">
        <span className="eyebrow">基础概念 · 术语速查 Glossary</span>
        <h1>
          速查术语表
          <span>Searchable Glossary</span>
        </h1>
        <p className="lead">
          输入中文或英文关键词快速查找概念，查看一句话记忆与掌握状态，点击进入完整图解页。
        </p>
      </header>

      <div className="glossary-toolbar">
        <input
          type="search"
          value={query}
          placeholder="搜索如：softmax、交叉熵、矩阵、梯度"
          aria-label="搜索基础概念"
          onChange={(event) => setQuery(event.target.value)}
        />
        <span>
          找到 {matched.length} / {BASIC_CONCEPTS.length} 个概念
        </span>
      </div>

      {groups.length === 0 ? (
        <div className="state-card">没有找到匹配的概念，试试更短的关键词。</div>
      ) : (
        <div className="glossary-groups">
          {groups.map(({ group, concepts }) => (
            <section className="glossary-group" key={group.id}>
              <div className="glossary-group-head">
                <h2>{group.label}</h2>
                <span>{group.english}</span>
              </div>
              <div className="glossary-list">
                {concepts.map((concept) => {
                  const guide = BASIC_GUIDES[concept.slug];
                  const isMastered = mastered.has(concept.slug);
                  return (
                    <button
                      type="button"
                      className={isMastered ? 'glossary-item glossary-item-done' : 'glossary-item'}
                      key={concept.slug}
                      onClick={() => onSelectConcept(concept.slug)}
                    >
                      <span className="glossary-item-title">
                        <strong>{concept.title}</strong>
                        <em>{concept.english}</em>
                      </span>
                      <span className="glossary-item-meta">
                        <span className={`level-pill level-pill-${guide?.level ?? 'advanced'}`}>
                          {guide?.level === 'core' ? '核心 Core' : '进阶 Advanced'}
                        </span>
                        {isMastered && <span className="glossary-mastered">已掌握 ✓</span>}
                      </span>
                      <span className="glossary-item-memory">
                        {guide?.memory ?? concept.tagline}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </article>
  );
}
