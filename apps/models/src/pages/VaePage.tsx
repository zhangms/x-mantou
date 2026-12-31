import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { VaePlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { encodeVae, trainVae, type VaeRow } from '../models/vae';

const meta = getModelMeta('vae');
const initialOptions = { learningRate: 0.08, beta: 0.1, epochs: 600 };

export function VaePage() {
  const dataset = useDataset<VaeRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(1.1);
  const [input2, setInput2] = useState(0.3);

  const model = useMemo(
    () => (dataset.data ? trainVae(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const encoding = encodeVae(model, input1, input2);
  const reconstructionError = Math.hypot(
    encoding.reconstructed[0] - input1,
    encoding.reconstructed[1] - input2,
  );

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
            <h2>重构对比与二维隐空间</h2>
            <p>左侧蓝色点是原始样本、金色点是解码器重构结果；右侧是编码器输出的均值向量 μ 在二维隐空间中的分布。</p>
          </div>
          <VaePlot rows={rows} model={model} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>编码器输出均值与对数方差，重参数化采样后解码重构，同时优化重构误差与 KL 正则。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.02"
                max="0.15"
                step="0.01"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    learningRate: Math.min(0.15, Math.max(0.02, Number(event.target.value) || 0.02)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>KL 权重 β</span>
              <input
                type="number"
                min="0.01"
                max="0.5"
                step="0.01"
                value={draft.beta}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    beta: Math.min(0.5, Math.max(0.01, Number(event.target.value) || 0.01)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="200"
                max="1000"
                step="100"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(1000, Math.max(200, Math.round(Number(event.target.value) || 200))),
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
              <span>重构 RMSE</span>
              <strong>{model.rmse.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>平均 KL</span>
              <strong>{model.meanKl.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>隐空间维度</span>
              <strong>2</strong>
            </div>
          </div>
          <LossChart history={model.history} label="ELBO 损失（重构 + KL）" />
          <code className="formula">
            z = μ + σ⊙ε · L = ½‖x - x̂‖² + β·KL(N(μ,σ²) ‖ N(0,I))
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="vae-inference-heading">
        <div className="panel-head">
          <h2 id="vae-inference-heading">编码与重构推理</h2>
          <p>输入新的二维点，取编码器输出的均值向量作为隐编码，再经解码器重构回数据空间。</p>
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
            <span>隐编码 z = μ</span>
            <strong>
              ({encoding.mu[0].toFixed(3)}, {encoding.mu[1].toFixed(3)})
            </strong>
            <small>
              重构 ({encoding.reconstructed[0].toFixed(2)},{' '}
              {encoding.reconstructed[1].toFixed(2)}) · 重构误差 {reconstructionError.toFixed(3)} ·
              log σ² = ({encoding.logvar[0].toFixed(2)}, {encoding.logvar[1].toFixed(2)})
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
