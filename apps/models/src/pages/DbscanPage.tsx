import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { DbscanPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictDbscan, trainDbscan } from '../models/dbscan';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('dbscan');
const initialOptions = { epsilon: 0.5, minPts: 5 };

export function DbscanPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(4.5);
  const [input2, setInput2] = useState(7.6);

  const model = useMemo(
    () => (dataset.data ? trainDbscan(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const inference = predictDbscan(model, input1, input2);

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
            <h2>密度聚类与噪声识别</h2>
            <p>相同颜色的点属于同一个密度连通簇，灰色叉号是无法归入任何簇的噪声点。</p>
          </div>
          <DbscanPlot rows={rows} assignments={model.assignments} clusters={model.clusters} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>调整邻域半径 ε 与最少点数 minPts，重新执行密度扩展。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>邻域半径 ε</span>
              <input
                type="number"
                min="0.2"
                max="1.5"
                step="0.05"
                value={draft.epsilon}
                onChange={(event) =>
                  setDraft({ ...draft, epsilon: Math.min(1.5, Math.max(0.2, Number(event.target.value) || 0.2)) })
                }
              />
            </label>
            <label className="field">
              <span>最少点数 minPts</span>
              <input
                type="number"
                min="2"
                max="12"
                step="1"
                value={draft.minPts}
                onChange={(event) =>
                  setDraft({ ...draft, minPts: Math.min(12, Math.max(2, Math.round(Number(event.target.value) || 2))) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '计算中…' : '重新聚类'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>发现簇数量</span>
              <strong>{model.clusters}</strong>
            </div>
            <div className="stat">
              <span>核心点数量</span>
              <strong>{model.coreCount}</strong>
            </div>
            <div className="stat">
              <span>噪声点数量</span>
              <strong>{model.noiseCount}</strong>
            </div>
          </div>
          <code className="formula">
            核心点判定：|N_ε(x)| ≥ minPts（当前 ε = {model.epsilon.toFixed(2)}，minPts = {model.minPts}）
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="dbscan-inference-heading">
        <div className="panel-head">
          <h2 id="dbscan-inference-heading">在线推理</h2>
          <p>找到距离新样本最近的训练样本，若在 ε 范围内则继承其簇标记，否则判为噪声。</p>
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
            <strong>{inference.isNoise ? '噪声 / 离群' : `簇 ${inference.cluster}`}</strong>
            <small>
              到最近样本距离 {inference.distance.toFixed(3)} · 判定阈值 ε = {model.epsilon.toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
