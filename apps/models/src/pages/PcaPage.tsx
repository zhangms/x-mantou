import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { PcaPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { projectPca, trainPca, type PcaSample } from '../models/pca';

const meta = getModelMeta('pca');

export function PcaPage() {
  const dataset = useDataset<PcaSample>(meta.datasetFile);
  const [version, setVersion] = useState(0);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(2);
  const [input2, setInput2] = useState(3);

  const model = useMemo(
    () => (dataset.data ? trainPca(dataset.data.rows) : null),
    [dataset.data, version],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const projection = projectPca(model, input1, input2);
  const first = model.components[0];

  const runTraining = () => {
    if (running) {
      return;
    }
    setRunning(true);
    window.setTimeout(() => {
      setVersion((value) => value + 1);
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
            <h2>点云与第一主成分</h2>
            <p>金色直线是第一主成分方向，粉色点是当前输入，金色点是它在该方向上的投影与重构。</p>
          </div>
          <PcaPlot
            rows={rows}
            model={model}
            input={{ x1: input1, x2: input2 }}
            reconstructed={projection.reconstructed}
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>训练是解析计算：中心化 → 协方差矩阵 → 特征分解 → 取特征向量。</p>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '拟合中…' : '重新拟合主成分'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>均值 μ</span>
              <strong>
                ({model.mean[0].toFixed(2)}, {model.mean[1].toFixed(2)})
              </strong>
            </div>
            <div className="stat">
              <span>第一主成分方差比</span>
              <strong>{(first.explainedVariance * 100).toFixed(2)}%</strong>
            </div>
            <div className="stat">
              <span>总方差</span>
              <strong>{model.totalVariance.toFixed(3)}</strong>
            </div>
          </div>
          <div className="variance-bars" aria-label="各主成分解释方差比例">
            {model.components.map((component, index) => (
              <div className="variance-row" key={index}>
                <div className="variance-label">
                  <span>主成分 {index + 1}</span>
                  <strong>{(component.explainedVariance * 100).toFixed(2)}%</strong>
                </div>
                <div className="variance-track">
                  <div
                    className="variance-fill"
                    style={{ width: `${Math.max(2, component.explainedVariance * 100)}%` }}
                  />
                </div>
                <small>
                  λ = {component.eigenvalue.toFixed(3)} · v = ({component.x1.toFixed(3)},{' '}
                  {component.x2.toFixed(3)})
                </small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="pca-inference-heading">
        <div className="panel-head">
          <h2 id="pca-inference-heading">在线降维与重构</h2>
          <p>输入新样本，减去均值后投影到第一主成分，再反向重构回二维坐标。</p>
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
            <span>一维坐标与重构结果</span>
            <strong>z = {projection.score.toFixed(3)}</strong>
            <small>
              重构 (x̂1, x̂2) = ({projection.reconstructed[0].toFixed(2)},{' '}
              {projection.reconstructed[1].toFixed(2)}) · 方向 ({first.x1.toFixed(3)},{' '}
              {first.x2.toFixed(3)})
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
