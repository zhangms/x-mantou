import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { RatingMatrixPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  predictMatrixFactorization,
  trainMatrixFactorization,
  type RatingRow,
} from '../models/matrixFactorization';

const meta = getModelMeta('matrix-factorization');
const initialOptions = { factors: 2, learningRate: 0.03, epochs: 500 };

export function MatrixFactorizationPage() {
  const dataset = useDataset<RatingRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [inputUser, setInputUser] = useState(0);
  const [inputItem, setInputItem] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainMatrixFactorization(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const rmse = model.history.at(-1)?.loss ?? 0;
  const inference = predictMatrixFactorization(model, inputUser, inputItem);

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
            <h2>评分矩阵预测热力图</h2>
            <p>每个格子是模型预测评分，金色边框格子表示训练集中真实存在的观测评分。</p>
          </div>
          <RatingMatrixPlot model={model} rows={rows} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>对观测评分做随机梯度下降，更新隐因子向量与偏置。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>因子数量</span>
              <input
                type="number"
                min="1"
                max="4"
                step="1"
                value={draft.factors}
                onChange={(event) =>
                  setDraft({ ...draft, factors: Math.min(4, Math.max(1, Math.round(Number(event.target.value) || 1))) })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.005"
                max="0.2"
                step="0.005"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({ ...draft, learningRate: Math.min(0.2, Math.max(0.005, Number(event.target.value) || 0.005)) })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="50"
                max="1500"
                step="50"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({ ...draft, epochs: Math.min(1500, Math.max(50, Math.round(Number(event.target.value) || 50))) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '训练中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>训练 RMSE</span>
              <strong>{rmse.toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>全局均值 μ</span>
              <strong>{model.globalMean.toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>观测评分数</span>
              <strong>{rows.length}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="训练 RMSE" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="mf-inference-heading">
        <div className="panel-head">
          <h2 id="mf-inference-heading">在线评分预测</h2>
          <p>输入用户和物品编号，用隐因子点积预测评分。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>用户编号（0–{model.userCount - 1}）</span>
            <input
              type="number"
              min="0"
              max={model.userCount - 1}
              step="1"
              value={inputUser}
              onChange={(event) => setInputUser(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>物品编号（0–{model.itemCount - 1}）</span>
            <input
              type="number"
              min="0"
              max={model.itemCount - 1}
              step="1"
              value={inputItem}
              onChange={(event) => setInputItem(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测评分（1–5）</span>
            <strong>{inference.rating.toFixed(2)}</strong>
            <small>
              原始分数 {inference.raw.toFixed(3)} · 用户偏置{' '}
              {model.userBias[Math.min(model.userCount - 1, Math.max(0, Math.round(inputUser)))].toFixed(2)} · 物品偏置{' '}
              {model.itemBias[Math.min(model.itemCount - 1, Math.max(0, Math.round(inputItem)))].toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
