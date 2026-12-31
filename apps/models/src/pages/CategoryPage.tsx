import { MODEL_CATALOG } from '../modelCatalog';
import type { ModelGroup } from '../modelGroups';

type CategoryPageProps = {
  group: ModelGroup;
  onSelectModel: (page: number) => void;
};

export function CategoryPage({ group, onSelectModel }: CategoryPageProps) {
  const models = group.slugs
    .map((slug) => {
      const index = MODEL_CATALOG.findIndex((model) => model.slug === slug);
      return index >= 0 ? { meta: MODEL_CATALOG[index], page: index + 1 } : null;
    })
    .filter((entry): entry is { meta: (typeof MODEL_CATALOG)[number]; page: number } =>
      entry !== null,
    );

  return (
    <article className="model-page">
      <header className="hero">
        <span className="eyebrow">模型分类</span>
        <h1>
          {group.label}
          <span>{group.english}</span>
        </h1>
        <p className="intro">{group.description}</p>
      </header>

      <section className="section" aria-labelledby="category-models-heading">
        <div className="section-head">
          <h2 id="category-models-heading">包含的模型</h2>
        </div>
        <div className="category-grid">
          {models.map(({ meta, page }) => (
            <button
              type="button"
              className="category-card"
              key={meta.slug}
              onClick={() => onSelectModel(page)}
            >
              <span className="eyebrow">{meta.category}</span>
              <strong>{meta.title}</strong>
              <span className="category-card-english">{meta.english}</span>
              <p>{meta.tagline}</p>
            </button>
          ))}
        </div>
      </section>
    </article>
  );
}
