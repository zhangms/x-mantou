import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { AnomalyPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictIsolationForest,
  trainIsolationForest,
} from '../models/isolationForest';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('isolation-forest');
const initialOptions = { trees: 24, sampleSize: 16, threshold: 0.6 };

export function IsolationForestPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(3.6);
  const [input2, setInput2] = useState(2.6);

  const model = useMemo(
    () => (dataset.data ? trainIsolationForest(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const trueAnomalies = rows.filter((row) => row.label === 1).length;
  let detectedCount = 0;
  let truePositiveCount = 0;
  let falsePositiveCount = 0;
  for (let index = 0; index < rows.length; index += 1) {
    if (model.scores[index] >= model.threshold) {
      detectedCount += 1;
      if (rows[index].label === 1) {
        truePositiveCount += 1;
      } else {
        falsePositiveCount += 1;
      }
    }
  }
  const inference = predictIsolationForest(model, input1, input2);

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
            <h2>异常分数与判定结果</h2>
            <p>蓝色点是异常分数超过阈值的样本，金色点判为正常；孤立森林通过随机切分让离群点更早被隔离。</p>
          </div>
          <AnomalyPlot rows={rows} scores={model.scores} threshold={model.threshold} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>调整树的数量、子采样规模与判定阈值，重新构建随机切分树。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>树的数量</span>
              <input
                type="number"
                min="8"
                max="48"
                step="4"
                value={draft.trees}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    trees: Math.min(48, Math.max(8, Math.round(Number(event.target.value) || 8))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>子采样大小</span>
              <input
                type="number"
                min="4"
                max="32"
                step="2"
                value={draft.sampleSize}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    sampleSize: Math.min(32, Math.max(4, Math.round(Number(event.target.value) || 4))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>异常阈值</span>
              <input
                type="number"
                min="0.4"
                max="0.8"
                step="0.05"
                value={draft.threshold}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    threshold: Math.min(0.8, Math.max(0.4, Number(event.target.value) || 0.4)),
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
              <span>判定异常点数</span>
              <strong>{detectedCount}</strong>
            </div>
            <div className="stat">
              <span>命中真实异常</span>
              <strong>
                {truePositiveCount} / {trueAnomalies}
              </strong>
            </div>
            <div className="stat">
              <span>误报正常点</span>
              <strong>{falsePositiveCount}</strong>
            </div>
          </div>
          <code className="formula">
            s(x, n) = 2^(-E[h(x)] / c(n)) · c(n) = 2H(n-1) - 2(n-1)/n
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="isolation-inference-heading">
        <div className="panel-head">
          <h2 id="isolation-inference-heading">在线推理</h2>
          <p>输入新样本坐标，沿每棵树走到叶子并统计平均路径长度，换算为异常分数。</p>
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
            <span>异常分数</span>
            <strong>{inference.score.toFixed(3)}</strong>
            <small>
              判定：{inference.anomaly ? '异常点' : '正常点'} · 阈值{' '}
              {model.threshold.toFixed(2)} · {model.treeCount} 棵树 · 子采样 {model.sampleSize}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
