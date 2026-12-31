import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { KernelPcaPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { projectKernelPca, trainKernelPca } from '../models/kernelPca';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('kernel-pca');
const initialOptions = { gamma: 1 };

export function KernelPcaPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1.75);
  const [input2, setInput2] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainKernelPca(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const query = projectKernelPca(model, input1, input2);
  const ratioFirst = model.totalVariance > 0 ? model.eigenvalues[0] / model.totalVariance : 0;
  const ratioSecond = model.totalVariance > 0 ? model.eigenvalues[1] / model.totalVariance : 0;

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
            <h2>核主成分二维投影</h2>
            <p>同心圆数据结构在线性空间中不可分，但在 RBF 核主成分空间中内外圈沿第一主成分被拉成分离的两簇。</p>
          </div>
          <KernelPcaPlot rows={rows} model={model} query={query} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>用 RBF 核构造样本相似度矩阵，双向中心化后做特征分解，取最大的两个特征向量作为投影坐标。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>核宽度参数 γ</span>
              <input
                type="number"
                min="0.2"
                max="5"
                step="0.1"
                value={draft.gamma}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    gamma: Math.min(5, Math.max(0.2, Number(event.target.value) || 0.2)),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '分解中…' : '重新计算'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>PC1 方差占比</span>
              <strong>{(ratioFirst * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>PC2 方差占比</span>
              <strong>{(ratioSecond * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>第一特征值 λ₁</span>
              <strong>{model.eigenvalues[0].toFixed(3)}</strong>
            </div>
          </div>
          <code className="formula">
            K(x, x') = exp(-γ·‖x - x'‖²) · K_c = K - 1K/n - K1/n + 1ᵀK1/n²
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="kernel-pca-inference-heading">
        <div className="panel-head">
          <h2 id="kernel-pca-inference-heading">核主成分投影推理</h2>
          <p>输入新样本坐标，计算它与所有训练样本的核向量，中心化后投影到两个主成分方向。</p>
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
            <span>投影坐标 (PC1, PC2)</span>
            <strong>
              ({query[0].toFixed(3)}, {query[1].toFixed(3)})
            </strong>
            <small>
              原始坐标 ({input1.toFixed(2)}, {input2.toFixed(2)}) · γ = {model.gamma.toFixed(2)} ·
              方差比 {(ratioFirst * 100).toFixed(1)}% / {(ratioSecond * 100).toFixed(1)}%
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
