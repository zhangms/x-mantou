import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { GridPolicyPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import type { GridRow } from '../models/gridWorld';
import { predictReinforceAction, predictReinforceRoute, trainReinforce } from '../models/reinforce';

const meta = getModelMeta('reinforce');
const initialOptions = { episodes: 3000, learningRate: 0.01, gamma: 0.95 };
const actionLabels = ['上', '右', '下', '左'];

export function ReinforcePage() {
  const dataset = useDataset<GridRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [startRow, setStartRow] = useState(0);
  const [startCol, setStartCol] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainReinforce(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const route = predictReinforceRoute(model, startRow, startCol);
  const action = predictReinforceAction(model, startRow, startCol);
  const world = model.world;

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
            <h2>策略得分与贪心路径</h2>
            <p>格内数字是该状态最大的策略 logit，金色折线是采样策略收敛后取最大概率动作得到的路径。</p>
          </div>
          <GridPolicyPlot
            world={world}
            values={model.logits.map((row) => row.map((actions) => Math.max(...actions)))}
            path={route.path}
            label="REINFORCE 策略得分与贪心路径"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每轮完整采样一条轨迹，用折扣回报减去基线得到优势，再对策略 logits 做梯度上升。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>采样轮数</span>
              <input
                type="number"
                min="200"
                max="6000"
                step="100"
                value={draft.episodes}
                onChange={(event) =>
                  setDraft({ ...draft, episodes: Math.min(6000, Math.max(200, Math.round(Number(event.target.value) || 200))) })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.001"
                max="0.05"
                step="0.005"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.min(0.05, Math.max(0.001, Number(event.target.value) || 0.001)) })
                }
              />
            </label>
            <label className="field">
              <span>折扣因子 γ</span>
              <input
                type="number"
                min="0.8"
                max="0.99"
                step="0.01"
                value={draft.gamma}
                onChange={(event) =>
                  setDraft({ ...draft, gamma: Math.min(0.99, Math.max(0.8, Number(event.target.value) || 0.8)) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>平均训练回报</span>
              <strong>{model.averageReward.toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>策略路径步数</span>
              <strong>{route.path.length - 1}</strong>
            </div>
            <div className="stat">
              <span>是否到达终点</span>
              <strong>{route.reachedGoal ? '是' : '否'}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="每轮平均累计奖励" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="reinforce-inference-heading">
        <div className="panel-head">
          <h2 id="reinforce-inference-heading">在线推理</h2>
          <p>给定状态时按当前策略概率选择动作，关闭随机性后取概率最大的动作形成路径。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>起点行（0–{world.rows - 1}）</span>
            <input
              type="number"
              min="0"
              max={world.rows - 1}
              step="1"
              value={startRow}
              onChange={(event) => setStartRow(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>起点列（0–{world.cols - 1}）</span>
            <input
              type="number"
              min="0"
              max={world.cols - 1}
              step="1"
              value={startCol}
              onChange={(event) => setStartCol(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>策略预测</span>
            <strong>
              {actionLabels[action.action] ?? action.action}（
              {(action.probabilities[action.action] * 100).toFixed(1)}%）
            </strong>
            <small>
              策略路径：{route.reachedGoal ? '到达终点' : '未到达终点'} · 步数 {route.path.length - 1} · 概率{' '}
              {action.probabilities.map((value) => value.toFixed(2)).join(' / ')}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
