import type { PrincipleItem } from '../modelCatalog';

type PrincipleGridProps = {
  items: PrincipleItem[];
};

export function PrincipleGrid({ items }: PrincipleGridProps) {
  return (
    <section className="section" aria-labelledby="principle-heading">
      <div className="section-head">
        <h2 id="principle-heading">模型原理</h2>
      </div>
      <div className="principle-grid">
        {items.map((item) => (
          <article className="principle-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            {item.formula && <code className="formula">{item.formula}</code>}
          </article>
        ))}
      </div>
    </section>
  );
}
