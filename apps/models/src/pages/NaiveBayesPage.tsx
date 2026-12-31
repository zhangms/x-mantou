import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictGaussianNaiveBayes,
  trainGaussianNaiveBayes,
} from '../models/naiveBayes';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('naive-bayes');
const initialOptions = { varianceSmoothing: 0.2 };

export function NaiveBayesPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(2.2);
  const [input2, setInput2] = useState(2.2);

  const model = useMemo(
    () =>
      dataset.data
        ? trainGaussianNaiveBayes(dataset.data.rows, applied)
        : null,
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictGaussianNaiveBayes(model, x1, x2);
      return { label: result.label, confidence: result.probability };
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
    rows.filter(
      (row) => predictGaussianNaiveBayes(model, row.x1, row.x2).label === row.label,
    ).length / rows.length;
  const inference = predictGaussianNaiveBayes(model, input1, input2);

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
            <h2>后验概率决策区域</h2>
            <p>背景色表示模型按高斯条件概率与先验概率计算出的最可能类别。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={model.classes.length}
            domain={[-1, 6, -1, 6]}
            ariaLabel="朴素贝叶斯决策区域与三类别样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>训练阶段统计每个类别的先验概率、均值和方差。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>方差平滑 ε</span>
              <input
                type="number"
                min="0.01"
                max="2"
                step="0.05"
                value={draft.varianceSmoothing}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    varianceSmoothing: Math.min(2, Math.max(0.01, Number(event.target.value) || 0.01)),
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
              <span>训练准确率</span>
              <strong>{(accuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>类别数量</span>
              <strong>{model.classes.length}</strong>
            </div>
            <div className="stat">
              <span>方差平滑</span>
              <strong>{model.varianceSmoothing.toFixed(2)}</strong>
            </div>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">类别</th>
                  <th scope="col">先验</th>
                  <th scope="col">均值</th>
                  <th scope="col">方差</th>
                </tr>
              </thead>
              <tbody>
                {model.classes.map((stats, index) => (
                  <tr key={index}>
                    <td>{index}</td>
                    <td>{stats.prior.toFixed(2)}</td>
                    <td>
                      ({stats.mean[0].toFixed(2)}, {stats.mean[1].toFixed(2)})
                    </td>
                    <td>
                      ({stats.variance[0].toFixed(2)}, {stats.variance[1].toFixed(2)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="nb-inference-heading">
        <div className="panel-head">
          <h2 id="nb-inference-heading">在线推理</h2>
          <p>计算各类别对数后验概率，再用 Softmax 归一化为概率分布。</p>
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
            <span>预测类别与后验概率</span>
            <strong>类别 {inference.label}</strong>
            <small>
              {(inference.probability * 100).toFixed(1)}% · 各类别：
              {inference.posteriors
                .map((value, index) => `${index}: ${(value * 100).toFixed(1)}%`)
                .join(' / ')}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
