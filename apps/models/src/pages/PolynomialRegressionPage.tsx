import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { PolynomialPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictPolynomialRegression,
  trainPolynomialRegression,
} from '../models/polynomialRegression';
import type { RegressionSample } from '../models/types';

const meta = getModelMeta('polynomial-regression');
const initialOptions = { degree: 3, learningRate: 0.08, epochs: 900 };

export function PolynomialRegressionPage() {
  const dataset = useDataset<RegressionSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [inputX, setInputX] = useState(1.2);

  const model = useMemo(
    () => (dataset.data ? trainPolynomialRegression(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const finalLoss = model.history.at(-1)?.loss ?? 0;
  const prediction = predictPolynomialRegression(model, inputX);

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
            <h2>样本与多项式拟合曲线</h2>
            <p>阶数越高曲线越灵活；可对比 1 阶直线与高阶曲线在同一批噪声样本上的拟合差异。</p>
          </div>
          <PolynomialPlot rows={rows} model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>输入先标准化，再对幂次特征做梯度下降。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>多项式阶数 d</span>
              <input
                type="number"
                min="1"
                max="5"
                step="1"
                value={draft.degree}
                onChange={(event) =>
                  setDraft({ ...draft, degree: Math.min(5, Math.max(1, Math.round(Number(event.target.value) || 1))) })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.01"
                max="0.2"
                step="0.01"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.min(0.2, Math.max(0.01, Number(event.target.value) || 0.01)) })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="50"
                max="2000"
                step="50"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({ ...draft, epochs: Math.min(2000, Math.max(50, Math.round(Number(event.target.value) || 50))) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>均方误差</span>
              <strong>{finalLoss.toFixed(4)}</strong>
            </div>
            <div className="stat">
              <span>多项式阶数</span>
              <strong>{model.degree}</strong>
            </div>
            <div className="stat">
              <span>系数数量</span>
              <strong>{model.coefficients.length}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="均方误差损失" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="poly-inference-heading">
        <div className="panel-head">
          <h2 id="poly-inference-heading">在线推理</h2>
          <p>把输入按训练时的均值与标准差标准化，再计算各阶幂次加权和。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>输入 x</span>
            <input
              type="number"
              step="0.1"
              value={inputX}
              onChange={(event) => setInputX(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测值 ŷ</span>
            <strong>{prediction.toFixed(3)}</strong>
            <small>
              标准化 z = {((inputX - model.xMean) / model.xStd).toFixed(3)} · 系数 [
              {model.coefficients.map((value) => value.toFixed(2)).join(', ')}]
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
