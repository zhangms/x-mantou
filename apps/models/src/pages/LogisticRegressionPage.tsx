import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictLogisticRegression,
  trainLogisticRegression,
} from '../models/logisticRegression';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('logistic-regression');
const initialOptions = { learningRate: 0.35, epochs: 420 };

export function LogisticRegressionPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1.2);
  const [input2, setInput2] = useState(0.8);

  const model = useMemo(
    () =>
      dataset.data
        ? trainLogisticRegression(dataset.data.rows, applied)
        : null,
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictLogisticRegression(model, x1, x2);
      return {
        label: result.label,
        confidence: Math.abs(result.probability - 0.5) * 2,
      };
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
      (row) => predictLogisticRegression(model, row.x1, row.x2).label === row.label,
    ).length / rows.length;
  const inference = predictLogisticRegression(model, input1, input2);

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
            <h2>决策区域与样本分布</h2>
            <p>背景色表示模型预测的类别区域，横竖坐标分别是特征 x1 与 x2。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={2}
            domain={[-3, 3, -3, 3]}
            ariaLabel="逻辑回归决策区域与样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>通过梯度下降最小化二元交叉熵损失。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.01"
                max="2"
                step="0.05"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.max(0.01, Number(event.target.value) || 0.01) })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="20"
                max="2000"
                step="20"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({ ...draft, epochs: Math.max(20, Math.round(Number(event.target.value) || 20)) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>权重 w₁</span>
              <strong>{model.weight1.toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>权重 w₂</span>
              <strong>{model.weight2.toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>训练准确率</span>
              <strong>{(accuracy * 100).toFixed(1)}%</strong>
            </div>
          </div>
          <LossChart history={model.history} label="交叉熵损失" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="logistic-inference-heading">
        <div className="panel-head">
          <h2 id="logistic-inference-heading">在线推理</h2>
          <p>输入两个特征，输出属于正类的概率与预测类别。</p>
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
            <span>预测概率与类别</span>
            <strong>{(inference.probability * 100).toFixed(1)}%</strong>
            <small>
              类别 {inference.label === 1 ? '正类 (1)' : '负类 (0)'} · z ={' '}
              {(model.weight1 * input1 + model.weight2 * input2 + model.bias).toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
