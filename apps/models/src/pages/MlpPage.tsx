import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictMlp, trainMlp } from '../models/mlp';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('mlp');
const initialOptions = { learningRate: 0.6, epochs: 420, hiddenSize: 8 };

export function MlpPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(0.6);
  const [input2, setInput2] = useState(0.2);

  const model = useMemo(
    () => (dataset.data ? trainMlp(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictMlp(model, x1, x2);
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
    rows.filter((row) => predictMlp(model, row.x1, row.x2).label === row.label).length /
    rows.length;
  const inference = predictMlp(model, input1, input2);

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
            <h2>非线性决策边界</h2>
            <p>双月形样本交错分布，隐藏层让背景区域形成弯曲的分界。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={2}
            domain={[-2, 2, -2, 2]}
            ariaLabel="多层感知机决策边界与双月样本"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>反向传播更新输入层、隐藏层和输出层全部参数。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.05"
                max="2"
                step="0.05"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.max(0.05, Number(event.target.value) || 0.05) })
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
              <span>隐藏单元</span>
              <input
                type="number"
                min="2"
                max="16"
                step="1"
                value={draft.hiddenSize}
                onChange={(event) =>
                  setDraft({ ...draft, hiddenSize: Math.min(16, Math.max(2, Math.round(Number(event.target.value) || 2))) })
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
              <span>隐藏单元</span>
              <strong>{model.hiddenSize}</strong>
            </div>
            <div className="stat">
              <span>参数数量</span>
              <strong>{model.hiddenSize * 3 + 1}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="交叉熵损失" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="mlp-inference-heading">
        <div className="panel-head">
          <h2 id="mlp-inference-heading">在线推理</h2>
          <p>前向传播一次即可得到概率；这里把隐藏层输出也一并展示。</p>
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
              类别 {inference.label === 1 ? '正类 (1)' : '负类 (0)'} · 隐藏层输出 [
              {inference.hidden.map((value) => value.toFixed(1)).join(', ')}]
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
