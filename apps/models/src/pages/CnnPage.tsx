import { useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { LossChart } from '../components/LossChart';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { CnnPlot } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictCnn, trainCnn, type CnnRow } from '../models/cnn';

const meta = getModelMeta('cnn');
const classLabels = ['横线', '竖线', '斜线'];
const initialOptions = { filters: 3, learningRate: 0.25, epochs: 120 };

export function CnnPage() {
  const dataset = useDataset<CnnRow>(meta.datasetFile);
  const [draft, setDraft] = useState(initialOptions);
  const [applied, setApplied] = useState(initialOptions);
  const [running, setRunning] = useState(false);
  const [selectedId, setSelectedId] = useState(1);

  const model = useMemo(
    () => (dataset.data ? trainCnn(dataset.data.rows, applied) : null),
    [dataset.data, applied],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const activeSample = rows.find((row) => row.id === selectedId) ?? rows[0];
  const prediction = predictCnn(model, activeSample.pixels);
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
            <h2>输入图像、卷积核与类别概率</h2>
            <p>左侧是当前选中的 8×8 图像，中间是训练得到的 3×3 卷积核（金色正权重、蓝色负权重），右侧是输出类别概率。</p>
          </div>
          <CnnPlot
            sample={activeSample}
            model={model}
            probabilities={prediction.probabilities}
            labels={classLabels}
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>输入经卷积、ReLU 与展平后送入全连接分类器，按交叉熵损失反向传播更新所有权重。</p>
          </div>
          <div className="controls controls-three">
            <label className="field">
              <span>卷积核数量</span>
              <input
                type="number"
                min="1"
                max="4"
                step="1"
                value={draft.filters}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    filters: Math.min(4, Math.max(1, Math.round(Number(event.target.value) || 1))),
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
                min="20"
                max="240"
                step="20"
                value={draft.epochs}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    epochs: Math.min(240, Math.max(20, Math.round(Number(event.target.value) || 20))),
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
              <span>卷积特征维度</span>
              <strong>{model.filterCount * 36}</strong>
            </div>
            <div className="stat">
              <span>交叉熵损失</span>
              <strong>{finalLoss.toFixed(3)}</strong>
            </div>
          </div>
          <LossChart history={model.history} label="交叉熵损失" />
          <code className="formula">
            y = softmax(W·ReLU(Conv(X, K) + b_conv) + b)
          </code>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="cnn-inference-heading">
        <div className="panel-head">
          <h2 id="cnn-inference-heading">样本推理</h2>
          <p>选择数据集中的一张 8×8 图像，查看卷积网络给出的类别预测与概率分布。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>测试样本</span>
            <select
              value={activeSample.id}
              onChange={(event) => setSelectedId(Number(event.target.value) || 1)}
            >
              {rows.map((row) => (
                <option key={row.id} value={row.id}>
                  样本 {row.id}（真实：{classLabels[row.label] ?? row.label}）
                </option>
              ))}
            </select>
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测类别与置信度</span>
            <strong>
              {classLabels[prediction.label] ?? prediction.label}（
              {(prediction.probabilities[prediction.label] * 100).toFixed(1)}%）
            </strong>
            <small>
              真实类别：{classLabels[activeSample.label] ?? activeSample.label} · 概率 [
              {prediction.probabilities.map((value) => (value * 100).toFixed(1)).join(', ')}
              ]%
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
