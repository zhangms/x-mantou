import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { AttentionPlot, SequenceProbPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  generateTransformer,
  predictNextTransformer,
  trainTransformer,
  transformerAttention,
  type TransformerRow,
} from '../models/transformer';

const meta = getModelMeta('transformer');
const initialOptions = {
  dModel: 8,
  heads: 2,
  hiddenSize: 16,
  learningRate: 0.25,
  epochs: 400,
};

export function TransformerPage() {
  const dataset = useDataset<TransformerRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [seedText, setSeedText] = useState('A B C D');
  const [headIndex, setHeadIndex] = useState(0);

  const model = useMemo(
    () => (dataset.data ? trainTransformer(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const parsedSeed = seedText.split(/\s+/).filter((token) => token.length > 0);
  const validSeed = parsedSeed.filter((token) => model.vocabulary.includes(token));
  const seed = validSeed.length > 0 ? validSeed : [model.vocabulary[0] ?? ''];
  const probabilities = predictNextTransformer(model, seed);
  const attention = transformerAttention(model, seed);
  const activeHead = Math.min(headIndex, attention.length - 1);
  let bestIndex = 0;
  for (let index = 1; index < probabilities.length; index += 1) {
    if (probabilities[index] > probabilities[bestIndex]) {
      bestIndex = index;
    }
  }
  const nextToken = model.vocabulary[bestIndex] ?? '';
  const nextProbability = probabilities[bestIndex] ?? 0;
  const generated = generateTransformer(model, seed, 8);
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
            <h2>因果自注意力权重</h2>
            <p>
              当前种子序列为 {seed.join(' ')}；每一行是当前符号对历史位置的注意力分布，上三角被因果掩码屏蔽，只能看见自己和左侧。
            </p>
          </div>
          {model.heads > 1 && (
            <label className="field">
              <span>观察的注意力头</span>
              <select
                value={activeHead}
                onChange={(event) => setHeadIndex(Number(event.target.value))}
              >
                {Array.from({ length: model.heads }, (_, head) => (
                  <option key={head} value={head}>
                    第 {head + 1} 个头
                  </option>
                ))}
              </select>
            </label>
          )}
          <AttentionPlot
            tokens={attention[activeHead].tokens}
            weights={attention[activeHead].weights}
            title="Transformer 因果自注意力权重"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>嵌入加位置编码后进入多头自注意力、残差前馈与输出头，每个位置只能预测下一个符号。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>注意力头数</span>
              <input
                type="number"
                min="1"
                max="4"
                step="1"
                value={draft.heads}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    heads: Math.min(4, Math.max(1, Math.round(Number(event.target.value) || 1))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.05"
                max="0.6"
                step="0.05"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    learningRate: Math.min(0.6, Math.max(0.05, Number(event.target.value) || 0.05)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="100"
                max="800"
                step="100"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(800, Math.max(100, Math.round(Number(event.target.value) || 100))),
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
              <span>训练准确率</span>
              <strong>{(model.accuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>维度 / 头数</span>
              <strong>
                {model.dModel} / {model.heads}
              </strong>
            </div>
            <div className="stat">
              <span>平均损失</span>
              <strong>{finalLoss.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="平均交叉熵损失" />
          <code className="formula">
            Attention(Q, K, V) = softmax(Q·Kᵀ / √dₖ + causal mask) · V
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="transformer-inference-heading">
        <div className="panel-head">
          <h2 id="transformer-inference-heading">自回归推理</h2>
          <p>输入种子符号（空格分隔），因果自注意力结合历史上下文预测下一个符号，再按贪心策略逐个续写。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>种子序列</span>
            <input
              type="text"
              value={seedText}
              onChange={(event) => setSeedText(event.target.value)}
              placeholder="例如 A B C"
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>下一个符号预测</span>
            <strong>
              {nextToken} ({(nextProbability * 100).toFixed(1)}%)
            </strong>
            <small>
              贪心续写 8 步：{generated.tokens.join(' ')} · 可用符号{' '}
              {model.vocabulary.join(' ')}
            </small>
          </div>
        </div>
        <SequenceProbPlot vocabulary={model.vocabulary} probabilities={probabilities} />
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
