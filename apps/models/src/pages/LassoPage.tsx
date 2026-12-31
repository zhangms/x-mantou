import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { CoefficientPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictLasso, trainLasso, type LassoRow } from '../models/lasso';

const meta = getModelMeta('lasso');
const initialOptions = { alpha: 0.05, epochs: 200 };
const featureLabels = ['x1', 'x2', 'x3'];

export function LassoPage() {
  const dataset = useDataset<LassoRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1);
  const [input2, setInput2] = useState(-1);
  const [input3, setInput3] = useState(0.5);

  const model = useMemo(
    () => (dataset.data ? trainLasso(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const prediction = predictLasso(model, input1, input2, input3);
  const contributions = [
    model.rawWeights[0] * input1,
    model.rawWeights[1] * input2,
    model.rawWeights[2] * input3,
  ];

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
            <h2>系数收缩结果</h2>
            <p>条形展示各特征在原始尺度上的回归系数；无关特征 x₃ 的系数在 L1 正则下被压到 0。</p>
          </div>
          <CoefficientPlot labels={featureLabels} weights={model.rawWeights} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>用坐标下降逐特征更新权重，软阈值把绝对值小于 α 的系数直接截断为 0。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>正则强度 α</span>
              <input
                type="number"
                min="0"
                max="0.3"
                step="0.01"
                value={draft.alpha}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    alpha: Math.min(0.3, Math.max(0, Number(event.target.value) || 0)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="50"
                max="500"
                step="50"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(500, Math.max(50, Math.round(Number(event.target.value) || 50))),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>训练 RMSE</span>
              <strong>{model.rmse.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>非零系数数量</span>
              <strong>{model.nonzeroCount} / 3</strong>
            </div>
            <div className="stat">
              <span>截距 β₀</span>
              <strong>{model.intercept.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="目标函数（MSE + L1）" />
          <code className="formula">
            w_j ← soft(ρ_j, α) = sign(ρ_j)·max(|ρ_j| - α, 0)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="lasso-inference-heading">
        <div className="panel-head">
          <h2 id="lasso-inference-heading">在线推理</h2>
          <p>输入三个特征值，按训练得到的线性组合计算预测目标。</p>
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
          <label className="field">
            <span>特征 x3</span>
            <input
              type="number"
              step="0.1"
              value={input3}
              onChange={(event) => setInput3(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测值 ŷ</span>
            <strong>{prediction.toFixed(3)}</strong>
            <small>
              特征贡献 [{contributions.map((value) => value.toFixed(2)).join(', ')}] · 权重 [
              {model.rawWeights.map((value) => value.toFixed(3)).join(', ')}]
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
