import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { KdePlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictKde, trainKde, type KdeRow } from '../models/kde';

const meta = getModelMeta('kde');
const initialOptions = { bandwidth: 0.5, optimize: true };

export function KdePage() {
  const dataset = useDataset<KdeRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [queryX, setQueryX] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainKde(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const queryDensity = predictKde(model, queryX);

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
            <h2>直方图与核密度曲线</h2>
            <p>柱子是样本直方图密度，金色曲线是高斯核平滑后的概率密度估计，蓝色虚线标记查询点。</p>
          </div>
          <KdePlot rows={rows} model={model} queryX={queryX} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>带宽过小会过拟合出尖峰，过大会过度平滑；留一法对数似然自动选出更合适的带宽。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>初始带宽 h</span>
              <input
                type="number"
                min="0.1"
                max="1.5"
                step="0.05"
                value={draft.bandwidth}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    bandwidth: Math.min(1.5, Math.max(0.1, Number(event.target.value) || 0.1)),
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
            <span>以当前带宽为中心网格搜索最优带宽</span>
          </label>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '估计中…' : '重新估计'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>最优带宽 h</span>
              <strong>{model.bandwidth.toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>留一法对数似然</span>
              <strong>{model.logLikelihood.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>训练样本数</span>
              <strong>{rows.length}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="留一法对数似然" />
          <code className="formula">
            f̂(x) = 1/(n·h) · Σ φ((x - x_i) / h)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="kde-inference-heading">
        <div className="panel-head">
          <h2 id="kde-inference-heading">密度查询推理</h2>
          <p>输入任意 x，计算所有样本点高斯核贡献的平均密度。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>查询位置 x</span>
            <input
              type="number"
              step="0.1"
              value={queryX}
              onChange={(event) => setQueryX(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>估计概率密度</span>
            <strong>{queryDensity.toFixed(4)}</strong>
            <small>
              高斯核 · 带宽 h = {model.bandwidth.toFixed(2)} · 样本数 {rows.length}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
