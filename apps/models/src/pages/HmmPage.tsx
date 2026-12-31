import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { decodeHmm, trainHmm, type HmmRow } from '../models/hmm';

const meta = getModelMeta('hmm');
const stateNames = ['晴', '雨'];
const observationNames = ['散步', '购物', '打扫'];
const initialOptions = { smoothing: 0.1 };

export function HmmPage() {
  const dataset = useDataset<HmmRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [sequenceText, setSequenceText] = useState('0,1,2,0,1');

  const model = useMemo(
    () => (dataset.data ? trainHmm(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const parsed = sequenceText
    .split(/[\s,，]+/)
    .filter((part) => part.length > 0)
    .map(Number);
  const validSequence =
    parsed.length > 0 &&
    parsed.every(
      (value) => Number.isInteger(value) && value >= 0 && value < model.observationCount,
    );
  const decoded = validSequence ? decodeHmm(model, parsed) : null;
  const stateLabel = (index: number) => stateNames[index] ?? `状态 ${index}`;
  const observationLabel = (index: number) =>
    observationNames[index] ?? `观测 ${index}`;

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
            <h2>转移概率与发射概率</h2>
            <p>根据 60 天标注序列统计得到，经过平滑后每行概率之和为 1。</p>
          </div>
          <div className="hmm-tables">
            <div>
              <h3>状态转移矩阵 A[s, s']</h3>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">当前状态 \ 下一状态</th>
                      {Array.from({ length: model.stateCount }, (_, state) => (
                        <th scope="col" key={state}>
                          {stateLabel(state)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {model.transition.map((row, state) => (
                      <tr key={state}>
                        <td>{stateLabel(state)}</td>
                        {row.map((value, next) => (
                          <td key={next}>{value.toFixed(3)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h3>观测发射矩阵 B[s, o]</h3>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">状态 \ 观测</th>
                      {Array.from({ length: model.observationCount }, (_, observation) => (
                        <th scope="col" key={observation}>
                          {observationLabel(observation)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {model.emission.map((row, state) => (
                      <tr key={state}>
                        <td>{stateLabel(state)}</td>
                        {row.map((value, observation) => (
                          <td key={observation}>{value.toFixed(3)}</td>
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
            <p>按标注序列统计初始、转移、发射频率，并用平滑量避免零概率。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>拉普拉斯平滑量 α</span>
              <input
                type="number"
                min="0.01"
                max="1"
                step="0.05"
                value={draft.smoothing}
                onChange={(event) =>
                  setDraft({ ...draft, smoothing: Math.min(1, Math.max(0.01, Number(event.target.value) || 0.01)) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '统计中…' : '重新估计参数'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>隐状态数量</span>
              <strong>{model.stateCount}</strong>
            </div>
            <div className="stat">
              <span>观测种类</span>
              <strong>{model.observationCount}</strong>
            </div>
            <div className="stat">
              <span>初始分布 π</span>
              <strong>[{model.initial.map((value) => value.toFixed(2)).join(', ')}]</strong>
            </div>
          </div>
          <code className="formula">
            维特比解码：在每一步保留到每个状态的最优对数概率与前驱，最后回溯得到整条隐状态路径
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="hmm-inference-heading">
        <div className="panel-head">
          <h2 id="hmm-inference-heading">在线维特比解码</h2>
          <p>输入观测编号序列（0=散步，1=购物，2=打扫），用逗号分隔，解码最可能隐状态路径。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>观测序列</span>
            <input
              type="text"
              value={sequenceText}
              onChange={(event) => setSequenceText(event.target.value)}
              placeholder="例如 0,1,2,0,1"
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>最可能隐状态路径</span>
            <strong>
              {decoded && decoded.states.length > 0
                ? decoded.states.map(stateLabel).join(' → ')
                : '等待有效输入'}
            </strong>
            <small>
              {decoded
                ? `对数路径概率 ${decoded.logProbability.toFixed(3)} · 可用观测编号 0 到 ${model.observationCount - 1}`
                : `请输入由逗号分隔的整数，范围 0 到 ${model.observationCount - 1}`}
            </small>
          </div>
        </div>
        {decoded && decoded.states.length > 0 && (
          <div className="decision-path">
            <h3>解码路径明细</h3>
            <ol>
              {decoded.states.map((state, step) => (
                <li key={step}>
                  第 {step + 1} 步：观测 {observationLabel(parsed[step])} → 隐状态{' '}
                  {stateLabel(state)}
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
