import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { LvqPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictLvq, trainLvq, type LvqRow } from '../models/lvq';

const meta = getModelMeta('lvq');
const initialOptions = { prototypesPerClass: 2, learningRate: 0.1, epochs: 160 };

export function LvqPage() {
  const dataset = useDataset<LvqRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(0);
  const [input2, setInput2] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainLvq(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const prediction = predictLvq(model, input1, input2);
  const winner = model.prototypes[prediction.prototypeIndex];
  const finalError = model.history.at(-1)?.loss ?? 0;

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
            <h2>样本分布与受监督原型</h2>
            <p>彩色散点是训练样本，大圆是 LVQ 学习到的带标签原型；每个样本按最近原型所属类别分类。</p>
          </div>
          <LvqPlot rows={rows} model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>随机初始化原型后逐样本竞争更新：同类样本吸引胜出原型，异类样本把胜出原型推开。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>每类原型数</span>
              <input
                type="number"
                min="1"
                max="3"
                step="1"
                value={draft.prototypesPerClass}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    prototypesPerClass: Math.min(3, Math.max(1, Math.round(Number(event.target.value) || 1))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.02"
                max="0.5"
                step="0.02"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    learningRate: Math.min(0.5, Math.max(0.02, Number(event.target.value) || 0.02)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="40"
                max="400"
                step="20"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(400, Math.max(40, Math.round(Number(event.target.value) || 40))),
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
              <span>训练准确率</span>
              <strong>{(model.accuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>原型数量</span>
              <strong>{model.prototypes.length}</strong>
            </div>
            <div className="stat">
              <span>最终错误率</span>
              <strong>{(finalError * 100).toFixed(1)}%</strong>
            </div>
          </div>
          <LossChart history={model.history} label="训练错误率" />
          <code className="formula">
            同类：w ← w + η·(x - w) · 异类：w ← w - η·(x - w)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="lvq-inference-heading">
        <div className="panel-head">
          <h2 id="lvq-inference-heading">最近原型推理</h2>
          <p>输入新的二维样本，找到欧氏距离最近的带标签原型，其类别就是预测类别。</p>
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
            <span>预测类别</span>
            <strong>类别 {prediction.label}</strong>
            <small>
              胜出原型 #{prediction.prototypeIndex + 1}（{winner.label} 类）位于 (
              {winner.x1.toFixed(2)}, {winner.x2.toFixed(2)}) · 距离{' '}
              {prediction.distance.toFixed(3)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
