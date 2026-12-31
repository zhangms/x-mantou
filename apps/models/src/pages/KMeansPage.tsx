import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClusterPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictKMeans, trainKMeans } from '../models/kmeans';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('kmeans');
const initialOptions = { clusters: 3, maxIterations: 40 };

export function KMeansPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(4);
  const [input2, setInput2] = useState(4);

  const model = useMemo(
    () => (dataset.data ? trainKMeans(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const inference = predictKMeans(model, input1, input2);
  const iterations = model.history.length;
  const inertia = model.history.at(-1)?.loss ?? 0;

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
            <h2>聚类结果与簇中心</h2>
            <p>相同颜色的点属于同一簇，十字标记是每轮更新后收敛得到的簇中心。</p>
          </div>
          <ClusterPlot
            rows={rows}
            centroids={model.centroids}
            assignments={model.assignments}
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>交替执行“分配到最近中心”和“中心移动到均值”。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>簇数量 K</span>
              <input
                type="number"
                min="2"
                max="5"
                step="1"
                value={draft.clusters}
                onChange={(event) =>
                  setDraft({ ...draft, clusters: Math.min(5, Math.max(2, Math.round(Number(event.target.value) || 2))) })
                }
              />
            </label>
            <label className="field">
              <span>最大迭代次数</span>
              <input
                type="number"
                min="1"
                max="100"
                step="1"
                value={draft.maxIterations}
                onChange={(event) =>
                  setDraft({ ...draft, maxIterations: Math.min(100, Math.max(1, Math.round(Number(event.target.value) || 1))) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>簇数量</span>
              <strong>{model.clusters}</strong>
            </div>
            <div className="stat">
              <span>实际迭代</span>
              <strong>{iterations}</strong>
            </div>
            <div className="stat">
              <span>平均簇内距离²</span>
              <strong>{inertia.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="簇内平方和损失" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="kmeans-inference-heading">
        <div className="panel-head">
          <h2 id="kmeans-inference-heading">在线推理</h2>
          <p>输入新的坐标，找到距离最近的簇中心。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>坐标 x1</span>
            <input
              type="number"
              step="0.1"
              value={input1}
              onChange={(event) => setInput1(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>坐标 x2</span>
            <input
              type="number"
              step="0.1"
              value={input2}
              onChange={(event) => setInput2(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>最近簇与距离</span>
            <strong>簇 {inference.cluster}</strong>
            <small>
              距离中心 {inference.distance.toFixed(3)} · 中心坐标 (
              {model.centroids[inference.cluster].x1.toFixed(2)},{' '}
              {model.centroids[inference.cluster].x2.toFixed(2)})
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
