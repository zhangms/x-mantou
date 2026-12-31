import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { TopicPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  inferTopics,
  trainTopicModel,
  type TopicRow,
} from '../models/topicModel';

const meta = getModelMeta('topic-model');
const initialOptions = { topics: 3, alpha: 0.1, iterations: 300 };

export function TopicModelPage() {
  const dataset = useDataset<TopicRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [documentText, setDocumentText] = useState('火锅 烤鸭 面条');

  const model = useMemo(
    () => (dataset.data ? trainTopicModel(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const topWordsByTopic = model.topicWordDist.map((distribution) =>
    model.vocabulary
      .map((word, index) => ({ word, probability: distribution[index] }))
      .sort((left, right) => right.probability - left.probability)
      .slice(0, 5)
      .map((entry) => entry.word),
  );
  const proportions = inferTopics(model, documentText);
  let bestTopic = 0;
  for (let topic = 1; topic < proportions.length; topic += 1) {
    if (proportions[topic] > proportions[bestTopic]) {
      bestTopic = topic;
    }
  }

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
            <h2>主题-词分布热力图</h2>
            <p>行是学到的主题，列是词表；颜色越深表示该主题生成该词的概率越高。</p>
          </div>
          <TopicPlot model={model} />
          <div className="table-scroll bn-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">主题</th>
                  <th scope="col">概率最高的 5 个词</th>
                </tr>
              </thead>
              <tbody>
                {topWordsByTopic.map((words, topic) => (
                  <tr key={topic}>
                    <td>主题 {topic + 1}</td>
                    <td>{words.join('、')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>用折叠 Gibbs 采样反复重分配每个词的主题；每轮根据文档-主题计数与主题-词计数抽样。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>主题数量 K</span>
              <input
                type="number"
                min="2"
                max="4"
                step="1"
                value={draft.topics}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    topics: Math.min(4, Math.max(2, Math.round(Number(event.target.value) || 2))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>文档主题先验 α</span>
              <input
                type="number"
                min="0.01"
                max="1"
                step="0.05"
                value={draft.alpha}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    alpha: Math.min(1, Math.max(0.01, Number(event.target.value) || 0.01)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>采样迭代轮数</span>
              <input
                type="number"
                min="40"
                max="400"
                step="20"
                value={draft.iterations}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    iterations: Math.min(400, Math.max(40, Math.round(Number(event.target.value) || 40))),
                  })
                }
              />
            </label>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '采样中…' : '重新训练'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>主题数量</span>
              <strong>{model.topics}</strong>
            </div>
            <div className="stat">
              <span>词汇量</span>
              <strong>{model.vocabulary.length}</strong>
            </div>
            <div className="stat">
              <span>文档数量</span>
              <strong>{rows.length}</strong>
            </div>
          </div>
          <code className="formula">
            P(主题 k | 词 w) ∝ (n_dk + α) · (n_kw + β) / (n_k + V·β)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="topic-inference-heading">
        <div className="panel-head">
          <h2 id="topic-inference-heading">文档主题推理</h2>
          <p>输入一篇以空格分词的新文档，根据学到的主题-词分布计算各主题的后验比例。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>文档文本（空格分词）</span>
            <input
              type="text"
              value={documentText}
              onChange={(event) => setDocumentText(event.target.value)}
              placeholder="例如 火锅 烤鸭 面条"
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>最可能主题</span>
            <strong>
              主题 {bestTopic + 1}（{(proportions[bestTopic] * 100).toFixed(1)}%）
            </strong>
            <small>
              各主题比例：
              {proportions
                .map((value, topic) => `主题 ${topic + 1} ${(value * 100).toFixed(1)}%`)
                .join(' · ')}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
