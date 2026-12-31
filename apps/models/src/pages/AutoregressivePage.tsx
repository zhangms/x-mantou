import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { TimeSeriesPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  forecastAutoregression,
  trainAutoregression,
  type ArRow,
} from '../models/autoregressive';

const meta = getModelMeta('autoregression');
const initialOptions = { order: 4 };

export function AutoregressivePage() {
  const dataset = useDataset<ArRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [horizon, setHorizon] = useState(12);

  const model = useMemo(
    () => (dataset.data ? trainAutoregression(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const forecasts = forecastAutoregression(model, horizon);
  const firstForecast = forecasts[0] ?? 0;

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
            <h2>历史序列与多步预测</h2>
            <p>蓝色曲线是已知时间序列，金色曲线是从最后观测点开始递归预测的未来 {horizon} 步走势。</p>
          </div>
          <TimeSeriesPlot rows={rows} forecasts={forecasts} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>把序列构造成滞后特征矩阵，用最小二乘正规方程一次求解自回归系数。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>自回归阶数 p</span>
              <input
                type="number"
                min="1"
                max="6"
                step="1"
                value={draft.order}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    order: Math.min(6, Math.max(1, Math.round(Number(event.target.value) || 1))),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '拟合中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>训练 RMSE</span>
              <strong>{model.trainingRmse.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>阶数 p</span>
              <strong>{model.order}</strong>
            </div>
            <div className="stat">
              <span>训练样本数</span>
              <strong>{rows.length}</strong>
            </div>
          </div>
          <code className="formula">
            y_t = c + φ₁·y_(t-1) + … + φ_p·y_(t-p) + ε_t
          </code>
          <code className="formula">
            c = {model.intercept.toFixed(3)} · φ = [
            {model.coefficients.map((value) => value.toFixed(3)).join(', ')}]
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="ar-inference-heading">
        <div className="panel-head">
          <h2 id="ar-inference-heading">多步预测推理</h2>
          <p>输入预测步数，把每一步预测值依次追加回历史窗口进行递推，得到未来走势。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>预测步数 h（1–24）</span>
            <input
              type="number"
              min="1"
              max="24"
              step="1"
              value={horizon}
              onChange={(event) =>
                setHorizon(Math.min(24, Math.max(1, Math.round(Number(event.target.value) || 1))))
              }
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>下一时刻预测值</span>
            <strong>{firstForecast.toFixed(3)}</strong>
            <small>
              未来 {horizon} 步：
              {forecasts
                .slice(0, 6)
                .map((value) => value.toFixed(2))
                .join(', ')}
              {horizon > 6 ? ' …' : ''}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
