import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { BanditPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictBandit,
  trainUcbBandit,
  type BanditRow,
} from '../models/bandit';

const meta = getModelMeta('bandit');
const initialOptions = { pulls: 600, exploration: 0.8 };

export function BanditPage() {
  const dataset = useDataset<BanditRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [queryExploration, setQueryExploration] = useState(0.8);

  const model = useMemo(
    () => (dataset.data ? trainUcbBandit(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const inference = predictBandit(model, queryExploration);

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
            <h2>各拉杆估计均值与 UCB 上界</h2>
            <p>柱子高度是当前平均奖励，竖线顶端是置信上界，横杠标出真实平均奖励的位置。</p>
          </div>
          <BanditPlot model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>模拟反复拉动拉杆：每次选择 UCB 分数最高的拉杆并观察带噪声奖励。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>总拉动次数</span>
              <input
                type="number"
                min="100"
                max="2000"
                step="100"
                value={draft.pulls}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    pulls: Math.min(2000, Math.max(100, Math.round(Number(event.target.value) || 100))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>探索系数 c</span>
              <input
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={draft.exploration}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    exploration: Math.min(2, Math.max(0, Number(event.target.value) || 0)),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '模拟中…' : '重新模拟'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>真实最优臂</span>
              <strong>拉杆 {model.bestArm + 1}</strong>
            </div>
            <div className="stat">
              <span>估计最优臂</span>
              <strong>拉杆 {model.estimatedBestArm + 1}</strong>
            </div>
            <div className="stat">
              <span>累计遗憾</span>
              <strong>{model.totalRegret.toFixed(2)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="累计遗憾" />
          <code className="formula">
            UCB_i(t) = μ̂_i + c · √(ln t / n_i)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="bandit-inference-heading">
        <div className="panel-head">
          <h2 id="bandit-inference-heading">下一步选择推理</h2>
          <p>输入新的探索系数，根据当前各臂估计均值与拉取次数计算下一轮应拉动的拉杆。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>UCB 探索系数 c</span>
            <input
              type="number"
              min="0"
              max="2"
              step="0.1"
              value={queryExploration}
              onChange={(event) =>
                setQueryExploration(
                  Math.min(2, Math.max(0, Number(event.target.value) || 0)),
                )
              }
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>推荐拉动的拉杆</span>
            <strong>拉杆 {inference.arm}</strong>
            <small>
              UCB 分数 {inference.score.toFixed(3)} · 当前估计均值{' '}
              {inference.mean.toFixed(3)} · 已拉取{' '}
              {model.pulls[inference.arm - 1]} 次
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
