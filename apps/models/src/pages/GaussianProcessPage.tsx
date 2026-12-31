import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { GaussianProcessPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictGaussianProcess,
  trainGaussianProcess,
} from '../models/gaussianProcess';
import type { RegressionSample } from '../models/types';

const meta = getModelMeta('gaussian-process');
const initialOptions = { lengthScale: 0.8, noise: 0.2, optimize: true };

export function GaussianProcessPage() {
  const dataset = useDataset<RegressionSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [queryX, setQueryX] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainGaussianProcess(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const prediction = predictGaussianProcess(model, queryX);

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
            <h2>后验均值与置信带</h2>
            <p>金色曲线是后验均值，阴影为 ±2σ 可信区间；样本稀疏处不确定性自动放大。</p>
          </div>
          <GaussianProcessPlot rows={rows} model={model} queryX={queryX} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>对核函数与噪声做网格搜索，选择边缘对数似然最大的超参数组合。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>初始长度尺度 l</span>
              <input
                type="number"
                min="0.2"
                max="3"
                step="0.1"
                value={draft.lengthScale}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    lengthScale: Math.min(3, Math.max(0.2, Number(event.target.value) || 0.2)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>初始噪声 σ</span>
              <input
                type="number"
                min="0.02"
                max="1"
                step="0.02"
                value={draft.noise}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    noise: Math.min(1, Math.max(0.02, Number(event.target.value) || 0.02)),
                  })
                }
              />
            </label>
          </div>
          <label className="check-item check-section">
            <input
              type="checkbox"
              checked={draft.optimize}
              onChange={(event) =>
                setDraft({ ...draft, optimize: event.target.checked })
              }
            />
            <span>以当前取值为中心网格搜索最优超参数</span>
          </label>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>训练 RMSE</span>
              <strong>{model.rmse.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>长度尺度 l</span>
              <strong>{model.lengthScale.toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>噪声 σ</span>
              <strong>{model.noise.toFixed(2)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="负对数边缘似然" />
          <code className="formula">
            log p(y|X) = {model.logMarginalLikelihood.toFixed(2)} · K(x,x') = σ²·exp(-(x-x')²/(2l²))
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="gp-inference-heading">
        <div className="panel-head">
          <h2 id="gp-inference-heading">在线预测</h2>
          <p>输入新的 x，计算后验预测均值与标准差；远离训练样本时标准差变大。</p>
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
            <span>后验预测分布</span>
            <strong>
              {prediction.mean.toFixed(3)} ± {(2 * prediction.std).toFixed(3)}
            </strong>
            <small>
              后验标准差 σ(x) = {prediction.std.toFixed(3)} · 信号方差{' '}
              {model.signalVariance.toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
