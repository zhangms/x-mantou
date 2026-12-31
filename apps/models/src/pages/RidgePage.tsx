import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { CoefficientPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictRidge, trainRidge, type RidgeRow } from '../models/ridge';

const meta = getModelMeta('ridge');
const initialOptions = { alpha: 0.1 };
const featureLabels = ['x1', 'x2', 'x3', 'x4'];

export function RidgePage() {
  const dataset = useDataset<RidgeRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1);
  const [input2, setInput2] = useState(-1);
  const [input3, setInput3] = useState(0.5);
  const [input4, setInput4] = useState(0.5);

  const model = useMemo(
    () => (dataset.data ? trainRidge(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const prediction = predictRidge(model, input1, input2, input3, input4);
  const contributions = [
    model.rawWeights[0] * input1,
    model.rawWeights[1] * input2,
    model.rawWeights[2] * input3,
    model.rawWeights[3] * input4,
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
            <h2>四特征系数收缩结果</h2>
            <p>条形展示原始尺度上的岭回归系数；增大 α 会让所有权重整体向零收缩，但不会像 Lasso 那样精确变成 0。</p>
          </div>
          <CoefficientPlot labels={featureLabels} weights={model.rawWeights} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>标准化特征后，在正规方程对角线上加 n·α 的阻尼项，一次高斯消元得到闭式解。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>正则强度 α</span>
              <input
                type="number"
                min="0"
                max="5"
                step="0.05"
                value={draft.alpha}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    alpha: Math.min(5, Math.max(0, Number(event.target.value) || 0)),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '求解中…' : '重新求解'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>训练 RMSE</span>
              <strong>{model.rmse.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>系数 L2 范数</span>
              <strong>{model.l2Norm.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>截距 β₀</span>
              <strong>{model.intercept.toFixed(3)}</strong>
            </div>
          </div>
          <code className="formula">
            β = (XᵀX + n·α·I)⁻¹ · Xᵀy
          </code>
          <code className="formula">
            目标：1/(2n)·Σ(yᵢ - xᵢ·β)² + (α/2)·‖β‖₂²
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="ridge-inference-heading">
        <div className="panel-head">
          <h2 id="ridge-inference-heading">在线推理</h2>
          <p>输入四个特征值，按训练得到的线性组合计算预测目标。</p>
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
          <label className="field">
            <span>特征 x4</span>
            <input
              type="number"
              step="0.1"
              value={input4}
              onChange={(event) => setInput4(Number(event.target.value) || 0)}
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
