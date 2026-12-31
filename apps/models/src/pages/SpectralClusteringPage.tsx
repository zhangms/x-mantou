import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { SpectralPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { trainSpectralClustering } from '../models/spectralClustering';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('spectral-clustering');
const initialOptions = { gamma: 12 };

export function SpectralClusteringPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(0);
  const [input2, setInput2] = useState(0.8);

  const model = useMemo(
    () => (dataset.data ? trainSpectralClustering(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const directMatches = rows.reduce(
    (sum, row, index) => sum + (model.assignments[index] === row.label ? 1 : 0),
    0,
  );
  const consistency =
    Math.max(directMatches, rows.length - directMatches) / rows.length;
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
            <h2>图割聚类结果</h2>
            <p>颜色表示谱聚类得到的簇；双月形数据无法用一条直线分开，但图拉普拉斯特征向量可以把它们分离。</p>
          </div>
          <SpectralPlot rows={rows} assignments={model.assignments} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>调整相似度尺度 γ，重新构造亲和矩阵并做谱分解与一维切分。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>相似度尺度 γ</span>
              <input
                type="number"
                min="1"
                max="20"
                step="0.5"
                value={draft.gamma}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    gamma: Math.min(20, Math.max(1, Number(event.target.value) || 1)),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '分解中…' : '重新聚类'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>簇大小</span>
              <strong>
                {model.clusterSizes[0]} / {model.clusterSizes[1]}
              </strong>
            </div>
            <div className="stat">
              <span>代数连通度 λ₂</span>
              <strong>{model.algebraicConnectivity.toFixed(4)}</strong>
            </div>
            <div className="stat">
              <span>与真实类别一致性</span>
              <strong>{(consistency * 100).toFixed(1)}%</strong>
            </div>
          </div>
          <code className="formula">
            W_ij = exp(-γ·‖x_i - x_j‖²) · L_sym = I - D^(-1/2)·W·D^(-1/2)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="spectral-inference-heading">
        <div className="panel-head">
          <h2 id="spectral-inference-heading">在线推理</h2>
          <p>谱聚类没有显式预测函数：这里用最近训练样本的簇标记作为新样本归属。</p>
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
            <strong>簇 {nearestCluster}</strong>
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
