import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictDecisionTree,
  trainDecisionTree,
} from '../models/decisionTree';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('decision-tree');
const initialOptions = { maxDepth: 4, minSamplesSplit: 5 };

export function DecisionTreePage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(5);
  const [input2, setInput2] = useState(5);

  const model = useMemo(
    () => (dataset.data ? trainDecisionTree(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictDecisionTree(model, x1, x2);
      return {
        label: result.label,
        confidence: result.confidence,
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
    rows.filter(
      (row) => predictDecisionTree(model, row.x1, row.x2).label === row.label,
    ).length / rows.length;
  const inference = predictDecisionTree(model, input1, input2);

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
            <h2>轴对齐决策区域</h2>
            <p>每个色块都是由若干“特征 ≤ 阈值”规则切出的区域，边界与坐标轴平行。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={model.classCount}
            domain={[0, 11, 0, 11]}
            ariaLabel="决策树决策区域与样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>通过最小化加权基尼不纯度递归寻找最优切分。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>最大深度</span>
              <input
                type="number"
                min="1"
                max="6"
                step="1"
                value={draft.maxDepth}
                onChange={(event) =>
                  setDraft({ ...draft, maxDepth: Math.min(6, Math.max(1, Math.round(Number(event.target.value) || 1))) })
                }
              />
            </label>
            <label className="field">
              <span>最小分裂样本</span>
              <input
                type="number"
                min="2"
                max="20"
                step="1"
                value={draft.minSamplesSplit}
                onChange={(event) =>
                  setDraft({ ...draft, minSamplesSplit: Math.min(20, Math.max(2, Math.round(Number(event.target.value) || 2))) })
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
              <span>节点数量</span>
              <strong>{model.nodeCount}</strong>
            </div>
            <div className="stat">
              <span>根节点不纯度</span>
              <strong>{model.root.impurity.toFixed(3)}</strong>
            </div>
          </div>
          <div className="tree-summary">
            <h3>根节点划分</h3>
            {model.root.feature === undefined ? (
              <p>当前参数下根节点直接作为叶子。</p>
            ) : (
              <code className="formula">
                {model.root.feature === 0 ? 'x1' : 'x2'} ≤ {model.root.threshold?.toFixed(2)} 走向左子树，否则走向右子树
              </code>
            )}
          </div>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="tree-inference-heading">
        <div className="panel-head">
          <h2 id="tree-inference-heading">在线推理</h2>
          <p>从根节点沿条件一路走到叶子，路径上的条件说明了分类依据。</p>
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
            <span>预测类别与置信度</span>
            <strong>类别 {inference.label}</strong>
            <small>叶子纯度 {(inference.confidence * 100).toFixed(1)}%</small>
          </div>
        </div>
        <div className="decision-path">
          <h3>决策路径</h3>
          <ol>
            {(inference.path.length > 0 ? inference.path : ['到达根节点叶子']).map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
