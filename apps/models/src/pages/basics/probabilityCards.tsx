import { useMemo, useState, type ComponentType } from 'react';

export const PROBABILITY_COMPONENTS: Record<string, ComponentType> = {
  distribution: DistributionCard,
  expectation: ExpectationCard,
  'joint-independent': JointIndependentCard,
  covariance: CovarianceCard,
  softmax: SoftmaxCard,
  sampling: SamplingCard,
  'lln-clt': LlnCltCard,
  'confidence-interval': ConfidenceIntervalCard,
  mle: MleCard,
  em: EmCard,
  bayes: BayesCard,
  markov: MarkovChainCard,
  probability: ProbabilityCard,
  gini: GiniCard,
};








function SoftmaxCard() {
  const [logits, setLogits] = useState([2, 1, 0]);
  const [temperature, setTemperature] = useState(1);
  const scaled = logits.map((value) => value / temperature);
  const max = Math.max(...scaled);
  const exps = scaled.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  const probabilities = exps.map((value) => value / total);
  return (
    <article className="basics-card">
      <p>
        模型输出的原始分数（Logits）可以是任意实数，但概率（Probability）必须非负且加起来等于 1。Softmax 先用指数函数（Exponential）把所有分数变成正数，再除以总和做归一化（Normalization）。温度（Temperature）T 越小分布越尖锐，越大越平缓。分类输出、注意力（Attention）的权重分布都用它。
      </p>
      <div className="basics-example">
        <strong>生活例子：图片分类</strong>
        <p>
          模型判断图片是猫、狗、鸟，原始分数为 [2, 1, 0]，Softmax 后约为 [66.5%, 24.5%, 9.0%]。把温度 T 调低，结果会更像“确定是猫”；调高则更像“三种都有可能”。
        </p>
      </div>
      <code className="formula">
        pᵢ = exp(zᵢ / T) / Σⱼ exp(zⱼ / T) · 交叉熵：-log p_真实类别
      </code>
      <div className="softmax-pipeline" role="img" aria-label="分数经过指数化和归一化变成概率的三步流程">
        <div className="pipeline-step">
          <span>原始分数 z</span>
          {scaled.map((value, index) => (
            <b key={`step-z-${index}`}>{value.toFixed(1)}</b>
          ))}
        </div>
        <span className="pipeline-arrow">→ 指数化 →</span>
        <div className="pipeline-step">
          <span>exp(z / T)</span>
          {exps.map((value, index) => (
            <b key={`step-exp-${index}`}>{value.toFixed(2)}</b>
          ))}
        </div>
        <span className="pipeline-arrow">→ 除以总和 →</span>
        <div className="pipeline-step pipeline-step-result">
          <span>概率 p</span>
          {probabilities.map((value, index) => (
            <b key={`step-p-${index}`}>{(value * 100).toFixed(1)}%</b>
          ))}
        </div>
      </div>
      <div className="softmax-bars">
        {probabilities.map((probability, index) => (
          <div className="softmax-row" key={index}>
            <span>分数 {index + 1}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${Math.max(2, probability * 100)}%` }}
              />
            </div>
            <span className="softmax-value">{(probability * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <div className="basics-controls">
        {logits.map((value, index) => (
          <label className="basics-control" key={index}>
            <span>z{index + 1} = {value.toFixed(1)}</span>
            <input
              type="range"
              min="-4"
              max="4"
              step="0.5"
              value={value}
              onChange={(event) => {
                const next = [...logits];
                next[index] = Number(event.target.value);
                setLogits(next);
              }}
            />
          </label>
        ))}
        <label className="basics-control">
          <span>温度 T = {temperature.toFixed(1)}</span>
          <input
            type="range"
            min="0.2"
            max="2"
            step="0.1"
            value={temperature}
            onChange={(event) => setTemperature(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>概率之和 = {probabilities.reduce((sum, value) => sum + value, 0).toFixed(2)}</span>
        <span>真实类别概率越接近 1，交叉熵损失越接近 0</span>
      </div>
    </article>
  );
}










function ProbabilityCard() {
  const p = [0.5, 0.3, 0.2];
  const [rawQ, setRawQ] = useState([0.2, 0.3, 0.5]);
  const qTotal = rawQ.reduce((sum, value) => sum + value, 0) || 1;
  const q = rawQ.map((value) => value / qTotal);
  const entropy = p.reduce((sum, value) => sum - value * Math.log2(value), 0);
  const crossEntropy = p.reduce((sum, value, index) => sum - value * Math.log2(Math.max(1e-9, q[index])), 0);
  const kl = p.reduce(
    (sum, value, index) => sum + value * Math.log2(value / Math.max(1e-9, q[index])),
    0,
  );
  const maxSurprise = Math.max(...p.map((value) => -Math.log2(value)));
  return (
    <article className="basics-card">
      <p>
        熵（Entropy）衡量一个概率分布有多“不确定”，均匀分布熵最大。用分布 q 去编码真实分布 p 的平均代价就是交叉熵（Cross-Entropy）；交叉熵减去 p 自身的熵，剩下的就是两个分布的差异 KL 散度（Kullback-Leibler Divergence）。训练分类器时让 q 靠近 p，就是在降低交叉熵。
      </p>
      <div className="basics-example">
        <strong>生活例子：天气预报</strong>
        <p>
          真实天气是“晴 70%、雨 30%”，预报给“晴 50%、雨 50%”。用预报分布去编码真实天气，平均“惊讶程度”就是交叉熵；它比天气自身的熵多出来的部分，就是两者分布差异 KL 散度。
        </p>
      </div>
      <code className="formula">
        H(p) = -Σ p·log p · H(p,q) = -Σ p·log q · KL(p‖q) = Σ p·log(p/q)
      </code>
      <div className="prob-compare">
        {p.map((value, index) => (
          <div className="prob-compare-row" key={index}>
            <span>类别 {index + 1}</span>
            <div className="prob-compare-bars">
              <div className="softmax-track">
                <div className="softmax-fill" style={{ width: `${value * 100}%` }} />
              </div>
              <div className="softmax-track">
                <div
                  className="softmax-fill softmax-fill-alt"
                  style={{ width: `${q[index] * 100}%` }}
                />
              </div>
            </div>
            <span className="prob-values">
              p {value.toFixed(2)} / q {q[index].toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="surprise-bars">
        <span className="matrix-label">编码长度 / 惊讶度 -log₂ p（bits）</span>
        {p.map((value, index) => (
          <div className="prob-compare-row" key={index}>
            <span>类别 {index + 1}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${(-Math.log2(value) / maxSurprise) * 100}%` }}
              />
            </div>
            <span className="prob-values">{-Math.log2(value).toFixed(2)} bits</span>
          </div>
        ))}
      </div>
      <div className="basics-controls">
        {rawQ.map((value, index) => (
          <label className="basics-control" key={index}>
            <span>
              q{index + 1} = {value.toFixed(2)}
            </span>
            <input
              type="range"
              min="0.05"
              max="0.9"
              step="0.05"
              value={value}
              onChange={(event) => {
                const next = [...rawQ];
                next[index] = Number(event.target.value);
                setRawQ(next);
              }}
            />
          </label>
        ))}
      </div>
      <div className="basics-readout">
        <span>H(p) = {entropy.toFixed(3)}</span>
        <span>H(p,q) = {crossEntropy.toFixed(3)}</span>
        <span>KL(p‖q) = {kl.toFixed(3)}</span>
      </div>
    </article>
  );
}













function BayesCard() {
  const [prevalence, setPrevalence] = useState(0.05);
  const [sensitivity, setSensitivity] = useState(0.9);
  const [falsePositive, setFalsePositive] = useState(0.1);
  const truePositive = prevalence * sensitivity;
  const falsePositiveMass = (1 - prevalence) * falsePositive;
  const posterior = truePositive / Math.max(1e-9, truePositive + falsePositiveMass);
  const segments = [
    { kind: 'tp', share: truePositive },
    { kind: 'fp', share: falsePositiveMass },
    { kind: 'fn', share: prevalence * (1 - sensitivity) },
    { kind: 'tn', share: (1 - prevalence) * (1 - falsePositive) },
  ];
  let runningShare = 0;
  const dotKinds: string[] = [];
  for (const segment of segments) {
    const start = Math.round(runningShare * 100);
    runningShare += segment.share;
    const end = Math.round(runningShare * 100);
    for (let index = start; index < end; index += 1) {
      dotKinds.push(segment.kind);
    }
  }
  return (
    <article className="basics-card">
      <p>
        条件概率（Conditional Probability）描述“已知 B 发生时 A 的概率”。贝叶斯定理（Bayes' Theorem）把先验概率（Prior）和证据（Evidence）结合起来得到后验概率（Posterior）：即使检测很准，如果疾病本身很罕见，阳性结果也未必意味着高患病概率。这正是朴素贝叶斯（Naive Bayes）和贝叶斯网络（Bayesian Network）的核心。
      </p>
      <div className="basics-example">
        <strong>生活例子：稀有病检测</strong>
        <p>
          假设 1000 人中 1% 患病（10 人），检测灵敏度 90% 查出 9 人；990 名健康人中误报率 5% 约误报 50 人。阳性共 59 人，其中真正患病的只有 9 人，后验概率约 15%——病越罕见，阳性越不能直接下结论。
        </p>
      </div>
      <code className="formula">
        P(A|B) = P(B|A)·P(A) / P(B) · 后验 = 似然 × 先验 / 证据
      </code>
      <div className="softmax-bars">
        <div className="softmax-row">
          <span>先验 Prior</span>
          <div className="softmax-track">
            <div className="softmax-fill" style={{ width: `${prevalence * 100}%` }} />
          </div>
          <span className="softmax-value">{(prevalence * 100).toFixed(1)}%</span>
        </div>
        <div className="softmax-row">
          <span>后验 Posterior</span>
          <div className="softmax-track">
            <div
              className="softmax-fill softmax-fill-alt"
              style={{ width: `${posterior * 100}%` }}
            />
          </div>
          <span className="softmax-value">{(posterior * 100).toFixed(1)}%</span>
        </div>
      </div>
      <div className="basics-example">
        <strong>100 人检测结果示意：每个方块代表 1 人</strong>
        <div className="bayes-dot-grid" aria-hidden="true">
          {dotKinds.map((kind, index) => (
            <i key={index} className={`bayes-dot bayes-dot-${kind}`} />
          ))}
        </div>
        <div className="basics-legend">
          <span>
            <i style={{ background: 'var(--c4)' }} />
            真阳性 TP {(truePositive * 100).toFixed(1)}%
          </span>
          <span>
            <i style={{ background: 'var(--c2)' }} />
            假阳性 FP {(falsePositiveMass * 100).toFixed(1)}%
          </span>
          <span>
            <i style={{ background: 'var(--c3)' }} />
            假阴性 FN {(prevalence * (1 - sensitivity) * 100).toFixed(1)}%
          </span>
          <span>
            <i style={{ background: 'var(--surface-2)' }} />
            真阴性 TN {((1 - prevalence) * (1 - falsePositive) * 100).toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>先验患病率 Prior = {(prevalence * 100).toFixed(1)}%</span>
          <input
            type="range"
            min="0.01"
            max="0.5"
            step="0.01"
            value={prevalence}
            onChange={(event) => setPrevalence(Number(event.target.value))}
          />
        </label>
        <label className="basics-control">
          <span>灵敏度 Sensitivity P(+|病) = {(sensitivity * 100).toFixed(0)}%</span>
          <input
            type="range"
            min="0.5"
            max="1"
            step="0.05"
            value={sensitivity}
            onChange={(event) => setSensitivity(Number(event.target.value))}
          />
        </label>
        <label className="basics-control">
          <span>误报率 FPR P(+|无病) = {(falsePositive * 100).toFixed(0)}%</span>
          <input
            type="range"
            min="0.01"
            max="0.5"
            step="0.01"
            value={falsePositive}
            onChange={(event) => setFalsePositive(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>P(阳性) = {((truePositive + falsePositiveMass) * 100).toFixed(2)}%</span>
        <span>P(患病|阳性) = {(posterior * 100).toFixed(2)}%</span>
      </div>
    </article>
  );
}







































function GiniCard() {
  const [splitIndex, setSplitIndex] = useState(5);
  const labels = [0, 0, 1, 0, 1, 0, 1, 1, 1, 1];
  const impurity = (sample: number[]): number => {
    if (sample.length === 0) {
      return 0;
    }
    const positives = sample.filter((value) => value === 1).length;
    const p = positives / sample.length;
    return 1 - p * p - (1 - p) * (1 - p);
  };
  const entropy = (sample: number[]): number => {
    if (sample.length === 0) {
      return 0;
    }
    const positives = sample.filter((value) => value === 1).length;
    const p = positives / sample.length;
    if (p === 0 || p === 1) {
      return 0;
    }
    return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  };
  const left = labels.slice(0, splitIndex);
  const right = labels.slice(splitIndex);
  const parentGini = impurity(labels);
  const childGini =
    (left.length / labels.length) * impurity(left) +
    (right.length / labels.length) * impurity(right);
  const infoGain =
    entropy(labels) -
    ((left.length / labels.length) * entropy(left) +
      (right.length / labels.length) * entropy(right));
  return (
    <article className="basics-card">
      <p>
        决策树每次都在找一个最能把两类样本分开的划分。基尼不纯度（Gini Impurity）衡量随机抽两个样本标签不同的概率，越纯越接近 0；信息增益（Information Gain）是划分后熵减少多少。两个指标都在奖励“子节点更纯”的划分。
      </p>
      <code className="formula">
        Gini = 1 - Σ pₖ² · IG = H(parent) - Σ (nᵢ/n) H(childᵢ)
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 80" role="img" aria-label="一维样本按阈值划分">
          <line x1="20" y1="46" x2="280" y2="46" stroke="var(--border)" />
          {labels.map((label, index) => (
            <circle
              key={`gini-${index}`}
              cx={30 + index * 25}
              cy="46"
              r="6"
              fill={label === 1 ? 'var(--c4)' : 'var(--c2)'}
            />
          ))}
          <line
            x1={30 + (splitIndex - 0.5) * 25}
            y1="12"
            x2={30 + (splitIndex - 0.5) * 25}
            y2="66"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <text x="30" y="76" className="chart-tick">
            绿色 = 类别 1，粉色 = 类别 0
          </text>
        </svg>
      </figure>
      <div className="softmax-bars">
        <div className="softmax-row">
          <span>父节点</span>
          <div className="softmax-track">
            <div className="softmax-fill" style={{ width: `${parentGini * 100}%` }} />
          </div>
          <span className="softmax-value">Gini {parentGini.toFixed(3)}</span>
        </div>
        <div className="softmax-row">
          <span>划分后</span>
          <div className="softmax-track">
            <div
              className="softmax-fill softmax-fill-alt"
              style={{ width: `${childGini * 100}%` }}
            />
          </div>
          <span className="softmax-value">Gini {childGini.toFixed(3)}</span>
        </div>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>划分点 = 第 {splitIndex + 1} 个样本前</span>
          <input
            type="range"
            min="1"
            max={labels.length - 1}
            step="1"
            value={splitIndex}
            onChange={(event) => setSplitIndex(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：挑最好的问题做判断</strong>
        <p>
          判断要不要带伞时，“今天下雨吗”通常比“今天星期几”更能把人群分成“带伞”和“不带伞”两组；信息增益就是给每个候选问题打分，挑分数最高的那个来分裂节点。
        </p>
      </div>
      <div className="basics-readout">
        <span>不纯度下降 {(parentGini - childGini).toFixed(3)}</span>
        <span>信息增益 Information Gain = {infoGain.toFixed(3)} bits</span>
      </div>
    </article>
  );
}













function MleCard() {
  const [p, setP] = useState(0.7);
  const heads = 7;
  const tails = 3;
  const logLikelihood = (value: number): number =>
    heads * Math.log(Math.max(1e-9, value)) + tails * Math.log(Math.max(1e-9, 1 - value));
  const width = 300;
  const height = 180;
  const plotLeft = 36;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const yMin = -30;
  const yMax = 0;
  const scaleX = (value: number): number =>
    plotLeft + value * (plotRight - plotLeft);
  const scaleY = (value: number): number =>
    plotBottom - ((Math.max(yMin, Math.min(yMax, value)) - yMin) / (yMax - yMin)) * (plotBottom - plotTop);
  const curve = Array.from({ length: 81 }, (_, index) => {
    const value = 0.05 + (index / 80) * 0.9;
    return `${scaleX(value).toFixed(1)},${scaleY(logLikelihood(value)).toFixed(1)}`;
  }).join(' ');
  const current = logLikelihood(p);
  const maximum = logLikelihood(0.7);
  return (
    <article className="basics-card">
      <p>
        最大似然估计（Maximum Likelihood Estimation, MLE）选择让“已经观测到的数据出现概率最大”的参数。比如掷 10 次硬币出现 7 次正面，正面概率 p 取 0.7 时这组观测的对数似然最大；逻辑回归的对数似然就是交叉熵的负数。
      </p>
      <code className="formula">
        p̂ = argmax Σ log P(xᵢ | θ) · 伯努利例子：p̂ = 正面次数 / 总次数
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="伯努利对数似然随参数变化的曲线">
          <line x1={plotLeft} y1={scaleY(yMin)} x2={plotRight} y2={scaleY(yMin)} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotBottom} x2={plotLeft} y2={plotTop} stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--c1)" strokeWidth="2.4" />
          <line
            x1={scaleX(0.7)}
            y1={scaleY(maximum)}
            x2={scaleX(0.7)}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeDasharray="4 3"
          />
          <circle cx={scaleX(0.7)} cy={scaleY(maximum)} r="5" fill="var(--accent)" />
          <circle cx={scaleX(p)} cy={scaleY(current)} r="4" fill="var(--c2)" />
          <text x={scaleX(0.7) + 6} y={scaleY(maximum) - 6} className="chart-tick">
            MLE p̂ = 0.70
          </text>
          <text x={plotLeft} y={height - 8} className="chart-tick">
            p = 0.05
          </text>
          <text x={plotRight} y={height - 8} textAnchor="end" className="chart-tick">
            p = 0.95
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>尝试的 p = {p.toFixed(2)}</span>
          <input
            type="range"
            min="0.05"
            max="0.95"
            step="0.05"
            value={p}
            onChange={(event) => setP(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：猜硬币是否公平</strong>
        <p>
          投 10 次出 7 次正面，如果硬说硬币公平（p=0.5）这组数据的可能性会明显更小；让“这组数据最可能出现”的参数是 p=0.7。最大似然就是把“最可能解释观测”的参数交出来。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前对数似然 = {current.toFixed(3)}</span>
        <span>最大似然 p̂ = 0.70</span>
      </div>
    </article>
  );
}

function SamplingCard() {
  const [seed, setSeed] = useState(7);
  const [sampleSize, setSampleSize] = useState(200);
  const [distribution, setDistribution] = useState<'normal' | 'uniform'>('normal');
  const samples = useMemo(() => {
    let state = seed >>> 0;
    const random = () => {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    const values: number[] = [];
    for (let index = 0; index < sampleSize; index += 1) {
      if (distribution === 'normal') {
        const u1 = Math.max(1e-9, random());
        const u2 = random();
        values.push(Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2));
      } else {
        values.push(random());
      }
    }
    return values;
  }, [seed, sampleSize, distribution]);
  const mean = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const variance =
    samples.reduce((sum, value) => sum + (value - mean) ** 2, 0) / samples.length;
  const rangeMin = distribution === 'normal' ? -3 : 0;
  const rangeMax = distribution === 'normal' ? 3 : 1;
  const binCount = 12;
  const bins = Array.from({ length: binCount }, () => 0);
  for (const value of samples) {
    const index = Math.min(
      binCount - 1,
      Math.max(0, Math.floor(((value - rangeMin) / (rangeMax - rangeMin)) * binCount)),
    );
    bins[index] += 1;
  }
  const maxBin = Math.max(1, ...bins);
  const width = 300;
  const height = 160;
  const plotLeft = 26;
  const plotBottom = height - 26;
  const plotTop = 14;
  const barWidth = (width - plotLeft - 14) / binCount;
  return (
    <article className="basics-card">
      <p>
        很多模型无法精确计算期望或复杂分布，就用随机采样近似，这就是蒙特卡洛方法（Monte Carlo）。样本越多，样本均值越接近真实均值；固定随机种子（Random Seed）能让每次实验复现同一批随机数。
      </p>
      <code className="formula">
        x₁, ..., xₙ ~ P(x) · E[x] ≈ (1/n) Σ xᵢ · 样本越多方差越小
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="随机样本直方图">
          <line x1={plotLeft} y1={plotBottom} x2={width - 14} y2={plotBottom} stroke="var(--border)" />
          {bins.map((count, index) => {
            const barHeight = (count / maxBin) * (plotBottom - plotTop);
            return (
              <rect
                key={index}
                x={plotLeft + index * barWidth + 1}
                y={plotBottom - barHeight}
                width={barWidth - 2}
                height={barHeight}
                rx="3"
                fill="var(--c1)"
                opacity="0.75"
              />
            );
          })}
          <line
            x1={plotLeft + ((mean - rangeMin) / (rangeMax - rangeMin)) * (width - plotLeft - 14)}
            y1={plotTop}
            x2={plotLeft + ((mean - rangeMin) / (rangeMax - rangeMin)) * (width - plotLeft - 14)}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeWidth="2"
          />
          <text x={plotLeft} y={height - 8} className="chart-tick">
            {rangeMin}
          </text>
          <text x={width - 14} y={height - 8} textAnchor="end" className="chart-tick">
            {rangeMax}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>样本数 n = {sampleSize}</span>
          <input
            type="range"
            min="50"
            max="1000"
            step="50"
            value={sampleSize}
            onChange={(event) => setSampleSize(Number(event.target.value))}
          />
        </label>
        <label className="basics-control">
          <span>分布</span>
          <select
            value={distribution}
            onChange={(event) => setDistribution(event.target.value as 'normal' | 'uniform')}
          >
            <option value="normal">正态分布 Normal</option>
            <option value="uniform">均匀分布 Uniform</option>
          </select>
        </label>
      </div>
      <div className="basics-actions">
        <button type="button" className="secondary" onClick={() => setSeed((value) => value + 1)}>
          重新采样
        </button>
      </div>
      <div className="basics-example">
        <strong>生活例子：民意调查抽样</strong>
        <p>
          不需要问遍所有人，随机抽 1000 人就能把支持率估得比较准；样本太少结果天天波动，换一批随机样本结果又会变化——这就是采样方差。
        </p>
      </div>
      <div className="basics-readout">
        <span>种子 Seed = {seed}</span>
        <span>样本均值 = {mean.toFixed(3)}</span>
        <span>样本方差 = {variance.toFixed(3)}</span>
      </div>
    </article>
  );
}



function DistributionCard() {
  const [kind, setKind] = useState<'bernoulli' | 'gaussian'>('bernoulli');
  const [p, setP] = useState(0.3);
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const width = 300;
  const height = 160;
  const plotLeft = 34;
  const plotRight = width - 16;
  const plotTop = 14;
  const plotBottom = height - 28;
  const scaleY = (value: number, max: number): number =>
    plotBottom - (Math.min(max, value) / max) * (plotBottom - plotTop);
  const curve = Array.from({ length: 81 }, (_, index) => {
    const x = -4 + (index / 80) * 8;
    const y = Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
    const xPx = plotLeft + ((x + 4) / 8) * (plotRight - plotLeft);
    return `${xPx.toFixed(1)},${scaleY(y, 1.2).toFixed(1)}`;
  }).join(' ');
  return (
    <article className="basics-card">
      <p>
        概率分布描述随机变量每个取值出现的可能性。伯努利分布（Bernoulli Distribution）只取 0/1，用单个参数 p 表示正面概率；高斯分布（Gaussian Distribution）由均值 μ 和标准差 σ 决定，钟形曲线越窄表示越集中。
      </p>
      <code className="formula">
        Bernoulli: P(X=1)=p · Gaussian: N(x | μ, σ²)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="伯努利或高斯概率分布图形">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          {kind === 'bernoulli' ? (
            <>
              <rect x={110} y={scaleY(p, 1)} width="32" height={plotBottom - scaleY(p, 1)} rx="4" fill="var(--c1)" />
              <rect x={160} y={scaleY(1 - p, 1)} width="32" height={plotBottom - scaleY(1 - p, 1)} rx="4" fill="var(--accent)" />
              <text x={126} y={height - 8} textAnchor="middle" className="chart-tick">
                X = 1 · p = {p.toFixed(2)}
              </text>
              <text x={176} y={height - 8} textAnchor="middle" className="chart-tick">
                X = 0 · {(1 - p).toFixed(2)}
              </text>
            </>
          ) : (
            <>
              <line x1={plotLeft + ((mu + 4) / 8) * (plotRight - plotLeft)} y1={plotTop} x2={plotLeft + ((mu + 4) / 8) * (plotRight - plotLeft)} y2={plotBottom} stroke="var(--accent)" strokeDasharray="3 4" />
              <polyline points={curve} fill="none" stroke="var(--c1)" strokeWidth="2.5" />
              <text x={plotLeft} y={height - 8} className="chart-tick">
                -4
              </text>
              <text x={plotRight} y={height - 8} textAnchor="end" className="chart-tick">
                4
              </text>
            </>
          )}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>分布类型</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as 'bernoulli' | 'gaussian')}>
            <option value="bernoulli">伯努利 Bernoulli</option>
            <option value="gaussian">高斯 Gaussian</option>
          </select>
        </label>
        {kind === 'bernoulli' ? (
          <label className="basics-control">
            <span>p = {p.toFixed(2)}</span>
            <input type="range" min="0.05" max="0.95" step="0.05" value={p} onChange={(event) => setP(Number(event.target.value))} />
          </label>
        ) : (
          <>
            <label className="basics-control">
              <span>均值 μ = {mu.toFixed(1)}</span>
              <input type="range" min="-2" max="2" step="0.1" value={mu} onChange={(event) => setMu(Number(event.target.value))} />
            </label>
            <label className="basics-control">
              <span>标准差 σ = {sigma.toFixed(1)}</span>
              <input type="range" min="0.3" max="2" step="0.1" value={sigma} onChange={(event) => setSigma(Number(event.target.value))} />
            </label>
          </>
        )}
      </div>
      <div className="basics-example">
        <strong>生活例子：抛硬币与身高</strong>
        <p>
          抛硬币只有正面/反面两个结果，是伯努利分布；一大群人的身高围绕平均值呈两头少中间多的钟形，近似高斯分布。逻辑回归假设标签服从伯努利分布，线性回归假设误差服从高斯分布。
        </p>
      </div>
      <div className="basics-readout">
        {kind === 'bernoulli' ? (
          <>
            <span>期望 E[X] = p = {p.toFixed(2)}</span>
            <span>方差 Var = p(1-p) = {(p * (1 - p)).toFixed(3)}</span>
          </>
        ) : (
          <>
            <span>期望 E[X] = μ = {mu.toFixed(2)}</span>
            <span>方差 Var = σ² = {(sigma * sigma).toFixed(2)}</span>
          </>
        )}
      </div>
    </article>
  );
}

function EmCard() {
  const [means, setMeans] = useState([-0.8, 0.8]);
  const [steps, setSteps] = useState(0);
  const points = [-2.4, -2, -1.5, -1, 0.9, 1.2, 1.8, 2.3];
  const sigma = 0.75;
  const gaussian = (x: number, mean: number): number =>
    Math.exp(-((x - mean) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
  const responsibilities = points.map((x) => {
    const first = gaussian(x, means[0]);
    const second = gaussian(x, means[1]);
    return first / Math.max(1e-12, first + second);
  });
  const logLikelihood = points.reduce(
    (sum, x) => sum + Math.log(Math.max(1e-12, 0.5 * gaussian(x, means[0]) + 0.5 * gaussian(x, means[1]))),
    0,
  );
  const nextMeans = [
    points.reduce((sum, x, index) => sum + responsibilities[index] * x, 0) /
      Math.max(1e-9, responsibilities.reduce((sum, value) => sum + value, 0)),
    points.reduce((sum, x, index) => sum + (1 - responsibilities[index]) * x, 0) /
      Math.max(1e-9, responsibilities.reduce((sum, value) => sum + (1 - value), 0)),
  ];
  const width = 300;
  const height = 130;
  const toX = (value: number): number => 150 + value * 48;
  return (
    <article className="basics-card">
      <p>
        EM 算法（Expectation-Maximization）用来在隐变量（Latent Variable）看不见时估计参数：E 步计算每个样本属于各簇的责任度（后验概率），M 步用责任度加权重新计算每个簇的参数，反复迭代直到对数似然收敛。高斯混合模型、HMM 与主题模型都用它训练。
      </p>
      <code className="formula">
        E 步：γᵢₖ = P(cluster=k | xᵢ) · M 步：μₖ = Σ γᵢₖ xᵢ / Σ γᵢₖ
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="EM 算法对一维两簇样本的分配与均值更新">
          <line x1="20" y1="78" x2="280" y2="78" stroke="var(--border)" />
          {points.map((x, index) => (
            <circle
              key={index}
              cx={toX(x)}
              cy="78"
              r="6"
              fill={responsibilities[index] >= 0.5 ? 'var(--c1)' : 'var(--c2)'}
            />
          ))}
          {means.map((mean, index) => (
            <g key={index}>
              <line x1={toX(mean)} y1="28" x2={toX(mean)} y2="108" stroke={index === 0 ? 'var(--c1)' : 'var(--c2)'} strokeDasharray="4 3" />
              <text x={toX(mean)} y="20" textAnchor="middle" className="chart-tick">
                μ{index + 1} = {mean.toFixed(2)}
              </text>
            </g>
          ))}
          <text x="20" y="122" className="chart-tick">
            第 {steps} 次 EM 迭代
          </text>
        </svg>
      </figure>
      <div className="basics-actions">
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setMeans(nextMeans);
            setSteps((value) => value + 1);
          }}
        >
          EM 一步
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setMeans([-0.8, 0.8]);
            setSteps(0);
          }}
        >
          重置
        </button>
      </div>
      <div className="basics-example">
        <strong>生活例子：猜两组学生的身高来源</strong>
        <p>
          只知道一堆身高数字，不知道每个学生来自哪个班。先随机猜两个班平均身高，E 步判断每个身高更像哪个班，M 步按概率重新算两个班平均，反复几轮后两个均值稳定到真实分布。
        </p>
      </div>
      <div className="basics-readout">
        <span>μ1 = {means[0].toFixed(3)}</span>
        <span>μ2 = {means[1].toFixed(3)}</span>
        <span>对数似然 = {logLikelihood.toFixed(2)}</span>
      </div>
    </article>
  );
}

































function ConfidenceIntervalCard() {
  const [sampleSize, setSampleSize] = useState(100);
  const [confidence, setConfidence] = useState(95);
  const zTable: Record<number, number> = { 90: 1.645, 95: 1.96, 99: 2.576 };
  const z = zTable[confidence];
  const standardError = 1 / Math.sqrt(sampleSize);
  const margin = z * standardError;
  const width = 300;
  const height = 150;
  const axisLeft = 26;
  const axisRight = 282;
  const centerY = 82;
  const scale = (axisRight - axisLeft) / 2;
  const meanX = axisLeft + scale;
  const lowX = meanX - margin * scale;
  const highX = meanX + margin * scale;
  return (
    <article className="basics-card">
      <p>
        置信区间（Confidence Interval）用样本估计总体参数时给出一个不确定范围：样本均值 ± z · σ/√n。95% 置信水平对应 z=1.96，意思是反复抽样构造出的区间约有 95% 会覆盖真实参数。假设检验则判断观测差异是否可能只由随机波动产生。
      </p>
      <code className="formula">
        样本均值 ± z · σ/√n · 95%: z=1.96 · 样本量变为 4 倍 → 区间宽度减半
      </code>
      <div className="basics-actions">
        {[10, 30, 100, 300].map((size) => (
          <button
            key={size}
            type="button"
            className={size === sampleSize ? 'secondary active' : 'secondary'}
            onClick={() => setSampleSize(size)}
          >
            n = {size}
          </button>
        ))}
        {[90, 95, 99].map((level) => (
          <button
            key={level}
            type="button"
            className={level === confidence ? 'secondary active' : 'secondary'}
            onClick={() => setConfidence(level)}
          >
            {level}% 置信
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="样本均值的置信区间随样本量变化">
          <line x1={axisLeft} y1={centerY} x2={axisRight} y2={centerY} stroke="var(--border)" />
          <text x={axisLeft} y={centerY + 22} className="chart-tick">-1σ</text>
          <text x={meanX} y={centerY + 22} textAnchor="middle" className="chart-tick">真实均值 μ</text>
          <text x={axisRight} y={centerY + 22} textAnchor="end" className="chart-tick">+1σ</text>
          <line
            x1={lowX}
            y1={centerY}
            x2={highX}
            y2={centerY}
            stroke="var(--accent)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          <line x1={lowX} y1={centerY - 16} x2={lowX} y2={centerY + 16} stroke="var(--accent)" strokeWidth="2" />
          <line x1={highX} y1={centerY - 16} x2={highX} y2={centerY + 16} stroke="var(--accent)" strokeWidth="2" />
          <circle cx={meanX} cy={centerY} r="5" fill="var(--fg)" />
          <text x={meanX} y={44} textAnchor="middle" className="chart-tick" fill="var(--accent)">
            区间宽度 = ±{margin.toFixed(3)}
          </text>
          <text x={meanX} y={centerY + 42} textAnchor="middle" className="chart-tick">
            标准误 σ/√n = {standardError.toFixed(3)}
          </text>
        </svg>
      </figure>
      <div className="basics-example">
        <strong>生活例子：民意调查误差</strong>
        <p>
          调查 1000 人得到支持率 52%，误差范围大约 ±3%，真实支持率可能在 49%–55% 之间；如果区间跨过 50%，就不能断言“超过半数支持”。
        </p>
      </div>
      <div className="basics-readout">
        <span>样本量 n = {sampleSize}，置信水平 = {confidence}%（z = {z}）</span>
        <span>标准误 σ/√n = {standardError.toFixed(3)}</span>
        <span>置信区间 = [{-margin.toFixed(3)}, +{margin.toFixed(3)}]</span>
        <span>A/B 实验差异的置信区间若跨过 0，说明差异可能只是随机波动</span>
      </div>
    </article>
  );
}









function JointIndependentCard() {
  const [pBgivenA, setPBgivenA] = useState(0.8);
  const pA = 0.3;
  const pBgivenNotA = 0.2;
  const jointAB = pA * pBgivenA;
  const jointAnotB = pA * (1 - pBgivenA);
  const jointNotAB = (1 - pA) * pBgivenNotA;
  const jointNotAnotB = (1 - pA) * (1 - pBgivenNotA);
  const pB = jointAB + jointNotAB;
  const independentProduct = pA * pB;
  const isIndependent = Math.abs(pBgivenA - pBgivenNotA) < 0.01;
  const conditionalHigher = pBgivenA > pBgivenNotA;
  return (
    <article className="basics-card">
      <p>
        联合分布 P(A,B) 描述两个事件同时发生的概率；边缘概率 P(A)=ΣᵦP(A,B)。如果 P(A,B)=P(A)·P(B)（等价于 P(B|A)=P(B)），说明 A 与 B 相互独立，一个事件发生不影响另一个。互斥（不能同时发生）不等于独立。
      </p>
      <code className="formula">
        P(A,B) = P(A)·P(B|A) · 独立 ⇔ P(A,B) = P(A)·P(B)
      </code>
      <div className="basics-controls">
        <label className="basics-control">
          <span>P(B | A) = {pBgivenA.toFixed(2)}（固定 P(A)=0.30、P(B|¬A)=0.20）</span>
          <input type="range" min="0" max="1" step="0.05" value={pBgivenA} onChange={(event) => setPBgivenA(Number(event.target.value))} />
        </label>
      </div>
      <div className="table-scroll">
        <table className="data-table joint-table">
          <thead>
            <tr>
              <th>联合概率表</th>
              <th>B（带伞）</th>
              <th>¬B（不带伞）</th>
              <th>边缘 P(A)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>A（下雨）</td>
              <td>{jointAB.toFixed(3)}</td>
              <td>{jointAnotB.toFixed(3)}</td>
              <td>{pA.toFixed(2)}</td>
            </tr>
            <tr>
              <td>¬A（不下雨）</td>
              <td>{jointNotAB.toFixed(3)}</td>
              <td>{jointNotAnotB.toFixed(3)}</td>
              <td>{(1 - pA).toFixed(2)}</td>
            </tr>
            <tr>
              <td>边缘 P(B)</td>
              <td>{pB.toFixed(3)}</td>
              <td>{(1 - pB).toFixed(3)}</td>
              <td>1.000</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="basics-example">
        <strong>生活例子：下雨与带伞</strong>
        <p>
          下雨时带伞的概率 P(B|A)=0.8，不下雨时带伞概率只有 0.2，两者不同，说明下雨和带伞不独立；而连续掷两次骰子，第一次点数不影响第二次，才是独立事件。
        </p>
      </div>
      <div className="basics-readout">
        <span>P(A,B) = {jointAB.toFixed(3)}</span>
        <span>P(A)·P(B) = {independentProduct.toFixed(3)}</span>
        <span>差值 P(A,B) − P(A)P(B) = {(jointAB - independentProduct).toFixed(3)}</span>
        <span>
          {isIndependent
            ? 'P(A,B) = P(A)P(B)，两事件相互独立'
            : conditionalHigher
              ? 'A 发生时 B 更可能发生：正相关/依赖'
              : 'A 发生时 B 更不可能发生：负相关/依赖'}
        </span>
      </div>
    </article>
  );
}







function CovarianceCard() {
  const [correlation, setCorrelation] = useState(0.6);
  const points = useMemo(() => {
    let state = 17;
    const random = () => {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    return Array.from({ length: 34 }, () => {
      const x = random() + random() + random() - 1.5;
      const noise = random() + random() + random() - 1.5;
      const y = correlation * x + Math.sqrt(Math.max(0, 1 - correlation * correlation)) * noise;
      return { x, y };
    });
  }, [correlation]);
  const width = 300;
  const height = 218;
  const centerX = 150;
  const centerY = 108;
  const scale = 52;
  const strength =
    Math.abs(correlation) >= 0.8
      ? '强'
      : Math.abs(correlation) >= 0.4
        ? '中等'
        : '弱';
  const direction = correlation > 0 ? '正' : correlation < 0 ? '负' : '无';
  return (
    <article className="basics-card">
      <p>
        协方差（Covariance）衡量两个变量是否同增同减：Cov(X,Y) 为正表示同向变化，为负表示反向变化。它受量纲影响很大，所以通常除以两个标准差得到相关系数 r ∈ [−1, 1]。相关系数只衡量线性关系，不代表因果。
      </p>
      <code className="formula">
        Cov(X,Y) = E[(X−μx)(Y−μy)] · r = Cov(X,Y) / (σxσy)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="相关系数变化对应的二维散点图">
          <line x1={20} y1={centerY} x2={282} y2={centerY} stroke="var(--border)" />
          <line x1={centerX} y1={16} x2={centerX} y2={200} stroke="var(--border)" />
          <line
            x1={centerX - 110}
            y1={centerY - correlation * 110}
            x2={centerX + 110}
            y2={centerY + correlation * 110}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          {points.map((point, index) => (
            <circle
              key={index}
              cx={centerX + point.x * scale}
              cy={centerY - point.y * scale}
              r="3.4"
              fill="var(--c1)"
              fillOpacity="0.75"
            />
          ))}
          <text x={24} y={28} className="chart-tick" fill="var(--accent)">
            r = {correlation.toFixed(1)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>相关系数 r = {correlation.toFixed(1)}</span>
          <input type="range" min="-1" max="1" step="0.1" value={correlation} onChange={(event) => setCorrelation(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：身高与体重</strong>
        <p>
          身高越高的人往往体重越大（正相关）；空调销量与气温正相关；而鞋码和数学成绩几乎无关（相关系数接近 0）。
        </p>
      </div>
      <div className="basics-readout">
        <span>相关系数 r = {correlation.toFixed(2)}</span>
        <span>{direction}相关 · 强度{strength}</span>
        <span>{correlation === 0 ? '没有线性相关，但可能存在非线性关系' : '散点越贴近虚线，线性相关越强'}</span>
        <span>相关 ≠ 因果：只是共同变化趋势</span>
      </div>
    </article>
  );
}



function LlnCltCard() {
  const [sampleSize, setSampleSize] = useState(4);
  const simulation = useMemo(() => {
    let state = 7;
    const random = () => {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    const bins = Array(12).fill(0);
    let total = 0;
    for (let trial = 0; trial < 600; trial += 1) {
      let sum = 0;
      for (let roll = 0; roll < sampleSize; roll += 1) {
        sum += 1 + Math.floor(random() * 6);
      }
      const mean = sum / sampleSize;
      total += mean;
      const bin = Math.min(11, Math.max(0, Math.floor(((mean - 1) / 5) * 12)));
      bins[bin] += 1;
    }
    return { bins, averageMean: total / 600 };
  }, [sampleSize]);
  const maxCount = Math.max(...simulation.bins, 1);
  const standardError = Math.sqrt(35 / 12 / sampleSize);
  const width = 300;
  const height = 204;
  const plotLeft = 28;
  const plotRight = 282;
  const plotTop = 20;
  const plotBottom = 166;
  const barWidth = (plotRight - plotLeft) / 12;
  const meanX = plotLeft + ((3.5 - 1) / 5) * (plotRight - plotLeft);
  return (
    <article className="basics-card">
      <p>
        大数定律（LLN）说明样本量越大，样本均值越接近真实期望；中心极限定理（CLT）进一步说明，无论原始分布是什么形状，大量独立随机变量的均值分布都会趋近正态分布，波动大小约等于标准差除以 √n。
      </p>
      <code className="formula">
        样本均值 E[X̄] = μ · 标准差 σ(X̄) = σ / √n
      </code>
      <div className="basics-actions">
        {[1, 4, 9, 25, 100].map((size) => (
          <button
            key={size}
            type="button"
            className={size === sampleSize ? 'secondary active' : 'secondary'}
            onClick={() => setSampleSize(size)}
          >
            每次平均 {size} 个骰子
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="不同样本量下骰子均值的分布柱状图">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          {simulation.bins.map((count, index) => {
            const barHeight = (count / maxCount) * (plotBottom - plotTop);
            return (
              <rect
                key={index}
                x={plotLeft + index * barWidth + 1}
                y={plotBottom - barHeight}
                width={barWidth - 2}
                height={barHeight}
                rx="3"
                fill="var(--c1)"
                fillOpacity="0.65"
              />
            );
          })}
          <line
            x1={meanX}
            y1={plotTop - 4}
            x2={meanX}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <text x={meanX + 6} y={plotTop + 4} className="chart-tick" fill="var(--accent)">
            期望 3.5
          </text>
          <text x={plotLeft} y={plotBottom + 16} className="chart-tick">1</text>
          <text x={plotRight} y={plotBottom + 16} textAnchor="end" className="chart-tick">6</text>
          <text x={plotLeft} y={height - 8} className="chart-tick">
            样本量 n = {sampleSize} 时，样本均值分布宽度 σ/√n = {standardError.toFixed(2)}
          </text>
        </svg>
      </figure>
      <div className="basics-example">
        <strong>生活例子：抽样调查</strong>
        <p>
          只问 1 个人平均身高，结果很极端；问 100 个人取平均，波动就小得多，而且多次抽样得到的平均值大致服从钟形正态分布。
        </p>
      </div>
      <div className="basics-readout">
        <span>原始骰子分布：均值 μ = 3.5，σ = 1.71</span>
        <span>当前样本量 n = {sampleSize}</span>
        <span>理论上样本均值标准差 = σ/√n = {standardError.toFixed(3)}</span>
        <span>600 次模拟的样本均值平均 = {simulation.averageMean.toFixed(3)}</span>
        <span>{sampleSize >= 25 ? '分布明显收窄并趋近钟形' : '样本量较小时分布较宽且不均匀'}</span>
      </div>
    </article>
  );
}



function MarkovChainCard() {
  const transition = [
    [0.8, 0.2],
    [0.3, 0.7],
  ];
  const [start, setStart] = useState<0 | 1>(0);
  const [steps, setSteps] = useState(0);
  let distribution = start === 0 ? [1, 0] : [0, 1];
  for (let step = 0; step < steps; step += 1) {
    distribution = [
      distribution[0] * transition[0][0] + distribution[1] * transition[1][0],
      distribution[0] * transition[0][1] + distribution[1] * transition[1][1],
    ];
  }
  const labels = ['晴天 ☀', '雨天 ☔'];
  return (
    <article className="basics-card">
      <p>
        马尔可夫性（Markov Property）表示：系统下一步状态只取决于当前状态，不需要更早的历史。满足这个性质的状态序列叫马尔可夫链（Markov Chain），它用状态和状态转移概率描述随机过程，是 HMM、强化学习和自回归模型的基础假设。
      </p>
      <code className="formula">
        P(sₜ₊₁ | sₜ, sₜ₋₁, …) = P(sₜ₊₁ | sₜ) · 用转移矩阵 P 推进
      </code>
      <div className="basics-actions">
        <button
          type="button"
          className={start === 0 ? 'secondary active' : 'secondary'}
          onClick={() => {
            setStart(0);
            setSteps(0);
          }}
        >
          从晴天开始
        </button>
        <button
          type="button"
          className={start === 1 ? 'secondary active' : 'secondary'}
          onClick={() => {
            setStart(1);
            setSteps(0);
          }}
        >
          从雨天开始
        </button>
        <button type="button" className="secondary" onClick={() => setSteps((value) => Math.min(6, value + 1))}>
          前进一步
        </button>
        <button type="button" className="secondary" onClick={() => setSteps(0)}>
          重置
        </button>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 150" role="img" aria-label="晴天雨天两状态马尔可夫链转移图">
          <rect x="26" y="46" width="82" height="48" rx="12" fill="var(--surface-2)" stroke="var(--c5)" />
          <text x="67" y="74" textAnchor="middle" className="chart-tick">晴天</text>
          <rect x="192" y="46" width="82" height="48" rx="12" fill="var(--surface-2)" stroke="var(--c1)" />
          <text x="233" y="74" textAnchor="middle" className="chart-tick">雨天</text>
          <path d="M108 60 H192" stroke="var(--c2)" strokeWidth="2" />
          <polygon points="192,60 184,56 184,64" fill="var(--c2)" />
          <text x="150" y="52" textAnchor="middle" className="chart-tick">0.2</text>
          <path d="M192 82 H108" stroke="var(--c4)" strokeWidth="2" />
          <polygon points="108,82 116,78 116,86" fill="var(--c4)" />
          <text x="150" y="98" textAnchor="middle" className="chart-tick">0.3</text>
          <path d="M52 46 C36 20 98 20 82 46" fill="none" stroke="var(--c5)" strokeWidth="2" />
          <text x="67" y="20" textAnchor="middle" className="chart-tick">0.8</text>
          <path d="M218 46 C202 20 264 20 248 46" fill="none" stroke="var(--c1)" strokeWidth="2" />
          <text x="233" y="20" textAnchor="middle" className="chart-tick">0.7</text>
        </svg>
      </figure>
      <div className="softmax-bars">
        {labels.map((label, index) => (
          <div className="softmax-row" key={label}>
            <span>{label}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${distribution[index] * 100}%` }}
              />
            </div>
            <span className="softmax-value">{(distribution[index] * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <div className="basics-example">
        <strong>生活例子：天气预报</strong>
        <p>
          如果今天晴天，明天 80% 继续晴、20% 下雨；如果今天下雨，明天 30% 转晴、70% 继续雨。预测明天只需要知道今天天气，不必追溯上周天气。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前步数 t = {steps}</span>
        <span>P(晴天) = {(distribution[0] * 100).toFixed(1)}%</span>
        <span>P(雨天) = {(distribution[1] * 100).toFixed(1)}%</span>
        <span>随着步数增加，分布收敛到稳定分布（晴 60%、雨 40%）</span>
      </div>
    </article>
  );
}



















function ExpectationCard() {
  const [mode, setMode] = useState<'bernoulli' | 'dice'>('bernoulli');
  const [p, setP] = useState(0.3);
  const outcomes = mode === 'bernoulli' ? [0, 1] : [1, 2, 3, 4, 5, 6];
  const probabilities =
    mode === 'bernoulli' ? [1 - p, p] : outcomes.map(() => 1 / 6);
  const mean =
    outcomes.reduce((sum, value, index) => sum + value * probabilities[index], 0);
  const variance = outcomes.reduce(
    (sum, value, index) => sum + (value - mean) ** 2 * probabilities[index],
    0,
  );
  const std = Math.sqrt(variance);
  const width = 300;
  const height = 214;
  const plotLeft = 28;
  const plotRight = 282;
  const plotTop = 24;
  const plotBottom = 168;
  const minValue = outcomes[0];
  const maxValue = outcomes[outcomes.length - 1];
  const scaleX = (value: number) =>
    plotLeft + ((value - minValue) / (maxValue - minValue)) * (plotRight - plotLeft);
  const scaleY = (probability: number) => plotBottom - probability * (plotBottom - plotTop);
  const bandLeft = scaleX(Math.max(minValue, mean - std));
  const bandRight = scaleX(Math.min(maxValue, mean + std));
  return (
    <article className="basics-card">
      <p>
        概率分布告诉我们每个结果出现的可能性，但往往还需要两个数字概括整体：期望（Expectation）是加权平均的中心位置，方差（Variance）是各结果偏离中心距离平方的加权平均，标准差是方差的平方根（与原数据同单位）。
      </p>
      <code className="formula">
        E[X] = Σ xᵢp(xᵢ) · Var(X) = E[(X − E[X])²] · σ = √Var
      </code>
      <div className="basics-actions">
        <button
          type="button"
          className={mode === 'bernoulli' ? 'secondary active' : 'secondary'}
          onClick={() => setMode('bernoulli')}
        >
          伯努利分布（0/1）
        </button>
        <button
          type="button"
          className={mode === 'dice' ? 'secondary active' : 'secondary'}
          onClick={() => setMode('dice')}
        >
          均匀骰子分布（1–6）
        </button>
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="概率分布柱状图、均值与标准差范围">
          <rect
            x={bandLeft}
            y={plotTop}
            width={Math.max(0, bandRight - bandLeft)}
            height={plotBottom - plotTop}
            fill="var(--c2)"
            fillOpacity="0.12"
          />
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          {outcomes.map((outcome, index) => {
            const x = scaleX(outcome);
            const barHeight = plotBottom - scaleY(probabilities[index]);
            return (
              <g key={outcome}>
                <rect
                  x={x - 13}
                  y={scaleY(probabilities[index])}
                  width="26"
                  height={barHeight}
                  rx="4"
                  fill="var(--c1)"
                  fillOpacity="0.65"
                />
                <text x={x} y={plotBottom + 16} textAnchor="middle" className="chart-tick">
                  {mode === 'bernoulli' ? (outcome === 0 ? '失败 0' : '成功 1') : outcome}
                </text>
              </g>
            );
          })}
          <line
            x1={scaleX(mean)}
            y1={plotTop - 6}
            x2={scaleX(mean)}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <text x={scaleX(mean) + 6} y={plotTop + 4} className="chart-tick" fill="var(--accent)">
            期望 μ = {mean.toFixed(2)}
          </text>
          <text x={plotLeft} y={height - 8} className="chart-tick">
            阴影范围 ≈ μ ± σ（{Math.max(minValue, mean - std).toFixed(2)} ~{' '}
            {Math.min(maxValue, mean + std).toFixed(2)}）
          </text>
        </svg>
      </figure>
      {mode === 'bernoulli' && (
        <div className="basics-controls">
          <label className="basics-control">
            <span>成功概率 p = {p.toFixed(2)}</span>
            <input type="range" min="0" max="1" step="0.05" value={p} onChange={(event) => setP(Number(event.target.value))} />
          </label>
        </div>
      )}
      <div className="basics-example">
        <strong>生活例子：考试成绩与波动</strong>
        <p>
          两位同学平均分相同，不代表水平一样：一位每次稳定 80 分（方差小），另一位有时 100 分有时 60 分（方差大）。期望看中心，方差看稳定性。
        </p>
      </div>
      <div className="basics-readout">
        <span>E[X] = {mean.toFixed(3)}</span>
        <span>Var(X) = {variance.toFixed(3)}</span>
        <span>标准差 σ = {std.toFixed(3)}</span>
        <span>
          {mode === 'bernoulli'
            ? `伯努利：均值 p = ${p.toFixed(2)}，方差 p(1−p) = ${(p * (1 - p)).toFixed(3)}`
            : '均匀骰子：均值 3.5，方差 35/12 ≈ 2.917'}
        </span>
      </div>
    </article>
  );
}






















