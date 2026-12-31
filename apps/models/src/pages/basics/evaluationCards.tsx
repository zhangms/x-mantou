import { useState, type ComponentType } from 'react';

export const EVALUATION_COMPONENTS: Record<string, ComponentType> = {
  'data-split': DataSplitCard,
  'cross-validation': CrossValidationCard,
  hyperparameter: HyperparameterCard,
  overfitting: OverfittingCard,
  'bias-variance': BiasVarianceCard,
  ensemble: EnsembleCard,
  regularization: RegularizationCard,
  dropout: DropoutCard,
  'early-stopping': EarlyStoppingCard,
  metrics: MetricsCard,
  'class-imbalance': ClassImbalanceCard,
  'roc-auc': RocAucCard,
  'pr-curve': PrCurveCard,
  calibration: CalibrationCard,
  'regression-metrics': RegressionMetricsCard,
};

























function RegularizationCard() {
  const [strength, setStrength] = useState(0.3);
  const baseWeights = [2.5, 1.4, 0.8, 0.3];
  const l2Weights = baseWeights.map((weight) => weight / (1 + strength * 2));
  const l1Weights = baseWeights.map((weight) => Math.max(0, weight - strength * 1.5));
  const maxWeight = Math.max(...baseWeights);
  return (
    <article className="basics-card">
      <p>
        模型太复杂时会把训练数据里的噪声也记住。正则化（Regularization）在损失里加上对权重的惩罚：L2 让所有权重平滑收缩但很少变成 0；L1 会把不重要的权重直接压成 0，产生稀疏（Sparsity）特征选择。惩罚强度由 λ 控制，也叫正则化系数（Regularization Strength）。
      </p>
      <div className="basics-example">
        <strong>生活例子：复习考试</strong>
        <p>
          只背题库会把偶然出现的数字也背下来（过拟合）。L2 像把知识整体压缩、保留趋势；L1 像直接删掉没用的知识点，只留下真正重要的考点，因此会产生稀疏权重。
        </p>
      </div>
      <code className="formula">L = 原损失 + λ·Σw² (L2) · L = 原损失 + λ·Σ|w| (L1)</code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 150" role="img" aria-label="L1 菱形约束产生稀疏解，L2 圆形约束平滑收缩">
          <ellipse cx="62" cy="58" rx="46" ry="24" fill="none" stroke="var(--c1)" opacity="0.5" />
          <ellipse cx="62" cy="58" rx="30" ry="15" fill="none" stroke="var(--c1)" opacity="0.5" />
          <polygon points="78,20 112,62 78,104 44,62" fill="none" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="78" cy="44" r="4" fill="var(--accent)" />
          <text x="78" y="134" textAnchor="middle" className="chart-tick">
            L1：角点 → 稀疏
          </text>
          <ellipse cx="226" cy="58" rx="46" ry="24" fill="none" stroke="var(--c1)" opacity="0.5" />
          <ellipse cx="226" cy="58" rx="30" ry="15" fill="none" stroke="var(--c1)" opacity="0.5" />
          <circle cx="242" cy="58" r="42" fill="none" stroke="var(--c2)" strokeWidth="2" />
          <circle cx="266" cy="48" r="4" fill="var(--c2)" />
          <text x="242" y="134" textAnchor="middle" className="chart-tick">
            L2：圆滑 → 收缩
          </text>
        </svg>
      </figure>
      <div className="reg-rows">
        {baseWeights.map((_, index) => (
          <div className="reg-row" key={index}>
            <span>w{index + 1}</span>
            <div className="reg-tracks">
              <div className="softmax-track">
                <div
                  className="softmax-fill"
                  style={{ width: `${(l2Weights[index] / maxWeight) * 100}%` }}
                />
              </div>
              <div className="softmax-track">
                <div
                  className="softmax-fill softmax-fill-alt"
                  style={{ width: `${(l1Weights[index] / maxWeight) * 100}%` }}
                />
              </div>
            </div>
            <span className="prob-values">
              L2 {l2Weights[index].toFixed(2)} / L1 {l1Weights[index].toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>惩罚强度 λ = {strength.toFixed(2)}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={strength}
            onChange={(event) => setStrength(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>蓝色条：L2 收缩 · 粉色条：L1 稀疏</span>
        <span>L1 非零权重 {l1Weights.filter((weight) => weight > 1e-6).length} 个</span>
      </div>
    </article>
  );
}

function OverfittingCard() {
  const [complexity, setComplexity] = useState(35);
  const trainLoss = (value: number): number => 0.08 + 0.9 * Math.exp(-value / 15);
  const valLoss = (value: number): number =>
    0.1 + 0.9 * Math.exp(-value / 12) + Math.max(0, value - 35) ** 2 * 0.0009;
  const width = 300;
  const height = 220;
  const plotLeft = 34;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const lossMax = 4;
  const scaleX = (value: number): number =>
    plotLeft + (value / 100) * (plotRight - plotLeft);
  const scaleY = (value: number): number =>
    plotBottom - (Math.min(lossMax, value) / lossMax) * (plotBottom - plotTop);
  const curveOf = (fn: (value: number) => number): string =>
    Array.from({ length: 81 }, (_, index) => {
      const value = (index / 80) * 100;
      return `${scaleX(value).toFixed(1)},${scaleY(fn(value)).toFixed(1)}`;
    }).join(' ');
  const status =
    complexity < 22
      ? '欠拟合 Underfitting'
      : complexity < 48
        ? '复杂度合适 Good Fit'
        : '过拟合 Overfitting';
  return (
    <article className="basics-card">
      <p>
        训练集（Training Set）用来拟合参数，验证集（Validation Set）用来选择复杂度：模型太简单时训练和验证损失都高，是欠拟合（Underfitting）；太复杂时训练损失继续下降但验证损失开始上升，模型在记忆噪声，是过拟合（Overfitting）。测试集（Test Set）只在最后评估一次。
      </p>
      <div className="basics-example">
        <strong>生活例子：做题与模拟考</strong>
        <p>
          把练习册答案死记硬背，练习（训练集）全对，但换一套新题（验证集）就不会；模拟考用来调整复习深度，高考（测试集）只在最后考一次。
        </p>
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="随模型复杂度变化的训练与验证损失曲线">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curveOf(trainLoss)} fill="none" stroke="var(--c1)" strokeWidth="2.4" />
          <polyline points={curveOf(valLoss)} fill="none" stroke="var(--c2)" strokeWidth="2.4" />
          <line
            x1={scaleX(complexity)}
            y1={plotTop}
            x2={scaleX(complexity)}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeDasharray="3 4"
          />
          <circle cx={scaleX(complexity)} cy={scaleY(trainLoss(complexity))} r="4" fill="var(--c1)" />
          <circle cx={scaleX(complexity)} cy={scaleY(valLoss(complexity))} r="4" fill="var(--c2)" />
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>模型复杂度 = {complexity}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={complexity}
            onChange={(event) => setComplexity(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>训练损失 Train {trainLoss(complexity).toFixed(2)}</span>
        <span>验证损失 Validation {valLoss(complexity).toFixed(2)}</span>
        <span>状态：{status}</span>
      </div>
    </article>
  );
}

function MetricsCard() {
  const [threshold, setThreshold] = useState(0.5);
  const scores = [0.95, 0.88, 0.82, 0.7, 0.62, 0.55, 0.45, 0.38, 0.3, 0.2, 0.12, 0.05];
  const labels = [1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0];
  let truePositive = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  let trueNegative = 0;
  for (let index = 0; index < scores.length; index += 1) {
    const predicted = scores[index] >= threshold ? 1 : 0;
    if (predicted === 1 && labels[index] === 1) truePositive += 1;
    else if (predicted === 1 && labels[index] === 0) falsePositive += 1;
    else if (predicted === 0 && labels[index] === 1) falseNegative += 1;
    else trueNegative += 1;
  }
  const total = scores.length;
  const accuracy = (truePositive + trueNegative) / total;
  const precision = truePositive + falsePositive > 0 ? truePositive / (truePositive + falsePositive) : 0;
  const recall = truePositive + falseNegative > 0 ? truePositive / (truePositive + falseNegative) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  return (
    <article className="basics-card">
      <p>
        分类阈值（Threshold）决定把哪些样本判为正类：调高阈值更保守，精确率（Precision）可能上升但召回率（Recall）下降；调低阈值则相反。准确率（Accuracy）会被类别不平衡（Class Imbalance）误导，所以还要结合精确率、召回率和 F1 一起看。
      </p>
      <div className="basics-example">
        <strong>生活例子：疾病筛查</strong>
        <p>
          提高召回率高就是“宁可多查也别漏掉病人”，代价是误报增多；提高精确率高就是“查出来的人里真有病的比例高”，但可能漏掉一些患者。阈值就是这个平衡旋钮。
        </p>
      </div>
      <code className="formula">Precision = TP/(TP+FP) · Recall = TP/(TP+FN) · F1 = 2PR/(P+R)</code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 76" role="img" aria-label="样本分数分布与分类阈值">
          <line x1={30} y1={58} x2={280} y2={58} stroke="var(--border)" />
          <line
            x1={30 + threshold * 250}
            y1={10}
            x2={30 + threshold * 250}
            y2={64}
            stroke="var(--accent)"
            strokeDasharray="3 3"
          />
          {scores.map((score, index) => (
            <circle
              key={`score-dot-${index}`}
              cx={30 + score * 250}
              cy={labels[index] === 1 ? 28 : 46}
              r="4"
              fill={labels[index] === 1 ? 'var(--c4)' : 'var(--c2)'}
            />
          ))}
          <text x={30} y={74} className="chart-tick">
            0
          </text>
          <text x={280} y={74} textAnchor="end" className="chart-tick">
            1
          </text>
          <text x={4} y={32} className="chart-tick">
            正
          </text>
          <text x={4} y={50} className="chart-tick">
            负
          </text>
        </svg>
      </figure>
      <div className="confusion-grid" aria-label="混淆矩阵">
        <span />
        <span className="confusion-head">预测正</span>
        <span className="confusion-head">预测负</span>
        <span className="confusion-head">实际正</span>
        <span className="confusion-cell confusion-good">{truePositive} TP</span>
        <span className="confusion-cell">{falseNegative} FN</span>
        <span className="confusion-head">实际负</span>
        <span className="confusion-cell">{falsePositive} FP</span>
        <span className="confusion-cell confusion-good">{trueNegative} TN</span>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>分类阈值 = {threshold.toFixed(2)}</span>
          <input
            type="range"
            min="0.05"
            max="0.95"
            step="0.05"
            value={threshold}
            onChange={(event) => setThreshold(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>准确率 Accuracy {accuracy.toFixed(2)}</span>
        <span>精确率 Precision {precision.toFixed(2)}</span>
        <span>召回率 Recall {recall.toFixed(2)}</span>
        <span>F1 {f1.toFixed(2)}</span>
      </div>
    </article>
  );
}













































function DataSplitCard() {
  const [folds, setFolds] = useState(5);
  const blocks = Array.from({ length: 10 }, (_, index) => index);
  const foldRows = Array.from({ length: folds }, (_, fold) => fold);
  return (
    <article className="basics-card">
      <p>
        模型在训练集上拟合参数，在验证集（Validation Set）上选超参数和早停，最后只在测试集（Test Set）上评估一次。K 折交叉验证把数据分成 K 份，轮流拿 1 份做验证、其余做训练，结果更稳定，也能避免偶然分到好验证集。
      </p>
      <code className="formula">
        训练集 Training Set · 验证集 Validation Set · 测试集 Test Set · K-Fold Cross-Validation
      </code>
      <div className="basics-example">
        <strong>数据划分示意</strong>
        <div className="split-bar" aria-hidden="true">
          {blocks.map((block) => {
            const kind = block < 7 ? 'train' : block < 9 ? 'val' : 'test';
            return <i key={block} className={`split-block split-block-${kind}`} />;
          })}
        </div>
        <div className="basics-legend">
          <span>
            <i style={{ background: 'var(--c1)' }} />
            训练集 70%
          </span>
          <span>
            <i style={{ background: 'var(--accent)' }} />
            验证集 20%
          </span>
          <span>
            <i style={{ background: 'var(--c2)' }} />
            测试集 10%
          </span>
        </div>
      </div>
      <div className="basics-example">
        <strong>{folds} 折交叉验证（每次高亮验证折）</strong>
        <div
          className="kfold-grid"
          style={{ gridTemplateColumns: `repeat(${folds}, minmax(0, 1fr))` }}
        >
          {foldRows.map((fold) =>
            Array.from({ length: folds }, (_, column) => (
              <span
                key={`fold-${fold}-${column}`}
                className={
                  column === fold ? 'kfold-cell kfold-cell-validation' : 'kfold-cell'
                }
              >
                {column === fold ? '验证' : '训练'}
              </span>
            )),
          )}
        </div>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>折数 K = {folds}</span>
          <input
            type="range"
            min="3"
            max="5"
            step="1"
            value={folds}
            onChange={(event) => setFolds(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：模拟考与高考</strong>
        <p>
          练习题用来学习（训练集），模拟考/月考用来调整复习策略和估分（验证集），真正的高考只考一次（测试集）。如果提前偷看高考题，成绩就不再代表真实水平，这就是数据泄漏（Data Leakage）。
        </p>
      </div>
    </article>
  );
}





function RegressionMetricsCard() {
  const [offset, setOffset] = useState(0.6);
  const actual = [1, 2, 3, 4, 5, 6];
  const residuals = [0.4, -0.3, 0.2, -0.5, 0.3, -0.1];
  const predicted = actual.map((value, index) => value + offset + residuals[index]);
  const errors = actual.map((value, index) => predicted[index] - value);
  const mae = errors.reduce((sum, error) => sum + Math.abs(error), 0) / errors.length;
  const mse = errors.reduce((sum, error) => sum + error * error, 0) / errors.length;
  const rmse = Math.sqrt(mse);
  const meanActual = actual.reduce((sum, value) => sum + value, 0) / actual.length;
  const totalVariance = actual.reduce((sum, value) => sum + (value - meanActual) ** 2, 0);
  const r2 = 1 - errors.reduce((sum, error) => sum + error * error, 0) / totalVariance;
  const width = 300;
  const height = 180;
  const plotLeft = 32;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const scaleX = (index: number): number =>
    plotLeft + (index / (actual.length - 1)) * (plotRight - plotLeft);
  const scaleY = (value: number): number =>
    plotBottom - (value / 8) * (plotBottom - plotTop);
  const actualLine = actual
    .map((value, index) => `${scaleX(index).toFixed(1)},${scaleY(value).toFixed(1)}`)
    .join(' ');
  return (
    <article className="basics-card">
      <p>
        回归指标衡量预测值与真实值差多少：MAE 是平均绝对误差，对大误差不敏感；MSE 把误差平方所以重罚大误差；RMSE 开根号后回到原单位；R² 表示模型比“直接猜平均值”好多少，1 是完美，0 相当于猜均值。
      </p>
      <code className="formula">
        MAE = mean|y-ŷ| · MSE = mean(y-ŷ)² · R² = 1 - SSE/SST
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="真实值与预测值及误差线">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <polyline points={actualLine} fill="none" stroke="var(--c1)" strokeWidth="2.2" />
          {actual.map((value, index) => (
            <g key={index}>
              <line
                x1={scaleX(index)}
                y1={scaleY(value)}
                x2={scaleX(index)}
                y2={scaleY(predicted[index])}
                stroke="var(--c2)"
                strokeWidth="1.4"
              />
              <circle cx={scaleX(index)} cy={scaleY(value)} r="3.5" fill="var(--c1)" />
              <circle cx={scaleX(index)} cy={scaleY(predicted[index])} r="3.5" fill="var(--c2)" />
            </g>
          ))}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>预测偏移量 = {offset.toFixed(1)}</span>
          <input
            type="range"
            min="-2"
            max="2"
            step="0.1"
            value={offset}
            onChange={(event) => setOffset(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：预测房价</strong>
        <p>
          预测房价误差 10 万和误差 100 万，在 MSE 里惩罚相差 100 倍；MAE 更关心典型误差；R² 回答“比永远猜平均房价好多少”，跨数据集比较更方便。
        </p>
      </div>
      <div className="basics-readout">
        <span>MAE {mae.toFixed(2)}</span>
        <span>MSE {mse.toFixed(2)}</span>
        <span>RMSE {rmse.toFixed(2)}</span>
        <span>R² {r2.toFixed(3)}</span>
      </div>
    </article>
  );
}

function RocAucCard() {
  const [threshold, setThreshold] = useState(0.5);
  const scores = [0.95, 0.88, 0.82, 0.7, 0.62, 0.55, 0.45, 0.38, 0.3, 0.2, 0.12, 0.05];
  const labels = [1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0];
  const rateAt = (value: number) => {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    let tn = 0;
    for (let index = 0; index < scores.length; index += 1) {
      const positive = scores[index] >= value;
      if (positive && labels[index] === 1) tp += 1;
      else if (positive && labels[index] === 0) fp += 1;
      else if (!positive && labels[index] === 1) fn += 1;
      else tn += 1;
    }
    return {
      tpr: tp + fn > 0 ? tp / (tp + fn) : 0,
      fpr: fp + tn > 0 ? fp / (fp + tn) : 0,
    };
  };
  const candidateThresholds = [1.01, ...scores, -0.01];
  const points = candidateThresholds
    .map((value) => rateAt(value))
    .sort((left, right) => left.fpr - right.fpr || left.tpr - right.tpr);
  const deduped: Array<{ tpr: number; fpr: number }> = [];
  for (const point of points) {
    const previous = deduped[deduped.length - 1];
    if (!previous || point.fpr !== previous.fpr || point.tpr !== previous.tpr) {
      deduped.push(point);
    }
  }
  let auc = 0;
  for (let index = 1; index < deduped.length; index += 1) {
    const left = deduped[index - 1];
    const right = deduped[index];
    auc += (right.fpr - left.fpr) * (left.tpr + right.tpr) * 0.5;
  }
  const current = rateAt(threshold);
  const width = 240;
  const height = 240;
  const plotLeft = 42;
  const plotRight = width - 18;
  const plotTop = 18;
  const plotBottom = height - 42;
  const sx = (value: number): number => plotLeft + value * (plotRight - plotLeft);
  const sy = (value: number): number => plotBottom - value * (plotBottom - plotTop);
  return (
    <article className="basics-card">
      <p>
        ROC 曲线把所有可能的阈值都试一遍：横轴是假阳性率 FPR（负样本中误报比例），纵轴是真阳性率 TPR（正样本中命中比例）。对角线相当于随机猜，曲线越往左上凸说明排序能力越强；AUC 是曲线下面积，1 是完美，0.5 是随机。
      </p>
      <code className="formula">
        TPR = TP/(TP+FN) · FPR = FP/(FP+TN) · AUC = ∫ TPR d(FPR)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="ROC 曲线与当前阈值下的点">
          <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(0)} stroke="var(--border)" />
          <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(1)} stroke="var(--border)" />
          <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="var(--muted)" strokeDasharray="4 4" />
          <polyline
            points={deduped.map((point) => `${sx(point.fpr).toFixed(1)},${sy(point.tpr).toFixed(1)}`).join(' ')}
            fill="none"
            stroke="var(--c1)"
            strokeWidth="2.4"
          />
          <circle cx={sx(current.fpr)} cy={sy(current.tpr)} r="5" fill="var(--accent)" />
          <text x={sx(0.5)} y={height - 14} textAnchor="middle" className="chart-tick">
            FPR（误报率）
          </text>
          <text x={12} y={plotTop + 4} className="chart-tick">
            TPR
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>分类阈值 = {threshold.toFixed(2)}</span>
          <input
            type="range"
            min="0.05"
            max="0.95"
            step="0.05"
            value={threshold}
            onChange={(event) => setThreshold(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：垃圾邮件拦截排序</strong>
        <p>
          模型给每封邮件打“垃圾概率”分数，不管最终阈值定在哪，只要垃圾邮件分数普遍高于正常邮件，AUC 就高；阈值只决定这封邮件现在进收件箱还是垃圾箱。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前阈值 TPR {current.tpr.toFixed(2)} / FPR {current.fpr.toFixed(2)}</span>
        <span>AUC = {auc.toFixed(3)}</span>
      </div>
    </article>
  );
}







function BiasVarianceCard() {
  const [complexity, setComplexity] = useState(40);
  const biasSquare = (value: number): number => 0.9 * Math.exp(-value / 18) + 0.03;
  const variance = (value: number): number => 0.05 + (value / 100) ** 2 * 1.2;
  const total = (value: number): number => biasSquare(value) + variance(value) + 0.08;
  const width = 300;
  const height = 180;
  const plotLeft = 34;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const lossMax = 1.4;
  const scaleX = (value: number): number =>
    plotLeft + (value / 100) * (plotRight - plotLeft);
  const scaleY = (value: number): number =>
    plotBottom - (Math.min(lossMax, value) / lossMax) * (plotBottom - plotTop);
  const curveOf = (fn: (value: number) => number): string =>
    Array.from({ length: 81 }, (_, index) => {
      const value = (index / 80) * 100;
      return `${scaleX(value).toFixed(1)},${scaleY(fn(value)).toFixed(1)}`;
    }).join(' ');
  const series = [
    { name: '偏差² Bias²', color: 'var(--c1)', fn: biasSquare, value: biasSquare(complexity) },
    { name: '方差 Variance', color: 'var(--c2)', fn: variance, value: variance(complexity) },
    { name: '总误差 Total', color: 'var(--accent)', fn: total, value: total(complexity) },
  ];
  return (
    <article className="basics-card">
      <p>
        泛化误差可以拆成三部分：偏差（Bias，模型假设太简单导致的系统性偏差）、方差（Variance，对训练数据扰动太敏感）和不可约噪声。模型越复杂偏差下降但方差上升，总误差呈 U 形，最佳复杂度在中间。
      </p>
      <code className="formula">
        E[(y - f)²] = Bias² + Variance + Noise
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="偏差、方差与总误差随模型复杂度变化">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          {series.map((item) => (
            <polyline key={item.name} points={curveOf(item.fn)} fill="none" stroke={item.color} strokeWidth="2.2" />
          ))}
          <line
            x1={scaleX(complexity)}
            y1={plotTop}
            x2={scaleX(complexity)}
            y2={plotBottom}
            stroke="var(--muted)"
            strokeDasharray="3 4"
          />
          {series.map((item) => (
            <circle key={`dot-${item.name}`} cx={scaleX(complexity)} cy={scaleY(item.value)} r="3.8" fill={item.color} />
          ))}
        </svg>
      </figure>
      <div className="basics-legend">
        {series.map((item) => (
          <span key={item.name}>
            <i style={{ background: item.color }} />
            {item.name} = {item.value.toFixed(2)}
          </span>
        ))}
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>模型复杂度 = {complexity}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={complexity}
            onChange={(event) => setComplexity(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：背题 vs 只记公式</strong>
        <p>
          只记公式的学生（太简单）做什么题都按固定套路，偏差大；把练习册每道题答案都背下来（太复杂）换个数字就不会，方差大；理解方法并适度练习，总误差最小。
        </p>
      </div>
      <div className="basics-readout">
        <span>总误差 = {total(complexity).toFixed(3)}</span>
        <span>{complexity < 25 ? '欠拟合（高偏差）' : complexity > 65 ? '过拟合（高方差）' : '复杂度较平衡'}</span>
      </div>
    </article>
  );
}













function EnsembleCard() {
  const [count, setCount] = useState(2);
  const offsets = [0.9, -0.7, 0.5, -0.4, 0.8, -0.9, 0.3, -0.2];
  const trueValue = 5;
  const predictions = offsets.map((offset) => trueValue + offset);
  const selected = predictions.slice(0, count);
  const average = selected.reduce((sum, value) => sum + value, 0) / selected.length;
  const singleError = Math.abs(predictions[0] - trueValue);
  const ensembleError = Math.abs(average - trueValue);
  const width = 300;
  const height = 160;
  const sx = (value: number): number => 30 + ((value - 3.5) / 3) * 250;
  return (
    <article className="basics-card">
      <p>
        集成学习（Ensemble Learning）组合多个模型的预测：Bagging 让多个模型并行独立训练再投票/平均，主要降低方差；Boosting 让模型串行训练，每一步拟合前面模型的残差，主要降低偏差。随机森林是 Bagging，AdaBoost 与梯度提升树是 Boosting。
      </p>
      <code className="formula">
        Bagging: f̄(x) = (1/M)Σ fₘ(x) · Boosting: fₘ(x) = fₘ₋₁(x) + α·hₘ(x)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="多个模型的预测平均后更接近真实值">
          <line x1="20" y1="110" x2="280" y2="110" stroke="var(--border)" />
          <line x1={sx(trueValue)} y1="14" x2={sx(trueValue)} y2="120" stroke="var(--accent)" strokeDasharray="4 3" />
          <text x={sx(trueValue) + 6} y="28" className="chart-tick">
            真实值 5.0
          </text>
          {selected.map((value, index) => (
            <circle
              key={index}
              cx={sx(value)}
              cy={54 + index * 14}
              r="4.5"
              fill="var(--c1)"
              opacity="0.85"
            />
          ))}
          <circle cx={sx(average)} cy="136" r="6.5" fill="var(--accent)" />
          <line x1={sx(average)} y1="130" x2={sx(average)} y2="112" stroke="var(--accent)" strokeWidth="2" />
          <text x={sx(average)} y="154" textAnchor="middle" className="chart-tick">
            平均 {average.toFixed(2)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>参与平均的模型数 M = {count}</span>
          <input type="range" min="1" max="8" step="1" value={count} onChange={(event) => setCount(Number(event.target.value))} />
        </label>
      </div>
      <div className="matrix-work">
        <div className="flow-node">
          <span>Bagging 并行</span>
          <strong>模型1 + 模型2 + 模型3 → 平均</strong>
          <small>降低方差 Variance ↓</small>
        </div>
        <div className="flow-node">
          <span>Boosting 串行</span>
          <strong>模型1 → 拟合残差 → 模型2 → 拟合残差</strong>
          <small>降低偏差 Bias ↓</small>
        </div>
      </div>
      <div className="basics-example">
        <strong>生活例子：请多个医生会诊</strong>
        <p>
          一个医生的判断可能受个人偏好影响（方差大）；请 5 个独立医生投票，偶然偏差会互相抵消。若前一个医生漏看了细节，后一个医生专门补查他的遗漏，就是 Boosting 的思路。
        </p>
      </div>
      <div className="basics-readout">
        <span>单模型误差 = {singleError.toFixed(2)}</span>
        <span>集成误差 = {ensembleError.toFixed(2)}</span>
      </div>
    </article>
  );
}













function DropoutCard() {
  const [rate, setRate] = useState(0.3);
  const [seed, setSeed] = useState(1);
  const hiddenCount = 6;
  const active = Array.from({ length: hiddenCount }, (_, index) => {
    let state = (seed + index * 131) >>> 0;
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    const random = ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    return random >= rate;
  });
  const inputs = 3;
  const outputs = 2;
  const width = 300;
  const height = 140;
  const inputY = (index: number): number => 30 + index * 40;
  const hiddenY = (index: number): number => 16 + index * 21;
  const outputY = (index: number): number => 50 + index * 40;
  return (
    <article className="basics-card">
      <p>
        Dropout 正则化在每次训练前向时随机让一部分神经元“失活”（输出置 0），迫使网络不能过度依赖某些特定神经元。每次迭代相当于训练一个不同的子网络，最终推理时使用完整网络，像把许多子网络集成起来，能有效缓解过拟合。
      </p>
      <code className="formula">
        训练：以概率 p 丢弃节点 · 推理：使用全部节点（inverted dropout 缩放 1/(1-p)）
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Dropout 随机失活隐藏层神经元">
          {Array.from({ length: inputs }, (_, inputIndex) =>
            Array.from({ length: hiddenCount }, (__, hiddenIndex) =>
              active[hiddenIndex] ? (
                <line
                  key={`in-${inputIndex}-${hiddenIndex}`}
                  x1="40"
                  y1={inputY(inputIndex)}
                  x2="140"
                  y2={hiddenY(hiddenIndex)}
                  stroke="var(--border-strong)"
                  opacity="0.6"
                />
              ) : null,
            ),
          )}
          {Array.from({ length: hiddenCount }, (_, hiddenIndex) =>
            Array.from({ length: outputs }, (__, outputIndex) =>
              active[hiddenIndex] ? (
                <line
                  key={`out-${hiddenIndex}-${outputIndex}`}
                  x1="140"
                  y1={hiddenY(hiddenIndex)}
                  x2="250"
                  y2={outputY(outputIndex)}
                  stroke="var(--border-strong)"
                  opacity="0.6"
                />
              ) : null,
            ),
          )}
          {Array.from({ length: inputs }, (_, index) => (
            <circle key={`input-${index}`} cx="40" cy={inputY(index)} r="8" fill="var(--surface-2)" stroke="var(--c1)" />
          ))}
          {Array.from({ length: hiddenCount }, (_, index) => (
            <g key={`hidden-${index}`}>
              {active[index] ? (
                <circle cx="140" cy={hiddenY(index)} r="7" fill="var(--c1)" />
              ) : (
                <circle cx="140" cy={hiddenY(index)} r="7" fill="none" stroke="var(--muted)" strokeDasharray="2 2" opacity="0.5" />
              )}
            </g>
          ))}
          {Array.from({ length: outputs }, (_, index) => (
            <circle key={`output-${index}`} cx="250" cy={outputY(index)} r="8" fill="var(--surface-2)" stroke="var(--accent)" />
          ))}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>丢弃概率 p = {rate.toFixed(1)}</span>
          <input type="range" min="0" max="0.7" step="0.1" value={rate} onChange={(event) => setRate(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-actions">
        <button type="button" className="secondary" onClick={() => setSeed((value) => value + 1)}>
          重新随机失活
        </button>
      </div>
      <div className="basics-example">
        <strong>生活例子：团队不能只依赖一个明星</strong>
        <p>
          如果一个项目每次都靠同一个人完成，他一旦请假项目就停摆；Dropout 像每次随机让几个成员休息，逼着每个人都能顶上，团队整体更稳健。
        </p>
      </div>
      <div className="basics-readout">
        <span>隐藏层激活 {active.filter(Boolean).length} / {hiddenCount}</span>
        <span>随机种子 Seed = {seed}</span>
      </div>
    </article>
  );
}



function ClassImbalanceCard() {
  const negatives = Array.from({ length: 95 }, (_, index) => (index + 0.5) / 100);
  const positives = [0.55, 0.68, 0.75, 0.85, 0.95];
  const [threshold, setThreshold] = useState(0.5);
  const tp = positives.filter((score) => score >= threshold).length;
  const fn = positives.length - tp;
  const fp = negatives.filter((score) => score >= threshold).length;
  const tn = negatives.length - fp;
  const accuracy = (tp + tn) / 100;
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp / positives.length;
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  const metrics = [
    { label: '准确率 Accuracy', value: accuracy },
    { label: '精确率 Precision', value: precision },
    { label: '召回率 Recall', value: recall },
    { label: 'F1 分数', value: f1 },
  ];
  return (
    <article className="basics-card">
      <p>
        类别不平衡（Class Imbalance）指正负样本数量差距悬殊。此时准确率会被多数类主导：100 个样本中 95 个负类、5 个正类，全部猜负也有 95% 准确率，却一个正样本都没找到，召回率为 0。应结合精确率、召回率、F1、AUC 评估，并通过重采样、类别权重或调整阈值应对。
      </p>
      <code className="formula">精确率 = TP/(TP+FP) · 召回率 = TP/(TP+FN) · F1 = 2PR/(P+R)</code>
      <div className="basics-controls">
        <label className="basics-control">
          <span>分类阈值 = {threshold.toFixed(2)}（分数 ≥ 阈值判为正类）</span>
          <input
            type="range"
            min="0.2"
            max="0.95"
            step="0.05"
            value={threshold}
            onChange={(event) => setThreshold(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="softmax-bars">
        {metrics.map((metric) => (
          <div className="softmax-row" key={metric.label}>
            <span>{metric.label.split(' ')[0]}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${Math.round(metric.value * 100)}%` }}
              />
            </div>
            <span className="softmax-value">{(metric.value * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <div className="basics-example">
        <strong>混淆矩阵计数</strong>
        <p>
          TP={tp}（正类找对）、FN={fn}（正类漏掉）、FP={fp}（负类误报）、TN={tn}（负类判对）。数据共 95 个负类、5 个正类。
        </p>
      </div>
      <div className="basics-readout">
        <span>全部猜负对照：准确率 95.0%，召回率 0%</span>
        <span>阈值降低 → 召回率上升但误报增多；阈值升高则相反</span>
        <span>处理方式：过采样少数类、欠采样多数类、class_weight、调整阈值</span>
      </div>
    </article>
  );
}







function CalibrationCard() {
  const [temperature, setTemperature] = useState(1);
  const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));
  const probabilities = [0.05, 0.15, 0.3, 0.5, 0.7, 0.85, 0.95];
  const points = probabilities.map((trueProbability) => {
    const logit = Math.log(trueProbability / (1 - trueProbability));
    const predicted = sigmoid(logit / temperature);
    return { predicted, observed: trueProbability };
  });
  const calibrationError =
    points.reduce((sum, point) => sum + (point.predicted - point.observed) ** 2, 0) / points.length;
  const width = 300;
  const height = 216;
  const plotLeft = 38;
  const plotRight = 280;
  const plotTop = 18;
  const plotBottom = 180;
  const scaleX = (value: number) => plotLeft + value * (plotRight - plotLeft);
  const scaleY = (value: number) => plotBottom - value * (plotBottom - plotTop);
  const curvePoints = points
    .map((point) => `${scaleX(point.predicted).toFixed(1)},${scaleY(point.observed).toFixed(1)}`)
    .join(' ');
  const status =
    Math.abs(temperature - 1) < 0.06
      ? '温度 = 1：可靠性曲线贴近对角线（校准良好）'
      : temperature < 1
        ? '温度 < 1：预测概率过度自信（偏向 0/1）'
        : '温度 > 1：预测概率过度保守（偏向 0.5）';
  return (
    <article className="basics-card">
      <p>
        概率校准（Calibration）衡量模型输出的概率是否等于真实发生频率：模型说“70% 正类”，那批样本中应约有 70% 真正为正。可靠性图横轴是预测概率、纵轴是实际频率，越贴近对角线越校准。温度缩放等校准方法能修正过度自信的概率。
      </p>
      <code className="formula">
        p̂ = σ(logit / T) · 可靠性图：预测概率 vs 实际频率 · Brier 误差越小越好
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="概率可靠性图与温度缩放">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="var(--border)" />
          <line
            x1={plotLeft}
            y1={plotBottom}
            x2={plotRight}
            y2={plotTop}
            stroke="var(--muted)"
            strokeDasharray="4 4"
          />
          <polyline points={curvePoints} fill="none" stroke="var(--accent)" strokeWidth="2.4" />
          {points.map((point, index) => (
            <circle
              key={index}
              cx={scaleX(point.predicted)}
              cy={scaleY(point.observed)}
              r="4"
              fill="var(--c2)"
            />
          ))}
          <text x={plotRight} y={plotBottom + 18} textAnchor="end" className="chart-tick">
            预测概率 →
          </text>
          <text x={8} y={plotTop + 8} className="chart-tick">实际频率 ↑</text>
          <text x={plotRight - 4} y={plotTop + 10} textAnchor="end" className="chart-tick">
            T = {temperature.toFixed(1)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>温度 T = {temperature.toFixed(1)}</span>
          <input type="range" min="0.5" max="2" step="0.1" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：天气预报</strong>
        <p>
          预报“今天下雨概率 70%”，如果历史上这类预报中确实大约 7 成下了雨，说明预报校准良好；如果每次报 70% 却只有 3 成下雨，就是过度自信，需要校准。
        </p>
      </div>
      <div className="basics-readout">
        <span>温度 T = {temperature.toFixed(2)}</span>
        <span>校准误差 MSE = {calibrationError.toFixed(4)}</span>
        <span>{status}</span>
        <span>排序好（AUC 高）≠ 概率可信，风险决策需校准</span>
      </div>
    </article>
  );
}



function PrCurveCard() {
  const negatives = Array.from({ length: 95 }, (_, index) => (index + 0.5) / 100);
  const positives = [0.55, 0.68, 0.75, 0.85, 0.95];
  const [threshold, setThreshold] = useState(0.6);
  const metricsAt = (cutoff: number) => {
    const tp = positives.filter((score) => score >= cutoff).length;
    const fp = negatives.filter((score) => score >= cutoff).length;
    const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
    const recall = tp / positives.length;
    return { precision, recall };
  };
  const curve = Array.from({ length: 16 }, (_, index) => {
    const cutoff = 0.95 - index * 0.05;
    return { cutoff, ...metricsAt(cutoff) };
  });
  const averagePrecision = curve.reduce((sum, point, index) => {
    const previousRecall = index === 0 ? 0 : curve[index - 1].recall;
    return sum + Math.max(0, point.recall - previousRecall) * point.precision;
  }, 0);
  const current = metricsAt(threshold);
  const width = 300;
  const height = 220;
  const plotLeft = 42;
  const plotRight = 280;
  const plotTop = 20;
  const plotBottom = 180;
  const scaleX = (recall: number) => plotLeft + recall * (plotRight - plotLeft);
  const scaleY = (precision: number) => plotBottom - precision * (plotBottom - plotTop);
  const points = curve
    .filter((point, index) => index === 0 || point.recall !== curve[index - 1].recall)
    .map((point) => `${scaleX(point.recall).toFixed(1)},${scaleY(point.precision).toFixed(1)}`)
    .join(' ');
  return (
    <article className="basics-card">
      <p>
        PR 曲线（Precision-Recall Curve）以召回率为横轴、精确率为纵轴，逐个阈值计算并连线。曲线下方的面积叫平均精度 AP（或 PR-AUC）。在正类极少的不平衡数据中，ROC 可能看起来不错，但 PR 曲线直接反映少数正类的精确率与召回率，更敏感。
      </p>
      <code className="formula">
        精确率 = TP/(TP+FP) · 召回率 = TP/(TP+FN) · AP ≈ Σ ΔRecall × Precision
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="精确率召回率曲线">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="var(--border)" />
          <line
            x1={plotLeft}
            y1={scaleY(0.05)}
            x2={plotRight}
            y2={scaleY(0.05)}
            stroke="var(--muted)"
            strokeDasharray="4 4"
          />
          <text x={plotRight} y={scaleY(0.05) - 6} textAnchor="end" className="chart-tick">
            随机基线 0.05
          </text>
          <polyline points={points} fill="none" stroke="var(--c2)" strokeWidth="2.4" />
          <circle
            cx={scaleX(current.recall)}
            cy={scaleY(current.precision)}
            r="5"
            fill="var(--accent)"
          />
          <text x={plotLeft} y={plotBottom + 16} className="chart-tick">召回率 Recall →</text>
          <text x={8} y={plotTop + 8} className="chart-tick">精确率</text>
          <text x={plotRight} y={plotTop + 10} textAnchor="end" className="chart-tick">
            AP ≈ {averagePrecision.toFixed(2)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>分类阈值 = {threshold.toFixed(2)}</span>
          <input type="range" min="0.2" max="0.95" step="0.05" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：癌症筛查</strong>
        <p>
          医学筛查漏诊代价很高，医生会调低阈值提高召回率（尽量不漏掉病人），同时接受精确率下降（更多误报需复检）；PR 曲线把这种权衡一目了然地画出来。
        </p>
      </div>
      <div className="basics-readout">
        <span>正类 5 个，负类 95 个（正类比例 5%）</span>
        <span>当前阈值 {threshold.toFixed(2)}：精确率 = {current.precision.toFixed(2)}，召回率 = {current.recall.toFixed(2)}</span>
        <span>曲线下面积 AP ≈ {averagePrecision.toFixed(3)}</span>
        <span>随机分类器 PR-AUC 基线 ≈ 正类比例 0.05</span>
      </div>
    </article>
  );
}































function EarlyStoppingCard() {
  const [epoch, setEpoch] = useState(10);
  const bestEpoch = 8;
  const patience = 4;
  const stopEpoch = bestEpoch + patience;
  const trainLoss = (value: number) => 0.08 + 1.2 * Math.exp(-value / 2.5);
  const valLoss = (value: number) => 0.45 + 0.008 * (value - bestEpoch) ** 2;
  const width = 320;
  const height = 206;
  const plotLeft = 34;
  const plotRight = 304;
  const plotTop = 18;
  const plotBottom = 164;
  const scaleX = (value: number) => plotLeft + ((value - 1) / 19) * (plotRight - plotLeft);
  const scaleY = (value: number) => plotBottom - (Math.min(1.6, value) / 1.6) * (plotBottom - plotTop);
  const lineFor = (func: (value: number) => number) =>
    Array.from({ length: 20 }, (_, index) => {
      const value = index + 1;
      return `${scaleX(value).toFixed(1)},${scaleY(func(value)).toFixed(1)}`;
    }).join(' ');
  const currentTrain = trainLoss(epoch);
  const currentVal = valLoss(epoch);
  const status =
    epoch < bestEpoch
      ? '验证损失仍在下降，继续训练'
      : epoch <= stopEpoch
        ? `已连续 ${epoch - bestEpoch} / ${patience} 轮未改善，继续观察`
        : `超过 patience=${patience}，应触发早停并回滚到第 ${bestEpoch} 轮`;
  return (
    <article className="basics-card">
      <p>
        早停（Early Stopping）是一种简单有效的正则化方法：训练过程中持续监控验证集损失，当验证损失连续若干轮（patience）不再下降时停止训练，并恢复验证损失最低那一轮的模型权重。训练损失仍在下降但验证损失开始上升，说明模型开始过拟合。
      </p>
      <code className="formula">
        触发条件：epoch − best_epoch ≥ patience → 停止并恢复 best 模型
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="训练损失下降与验证损失上升的早停曲线">
          <rect
            x={scaleX(bestEpoch)}
            y={plotTop}
            width={plotRight - scaleX(bestEpoch)}
            height={plotBottom - plotTop}
            fill="var(--c2)"
            fillOpacity="0.08"
          />
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} stroke="var(--border)" />
          <polyline points={lineFor(trainLoss)} fill="none" stroke="var(--c1)" strokeWidth="2.2" />
          <polyline points={lineFor(valLoss)} fill="none" stroke="var(--c2)" strokeWidth="2.2" />
          <line
            x1={scaleX(bestEpoch)}
            y1={plotTop}
            x2={scaleX(bestEpoch)}
            y2={plotBottom}
            stroke="var(--c4)"
            strokeDasharray="5 4"
          />
          <line
            x1={scaleX(stopEpoch)}
            y1={plotTop}
            x2={scaleX(stopEpoch)}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeDasharray="4 4"
          />
          <line
            x1={scaleX(epoch)}
            y1={plotTop}
            x2={scaleX(epoch)}
            y2={plotBottom}
            stroke="var(--fg)"
            strokeOpacity="0.25"
          />
          <circle cx={scaleX(epoch)} cy={scaleY(currentTrain)} r="4" fill="var(--c1)" />
          <circle cx={scaleX(epoch)} cy={scaleY(currentVal)} r="4" fill="var(--c2)" />
          <text x={scaleX(bestEpoch) - 4} y={plotTop + 10} textAnchor="end" className="chart-tick" fill="var(--c4)">
            最佳 {bestEpoch}
          </text>
          <text x={scaleX(stopEpoch) + 4} y={plotTop + 10} className="chart-tick" fill="var(--accent)">
            早停 {stopEpoch}
          </text>
          <text x={plotLeft} y={height - 8} className="chart-tick" fill="var(--c1)">训练损失</text>
          <text x={plotLeft + 54} y={height - 8} className="chart-tick" fill="var(--c2)">验证损失</text>
          <text x={plotRight} y={height - 8} textAnchor="end" className="chart-tick">
            epoch {epoch}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>训练轮次 epoch = {epoch}</span>
          <input type="range" min="1" max="20" step="1" value={epoch} onChange={(event) => setEpoch(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：复习刷题不要刷过头</strong>
        <p>
          刷模拟题时前几套越练越熟，但刷到后面开始死记这套题，正式考试反而掉分。早停就是发现“模拟考成绩不再提高”时立刻停下，使用之前最好的状态。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前 epoch = {epoch}</span>
        <span>训练损失 = {currentTrain.toFixed(3)}</span>
        <span>验证损失 = {currentVal.toFixed(3)}（最佳值在第 {bestEpoch} 轮）</span>
        <span>{status}</span>
      </div>
    </article>
  );
}











function CrossValidationCard() {
  const baseScores = [0.82, 0.79, 0.84, 0.81, 0.83];
  const [foldCount, setFoldCount] = useState(5);
  const [activeFold, setActiveFold] = useState(0);
  const scores = baseScores.slice(0, foldCount);
  const mean = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  return (
    <article className="basics-card">
      <p>
        K 折交叉验证（K-Fold Cross-Validation）把训练数据平均分成 K 份，每次取其中 1 份当验证集、其余 K-1 份当训练集，轮流进行 K 次并记录验证成绩，最后取平均值。这样能减少单次划分的偶然性，评估模型更稳定。
      </p>
      <code className="formula">
        平均验证成绩 = (1/K) · Σ scoreᵢ · 每折训练比例 = (K-1)/K
      </code>
      <div className="basics-actions">
        {[3, 5].map((count) => (
          <button
            key={count}
            type="button"
            className={count === foldCount ? 'secondary active' : 'secondary'}
            onClick={() => {
              setFoldCount(count);
              setActiveFold(0);
            }}
          >
            {count} 折交叉验证
          </button>
        ))}
      </div>
      <div className="cv-folds">
        {scores.map((score, fold) => (
          <button
            type="button"
            key={fold}
            className={fold === activeFold ? 'cv-fold cv-fold-active' : 'cv-fold'}
            onClick={() => setActiveFold(fold)}
          >
            <span className="cv-fold-label">第 {fold + 1} 折 · 验证 {score.toFixed(2)}</span>
            <span className="cv-fold-cells">
              {Array.from({ length: foldCount }, (_, part) => (
                <i
                  key={part}
                  className={part === fold ? 'cv-cell cv-cell-valid' : 'cv-cell'}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className="basics-example">
        <strong>生活例子：多场考试取平均</strong>
        <p>
          只看一次模拟考容易高估或低估水平；把题库分成 5 份轮流出题，取 5 次平均分，更能反映真实能力。
        </p>
      </div>
      <div className="basics-readout">
        <span>高亮的是验证折（其余 {foldCount - 1} 份用于训练）</span>
        <span>
          {foldCount} 折平均验证成绩 = {mean.toFixed(3)}
        </span>
        <span>共训练 {foldCount} 次模型</span>
      </div>
    </article>
  );
}

function HyperparameterCard() {
  const lrValues = [0.0001, 0.001, 0.01, 0.1, 1];
  const depthValues = [2, 4, 6, 8, 10];
  const scoreAt = (lrIndex: number, depthIndex: number) => {
    const lrOffset = lrIndex - 2;
    const depthOffset = (depthIndex - 2) / 2;
    return 0.9 - lrOffset * lrOffset * 0.05 - depthOffset * depthOffset * 0.08;
  };
  const [selected, setSelected] = useState({ lr: 1, depth: 1 });
  const best = { lr: 2, depth: 2, score: 0.9 };
  const selectedScore = scoreAt(selected.lr, selected.depth);
  return (
    <article className="basics-card">
      <p>
        超参数（Hyperparameter）是训练开始前人为设定的参数，例如学习率、决策树最大深度、随机森林树的数量。它们不会被梯度下降自动学习，而是通过在验证集上比较不同组合来选择（如网格搜索 Grid Search）。
      </p>
      <code className="formula">
        用训练集拟合 → 用验证集打分选超参数 → 测试集只做最终验收
      </code>
      <div className="hp-grid">
        <span className="hp-corner">学习率 \ 深度</span>
        {depthValues.map((depth) => (
          <span className="hp-col-label" key={depth}>
            {depth}
          </span>
        ))}
        {lrValues.map((lr, lrIndex) => (
          <div className="hp-row" key={lr}>
            <span className="hp-row-label">{lr}</span>
            {depthValues.map((depth, depthIndex) => {
              const score = scoreAt(lrIndex, depthIndex);
              const isSelected = selected.lr === lrIndex && selected.depth === depthIndex;
              const isBest = best.lr === lrIndex && best.depth === depthIndex;
              return (
                <button
                  key={depth}
                  type="button"
                  className={
                    isSelected
                      ? 'hp-cell hp-cell-selected'
                      : isBest
                        ? 'hp-cell hp-cell-best'
                        : 'hp-cell'
                  }
                  style={{
                    background: `color-mix(in srgb, var(--c2) ${Math.round((score - 0.6) * 180)}%, var(--surface-2))`,
                  }}
                  aria-label={`学习率 ${lr}，深度 ${depth}，验证成绩 ${score.toFixed(2)}`}
                  onClick={() => setSelected({ lr: lrIndex, depth: depthIndex })}
                >
                  {score.toFixed(2)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="basics-example">
        <strong>生活例子：烤箱调温度和时间</strong>
        <p>
          食谱参数要自己试：温度太低烤不熟、太高会焦，时间同理。超参数搜索就是用验证集当“试吃”，找到最合适的组合，测试集是最后给客人上的正式一餐。
        </p>
      </div>
      <div className="basics-readout">
        <span>
          当前组合：学习率 {lrValues[selected.lr]}、树深 {depthValues[selected.depth]} → 验证成绩{' '}
          {selectedScore.toFixed(2)}
        </span>
        <span>
          最佳组合：学习率 {lrValues[best.lr]}、树深 {depthValues[best.depth]} → 验证成绩{' '}
          {best.score.toFixed(2)}
        </span>
        <span>测试集只用于最终验收，不参与调参</span>
      </div>
    </article>
  );
}
















