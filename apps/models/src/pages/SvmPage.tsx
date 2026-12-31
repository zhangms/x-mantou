import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictSvm, trainSvm } from '../models/svm';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('svm');
const initialOptions = {
  learningRate: 0.15,
  epochs: 360,
  regularization: 0.02,
};

export function SvmPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1.2);
  const [input2, setInput2] = useState(-0.6);

  const model = useMemo(
    () => (dataset.data ? trainSvm(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictSvm(model, x1, x2);
      return { label: result.label, confidence: Math.min(1, result.margin) };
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
    rows.filter((row) => predictSvm(model, row.x1, row.x2).label === row.label).length /
    rows.length;
  const inference = predictSvm(model, input1, input2);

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
            <h2>最大间隔决策区域</h2>
            <p>背景色表示超平面两侧的类别区域，边界附近颜色最浅的位置对应间隔带。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={2}
            domain={[-3, 3, -3, 3]}
            ariaLabel="支持向量机决策区域与样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>使用 L2 正则化与合页损失的次梯度下降。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.01"
                max="1"
                step="0.01"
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
            <label className="field">
              <span>正则化 λ</span>
              <input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={draft.regularization}
                onChange={(event) =>
                  setDraft({ ...draft, regularization: Math.max(0, Number(event.target.value) || 0) })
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
              <span>权重 w</span>
              <strong>
                ({model.weight1.toFixed(2)}, {model.weight2.toFixed(2)})
              </strong>
            </div>
            <div className="stat">
              <span>偏置 b</span>
              <strong>{model.bias.toFixed(2)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="合页损失 + L2 正则" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="svm-inference-heading">
        <div className="panel-head">
          <h2 id="svm-inference-heading">在线推理</h2>
          <p>计算样本到超平面的带符号距离，符号决定类别，绝对值表示间隔。</p>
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
            <span>预测类别与间隔</span>
            <strong>类别 {inference.label}</strong>
            <small>
              score = {inference.score.toFixed(3)} · 距离边界 {inference.margin.toFixed(3)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
