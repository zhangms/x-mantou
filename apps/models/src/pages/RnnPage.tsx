import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { SequenceProbPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import {
  generateRnn,
  predictNextRnn,
  trainRnn,
  type RnnRow,
} from '../models/rnn';

const meta = getModelMeta('rnn');
const initialOptions = { hiddenSize: 6, learningRate: 0.3, epochs: 300 };

export function RnnPage() {
  const dataset = useDataset<RnnRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [seedText, setSeedText] = useState('A C');

  const model = useMemo(
    () => (dataset.data ? trainRnn(dataset.data.rows, applied) : null),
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
  const probabilities = predictNextRnn(model, seed);
  let bestIndex = 0;
  for (let index = 1; index < probabilities.length; index += 1) {
    if (probabilities[index] > probabilities[bestIndex]) {
      bestIndex = index;
    }
  }
  const nextToken = model.vocabulary[bestIndex] ?? '';
  const nextProbability = probabilities[bestIndex] ?? 0;
  const generated = generateRnn(model, seed, 8);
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
            <h2>给定种子后的下一个符号分布</h2>
            <p>当前种子序列为 {seed.join(' ')}；金色条是最可能的下一个符号，隐藏状态已经记住它来自哪种循环模式。</p>
          </div>
          <SequenceProbPlot vocabulary={model.vocabulary} probabilities={probabilities} />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>每个序列逐符号前向传播，再按时间反向传播（BPTT）更新输入、循环与输出权重。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>隐藏单元数</span>
              <input
                type="number"
                min="2"
                max="10"
                step="1"
                value={draft.hiddenSize}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    hiddenSize: Math.min(10, Math.max(2, Math.round(Number(event.target.value) || 2))),
                  })
                }
              />
            </label>
            <label className="field">
              <span>学习率 η</span>
              <input
                type="number"
                min="0.05"
                max="0.8"
                step="0.05"
                value={draft.learningRate}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    learningRate: Math.min(0.8, Math.max(0.05, Number(event.target.value) || 0.05)),
                  })
                }
              />
            </label>
            <label className="field">
              <span>迭代轮数</span>
              <input
                type="number"
                min="50"
                max="500"
                step="50"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(500, Math.max(50, Math.round(Number(event.target.value) || 50))),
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
              <span>词汇量</span>
              <strong>{model.vocabulary.length}</strong>
            </div>
            <div className="stat">
              <span>平均损失</span>
              <strong>{finalLoss.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="平均交叉熵损失" />
          <code className="formula">
            hₜ = tanh(Wx·xₜ + Wh·hₜ₋₁ + bₕ) · P(next|hₜ) = softmax(Wy·hₜ + by)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="rnn-inference-heading">
        <div className="panel-head">
          <h2 id="rnn-inference-heading">序列续写推理</h2>
          <p>输入种子符号（空格分隔），先更新隐藏状态，再按贪心策略逐个生成后续符号。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>种子序列</span>
            <input
              type="text"
              value={seedText}
              onChange={(event) => setSeedText(event.target.value)}
              placeholder="例如 A C"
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
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
