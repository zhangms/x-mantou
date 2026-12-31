import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { BoostingPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictGradientBoosting,
  trainGradientBoosting,
  type BoostingSample,
} from '../models/gradientBoosting';

const meta = getModelMeta('gradient-boosting');
const initialOptions = { trees: 40, maxDepth: 3, learningRate: 0.15 };

export function GradientBoostingPage() {
  const dataset = useDataset<BoostingSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [inputX, setInputX] = useState(0.4);

  const model = useMemo(
    () => (dataset.data ? trainGradientBoosting(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const finalLoss = model.history.at(-1)?.loss ?? 0;
  const prediction = predictGradientBoosting(model, inputX);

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
            <h2>样本与逐轮提升曲线</h2>
            <p>蓝色点是训练样本，金色分段曲线是累加多棵回归树后的预测结果。</p>
          </div>
          <BoostingPlot rows={rows} model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每轮用浅层回归树拟合残差，按学习率累加到当前预测。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>树的数量</span>
              <input
                type="number"
                min="5"
                max="80"
                step="1"
                value={draft.trees}
                onChange={(event) =>
                  setDraft({ ...draft, trees: Math.min(80, Math.max(5, Math.round(Number(event.target.value) || 5))) })
                }
              />
            </label>
            <label className="field">
              <span>树最大深度</span>
              <input
                type="number"
                min="1"
                max="4"
                step="1"
                value={draft.maxDepth}
                onChange={(event) =>
                  setDraft({ ...draft, maxDepth: Math.min(4, Math.max(1, Math.round(Number(event.target.value) || 1))) })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.02"
                max="0.5"
                step="0.02"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.min(0.5, Math.max(0.02, Number(event.target.value) || 0.02)) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>均方误差</span>
              <strong>{finalLoss.toFixed(4)}</strong>
            </div>
            <div className="stat">
              <span>树的数量</span>
              <strong>{model.treeCount}</strong>
            </div>
            <div className="stat">
              <span>基础预测 F₀</span>
              <strong>{model.base.toFixed(2)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="均方误差损失" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="gb-inference-heading">
        <div className="panel-head">
          <h2 id="gb-inference-heading">在线推理</h2>
          <p>输入新的 x，依次通过所有树并把输出按学习率累加。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>输入 x</span>
            <input
              type="number"
              step="0.1"
              value={inputX}
              onChange={(event) => setInputX(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测值 ŷ</span>
            <strong>{prediction.toFixed(3)}</strong>
            <small>
              F₀ = {model.base.toFixed(2)} + {model.learningRate.toFixed(2)} × {model.treeCount} 棵树输出之和
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
