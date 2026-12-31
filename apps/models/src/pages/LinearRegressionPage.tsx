import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { RegressionChart } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictLinearRegression,
  trainLinearRegression,
} from '../models/linearRegression';
import type { RegressionSample } from '../models/types';

const meta = getModelMeta('linear-regression');
const initialOptions = { learningRate: 0.02, epochs: 320 };

export function LinearRegressionPage() {
  const dataset = useDataset<RegressionSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [inputX, setInputX] = useState(6.5);

  const model = useMemo(
    () =>
      dataset.data
        ? trainLinearRegression(dataset.data.rows, applied)
        : null,
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const prediction = predictLinearRegression(model, inputX);
  const fittedAtZero = predictLinearRegression(model, 0);
  const fittedAtTen = predictLinearRegression(model, 10);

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
            <h2>样本与拟合直线</h2>
            <p>蓝色点是训练样本，金色直线是当前模型。散点越贴近直线，均方误差越小。</p>
          </div>
          <RegressionChart rows={dataset.data.rows} model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>调整学习率和迭代轮数，点击重新训练观察参数变化。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.001"
                max="0.1"
                step="0.001"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.max(0.001, Number(event.target.value) || 0.001) })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="20"
                max="2000"
                step="20"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({ ...draft, epochs: Math.max(20, Math.round(Number(event.target.value) || 20)) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>权重 w</span>
              <strong>{model.weight.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>偏置 b</span>
              <strong>{model.bias.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>均方误差</span>
              <strong>{model.history.at(-1)?.loss.toFixed(3) ?? '0.000'}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="均方误差损失" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="linear-inference-heading">
        <div className="panel-head">
          <h2 id="linear-inference-heading">在线推理</h2>
          <p>输入新的面积，使用当前权重直接计算预测价格。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>面积 x</span>
            <input
              type="number"
              step="0.1"
              value={inputX}
              onChange={(event) => setInputX(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测价格 ŷ</span>
            <strong>{prediction.toFixed(2)}</strong>
            <small>
              ŷ = {model.weight.toFixed(2)} × {inputX.toFixed(2)} + {model.bias.toFixed(2)}
            </small>
          </div>
          <div className="result-box result-muted">
            <span>直线端点检查</span>
            <small>
              x = 0 时 ŷ = {fittedAtZero.toFixed(2)}，x = 10 时 ŷ = {fittedAtTen.toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
