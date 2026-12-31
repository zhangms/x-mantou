import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { HopfieldPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  corruptHopfieldPattern,
  recallHopfield,
  trainHopfield,
  type HopfieldRow,
} from '../models/hopfield';

const meta = getModelMeta('hopfield');
const evaluationNoise = 0.15;
const evaluationSteps = 20;

export function HopfieldPage() {
  const dataset = useDataset<HopfieldRow>(meta.datasetFile);
  const [running, setRunning] = useState(false);
  const [modelVersion, setModelVersion] = useState(0);
  const [selectedId, setSelectedId] = useState(1);
  const [noise, setNoise] = useState(0.15);
  const [maxSteps, setMaxSteps] = useState(20);

  const model = useMemo(
    () => (dataset.data ? trainHopfield(dataset.data.rows) : null),
    [dataset.data, modelVersion],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const activeIndex = Math.max(
    0,
    rows.findIndex((row) => row.id === selectedId),
  );
  const activeRow = rows[activeIndex];
  const query = corruptHopfieldPattern(
    model.patterns[activeIndex],
    noise,
    activeRow.id * 100 + Math.round(noise * 100),
  );
  const recall = recallHopfield(model, query, maxSteps);
  let recalledCount = 0;
  for (let index = 0; index < rows.length; index += 1) {
    const noisy = corruptHopfieldPattern(
      model.patterns[index],
      evaluationNoise,
      500 + index,
    );
    const result = recallHopfield(model, noisy, evaluationSteps);
    if (result.matchedIndex === index && result.distance === 0) {
      recalledCount += 1;
    }
  }

  const runTraining = () => {
    if (running) {
      return;
    }
    setRunning(true);
    window.setTimeout(() => {
      setModelVersion((value) => value + 1);
      setRunning(false);
    }, 70);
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
            <h2>带噪输入与联想恢复</h2>
            <p>上方三幅 8×8 点阵依次是带噪输入、异步迭代更新后的恢复结果、最接近的存储模式；下方是全部记忆模式。</p>
          </div>
          <HopfieldPlot
            model={model}
            query={query}
            recovered={recall.state}
            matchedIndex={recall.matchedIndex}
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>Hebb 规则一次性把每个存储模式的外积累加到对称权重矩阵，并令对角线为 0。</p>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '记忆写入中…' : '重新记忆模式'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>存储模式数</span>
              <strong>{model.patterns.length}</strong>
            </div>
            <div className="stat">
              <span>神经元数量</span>
              <strong>{model.size}</strong>
            </div>
            <div className="stat">
              <span>15% 噪声召回率</span>
              <strong>
                {recalledCount} / {rows.length}
              </strong>
            </div>
          </div>
          <code className="formula">
            w_ij = (1/N)·Σ_p ξ_i^p·ξ_j^p（i ≠ j）· s_i ← sign(Σ_j w_ij·s_j)
          </code>
          <code className="formula">
            E(s) = -½·Σ_i Σ_j w_ij·s_i·s_j（每次更新能量不增）
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="hopfield-inference-heading">
        <div className="panel-head">
          <h2 id="hopfield-inference-heading">联想记忆推理</h2>
          <p>选择存储模式并设置翻转噪声比例，网络从带噪点阵出发反复更新，最终收敛到能量局部最小点。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>存储模式</span>
            <select
              value={activeRow.id}
              onChange={(event) => setSelectedId(Number(event.target.value) || 1)}
            >
              {rows.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.id} · {row.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>噪声比例（0–0.4）</span>
            <input
              type="number"
              min="0"
              max="0.4"
              step="0.05"
              value={noise}
              onChange={(event) =>
                setNoise(Math.min(0.4, Math.max(0, Number(event.target.value) || 0)))
              }
            />
          </label>
          <label className="field">
            <span>最大迭代步数</span>
            <input
              type="number"
              min="1"
              max="30"
              step="1"
              value={maxSteps}
              onChange={(event) =>
                setMaxSteps(Math.min(30, Math.max(1, Math.round(Number(event.target.value) || 1))))
              }
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>恢复结果</span>
            <strong>
              {recall.matchedName}（差异 {recall.distance} 位）
            </strong>
            <small>
              共迭代 {recall.steps} 步{recall.converged ? '，已收敛' : '，未完全收敛'} · 能量{' '}
              {recall.energies[0].toFixed(2)} → {recall.energy.toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
