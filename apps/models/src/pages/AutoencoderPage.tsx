import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { AutoencoderPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictAutoencoder,
  trainAutoencoder,
} from '../models/autoencoder';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('autoencoder');
const initialOptions = { learningRate: 0.08, epochs: 600 };

export function AutoencoderPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(0.5);
  const [input2, setInput2] = useState(-0.6);

  const model = useMemo(
    () => (dataset.data ? trainAutoencoder(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const finalLoss = model.history.at(-1)?.loss ?? 0;
  const inference = predictAutoencoder(model, input1, input2);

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
            <h2>原始样本与重构点</h2>
            <p>蓝色点是原始样本，金色小点是瓶颈层压缩后再解码得到的重构点；粉色点是当前输入。</p>
          </div>
          <AutoencoderPlot
            rows={rows}
            model={model}
            input={[input1, input2]}
            reconstructed={inference.reconstructed}
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>通过反向传播同时训练编码器、瓶颈层与解码器。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.01"
                max="0.5"
                step="0.01"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.min(0.5, Math.max(0.01, Number(event.target.value) || 0.01)) })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="50"
                max="2000"
                step="50"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({ ...draft, epochs: Math.min(2000, Math.max(50, Math.round(Number(event.target.value) || 50))) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>重构误差</span>
              <strong>{finalLoss.toFixed(4)}</strong>
            </div>
            <div className="stat">
              <span>瓶颈维度</span>
              <strong>1</strong>
            </div>
            <div className="stat">
              <span>隐藏单元</span>
              <strong>3</strong>
            </div>
          </div>
          <LossChart history={model.history} label="重构均方误差" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="autoencoder-inference-heading">
        <div className="panel-head">
          <h2 id="autoencoder-inference-heading">在线编码与重构</h2>
          <p>一次前向传播得到一维瓶颈编码，再解码回二维坐标并计算重构误差。</p>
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
            <span>瓶颈编码与重构坐标</span>
            <strong>z = {inference.latent.toFixed(3)}</strong>
            <small>
              重构 (x̂1, x̂2) = ({inference.reconstructed[0].toFixed(2)},{' '}
              {inference.reconstructed[1].toFixed(2)}) · 重构误差 {inference.error.toFixed(3)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
