import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictKnn, trainKnn } from '../models/knn';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('knn');
const initialOptions = { k: 5 };

export function KnnPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(4.2);
  const [input2, setInput2] = useState(4.2);

  const model = useMemo(
    () => (dataset.data ? trainKnn(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictKnn(model, x1, x2);
      return { label: result.label, confidence: result.confidence };
    },
    [model],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const accuracy =
    rows.filter((row) => predictKnn(model, row.x1, row.x2).label === row.label).length /
    rows.length;
  const inference = predictKnn(model, input1, input2);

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
            <h2>近邻投票决策区域</h2>
            <p>K 越小平滑区域越碎，K 越大边界越平滑；背景色由附近 K 个样本的多数票决定。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={model.classCount}
            domain={[0, 10, 0, 10]}
            ariaLabel="K 近邻决策区域与样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>KNN 没有参数训练过程，只保存样本并选择邻居数量 K。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>邻居数量 K</span>
              <input
                type="number"
                min="1"
                max="21"
                step="1"
                value={draft.k}
                onChange={(event) =>
                  setDraft({ ...draft, k: Math.min(21, Math.max(1, Math.round(Number(event.target.value) || 1))) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '准备中…' : '重新加载样本'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>训练准确率</span>
              <strong>{(accuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>邻居数量 K</span>
              <strong>{model.k}</strong>
            </div>
            <div className="stat">
              <span>保存样本数</span>
              <strong>{model.samples.length}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="knn-inference-heading">
        <div className="panel-head">
          <h2 id="knn-inference-heading">在线推理</h2>
          <p>计算到全部训练样本的距离，取最近的 K 个邻居投票。</p>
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
            <span>预测类别与投票置信度</span>
            <strong>类别 {inference.label}</strong>
            <small>
              置信度 {(inference.confidence * 100).toFixed(1)}% · 邻居类别 [
              {inference.neighborLabels.join(', ')}] · 最近距离{' '}
              {inference.neighborDistances[0]?.toFixed(2) ?? '0.00'}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
