import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { SequenceProbPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictRlhf, trainRlhf, type RlhfRow } from '../models/rlhf';

const meta = getModelMeta('rlhf');
const initialOptions = { epochs: 400, learningRate: 0.8, policySteps: 120, policyRate: 0.25, klBeta: 0.05 };

export function RlhfPage() {
  const dataset = useDataset<RlhfRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);

  const model = useMemo(
    () => (dataset.data ? trainRlhf(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const prediction = predictRlhf(model);

  const runTraining = () => {
    if (running) {
      return;
    }
    setRunning(true);
    window.setTimeout(() => {
      setApplied({ ...draft });
      setRunning(false);
    }, 120);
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
            <h2>对齐后的回答风格分布</h2>
            <p>策略经过 PPO 与 KL 惩罚优化后，对四种回答风格的最终概率分布。</p>
          </div>
          <SequenceProbPlot
            vocabulary={model.styles}
            probabilities={prediction.probabilities}
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>第一阶段用偏好对比训练奖励模型，第二阶段用 PPO 裁剪目标与 KL 惩罚优化策略。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>奖励模型轮数</span>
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
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.05"
                max="2"
                step="0.05"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.min(2, Math.max(0.05, Number(event.target.value) || 0.05)) })
                }
              />
            </label>
            <label className="field">
              <span>KL 系数 β</span>
              <input
                type="number"
                min="0"
                max="1"
                step="0.05"
                value={draft.klBeta}
                onChange={(event) =>
                  setDraft({ ...draft, klBeta: Math.min(1, Math.max(0, Number(event.target.value) || 0)) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>偏好准确率</span>
              <strong>{(model.preferenceAccuracy * 100).toFixed(0)}%</strong>
            </div>
            <div className="stat">
              <span>最优回答风格</span>
              <strong>{prediction.bestStyle}</strong>
            </div>
            <div className="stat">
              <span>期望奖励</span>
              <strong>{prediction.expectedReward.toFixed(2)}</strong>
            </div>
          </div>
          <LossChart history={model.rewardLoss} label="奖励模型偏好损失" />
          <LossChart history={model.policyHistory} label="PPO 目标：期望奖励 - β·KL" />
          <code className="formula">
            L_reward = -log σ(r(x, y_w) - r(x, y_l)) · L_PPO = E[min(ρA, clip(ρ)A)] - β·KL(π‖π_ref)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="rlhf-inference-heading">
        <div className="panel-head">
          <h2 id="rlhf-inference-heading">对齐结果推理</h2>
          <p>读取奖励模型对四种回答风格的打分，以及当前策略最终选择的分布。</p>
        </div>
        <div className="inference-grid">
          <div className="result-box" aria-live="polite">
            <span>策略与奖励模型输出</span>
            <strong>
              {prediction.bestStyle}（{(prediction.probabilities[prediction.bestIndex] * 100).toFixed(1)}%）
            </strong>
            <small>
              奖励得分：
              {model.styles
                .map((style, index) => `${style} ${model.rewardScores[index].toFixed(2)}`)
                .join(' · ')}
              {' '}· KL {prediction.klDivergence.toFixed(2)} · 奖励权重 [
              {model.weights.map((weight) => weight.toFixed(2)).join(', ')}]
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
