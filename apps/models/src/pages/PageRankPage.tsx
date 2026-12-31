import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { PageRankPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  outgoingOf,
  rankOrder,
  trainPageRank,
  type GraphEdge,
} from '../models/pagerank';

const meta = getModelMeta('pagerank');
const initialOptions = { damping: 0.85, iterations: 50 };

export function PageRankPage() {
  const dataset = useDataset<GraphEdge>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [selectedNode, setSelectedNode] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainPageRank(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const node = Math.min(model.nodeCount - 1, Math.max(0, Math.round(selectedNode)));
  const order = rankOrder(model);
  const rank = order.indexOf(node) + 1;
  const outgoing = outgoingOf(model, node);
  const finalResidual = model.history.at(-1)?.loss ?? 0;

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
            <h2>链接图与节点重要性</h2>
            <p>节点越大、颜色越深表示 PageRank 分值越高；当前选中的节点用金色高亮。</p>
          </div>
          <PageRankPlot model={model} selectedNode={node} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>设置阻尼系数与最大迭代次数，反复执行幂迭代直到残差收敛。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>阻尼系数 d</span>
              <input
                type="number"
                min="0.5"
                max="0.95"
                step="0.05"
                value={draft.damping}
                onChange={(event) =>
                  setDraft({ ...draft, damping: Math.min(0.95, Math.max(0.5, Number(event.target.value) || 0.5)) })
                }
              />
            </label>
            <label className="field">
              <span>最大迭代次数</span>
              <input
                type="number"
                min="5"
                max="100"
                step="5"
                value={draft.iterations}
                onChange={(event) =>
                  setDraft({ ...draft, iterations: Math.min(100, Math.max(5, Math.round(Number(event.target.value) || 5))) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '迭代中…' : '重新计算分值'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>实际迭代次数</span>
              <strong>{model.iterations}</strong>
            </div>
            <div className="stat">
              <span>最终残差</span>
              <strong>{finalResidual.toFixed(6)}</strong>
            </div>
            <div className="stat">
              <span>排名第一节点</span>
              <strong>节点 {order[0]}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="迭代残差" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="pagerank-inference-heading">
        <div className="panel-head">
          <h2 id="pagerank-inference-heading">在线查询</h2>
          <p>选择节点编号，查看它的 PageRank 分值、全局排名与出链。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>节点编号（0–{model.nodeCount - 1}）</span>
            <input
              type="number"
              min="0"
              max={model.nodeCount - 1}
              step="1"
              value={selectedNode}
              onChange={(event) => setSelectedNode(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>节点分值与排名</span>
            <strong>{model.scores[node].toFixed(4)}</strong>
            <small>
              全局第 {rank} 名 · 出度 {model.outDegree[node]} · 出链{' '}
              {outgoing.length > 0 ? outgoing.join(', ') : '无'}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
