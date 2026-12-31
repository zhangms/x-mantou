import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictRbf, trainRbf } from '../models/rbf';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('rbf');
const initialOptions = { centers: 8, sigma: 0.8, learningRate: 1.2, epochs: 400 };

export function RbfPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(0.8);
  const [input2, setInput2] = useState(0.4);

  const model = useMemo(
    () => (dataset.data ? trainRbf(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictRbf(model, x1, x2);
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
    rows.filter((row) => predictRbf(model, row.x1, row.x2).label === row.label).length /
    rows.length;
  const inference = predictRbf(model, input1, input2);
  const finalLoss = model.history.at(-1)?.loss ?? 0;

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
            <h2>径向基感受野决策区域</h2>
            <p>背景色由多个局部径向基函数加权组合而成，能圈出同心圆的正类区域。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={2}
            domain={[-2.6, 2.6, -2.6, 2.6]}
            ariaLabel="RBF 网络决策区域与同心圆样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>固定径向基中心，通过交叉熵梯度下降学习输出权重与偏置。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>中心数量</span>
              <input
                type="number"
                min="2"
                max="12"
                step="1"
                value={draft.centers}
                onChange={(event) =>
                  setDraft({ ...draft, centers: Math.min(12, Math.max(2, Math.round(Number(event.target.value) || 2))) })
                }
              />
            </label>
            <label className="field">
              <span>基函数宽度 σ</span>
              <input
                type="number"
                min="0.2"
                max="2"
                step="0.1"
                value={draft.sigma}
                onChange={(event) =>
                  setDraft({ ...draft, sigma: Math.min(2, Math.max(0.2, Number(event.target.value) || 0.2)) })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.1"
                max="3"
                step="0.1"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.min(3, Math.max(0.1, Number(event.target.value) || 0.1)) })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="50"
                max="1000"
                step="50"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({ ...draft, epochs: Math.min(1000, Math.max(50, Math.round(Number(event.target.value) || 50))) })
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
              <span>隐藏中心数</span>
              <strong>{model.centers.length}</strong>
            </div>
            <div className="stat">
              <span>交叉熵损失</span>
              <strong>{finalLoss.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="交叉熵损失" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="rbf-inference-heading">
        <div className="panel-head">
          <h2 id="rbf-inference-heading">在线推理</h2>
          <p>计算输入到每个中心的径向基激活，线性组合后输出正类概率。</p>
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
              类别 {inference.label === 1 ? '正类 (1)' : '负类 (0)'} · 隐藏激活 [
              {inference.activations.map((value) => value.toFixed(2)).join(', ')}]
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
