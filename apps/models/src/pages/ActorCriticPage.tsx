import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { GridPolicyPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictActorCriticAction, predictActorCriticRoute, trainActorCritic } from '../models/actorCritic';
import type { GridRow } from '../models/gridWorld';

const meta = getModelMeta('actor-critic');
const initialOptions = { episodes: 2000, actorRate: 0.08, criticRate: 0.15 };
const actionLabels = ['上', '右', '下', '左'];

export function ActorCriticPage() {
  const dataset = useDataset<GridRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [startRow, setStartRow] = useState(0);
  const [startCol, setStartCol] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainActorCritic(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const route = predictActorCriticRoute(model, startRow, startCol);
  const action = predictActorCriticAction(model, startRow, startCol);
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
            <h2>状态价值与贪心路径</h2>
            <p>格内数字是 Critic 估计的状态价值 V(s)，金色折线是按 Actor 最优动作得到的路径。</p>
          </div>
          <GridPolicyPlot
            world={world}
            values={model.values}
            path={route.path}
            label="Actor-Critic 状态价值与贪心路径"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每一步用 Critic 估计时序差分误差，再同时更新状态价值网络（表）与策略 logits。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>训练轮数</span>
              <input
                type="number"
                min="200"
                max="4000"
                step="100"
                value={draft.episodes}
                onChange={(event) =>
                  setDraft({ ...draft, episodes: Math.min(4000, Math.max(200, Math.round(Number(event.target.value) || 200))) })
                }
              />
            </label>
            <label className="field">
              <span>Actor 学习率</span>
              <input
                type="number"
                min="0.01"
                max="0.4"
                step="0.01"
                value={draft.actorRate}
                onChange={(event) =>
                  setDraft({ ...draft, actorRate: Math.min(0.4, Math.max(0.01, Number(event.target.value) || 0.01)) })
                }
              />
            </label>
            <label className="field">
              <span>Critic 学习率</span>
              <input
                type="number"
                min="0.01"
                max="0.5"
                step="0.01"
                value={draft.criticRate}
                onChange={(event) =>
                  setDraft({ ...draft, criticRate: Math.min(0.5, Math.max(0.01, Number(event.target.value) || 0.01)) })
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

      <section className="panel inference-panel" aria-labelledby="actorcritic-inference-heading">
        <div className="panel-head">
          <h2 id="actorcritic-inference-heading">在线推理</h2>
          <p>给定状态时 Actor 输出动作概率，Critic 给出当前状态价值估计。</p>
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
            <span>动作预测</span>
            <strong>
              {actionLabels[action.action] ?? action.action}（
              {(action.probabilities[action.action] * 100).toFixed(1)}%）
            </strong>
            <small>
              状态价值 {model.values[startRow]?.[startCol]?.toFixed(2) ?? '0.00'} · 策略路径{' '}
              {route.reachedGoal ? '到达终点' : '未到达终点'} · 步数 {route.path.length - 1}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
