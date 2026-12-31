import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { KalmanPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { trainKalman, type KalmanRow } from '../models/kalman';

const meta = getModelMeta('kalman-filter');
const initialOptions = { processNoise: 0.01, measurementNoise: 1 };

export function KalmanPage() {
  const dataset = useDataset<KalmanRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [selectedStep, setSelectedStep] = useState(45);

  const model = useMemo(
    () => (dataset.data ? trainKalman(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const index = Math.min(
    model.estimates.length - 1,
    Math.max(0, Math.round(selectedStep) - 1),
  );
  const estimate = model.estimates[index];
  const sample = rows[index];
  const finalUncertainty = model.estimates.at(-1)?.positionStd ?? 0;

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
            <h2>观测轨迹与卡尔曼估计</h2>
            <p>蓝色散点是带噪观测，灰色虚线是真实位置，金色曲线是滤波估计，阴影为 ±2σ 置信区间。</p>
          </div>
          <KalmanPlot rows={rows} model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>调整过程噪声 Q 与观测噪声 R，重新运行预测与更新两个步骤。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>过程噪声 Q</span>
              <input
                type="number"
                min="0.0001"
                max="0.2"
                step="0.0001"
                value={draft.processNoise}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    processNoise: Math.min(0.2, Math.max(0.0001, Number(event.target.value) || 0.0001)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>观测噪声 R</span>
              <input
                type="number"
                min="0.01"
                max="3"
                step="0.05"
                value={draft.measurementNoise}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    measurementNoise: Math.min(3, Math.max(0.01, Number(event.target.value) || 0.01)),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '滤波中…' : '重新滤波'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>位置 RMSE</span>
              <strong>{model.rmse.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>末位置估计</span>
              <strong>{model.finalPosition.toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>末端速度估计</span>
              <strong>{model.finalVelocity.toFixed(2)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="每步位置误差" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="kalman-inference-heading">
        <div className="panel-head">
          <h2 id="kalman-inference-heading">按步推理</h2>
          <p>选择时间步，查看该时刻融合观测后的位置、速度与不确定度。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>时间步（1–{rows.length}）</span>
            <input
              type="number"
              min="1"
              max={rows.length}
              step="1"
              value={selectedStep}
              onChange={(event) => setSelectedStep(Number(event.target.value) || 1)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>状态估计</span>
            <strong>
              {estimate.position.toFixed(2)} ± {(2 * estimate.positionStd).toFixed(2)}
            </strong>
            <small>
              速度 {estimate.velocity.toFixed(2)} · 观测 {sample.measurement.toFixed(2)} · 真实{' '}
              {sample.truePosition.toFixed(2)} · 末端不确定度 ±{(2 * finalUncertainty).toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
