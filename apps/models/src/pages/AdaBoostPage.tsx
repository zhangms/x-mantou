import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictAdaBoost,
  trainAdaBoost,
  type AdaBoostRow,
} from '../models/adaboost';

const meta = getModelMeta('adaboost');
const initialOptions = { rounds: 20 };

export function AdaBoostPage() {
  const dataset = useDataset<AdaBoostRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1.5);
  const [input2, setInput2] = useState(1.5);

  const model = useMemo(
    () => (dataset.data ? trainAdaBoost(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const prediction = predictAdaBoost(model, x1, x2);
      return {
        label: prediction.label,
        confidence: prediction.confidence,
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
  const prediction = predictAdaBoost(model, input1, input2);
  const firstError = model.stumps[0]?.weightedError ?? 0;
  const domain: [number, number, number, number] = [
    Math.min(...rows.map((row) => row.x1)) - 0.6,
    Math.max(...rows.map((row) => row.x1)) + 0.6,
    Math.min(...rows.map((row) => row.x2)) - 0.6,
    Math.max(...rows.map((row) => row.x2)) + 0.6,
  ];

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
            <h2>决策树桩集成后的分类区域</h2>
            <p>背景色表示 AdaBoost 组合多个单层决策树桩后的预测区域；第一象限正类被多棵树桩共同“包围”出来。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={2}
            domain={domain}
            ariaLabel="AdaBoost 集成决策区域与第一象限样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每轮选择加权错误最小的决策树桩，提高被误分类样本权重后继续训练。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>最大树桩数量</span>
              <input
                type="number"
                min="5"
                max="60"
                step="5"
                value={draft.rounds}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    rounds: Math.min(60, Math.max(5, Math.round(Number(event.target.value) || 5))),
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
              <span>实际树桩数</span>
              <strong>{model.rounds}</strong>
            </div>
            <div className="stat">
              <span>训练准确率</span>
              <strong>{(model.trainingAccuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>首轮加权错误</span>
              <strong>{firstError.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="训练错误率" />
          <code className="formula">
            α_t = ½·ln((1-ε_t)/ε_t) · w_i ← w_i·exp(-α_t·y_i·h_t(x_i))
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="adaboost-inference-heading">
        <div className="panel-head">
          <h2 id="adaboost-inference-heading">加权投票推理</h2>
          <p>输入新的二维坐标，所有决策树桩各自投票并乘以自身权重，符号决定最终类别。</p>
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
            <span>预测类别</span>
            <strong>
              类别 {prediction.label}（{prediction.label === 1 ? '正类' : '负类'}）
            </strong>
            <small>
              加权得分 Σα·h(x) = {prediction.score.toFixed(3)} · 置信度{' '}
              {(prediction.confidence * 100).toFixed(1)}% · 树桩数 {model.rounds}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
