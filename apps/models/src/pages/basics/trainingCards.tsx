import { useMemo, useState, type ComponentType } from 'react';

export const TRAINING_COMPONENTS: Record<string, ComponentType> = {
  'weight-initialization': WeightInitializationCard,
  loss: LossFunctionCard,
  backprop: BackpropCard,
  'mini-batch': MiniBatchCard,
  convexity: ConvexityCard,
  'gradient-descent': GradientDescentCard,
  optimizer: OptimizerCard,
  'lr-schedule': LrScheduleCard,
  'gradient-vanishing': GradientVanishCard,
  'gradient-clipping': GradientClippingCard,
};













function GradientDescentCard() {
  const [learningRate, setLearningRate] = useState(0.25);
  const [steps, setSteps] = useState(0);
  const trajectory = useMemo(() => {
    const values = [0];
    let current = 0;
    for (let step = 0; step < steps; step += 1) {
      current -= learningRate * 2 * (current - 3);
      values.push(current);
    }
    return values;
  }, [learningRate, steps]);
  const width = 300;
  const height = 220;
  const plotLeft = 34;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const xMin = -1;
  const xMax = 7;
  const lossMax = 40;
  const scaleX = (value: number): number =>
    plotLeft + ((value - xMin) / (xMax - xMin)) * (plotRight - plotLeft);
  const scaleY = (value: number): number =>
    plotBottom - (Math.min(lossMax, value) / lossMax) * (plotBottom - plotTop);
  const curve = Array.from({ length: 81 }, (_, index) => {
    const value = xMin + (index / 80) * (xMax - xMin);
    return `${scaleX(value).toFixed(1)},${scaleY((value - 3) ** 2).toFixed(1)}`;
  }).join(' ');
  const current = trajectory[trajectory.length - 1];
  const loss = (current - 3) ** 2;
  return (
    <article className="basics-card">
      <p>
        损失函数告诉我们当前参数有多差。梯度（Gradient）指向“上山最快”的方向，所以沿梯度相反方向更新参数就能让损失下降。学习率（Learning Rate）是每一步的步长：太小走得很慢，太大会越过山谷甚至发散（Divergence）。
      </p>
      <div className="basics-example">
        <strong>生活例子：蒙眼下山</strong>
        <p>
          站在山坡上，只能感受脚下哪个方向最陡（梯度），然后朝最陡方向的反面迈一步。学习率就是步幅：步太小走得很慢，步太大会冲过山谷在两边来回跳。
        </p>
      </div>
      <code className="formula">
        w ← w - η · dL/dw · L(w) = (w - 3)²，dL/dw = 2(w - 3)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="梯度下降在抛物线上的迭代路径">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--c1)" strokeWidth="2.6" />
          {trajectory.map((value, index) => (
            <circle
              key={index}
              cx={scaleX(Math.min(xMax, Math.max(xMin, value)))}
              cy={scaleY(Math.max(0, (Math.min(xMax, Math.max(xMin, value)) - 3) ** 2))}
              r={index === trajectory.length - 1 ? 4.5 : 3}
              fill={index === trajectory.length - 1 ? 'var(--accent)' : 'var(--c2)'}
            />
          ))}
          <text x={plotLeft} y={height - 8} className="chart-tick">
            w = -1
          </text>
          <text x={plotRight} y={height - 8} textAnchor="end" className="chart-tick">
            w = 7
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>学习率 η = {learningRate.toFixed(2)}</span>
          <input
            type="range"
            min="0.05"
            max="0.9"
            step="0.05"
            value={learningRate}
            onChange={(event) => {
              setLearningRate(Number(event.target.value));
              setSteps(0);
            }}
          />
        </label>
      </div>
      <div className="basics-actions">
        <button type="button" className="secondary" onClick={() => setSteps((value) => value + 1)}>
          走一步
        </button>
        <button type="button" className="secondary" onClick={() => setSteps(0)}>
          重置
        </button>
      </div>
      <div className="basics-readout">
        <span>步数 {steps}</span>
        <span>w = {current.toFixed(4)}</span>
        <span>L(w) = {loss.toFixed(4)}</span>
      </div>
    </article>
  );
}







function BackpropCard() {
  const [x, setX] = useState(1.2);
  const [w, setW] = useState(0.8);
  const [b, setB] = useState(-0.2);
  const [target, setTarget] = useState(1);
  const a = w * x + b;
  const h = Math.tanh(a);
  const loss = 0.5 * (h - target) ** 2;
  const dH = h - target;
  const dA = dH * (1 - h * h);
  const dW = dA * x;
  const dB = dA;
  const dX = dA * w;
  return (
    <article className="basics-card">
      <p>
        前向传播（Forward Propagation）从左到右算出预测和损失；反向传播（Backpropagation）从损失出发，把每一小步的局部导数乘起来，依次得到每个参数的梯度。每个节点只需要知道自己对下一节点的导数，层层相乘就是链式法则（Chain Rule）。
      </p>
      <div className="basics-example">
        <strong>生活例子：外卖迟到追责</strong>
        <p>
          总延迟由厨房、打包、配送几段延迟叠加而成。想知道骑手该负多少责任，就从总时间出发逐段倒推，每段延迟对总时间的“贡献比例”就是局部导数，链式法则把它们乘起来。
        </p>
      </div>
      <code className="formula">h = tanh(w·x + b) · L = ½(h - y)² · ∂L/∂w = ∂L/∂h · ∂h/∂a · ∂a/∂w</code>
      <div className="flow-chain">
        <div className="flow-node">
          <span>x</span>
          <strong>{x.toFixed(2)}</strong>
          <small>∂L/∂x = {dX.toFixed(3)}</small>
        </div>
        <span className="flow-arrow">→</span>
        <div className="flow-node">
          <span>a = w·x + b</span>
          <strong>{a.toFixed(3)}</strong>
          <small>∂L/∂a = {dA.toFixed(3)}</small>
        </div>
        <span className="flow-arrow">→</span>
        <div className="flow-node">
          <span>h = tanh(a)</span>
          <strong>{h.toFixed(3)}</strong>
          <small>∂L/∂h = {dH.toFixed(3)}</small>
        </div>
        <span className="flow-arrow">→</span>
        <div className="flow-node">
          <span>L = ½(h - y)²</span>
          <strong>{loss.toFixed(4)}</strong>
          <small>∂L/∂w = {dW.toFixed(3)} · ∂L/∂b = {dB.toFixed(3)}</small>
        </div>
      </div>
      <div className="flow-back" aria-label="梯度从损失反向传播到各参数">
        <span>∂L/∂w = {dW.toFixed(3)}</span>
        <span>←</span>
        <span>∂L/∂a = {dA.toFixed(3)}</span>
        <span>←</span>
        <span>∂L/∂h = {dH.toFixed(3)}</span>
        <span>←</span>
        <span>损失 L</span>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(1)}</span>
          <input type="range" min="-3" max="3" step="0.1" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>w = {w.toFixed(2)}</span>
          <input type="range" min="-2" max="2" step="0.05" value={w} onChange={(event) => setW(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>b = {b.toFixed(2)}</span>
          <input type="range" min="-2" max="2" step="0.05" value={b} onChange={(event) => setB(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>目标 y = {target.toFixed(1)}</span>
          <input type="range" min="-2" max="2" step="0.1" value={target} onChange={(event) => setTarget(Number(event.target.value))} />
        </label>
      </div>
    </article>
  );
}

function OptimizerCard() {
  const [learningRate, setLearningRate] = useState(0.2);
  const steps = 6;
  const paths = useMemo(() => {
    const sgd = [0];
    let sgdW = 0;
    for (let step = 0; step < steps; step += 1) {
      sgdW -= learningRate * 2 * (sgdW - 3);
      sgd.push(sgdW);
    }
    const momentum = [0];
    let momentumW = 0;
    let velocity = 0;
    for (let step = 0; step < steps; step += 1) {
      velocity = 0.9 * velocity - learningRate * 2 * (momentumW - 3);
      momentumW += velocity;
      momentum.push(momentumW);
    }
    const adam = [0];
    let adamW = 0;
    let firstMoment = 0;
    let secondMoment = 0;
    for (let step = 1; step <= steps; step += 1) {
      const gradient = 2 * (adamW - 3);
      firstMoment = 0.9 * firstMoment + 0.1 * gradient;
      secondMoment = 0.999 * secondMoment + 0.001 * gradient * gradient;
      const correctedFirst = firstMoment / (1 - 0.9 ** step);
      const correctedSecond = secondMoment / (1 - 0.999 ** step);
      adamW -= learningRate * correctedFirst / (Math.sqrt(correctedSecond) + 1e-8);
      adam.push(adamW);
    }
    return { sgd, momentum, adam };
  }, [learningRate]);
  const width = 300;
  const height = 220;
  const plotLeft = 34;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const xMin = -2;
  const xMax = 8;
  const lossMax = 60;
  const scaleX = (value: number): number =>
    plotLeft + ((Math.min(xMax, Math.max(xMin, value)) - xMin) / (xMax - xMin)) * (plotRight - plotLeft);
  const scaleY = (value: number): number =>
    plotBottom - (Math.min(lossMax, value) / lossMax) * (plotBottom - plotTop);
  const curve = Array.from({ length: 81 }, (_, index) => {
    const value = xMin + (index / 80) * (xMax - xMin);
    return `${scaleX(value).toFixed(1)},${scaleY((value - 3) ** 2).toFixed(1)}`;
  }).join(' ');
  const series = [
    { name: 'SGD', color: 'var(--c1)', values: paths.sgd },
    { name: '动量 Momentum', color: 'var(--c2)', values: paths.momentum },
    { name: 'Adam', color: 'var(--c3)', values: paths.adam },
  ];
  return (
    <article className="basics-card">
      <p>
        纯 SGD（Stochastic Gradient Descent）每一步只看当前梯度；动量（Momentum）会累积历史方向，像下坡时带着惯性冲过小坑；Adam 同时估计梯度的一阶矩（First Moment）和二阶矩（Second Moment），为每个参数自适应调整步长。训练深度网络时通常用 Adam 或带动量的 SGD。
      </p>
      <div className="basics-example">
        <strong>生活例子：下山的三双鞋</strong>
        <p>
          穿普通鞋（SGD）每步只看脚下最陡方向；穿轮滑鞋（Momentum）会带着惯性一路滚，容易冲过小坑；穿智能登山鞋（Adam）会根据最近坡度和坡向自动调大或调小步幅。
        </p>
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="三种优化器在同一损失曲线上的轨迹">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--muted)" strokeWidth="1.8" />
          {series.map((item) =>
            item.values.map((value, index) => (
              <circle
                key={`${item.name}-${index}`}
                cx={scaleX(value)}
                cy={scaleY((Math.min(xMax, Math.max(xMin, value)) - 3) ** 2)}
                r={index === item.values.length - 1 ? 4 : 2.8}
                fill={item.color}
              />
            )),
          )}
        </svg>
      </figure>
      <div className="basics-legend">
        {series.map((item) => (
          <span key={item.name}>
            <i style={{ background: item.color }} />
            {item.name}：w = {item.values[item.values.length - 1].toFixed(2)}
          </span>
        ))}
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>学习率 η = {learningRate.toFixed(2)}</span>
          <input
            type="range"
            min="0.02"
            max="0.5"
            step="0.01"
            value={learningRate}
            onChange={(event) => setLearningRate(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>6 步后在抛物线 L(w)=(w-3)² 上的位置</span>
      </div>
    </article>
  );
}













































function LossFunctionCard() {
  const [z, setZ] = useState(0.5);
  const width = 300;
  const height = 220;
  const plotLeft = 36;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const zMin = -2;
  const zMax = 3;
  const lossMax = 9.5;
  const mse = (input: number): number => (input - 1) ** 2;
  const crossEntropy = (input: number): number => Math.log1p(Math.exp(-input));
  const hinge = (input: number): number => Math.max(0, 1 - input);
  const scaleX = (input: number): number =>
    plotLeft + ((input - zMin) / (zMax - zMin)) * (plotRight - plotLeft);
  const scaleY = (loss: number): number =>
    plotBottom - (Math.min(lossMax, loss) / lossMax) * (plotBottom - plotTop);
  const curveOf = (fn: (input: number) => number): string =>
    Array.from({ length: 81 }, (_, index) => {
      const input = zMin + (index / 80) * (zMax - zMin);
      return `${scaleX(input).toFixed(1)},${scaleY(fn(input)).toFixed(1)}`;
    }).join(' ');
  const series = [
    { name: '均方误差 MSE', color: 'var(--c1)', value: mse(z), path: curveOf(mse) },
    { name: '交叉熵 CE', color: 'var(--c2)', value: crossEntropy(z), path: curveOf(crossEntropy) },
    { name: '合页损失 Hinge', color: 'var(--c3)', value: hinge(z), path: curveOf(hinge) },
  ];
  return (
    <article className="basics-card">
      <p>
        损失函数（Loss Function）把预测与真实目标的差距变成一个数。均方误差（Mean Squared Error, MSE）对大误差平方惩罚，适合回归（Regression）；交叉熵（Cross-Entropy）在模型对正确类别很自信却答错时给出巨大惩罚，适合分类（Classification）；合页损失（Hinge Loss）只要求正确类别领先一定间隔，是支持向量机（Support Vector Machine, SVM）的目标。
      </p>
      <div className="basics-example">
        <strong>生活例子：打靶与考试</strong>
        <p>
          MSE 像打靶，离靶心越远扣分按距离平方猛增；交叉熵像考试，本可以选对却 99% 确信错误答案会被重罚；Hinge 只看是否答对且领先一点，领先足够多后不再追加奖励。
        </p>
      </div>
      <code className="formula">
        MSE = (z-y)² · CE = -log σ(z)（y=1）· Hinge = max(0, 1 - z·y)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="三种损失函数随预测分数的变化">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          {series.map((item) => (
            <polyline key={item.name} points={item.path} fill="none" stroke={item.color} strokeWidth="2.2" />
          ))}
          <line
            x1={scaleX(z)}
            y1={plotTop}
            x2={scaleX(z)}
            y2={plotBottom}
            stroke="var(--accent)"
            strokeDasharray="3 4"
          />
          {series.map((item) => (
            <circle key={`dot-${item.name}`} cx={scaleX(z)} cy={scaleY(item.value)} r="3.8" fill={item.color} />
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
          <span>预测分数 / 间隔 z = {z.toFixed(1)}</span>
          <input type="range" min="-2" max="3" step="0.1" value={z} onChange={(event) => setZ(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>真实目标 y = 1（预测越靠右越好）</span>
      </div>
    </article>
  );
}









function GradientVanishCard() {
  const [depth, setDepth] = useState(8);
  const [gain, setGain] = useState(1.35);
  const values = Array.from({ length: depth }, (_, index) => gain ** (index + 1));
  const logValues = values.map((value) => Math.max(-4, Math.min(4, Math.log10(Math.max(1e-9, value)))));
  const width = 300;
  const height = 180;
  const plotLeft = 36;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const scaleX = (index: number): number =>
    plotLeft + (depth <= 1 ? 0 : (index / (depth - 1)) * (plotRight - plotLeft));
  const scaleY = (logValue: number): number =>
    plotBottom - ((logValue + 4) / 8) * (plotBottom - plotTop);
  const path = logValues
    .map((value, index) => `${scaleX(index).toFixed(1)},${scaleY(value).toFixed(1)}`)
    .join(' ');
  const status = values[values.length - 1] < 0.01 ? '梯度消失' : values[values.length - 1] > 100 ? '梯度爆炸' : '梯度稳定';
  return (
    <article className="basics-card">
      <p>
        反向传播时，梯度要沿每层链式相乘：如果每层的缩放系数小于 1，深层梯度会指数级衰减到 0（梯度消失）；大于 1 则会指数级放大（梯度爆炸）。残差连接、归一化、合适的初始化与梯度裁剪能让深层网络稳定训练。
      </p>
      <code className="formula">
        ∂L/∂w₁ = ∏ₗ ∂hₗ₊₁/∂hₗ · 梯度大小 ≈ gain^depth
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="梯度大小随网络层数指数变化">
          <rect x={plotLeft} y={plotTop} width={plotRight - plotLeft} height={plotBottom - plotTop} fill="var(--surface)" rx="8" />
          <line x1={plotLeft} y1={scaleY(0)} x2={plotRight} y2={scaleY(0)} stroke="var(--border)" strokeDasharray="3 3" />
          <polyline points={path} fill="none" stroke="var(--c2)" strokeWidth="2.6" />
          {logValues.map((value, index) => (
            <circle
              key={index}
              cx={scaleX(index)}
              cy={scaleY(value)}
              r="3"
              fill={value < -2 ? 'var(--c2)' : value > 2 ? 'var(--c4)' : 'var(--accent)'}
            />
          ))}
          <text x={plotLeft} y={height - 8} className="chart-tick">
            第 1 层
          </text>
          <text x={plotRight} y={height - 8} textAnchor="end" className="chart-tick">
            第 {depth} 层（对数刻度）
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>网络层数 = {depth}</span>
          <input
            type="range"
            min="2"
            max="12"
            step="1"
            value={depth}
            onChange={(event) => setDepth(Number(event.target.value))}
          />
        </label>
        <label className="basics-control">
          <span>每层缩放 = {gain.toFixed(2)}</span>
          <input
            type="range"
            min="0.5"
            max="1.5"
            step="0.05"
            value={gain}
            onChange={(event) => setGain(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：传话游戏</strong>
        <p>
          一句话经过 10 个人传话，如果每个人只记住 0.8 倍的信息，最后几乎听不见（消失）；如果每个人都添油加醋放大 1.3 倍，最后完全失真（爆炸）。残差连接像给每层留一条直达通道，让信息不丢失。
        </p>
      </div>
      <div className="basics-readout">
        <span>深层梯度 ≈ {values[values.length - 1].toExponential(2)}</span>
        <span>{status}</span>
      </div>
    </article>
  );
}































function ConvexityCard() {
  const [start, setStart] = useState(-2.2);
  const convex = (value: number): number => 0.35 * (value - 1.5) ** 2 + 0.4;
  const convexSlope = (value: number): number => 0.7 * (value - 1.5);
  const nonconvex = (value: number): number => 0.08 * value ** 4 - 0.5 * value ** 2 + 0.1 * value + 1.4;
  const nonconvexSlope = (value: number): number => 0.32 * value ** 3 - value + 0.1;
  const descend = (slope: (value: number) => number): number[] => {
    const path = [start];
    let current = start;
    for (let step = 0; step < 12; step += 1) {
      current -= 0.1 * slope(current);
      path.push(current);
    }
    return path;
  };
  const convexPath = descend(convexSlope);
  const nonconvexPath = descend(nonconvexSlope);
  const width = 300;
  const height = 180;
  const panelWidth = 130;
  const plotLeft = 18;
  const plotRight = 284;
  const plotTop = 16;
  const plotBottom = height - 28;
  const yMax = 3.6;
  const mapX = (value: number, offset: number): number =>
    offset + ((value + 3) / 6) * panelWidth;
  const mapY = (value: number): number =>
    plotBottom - (Math.max(0, Math.min(yMax, value)) / yMax) * (plotBottom - plotTop);
  const curveOf = (fn: (value: number) => number, offset: number): string =>
    Array.from({ length: 61 }, (_, index) => {
      const x = -3 + (index / 60) * 6;
      return `${mapX(x, offset).toFixed(1)},${mapY(fn(x)).toFixed(1)}`;
    }).join(' ');
  return (
    <article className="basics-card">
      <p>
        凸函数（Convex Function）的形状像一个碗，任意两点连线都在函数上方，只有一个全局最小值；非凸函数（Non-convex）有很多山谷，梯度下降结果会依赖初始位置。逻辑回归、线性回归损失是凸的，深度网络是非凸的。
      </p>
      <code className="formula">
        凸：f(λx+(1-λ)y) ≤ λf(x)+(1-λ)f(y) · 凸函数局部最优 = 全局最优
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="凸函数与非凸函数上的梯度下降轨迹">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curveOf(convex, 8)} fill="none" stroke="var(--c1)" strokeWidth="2.2" />
          <polyline points={curveOf(nonconvex, 156)} fill="none" stroke="var(--c2)" strokeWidth="2.2" />
          {convexPath.map((value, index) => (
            <circle key={`convex-${index}`} cx={mapX(value, 8)} cy={mapY(convex(value))} r="3" fill="var(--accent)" />
          ))}
          {nonconvexPath.map((value, index) => (
            <circle key={`nonconvex-${index}`} cx={mapX(value, 156)} cy={mapY(nonconvex(value))} r="3" fill="var(--accent)" />
          ))}
          <text x="72" y={height - 8} textAnchor="middle" className="chart-tick">
            凸函数：必然到全局最优
          </text>
          <text x="222" y={height - 8} textAnchor="middle" className="chart-tick">
            非凸：取决于起点
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>起点 x₀ = {start.toFixed(1)}</span>
          <input
            type="range"
            min="-2.8"
            max="2.8"
            step="0.1"
            value={start}
            onChange={(event) => setStart(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：碗底与山脉</strong>
        <p>
          凸函数像一个光滑的碗，无论从哪边放球最终都滚到同一个底；非凸函数像起伏山脉，从左边出发会停在左边山谷，从右边出发停在右边山谷。
        </p>
      </div>
      <div className="basics-readout">
        <span>凸函数终点 x = {convexPath[convexPath.length - 1].toFixed(2)}</span>
        <span>非凸函数终点 x = {nonconvexPath[nonconvexPath.length - 1].toFixed(2)}</span>
        <span>非凸损失值 = {nonconvex(nonconvexPath[nonconvexPath.length - 1]).toFixed(3)}</span>
      </div>
    </article>
  );
}





function LrScheduleCard() {
  const [kind, setKind] = useState<'constant' | 'step' | 'cosine' | 'warmup'>('cosine');
  const [epoch, setEpoch] = useState(50);
  const learningRate = (value: number): number => {
    if (kind === 'constant') {
      return 0.02;
    }
    if (kind === 'step') {
      return 0.05 * 0.5 ** Math.floor(value / 25);
    }
    if (kind === 'warmup') {
      if (value < 10) {
        return 0.05 * Math.max(0.05, value / 10);
      }
      return 0.025 * (1 + Math.cos(Math.PI * ((value - 10) / 90)));
    }
    return 0.005 + 0.045 * 0.5 * (1 + Math.cos((Math.PI * value) / 100));
  };
  const width = 300;
  const height = 170;
  const plotLeft = 38;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const maxLr = 0.055;
  const sx = (value: number): number => plotLeft + (value / 100) * (plotRight - plotLeft);
  const sy = (value: number): number =>
    plotBottom - (Math.min(maxLr, value) / maxLr) * (plotBottom - plotTop);
  const curve = Array.from({ length: 101 }, (_, index) => `${sx(index).toFixed(1)},${sy(learningRate(index)).toFixed(1)}`).join(' ');
  return (
    <article className="basics-card">
      <p>
        学习率调度（Learning Rate Scheduling）在训练过程中动态改变学习率：常见做法包括恒定学习率、阶梯衰减、余弦退火（Cosine Annealing）和先预热再衰减（Warmup）。前期大学习率快速下降，后期小学习率稳定收敛。
      </p>
      <code className="formula">
        余弦退火：ηₜ = η_min + ½(η_max-η_min)(1+cos(πt/T)) · Warmup：前几步线性升温
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="不同学习率调度曲线">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotBottom} x2={plotLeft} y2={plotTop} stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--c1)" strokeWidth="2.5" />
          <line x1={sx(epoch)} y1={plotTop} x2={sx(epoch)} y2={plotBottom} stroke="var(--accent)" strokeDasharray="3 4" />
          <circle cx={sx(epoch)} cy={sy(learningRate(epoch))} r="4.5" fill="var(--accent)" />
          <text x={plotLeft} y={height - 8} className="chart-tick">
            第 0 步
          </text>
          <text x={plotRight} y={height - 8} textAnchor="end" className="chart-tick">
            第 100 步
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>调度策略</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as 'constant' | 'step' | 'cosine' | 'warmup')}>
            <option value="constant">恒定 Constant</option>
            <option value="step">阶梯衰减 Step Decay</option>
            <option value="cosine">余弦退火 Cosine Annealing</option>
            <option value="warmup">预热 + 余弦 Warmup Cosine</option>
          </select>
        </label>
        <label className="basics-control">
          <span>当前步数 = {epoch}</span>
          <input type="range" min="1" max="100" step="1" value={epoch} onChange={(event) => setEpoch(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：长跑配速</strong>
        <p>
          起跑时先慢慢加速（warmup），中段保持较快速度，冲线前逐步放慢调整呼吸（decay）；如果全程固定速度，前期可能太慢、后期又容易冲过头。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前学习率 η = {learningRate(epoch).toFixed(4)}</span>
      </div>
    </article>
  );
}













































function GradientClippingCard() {
  const [rawNorm, setRawNorm] = useState(6);
  const [threshold, setThreshold] = useState(2.5);
  const clippedNorm = Math.min(rawNorm, threshold);
  const scaleFactor = clippedNorm / rawNorm;
  const unit = [0.6, 0.8];
  const centerX = 150;
  const centerY = 128;
  const scale = 11;
  const rawX = centerX + unit[0] * rawNorm * scale;
  const rawY = centerY - unit[1] * rawNorm * scale;
  const clippedX = centerX + unit[0] * clippedNorm * scale;
  const clippedY = centerY - unit[1] * clippedNorm * scale;
  return (
    <article className="basics-card">
      <p>
        梯度裁剪（Gradient Clipping）在反向传播算出梯度后检查它的范数：如果超过阈值 c，就把整个梯度按比例 c/‖g‖ 缩小，使其范数等于 c。裁剪不改变更新方向，只限制每一步最大步幅，防止梯度爆炸把参数一下推飞。
      </p>
      <code className="formula">
        若 ‖g‖ &gt; c：g ← g · c / ‖g‖ · 否则保持 g 不变
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 224" role="img" aria-label="原始梯度超出阈值后被等比例裁剪">
          <line x1={centerX - 120} y1={centerY} x2={centerX + 120} y2={centerY} stroke="var(--border)" />
          <line x1={centerX} y1={8} x2={centerX} y2={214} stroke="var(--border)" />
          <circle
            cx={centerX}
            cy={centerY}
            r={threshold * scale}
            fill="none"
            stroke="var(--accent)"
            strokeDasharray="5 4"
          />
          <line
            x1={centerX}
            y1={centerY}
            x2={rawX}
            y2={rawY}
            stroke="var(--c2)"
            strokeWidth="2.4"
          />
          <circle cx={rawX} cy={rawY} r="4" fill="var(--c2)" />
          <text x={rawX + 6} y={rawY - 4} className="chart-tick" fill="var(--c2)">
            原始 g（{rawNorm.toFixed(1)}）
          </text>
          <line
            x1={centerX}
            y1={centerY}
            x2={clippedX}
            y2={clippedY}
            stroke="var(--c4)"
            strokeWidth="3"
          />
          <circle cx={clippedX} cy={clippedY} r="4.5" fill="var(--c4)" />
          <text x={clippedX + 8} y={clippedY + 14} className="chart-tick" fill="var(--c4)">
            裁剪后（{clippedNorm.toFixed(1)}）
          </text>
          <text x={centerX + threshold * scale * 0.7} y={centerY - threshold * scale * 0.7} className="chart-tick" fill="var(--accent)">
            阈值圆
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>原始梯度范数 ‖g‖ = {rawNorm.toFixed(1)}</span>
          <input type="range" min="1" max="10" step="0.5" value={rawNorm} onChange={(event) => setRawNorm(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>裁剪阈值 c = {threshold.toFixed(1)}</span>
          <input type="range" min="0.5" max="5" step="0.5" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：限速带</strong>
        <p>
          下坡车速过快容易被甩出去，限速带限制的是“速度幅值”而不改变前进方向；梯度裁剪也把过大的更新“限速”，让训练稳定前进。
        </p>
      </div>
      <div className="basics-readout">
        <span>原始范数 = {rawNorm.toFixed(2)}，阈值 c = {threshold.toFixed(2)}</span>
        <span>裁剪后范数 = {clippedNorm.toFixed(2)}</span>
        <span>缩放比例 = {scaleFactor.toFixed(2)}</span>
        <span>{rawNorm > threshold ? '触发裁剪：方向不变，步幅限制到阈值内' : '未超过阈值：梯度保持不变'}</span>
      </div>
    </article>
  );
}







function WeightInitializationCard() {
  const [scale, setScale] = useState(1);
  const layers = 8;
  const magnitudes = Array.from({ length: layers }, (_, index) => scale ** (index + 1));
  const finalMagnitude = magnitudes[magnitudes.length - 1];
  const status =
    finalMagnitude < 0.1
      ? '信号逐层消失（激活趋近 0）'
      : finalMagnitude > 10
        ? '信号逐层爆炸（数值越来越大）'
        : '信号尺度基本保持稳定';
  const width = 300;
  const height = 196;
  const plotLeft = 28;
  const plotRight = 282;
  const plotTop = 18;
  const plotBottom = 154;
  const barWidth = (plotRight - plotLeft) / layers;
  const toHeight = (magnitude: number) => {
    const logValue = Math.max(-3, Math.min(3, Math.log10(Math.max(1e-6, magnitude))));
    return ((logValue + 3) / 6) * (plotBottom - plotTop);
  };
  return (
    <article className="basics-card">
      <p>
        权重初始化（Weight Initialization）决定训练开始前各层权重的随机尺度。初始化太小，信号每层乘来乘去越来越小（梯度消失）；初始化太大，信号逐层放大（梯度爆炸）。Xavier 初始化按输入输出维度把方差设为约 1/fan_in，ReLU 网络常用 He 初始化（2/fan_in），让各层输出尺度保持在 1 附近。
      </p>
      <code className="formula">
        Xavier: Var(W) ≈ 1 / fan_in · He: Var(W) ≈ 2 / fan_in · 权重不能全为 0
      </code>
      <div className="basics-actions">
        {[0.5, 1, 1.5].map((value) => (
          <button
            key={value}
            type="button"
            className={scale === value ? 'secondary active' : 'secondary'}
            onClick={() => setScale(value)}
          >
            {value === 0.5 ? '过小 0.5×' : value === 1 ? 'Xavier 1.0×' : '过大 1.5×'}
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="不同初始化尺度下信号逐层变化">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotBottom - 80} x2={plotRight} y2={plotBottom - 80} stroke="var(--border)" strokeDasharray="4 4" />
          <text x={plotRight - 4} y={plotBottom - 84} textAnchor="end" className="chart-tick">
            稳定参考线（信号 ≈ 1）
          </text>
          {magnitudes.map((magnitude, index) => {
            const barHeight = toHeight(magnitude);
            const logValue = Math.log10(Math.max(1e-6, magnitude));
            const color =
              Math.abs(logValue) <= 0.5 ? 'var(--c4)' : logValue < -0.5 ? 'var(--c5)' : 'var(--c2)';
            return (
              <g key={index}>
                <rect
                  x={plotLeft + index * barWidth + 2}
                  y={plotBottom - barHeight}
                  width={barWidth - 4}
                  height={barHeight}
                  rx="4"
                  fill={color}
                  fillOpacity="0.65"
                />
                <text
                  x={plotLeft + index * barWidth + barWidth / 2}
                  y={plotBottom + 14}
                  textAnchor="middle"
                  className="chart-tick"
                >
                  L{index + 1}
                </text>
              </g>
            );
          })}
          <text x={plotLeft} y={height - 8} className="chart-tick">
            第 8 层信号大小 ≈ {finalMagnitude < 0.001 ? finalMagnitude.toExponential(1) : finalMagnitude.toFixed(2)}×
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>每层权重放大系数 = {scale.toFixed(2)}</span>
          <input type="range" min="0.5" max="1.5" step="0.05" value={scale} onChange={(event) => setScale(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：传话游戏</strong>
        <p>
          一句话经过 8 个人传话：每人把声音缩小一半，最后几乎听不见（消失）；每人放大 1.5 倍，最后震耳欲聋（爆炸）；保持 1 倍左右才能原样传到终点。
        </p>
      </div>
      <div className="basics-readout">
        <span>初始化尺度系数 = {scale.toFixed(2)}</span>
        <span>经过 {layers} 层后信号尺度 = {finalMagnitude < 0.001 ? finalMagnitude.toExponential(2) : finalMagnitude.toFixed(3)}</span>
        <span>{status}</span>
        <span>所有权重为 0 会导致神经元对称，无法学习不同特征</span>
      </div>
    </article>
  );
}





function MiniBatchCard() {
  const batchSizes = [1, 4, 8, 16, 32, 64, 128];
  const [batchSize, setBatchSize] = useState(8);
  const datasetSize = 1000;
  const updatesPerEpoch = Math.ceil(datasetSize / batchSize);
  const noiseFactor = 1 / Math.sqrt(batchSize);
  const width = 300;
  const height = 190;
  const axisLeft = 26;
  const axisRight = 280;
  const centerY = 92;
  const scaleX = (gradient: number) => axisLeft + (gradient / 2) * (axisRight - axisLeft);
  const dots = Array.from({ length: 22 }, (_, index) => {
    const base =
      Math.sin(index * 1.7) * 0.65 + Math.sin(index * 3.3 + 1) * 0.35;
    const offset = base * 0.95 * noiseFactor * 1.6;
    const gradient = Math.min(1.95, Math.max(0.05, 1 + offset));
    return {
      gradient,
      y: centerY + ((index % 5) - 2) * 14,
    };
  });
  return (
    <article className="basics-card">
      <p>
        实际训练数据通常很大，每次都用全部数据算梯度（Batch GD）太慢。Mini-batch 每次只取一小批样本估计梯度并更新参数。batch 越大，梯度估计越稳、每步越准，但单步更慢且显存占用更高；batch 越小，更新更频繁但梯度噪声大，参数会震荡。
      </p>
      <code className="formula">
        参数更新次数 / epoch = ⌈数据集大小 / batch_size⌉ · 梯度噪声 ∝ 1/√batch_size
      </code>
      <div className="basics-actions">
        {batchSizes.map((size) => (
          <button
            key={size}
            type="button"
            className={size === batchSize ? 'secondary active' : 'secondary'}
            onClick={() => setBatchSize(size)}
          >
            batch = {size}
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="不同批量大小的梯度估计分布">
          <line x1={axisLeft} y1={centerY + 44} x2={axisRight} y2={centerY + 44} stroke="var(--border)" />
          <line x1={axisLeft} y1={20} x2={axisLeft} y2={centerY + 44} stroke="var(--border)" />
          <line
            x1={scaleX(1)}
            y1={18}
            x2={scaleX(1)}
            y2={centerY + 44}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <text x={scaleX(1) + 6} y={24} className="chart-tick" fill="var(--accent)">
            真实梯度
          </text>
          {dots.map((dot, index) => (
            <circle
              key={index}
              cx={scaleX(dot.gradient)}
              cy={dot.y}
              r="3.2"
              fill="var(--c2)"
              fillOpacity="0.75"
            />
          ))}
          <text x={axisLeft} y={height - 8} className="chart-tick">
            每个点 = 一个 mini-batch 的梯度估计
          </text>
          <text x={axisRight} y={height - 8} textAnchor="end" className="chart-tick">
            batch = {batchSize}
          </text>
        </svg>
      </figure>
      <div className="basics-example">
        <strong>生活例子：抽样调查</strong>
        <p>
          想了解全校平均身高，不必统计所有人：每次随机抽 8 位同学估算（Mini-batch），多抽几批取平均。每批人数太少估计波动大，太多又浪费时间和人力。
        </p>
      </div>
      <div className="basics-readout">
        <span>数据集 = {datasetSize} 条样本</span>
        <span>每 epoch 参数更新 {updatesPerEpoch} 次</span>
        <span>相对梯度噪声 = {noiseFactor.toFixed(2)}（batch=1 时为 1.00）</span>
        <span>
          {batchSize <= 4
            ? '小批量：更新频繁，但梯度噪声大'
            : batchSize >= 64
              ? '大批量：梯度稳定，但每步更慢、显存占用高'
              : '中等批量：速度与稳定性的常见折中'}
        </span>
      </div>
    </article>
  );
}




















