import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  parseTransactions,
  recommendApriori,
  trainApriori,
  type TransactionRow,
} from '../models/apriori';

const meta = getModelMeta('apriori');
const initialOptions = { minSupport: 0.3, minConfidence: 0.6 };

export function AprioriPage() {
  const dataset = useDataset<TransactionRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>(['面包']);

  const model = useMemo(
    () => (dataset.data ? trainApriori(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );
  const universe = useMemo(
    () =>
      dataset.data
        ? [...new Set(parseTransactions(dataset.data.rows).flat())].sort()
        : [],
    [dataset.data],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const recommendation = recommendApriori(model, selectedItems);
  const topRules = model.rules.slice(0, 10);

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
            <h2>强关联规则</h2>
            <p>列出按置信度与支持度排序的前 10 条规则，箭头表示“前件出现时往往出现后件”。</p>
          </div>
          {topRules.length === 0 ? (
            <p className="table-note">当前阈值下没有满足条件的关联规则，请降低最小支持度或置信度。</p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">关联规则</th>
                    <th scope="col">支持度</th>
                    <th scope="col">置信度</th>
                    <th scope="col">提升度</th>
                  </tr>
                </thead>
                <tbody>
                  {topRules.map((rule, index) => (
                    <tr key={index}>
                      <td>
                        {rule.antecedent.join(' + ')} → {rule.consequent.join(' + ')}
                      </td>
                      <td>{(rule.support * 100).toFixed(1)}%</td>
                      <td>{(rule.confidence * 100).toFixed(1)}%</td>
                      <td>{rule.lift.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>调整最小支持度与置信度门槛，Apriori 重新生成频繁项集与关联规则。</p>
          </div>
          <div className="controls controls-two">
            <label className="field">
              <span>最小支持度</span>
              <input
                type="number"
                min="0.1"
                max="0.7"
                step="0.05"
                value={draft.minSupport}
                onChange={(event) =>
                  setDraft({ ...draft, minSupport: Math.min(0.7, Math.max(0.1, Number(event.target.value) || 0.1)) })
                }
              />
            </label>
            <label className="field">
              <span>最小置信度</span>
              <input
                type="number"
                min="0.3"
                max="1"
                step="0.05"
                value={draft.minConfidence}
                onChange={(event) =>
                  setDraft({ ...draft, minConfidence: Math.min(1, Math.max(0.3, Number(event.target.value) || 0.3)) })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '挖掘中…' : '重新挖掘规则'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>交易数量</span>
              <strong>{model.transactionCount}</strong>
            </div>
            <div className="stat">
              <span>频繁项集</span>
              <strong>{model.frequentItemsets.length}</strong>
            </div>
            <div className="stat">
              <span>关联规则</span>
              <strong>{model.rules.length}</strong>
            </div>
          </div>
          <code className="formula">
            support(A→B) = P(A∪B)，confidence(A→B) = P(B | A)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="apriori-inference-heading">
        <div className="panel-head">
          <h2 id="apriori-inference-heading">在线推荐</h2>
          <p>勾选已有商品，找出前件被包含的规则并推荐后件商品。</p>
        </div>
        <div className="check-grid" role="group" aria-label="选择已有商品">
          {universe.map((item) => (
            <label className="check-item" key={item}>
              <input
                type="checkbox"
                checked={selectedItems.includes(item)}
                onChange={() =>
                  setSelectedItems((previous) =>
                    previous.includes(item)
                      ? previous.filter((selected) => selected !== item)
                      : [...previous, item],
                  )
                }
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
        <div className="inference-grid check-section">
          <div className="result-box" aria-live="polite">
            <span>推荐商品</span>
            <strong>
              {recommendation.suggested.length > 0
                ? `${recommendation.suggested.length} 项推荐`
                : '暂无推荐'}
            </strong>
            <small>
              已选商品：{selectedItems.length > 0 ? selectedItems.join('、') : '无'} · 命中规则{' '}
              {recommendation.rules.length} 条
            </small>
          </div>
          <div className="result-box result-muted">
            <span>推荐列表</span>
            {recommendation.suggested.length > 0 ? (
              <div className="suggestion-list">
                {recommendation.suggested.map((item) => (
                  <span className="suggestion-chip" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            ) : (
              <small>尝试勾选多个商品，或降低最小置信度后重新挖掘规则。</small>
            )}
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
