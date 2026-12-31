import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictRandomForest, trainRandomForest } from '../models/randomForest';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('random-forest');
const initialOptions = { trees: 7, maxDepth: 5, minSamplesSplit: 4 };

export function RandomForestPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(4.5);
  const [input2, setInput2] = useState(4.5);

  const model = useMemo(
    () => (dataset.data ? trainRandomForest(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictRandomForest(model, x1, x2);
      return { label: result.label, confidence: result.confidence };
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
      (row) => predictRandomForest(model, row.x1, row.x2).label === row.label,
    ).length / rows.length;
  const inference = predictRandomForest(model, input1, input2);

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
            <h2>多树投票决策区域</h2>
            <p>背景色是全部决策树投票后得到的最可能类别，颜色越深表示投票越集中。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={3}
            domain={[0, 10, 0, 10]}
            ariaLabel="随机森林决策区域与样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每棵树在独立自助采样集上生长，并用袋外样本评估误差。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>树的数量</span>
              <input
                type="number"
                min="1"
                max="15"
                step="1"
                value={draft.trees}
                onChange={(event) =>
                  setDraft({ ...draft, trees: Math.min(15, Math.max(1, Math.round(Number(event.target.value) || 1))) })
                }
              />
            </label>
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
              <span>袋外准确率</span>
              <strong>{(model.oobAccuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>树的数量</span>
              <strong>{model.treeCount}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="每棵树袋外误差" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="forest-inference-heading">
        <div className="panel-head">
          <h2 id="forest-inference-heading">在线推理</h2>
          <p>每棵树独立投票，票数最多的类别获胜。</p>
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
            <span>预测类别与得票</span>
            <strong>类别 {inference.label}</strong>
            <small>
              置信度 {(inference.confidence * 100).toFixed(1)}% · 得票 [
              {inference.votes.map((count, index) => `${index}: ${count}`).join(' / ')}]
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
