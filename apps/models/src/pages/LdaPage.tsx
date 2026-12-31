import { useCallback, useMemo, useState } from 'react';
import { CodeDatasetTabs } from '../components/CodeDatasetTabs';
import { PrincipleGrid } from '../components/PrincipleGrid';
import { ClassifiedPlot, type ClassifyResult } from '../components/charts';
import { useDataset } from '../components/useDataset';
import { getModelMeta } from '../modelBySlug';
import { predictLda, trainLda } from '../models/lda';
import type { FeatureSample } from '../models/types';

const meta = getModelMeta('lda');

export function LdaPage() {
  const dataset = useDataset<FeatureSample>(meta.datasetFile);
  const [version, setVersion] = useState(0);
  const [running, setRunning] = useState(false);
  const [input1, setInput1] = useState(4.8);
  const [input2, setInput2] = useState(4.8);

  const model = useMemo(
    () => (dataset.data ? trainLda(dataset.data.rows) : null),
    [dataset.data, version],
  );

  const classify = useCallback(
    (x1: number, x2: number): ClassifyResult => {
      if (!model) {
        return { label: 0, confidence: 0 };
      }
      const result = predictLda(model, x1, x2);
      return { label: result.label, confidence: result.probability };
    },
    [model],
  );

  if (dataset.status === 'loading') {
    return <div className="state-card">正在加载数据集…</div>;
  }
  if (dataset.status === 'error' || !dataset.data || !model) {
    return <div className="state-card">{dataset.error ?? '数据集加载失败'}</div>;
  }

  const rows = dataset.data.rows;
  const accuracy =
    rows.filter((row) => predictLda(model, row.x1, row.x2).label === row.label).length /
    rows.length;
  const inference = predictLda(model, input1, input2);

  const runTraining = () => {
    if (running) {
      return;
    }
    setRunning(true);
    window.setTimeout(() => {
      setVersion((value) => value + 1);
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
            <h2>线性判别边界</h2>
            <p>三类共享协方差时，LDA 的决策区域由直线边界分隔。</p>
          </div>
          <ClassifiedPlot
            rows={rows}
            classify={classify}
            classes={model.classes.length}
            domain={[0, 10, 0, 10]}
            ariaLabel="线性判别分析决策区域与三类别样本分布"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>训练面板</h2>
            <p>统计各类均值、先验与池化协方差，再解析计算线性判别函数。</p>
          </div>
          <button type="button" className="primary" onClick={runTraining} disabled={running}>
            {running ? '计算中…' : '重新计算判别函数'}
          </button>
          <div className="stat-grid">
            <div className="stat">
              <span>训练准确率</span>
              <strong>{(accuracy * 100).toFixed(1)}%</strong>
            </div>
            <div className="stat">
              <span>类别数量</span>
              <strong>{model.classes.length}</strong>
            </div>
            <div className="stat">
              <span>池化协方差</span>
              <strong>
                ({model.covariance[0][0].toFixed(2)}, {model.covariance[0][1].toFixed(2)},{' '}
                {model.covariance[1][1].toFixed(2)})
              </strong>
            </div>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">类别</th>
                  <th scope="col">先验</th>
                  <th scope="col">均值</th>
                  <th scope="col">判别权重</th>
                </tr>
              </thead>
              <tbody>
                {model.classes.map((stats) => (
                  <tr key={stats.label}>
                    <td>{stats.label}</td>
                    <td>{stats.prior.toFixed(2)}</td>
                    <td>
                      ({stats.mean[0].toFixed(2)}, {stats.mean[1].toFixed(2)})
                    </td>
                    <td>
                      ({stats.weights[0].toFixed(2)}, {stats.weights[1].toFixed(2)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="panel inference-panel" aria-labelledby="lda-inference-heading">
        <div className="panel-head">
          <h2 id="lda-inference-heading">在线推理</h2>
          <p>计算每个类别的线性得分，Softmax 归一化成后验概率。</p>
        </div>
        <div className="inference-grid">
          <label className="field">
            <span>特征 x1</span>
            <input
              type="number"
              step="0.1"
              value={input1}
              onChange={(event) => setInput1(Number(event.target.value) || 0)}
            />
          </label>
          <label className="field">
            <span>特征 x2</span>
            <input
              type="number"
              step="0.1"
              value={input2}
              onChange={(event) => setInput2(Number(event.target.value) || 0)}
            />
          </label>
          <div className="result-box" aria-live="polite">
            <span>预测类别与后验概率</span>
            <strong>类别 {inference.label}</strong>
            <small>
              {(inference.probability * 100).toFixed(1)}% · 各类别：
              {inference.posteriors
                .map((value, index) => `${index}: ${(value * 100).toFixed(1)}%`)
                .join(' / ')}
            </small>
          </div>
        </div>
      </section>

      <PrincipleGrid items={meta.principles} />
      <CodeDatasetTabs meta={meta} dataset={dataset.data} />
    </article>
  );
}
