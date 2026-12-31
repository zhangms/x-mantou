import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { BayesianRegressionPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictBayesianRegression,
  trainBayesianRegression,
} from '../models/bayesianRegression';
import type { RegressionSample } from '../models/types';

const meta = getModelMeta('bayesian-regression');
const initialOptions = { samples: 2000, proposalStd: 0.25, noiseSigma: 0.6 };

export function BayesianRegressionPage() {
  const dataset = useDataset<RegressionSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [queryX, setQueryX] = useState(2);

  const model = useMemo(
    () => (dataset.data ? trainBayesianRegression(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const prediction = predictBayesianRegression(model, queryX);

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
            <h2>后验回归线采样</h2>
            <p>细线是 MCMC 保留的后验样本直线，金色粗线是后验均值直线，蓝色虚线标记当前查询位置。</p>
          </div>
          <BayesianRegressionPlot model={model} queryX={queryX} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>采样面板</h2>
            <p>Metropolis-Hastings 在 (斜率, 截距) 空间随机游走，按后验密度概率接受新状态。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>保留样本数</span>
              <input
                type="number"
                min="500"
                max="4000"
                step="250"
                value={draft.samples}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    samples: Math.min(4000, Math.max(500, Math.round(Number(event.target.value) || 500))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>提议标准差</span>
              <input
                type="number"
                min="0.05"
                max="0.6"
                step="0.05"
                value={draft.proposalStd}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    proposalStd: Math.min(0.6, Math.max(0.05, Number(event.target.value) || 0.05)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>噪声 σ</span>
              <input
                type="number"
                min="0.2"
                max="1.5"
                step="0.1"
                value={draft.noiseSigma}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    noiseSigma: Math.min(1.5, Math.max(0.2, Number(event.target.value) || 0.2)),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '采样中…' : '重新采样'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>接受率</span>
              <strong>{(model.acceptanceRate * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>后验均值斜率</span>
              <strong>{model.meanSlope.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>后验均值截距</span>
              <strong>{model.meanIntercept.toFixed(3)}</strong>
            </div>
          </div>
          <code className="formula">
            p(w, b | D) ∝ exp(-Σ (y_i - w·x_i - b)² / (2σ²))
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="bayesian-inference-heading">
        <div className="panel-head">
          <h2 id="bayesian-inference-heading">后验预测推理</h2>
          <p>输入新的 x，用全部后验样本计算预测均值与 95% 可信区间。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>输入 x</span>
            <input
              type="number"
              step="0.1"
              value={queryX}
              onChange={(event) => setQueryX(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测均值与可信区间</span>
            <strong>
              {prediction.mean.toFixed(3)} [{prediction.low.toFixed(2)},{' '}
              {prediction.high.toFixed(2)}]
            </strong>
            <small>
              95% 可信区间 · 保留 {model.samples.length} 个后验样本 · 接受率{' '}
              {(model.acceptanceRate * 100).toFixed(1)}%
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
