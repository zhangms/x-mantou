import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClusterPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictGaussianMixture,
  trainGaussianMixture,
} from '../models/gmm';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('gmm');
const initialOptions = { clusters: 3, maxIterations: 60 };

export function GmmPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(4.6);
  const [input2, setInput2] = useState(4.6);

  const model = useMemo(
    () => (dataset.data ? trainGaussianMixture(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const centroids = model.components.map((component) => ({
    x1: component.mean[0],
    x2: component.mean[1],
  }));
  const inference = predictGaussianMixture(model, input1, input2);
  const negativeLogLikelihood = model.history.at(-1)?.loss ?? 0;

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
            <h2>高斯分量与软聚类结果</h2>
            <p>每个样本被分配到后验概率最高的分量，十字标记是各分量的均值位置。</p>
          </div>
          <ClusterPlot rows={rows} centroids={centroids} assignments={model.assignments} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>循环执行 E 步责任度与 M 步参数更新，直到对数似然收敛。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>分量数量 K</span>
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
              <span>每样本负对数似然</span>
              <strong>{negativeLogLikelihood.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>实际迭代次数</span>
              <strong>{model.iterations}</strong>
            </div>
            <div className="stat">
              <span>分量数量</span>
              <strong>{model.components.length}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="每样本负对数似然" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="gmm-inference-heading">
        <div className="panel-head">
          <h2 id="gmm-inference-heading">在线推理</h2>
          <p>计算样本在各高斯分量下的后验概率，返回概率最大的分量。</p>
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
            <span>后验概率最大的分量</span>
            <strong>簇 {inference.cluster}</strong>
            <small>
              后验概率 {(inference.probability * 100).toFixed(1)}% · 各分量：
              {inference.posteriors
                .map((value, index) => `${index}: ${(value * 100).toFixed(1)}%`)
                .join(' / ')}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
