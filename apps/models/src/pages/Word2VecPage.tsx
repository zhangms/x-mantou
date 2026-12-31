import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { Word2VecPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { similarWords, trainWord2Vec, type SentenceRow } from '../models/word2vec';

const meta = getModelMeta('word2vec');
const initialOptions = { window: 2, learningRate: 0.06, epochs: 120 };

export function Word2VecPage() {
  const dataset = useDataset<SentenceRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [selectedWord, setSelectedWord] = useState('猫');

  const model = useMemo(
    () => (dataset.data ? trainWord2Vec(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const activeWord = model.vocabulary.includes(selectedWord)
    ? selectedWord
    : model.vocabulary[0] ?? '';
  const activeIndex = model.vocabulary.indexOf(activeWord);
  const vector = model.embeddings[activeIndex] ?? [0, 0];
  const neighbors = similarWords(model, activeWord, 5);
  const finalLoss = model.history.at(-1)?.loss ?? 0;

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
            <h2>词向量二维分布</h2>
            <p>每个点是一个词在二维嵌入空间中的位置，越接近表示语料中共现语境越相似。</p>
          </div>
          <Word2VecPlot model={model} selectedWord={activeWord} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>Skip-gram 用中心词预测窗口内的上下文词，按 SGD 更新输入与输出向量。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>窗口大小</span>
              <input
                type="number"
                min="1"
                max="4"
                step="1"
                value={draft.window}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    window: Math.min(4, Math.max(1, Math.round(Number(event.target.value) || 1))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.01"
                max="0.1"
                step="0.01"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    learningRate: Math.min(0.1, Math.max(0.01, Number(event.target.value) || 0.01)),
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
              <span>词汇量</span>
              <strong>{model.vocabulary.length}</strong>
            </div>
            <div className="stat">
              <span>训练词对</span>
              <strong>{model.pairCount}</strong>
            </div>
            <div className="stat">
              <span>平均损失</span>
              <strong>{finalLoss.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="平均负对数似然" />
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="word2vec-inference-heading">
        <div className="panel-head">
          <h2 id="word2vec-inference-heading">最近邻推理</h2>
          <p>选择一个词，计算它与其余词的余弦相似度并按从高到低排序。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>目标词</span>
            <select
              value={activeWord}
              onChange={(event) => setSelectedWord(event.target.value)}
            >
              {model.vocabulary.map((word) => (
                <option key={word} value={word}>
                  {word}
                </option>
              ))}
            </select>
          </label>
          <div className="result-box" aria-live="polite">
            <span>最相似词</span>
            <strong>
              {neighbors
                .slice(0, 3)
                .map((entry) => `${entry.word} ${entry.similarity.toFixed(2)}`)
                .join(' · ')}
            </strong>
            <small>
              向量 ({vector[0].toFixed(3)}, {vector[1].toFixed(3)}) · 窗口 {model.window} · 轮数{' '}
              {model.epochs}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
