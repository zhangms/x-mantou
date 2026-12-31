import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { GridPolicyPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  solveQRoute,
  trainQLearning,
} from '../models/qlearning';
import type { GridRow } from '../models/gridWorld';

const meta = getModelMeta('q-learning');
const initialOptions = { episodes: 800, alpha: 0.2, epsilon: 0.3 };

export function QLearningPage() {
  const dataset = useDataset<GridRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [startRow, setStartRow] = useState(0);
  const [startCol, setStartCol] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainQLearning(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const route = solveQRoute(model, startRow, startCol);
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
            <h2>网格价值与贪心路径</h2>
            <p>格内数字是该状态的最大 Q 值，金色折线是从所选起点出发的贪心策略路径。</p>
          </div>
          <GridPolicyPlot
            world={model.world}
            values={model.qTable.map((row) => row.map((actions) => Math.max(...actions)))}
            path={route.path}
            label="Q-Learning 网格价值与贪心策略路径"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每轮从起点出发，用 ε-贪心探索并按时序差分更新 Q 表。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>训练轮数</span>
              <input
                type="number"
                min="100"
                max="3000"
                step="50"
                value={draft.episodes}
                onChange={(event) =>
                  setDraft({ ...draft, episodes: Math.min(3000, Math.max(100, Math.round(Number(event.target.value) || 100))) })
                }
              />
            </label>
            <label className="field">
              <span>学习率 α</span>
              <input
                type="number"
                min="0.05"
                max="1"
                step="0.05"
                value={draft.alpha}
                onChange={(event) =>
                  setDraft({ ...draft, alpha: Math.min(1, Math.max(0.05, Number(event.target.value) || 0.05)) })
                }
              />
            </label>
            <label className="field">
              <span>探索率 ε</span>
              <input
                type="number"
                min="0.01"
                max="0.9"
                step="0.05"
                value={draft.epsilon}
                onChange={(event) =>
                  setDraft({ ...draft, epsilon: Math.min(0.9, Math.max(0.01, Number(event.target.value) || 0.01)) })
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

      <section className="panel inference-panel" aria-labelledby="qlearning-inference-heading">
        <div className="panel-head">
          <h2 id="qlearning-inference-heading">在线推理</h2>
          <p>关闭探索之后，从指定起点按每个状态的最大 Q 值贪心行走。</p>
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
            <span>贪心策略结果</span>
            <strong>{route.reachedGoal ? '到达终点' : '未到达终点'}</strong>
            <small>
              步数 {route.path.length - 1} · 回报 {route.reward.toFixed(2)} · 路径{' '}
              {route.path.map(([row, col]) => `(${row},${col})`).join(' → ')}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
