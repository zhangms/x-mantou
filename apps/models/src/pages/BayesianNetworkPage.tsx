import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { BayesNetPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  inferBayesianNetwork,
  trainBayesianNetwork,
  type BayesNetRow,
  type BayesNetVariable,
} from '../models/bayesianNetwork';

const meta = getModelMeta('bayesian-network');
const initialOptions = { smoothing: 0.5 };

export function BayesianNetworkPage() {
  const dataset = useDataset<BayesNetRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [evidenceState, setEvidenceState] = useState({
    cloudy: 'unknown',
    rain: '1',
    sprinkler: '0',
  });

  const model = useMemo(
    () => (dataset.data ? trainBayesianNetwork(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const evidence: Partial<Record<BayesNetVariable, number>> = {};
  if (evidenceState.cloudy !== 'unknown') {
    evidence.cloudy = Number(evidenceState.cloudy);
  }
  if (evidenceState.rain !== 'unknown') {
    evidence.rain = Number(evidenceState.rain);
  }
  if (evidenceState.sprinkler !== 'unknown') {
    evidence.sprinkler = Number(evidenceState.sprinkler);
  }
  const inference = inferBayesianNetwork(model, evidence, 'wet');
  const evidenceParts: string[] = [];
  if (evidenceState.cloudy !== 'unknown') {
    evidenceParts.push(`多云=${evidenceState.cloudy === '1' ? '是' : '否'}`);
  }
  if (evidenceState.rain !== 'unknown') {
    evidenceParts.push(`下雨=${evidenceState.rain === '1' ? '是' : '否'}`);
  }
  if (evidenceState.sprinkler !== 'unknown') {
    evidenceParts.push(`洒水=${evidenceState.sprinkler === '1' ? '是' : '否'}`);
  }
  const evidenceText =
    evidenceParts.length > 0 ? evidenceParts.join('，') : '无证据（先验边缘概率）';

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
            <h2>网络结构与条件概率表</h2>
            <p>有向边表示条件依赖；从数据统计得到 P(草地湿 | 下雨, 洒水) 的四个条件概率。</p>
          </div>
          <BayesNetPlot />
          <div className="table-scroll bn-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">下雨 rain</th>
                  <th scope="col">洒水 sprinkler</th>
                  <th scope="col">P(草地湿=1 | rain, sprinkler)</th>
                </tr>
              </thead>
              <tbody>
                {[0, 1].flatMap((rain) =>
                  [0, 1].map((sprinkler) => (
                    <tr key={`${rain}-${sprinkler}`}>
                      <td>{rain === 1 ? '是 (1)' : '否 (0)'}</td>
                      <td>{sprinkler === 1 ? '是 (1)' : '否 (0)'}</td>
                      <td>
                        {model.wetGivenRainSprinkler[rain][sprinkler][1].toFixed(3)}
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>按样本统计每个节点在父节点取值下的频率，加平滑后再归一化得到条件概率表。</p>
          </div>
          <div className="controls">
            <label className="field">
              <span>平滑量 α</span>
              <input
                type="number"
                min="0.01"
                max="2"
                step="0.05"
                value={draft.smoothing}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    smoothing: Math.min(2, Math.max(0.01, Number(event.target.value) || 0.01)),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '估计中…' : '重新估计'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>P(多云=1)</span>
              <strong>{model.cloudPrior[1].toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>P(雨=1 | 多云=1)</span>
              <strong>{model.rainGivenCloud[1][1].toFixed(3)}</strong>
            </div>
            <div className="stat">
              <span>P(湿=1 | 雨=1, 洒水=0)</span>
              <strong>{model.wetGivenRainSprinkler[1][0][1].toFixed(3)}</strong>
            </div>
          </div>
          <code className="formula">
            P(X | E) ∝ Σ_hidden Π P(X_i | parents(X_i))
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="bayesian-network-inference-heading">
        <div className="panel-head">
          <h2 id="bayesian-network-inference-heading">证据推理</h2>
          <p>选择部分变量的观测证据，枚举所有可能取值并对未观测变量求和，得到草地湿润的后验概率。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>多云 cloudy</span>
            <select
              value={evidenceState.cloudy}
              onChange={(event) =>
                setEvidenceState({ ...evidenceState, cloudy: event.target.value })
              }
            >
              <option value="unknown">未知</option>
              <option value="0">否 (0)</option>
              <option value="1">是 (1)</option>
            </select>
          </label>
          <label className="field">
            <span>下雨 rain</span>
            <select
              value={evidenceState.rain}
              onChange={(event) =>
                setEvidenceState({ ...evidenceState, rain: event.target.value })
              }
            >
              <option value="unknown">未知</option>
              <option value="0">否 (0)</option>
              <option value="1">是 (1)</option>
            </select>
          </label>
          <label className="field">
            <span>洒水 sprinkler</span>
            <select
              value={evidenceState.sprinkler}
              onChange={(event) =>
                setEvidenceState({ ...evidenceState, sprinkler: event.target.value })
              }
            >
              <option value="unknown">未知</option>
              <option value="0">否 (0)</option>
              <option value="1">是 (1)</option>
            </select>
          </label>
          <div className="result-box" aria-live="polite">
            <span>P(草地湿 = 1 | 证据)</span>
            <strong>{(inference.p1 * 100).toFixed(1)}%</strong>
            <small>
              证据：{evidenceText} · P(湿=0) = {(inference.p0 * 100).toFixed(1)}% · 平滑 α ={' '}
              {model.smoothing.toFixed(2)}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
