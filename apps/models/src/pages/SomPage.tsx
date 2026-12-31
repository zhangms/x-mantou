import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { SomPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictSom, trainSom, type SomRow } from '../models/som';

const meta = getModelMeta('som');
const initialOptions = { gridSize: 5, learningRate: 0.3, epochs: 300 };

export function SomPage() {
  const dataset = useDataset<SomRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1.4);
  const [input2, setInput2] = useState(-0.8);

  const model = useMemo(
    () => (dataset.data ? trainSom(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const prediction = predictSom(model, input1, input2);
  const finalError = model.history.at(-1)?.loss ?? model.quantizationError;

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
            <h2>神经元拓扑网格映射</h2>
            <p>金色圆点是网格上的神经元原型，连线表示网格邻接关系；样本按最近的获胜神经元着色。</p>
          </div>
          <SomPlot rows={rows} model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每个样本找到最近神经元后，同时按高斯邻域函数拉动它周围的神经元。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>网格边长</span>
              <input
                type="number"
                min="3"
                max="7"
                step="1"
                value={draft.gridSize}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    gridSize: Math.min(7, Math.max(3, Math.round(Number(event.target.value) || 3))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.05"
                max="0.8"
                step="0.05"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    learningRate: Math.min(0.8, Math.max(0.05, Number(event.target.value) || 0.05)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="50"
                max="500"
                step="50"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(500, Math.max(50, Math.round(Number(event.target.value) || 50))),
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
              <span>量化误差</span>
              <strong>{model.quantizationError.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>神经元数量</span>
              <strong>{model.neurons.length}</strong>
            </div>
            <div className="stat">
              <span>网格规模</span>
              <strong>
                {model.gridSize} × {model.gridSize}
              </strong>
            </div>
          </div>
          <LossChart history={model.history} label="量化误差" />
          <code className="formula">
            h(t) = exp(-‖r - r_bmu‖² / (2σ(t)²)) · w ← w + η(t)·h(t)·(x - w)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="som-inference-heading">
        <div className="panel-head">
          <h2 id="som-inference-heading">最佳匹配神经元推理</h2>
          <p>输入新样本坐标，在所有神经元原型中查找距离最近的一个作为获胜神经元。</p>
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
            <span>最佳匹配神经元</span>
            <strong>
              第 {prediction.row + 1} 行 · 第 {prediction.col + 1} 列
            </strong>
            <small>
              原型坐标 ({prediction.x1.toFixed(2)}, {prediction.x2.toFixed(2)}) · 距离{' '}
              {prediction.distance.toFixed(3)} · 最终误差 {finalError.toFixed(3)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
