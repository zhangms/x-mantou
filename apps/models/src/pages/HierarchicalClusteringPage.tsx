import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { DendrogramPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  trainHierarchicalClustering,
  type Linkage,
} from '../models/hierarchicalClustering';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('hierarchical-clustering');
const initialOptions: { clusters: number; linkage: Linkage } = {
  clusters: 3,
  linkage: 'average',
};

export function HierarchicalClusteringPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(0);
  const [input2, setInput2] = useState(1.5);

  const model = useMemo(
    () =>
      dataset.data ? trainHierarchicalClustering(dataset.data.rows, applied) : null,
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  let nearestIndex = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < rows.length; index += 1) {
    const distance = Math.hypot(rows[index].x1 - input1, rows[index].x2 - input2);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  }
  const nearestCluster = model.assignments[nearestIndex];

  const runTraining = () => {
    if (running) {
      return;
    }
    setRunning(true);
    window.setTimeout(() => {
      setApplied({ ...draft });
      setRunning(false);
    }, 90);
  };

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

      <section className="workbench">
        <div className="panel chart-panel">
          <div className="panel-head">
            <h2>层次聚类树状图</h2>
            <p>横轴是样本叶子顺序，纵轴是每次合并时两个簇之间的距离；越早合并的样本越相似。</p>
          </div>
          <DendrogramPlot model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>反复合并距离最近的两个簇，直到剩余簇数量达到目标；可切换三种链接方式。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>目标簇数量</span>
              <input
                type="number"
                min="2"
                max="6"
                step="1"
                value={draft.clusters}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    clusters: Math.min(6, Math.max(2, Math.round(Number(event.target.value) || 2))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>链接方式</span>
              <select
                value={draft.linkage}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    linkage: event.target.value as Linkage,
                  })
                }
              >
                <option value="average">平均链接 average</option>
                <option value="complete">全链接 complete</option>
                <option value="single">单链接 single</option>
              </select>
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '合并中…' : '重新聚类'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>最终簇数量</span>
              <strong>{model.clusters}</strong>
            </div>
            <div className="stat">
              <span>最后合并距离</span>
              <strong>{model.finalMergeDistance.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>合并次数</span>
              <strong>{model.merges.length}</strong>
            </div>
          </div>
          <code className="formula">
            single: min d(x,y) · complete: max d(x,y) · average: mean d(x,y)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="hierarchical-inference-heading">
        <div className="panel-head">
          <h2 id="hierarchical-inference-heading">在线推理</h2>
          <p>层次聚类已经切分成目标簇后，用最近训练样本所属的簇作为新样本归属。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>特征 x1</span>
            <input
              type="number"
              step="0.1"
              value={input1}
              onChange={(event) => setInput1(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>特征 x2</span>
            <input
              type="number"
              step="0.1"
              value={input2}
              onChange={(event) => setInput2(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测簇标记</span>
            <strong>簇 {nearestCluster + 1}</strong>
            <small>
              到最近训练样本距离 {nearestDistance.toFixed(3)} · 最近邻位于 (
              {rows[nearestIndex].x1.toFixed(2)}, {rows[nearestIndex].x2.toFixed(2)})
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
