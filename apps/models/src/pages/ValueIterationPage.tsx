import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { GridPolicyPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import type { GridRow } from '../models/gridWorld';
import { predictValueIterationRoute, trainValueIteration } from '../models/valueIteration';

const meta = getModelMeta('value-iteration');
const initialOptions = { gamma: 0.95, iterations: 120 };

export function ValueIterationPage() {
  const dataset = useDataset<GridRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [startRow, setStartRow] = useState(0);
  const [startCol, setStartCol] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainValueIteration(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const route = predictValueIterationRoute(model, startRow, startCol);
  const world = model.world;
  const finalDelta = model.history.at(-1)?.loss ?? 0;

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
            <h2>最优状态价值与贪心路径</h2>
            <p>格内数字是价值迭代收敛后的状态价值 V*(s)，金色折线是从所选起点沿最优动作行走的路径。</p>
          </div>
          <GridPolicyPlot
            world={world}
            values={model.values}
            path={route.path}
            label="价值迭代最优状态价值与路径"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>反复用贝尔曼最优方程扫描全部状态，直到价值变化小于阈值。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>最大迭代次数</span>
              <input
                type="number"
                min="5"
                max="300"
                step="5"
                value={draft.iterations}
                onChange={(event) =>
                  setDraft({ ...draft, iterations: Math.min(300, Math.max(5, Math.round(Number(event.target.value) || 5))) })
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
              <span>实际迭代次数</span>
              <strong>{model.iterations}</strong>
            </div>
            <div className="stat">
              <span>是否收敛</span>
              <strong>{model.converged ? '是' : '否'}</strong>
            </div>
            <div className="stat">
              <span>最大价值变化</span>
              <strong>{finalDelta.toExponential(2)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="相邻迭代最大价值变化" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="value-iteration-inference-heading">
        <div className="panel-head">
          <h2 id="value-iteration-inference-heading">在线推理</h2>
          <p>从指定起点出发，每个状态选择让 r + γV(s') 最大的动作。</p>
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
            <span>最优策略结果</span>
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
