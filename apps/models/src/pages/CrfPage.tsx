import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { decodeCrf, trainCrf, type CrfRow } from '../models/crf';

const meta = getModelMeta('crf');
const initialOptions = { epochs: 120, learningRate: 0.1, l2: 0.001 };

export function CrfPage() {
  const dataset = useDataset<CrfRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [observationText, setObservationText] = useState('0 1 2 0 0 1 0');

  const model = useMemo(
    () => (dataset.data ? trainCrf(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const parsed = observationText
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .map(Number);
  const validSequence =
    parsed.length > 0 &&
    parsed.every(
      (value) =>
        Number.isInteger(value) &&
        value >= 0 &&
        value < model.observationCount,
    );
  const decoded = validSequence ? decodeCrf(model, parsed) : null;
  const finalNll = model.history.at(-1)?.loss ?? 0;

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
            <h2>学到的转移权重与发射权重</h2>
            <p>正值表示模型更倾向该组合；权重任意加常数会被归一化抵消，只需关注相对大小。</p>
          </div>
          <div className="hmm-tables">
            <div>
              <h3>标签转移权重 θ_trans[prev, cur]</h3>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">前一标签 \ 当前标签</th>
                      {Array.from({ length: model.tagCount }, (_, tag) => (
                        <th scope="col" key={tag}>
                          标签 {tag}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {model.transitions.map((row, previous) => (
                      <tr key={previous}>
                        <td>标签 {previous}</td>
                        {row.map((value, current) => (
                          <td key={current}>{value.toFixed(3)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3>发射权重 θ_emit[obs, tag]</h3>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">观测 \ 标签</th>
                      {Array.from({ length: model.tagCount }, (_, tag) => (
                        <th scope="col" key={tag}>
                          标签 {tag}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {model.emissions.map((row, observation) => (
                      <tr key={observation}>
                        <td>观测 {observation}</td>
                        {row.map((value, tag) => (
                          <td key={tag}>{value.toFixed(3)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>用前向-后向算法计算每个词和标签的边际概率，沿对数似然梯度做上升更新。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.01"
                max="0.5"
                step="0.01"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    learningRate: Math.min(0.5, Math.max(0.01, Number(event.target.value) || 0.01)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>L2 正则 λ</span>
              <input
                type="number"
                min="0"
                max="0.02"
                step="0.001"
                value={draft.l2}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    l2: Math.min(0.02, Math.max(0, Number(event.target.value) || 0)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="20"
                max="300"
                step="20"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(300, Math.max(20, Math.round(Number(event.target.value) || 20))),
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
              <span>符号准确率</span>
              <strong>{(model.accuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>观测类别数</span>
              <strong>{model.observationCount}</strong>
            </div>
            <div className="stat">
              <span>标签类别数</span>
              <strong>{model.tagCount}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="平均负对数似然" />
          <code className="formula">
            P(y | x) = exp(Σ θ_emit[xₜ,yₜ] + Σ θ_trans[yₜ₋₁,yₜ]) / Z(x)
          </code>
          <code className="formula">
            当前最终负对数似然：{finalNll.toFixed(3)} · 样本序列数 {rows.length}
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="crf-inference-heading">
        <div className="panel-head">
          <h2 id="crf-inference-heading">序列标注推理</h2>
          <p>输入观测编号序列，使用维特比算法在所有标签路径中找得分最高的一条。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>观测序列（空格分隔）</span>
            <input
              type="text"
              value={observationText}
              onChange={(event) => setObservationText(event.target.value)}
              placeholder="例如 0 1 2 0 0 1 0"
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测标签序列</span>
            <strong>
              {decoded ? decoded.tags.join(' → ') : '等待有效输入'}
            </strong>
            <small>
              {decoded
                ? `路径得分 ${decoded.score.toFixed(3)} · 可用观测编号 0 至 ${model.observationCount - 1}`
                : `请输入由空格分隔的整数，范围 0 至 ${model.observationCount - 1}`}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
