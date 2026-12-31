import type { ReactNode } from 'react';
import type { DatasetFile, ModelMeta } from '../modelCatalog';
import { CodeDatasetTabs } from './CodeDatasetTabs';
import { PrincipleGrid } from './PrincipleGrid';

type ModelPageStateProps = {
  loading?: boolean;
  error?: string | null;
};

export function ModelPageState({ loading = false, error }: ModelPageStateProps) {
  if (loading) {
    return <div className="state-card">正在加载数据集…</div>;
  }
  return <div className="state-card">{error ?? '数据集加载失败'}</div>;
}

type ModelPageLayoutProps = {
  meta: ModelMeta;
  dataset: DatasetFile<unknown> | null;
  children: ReactNode;
};

export function ModelPageLayout({ meta, dataset, children }: ModelPageLayoutProps) {
  return (
    <article className="model-page">
      <header className="hero">
        <span className="eyebrow">{meta.category}</span>
        <h1>
          {meta.title}
          <span>{meta.english}</span>
        </h1>
        <p className="lead">{meta.tagline}</p>
        <p className="intro">{meta.intro}</p>
      </header>
      {children}
      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset} />
    </article>
  );
}
