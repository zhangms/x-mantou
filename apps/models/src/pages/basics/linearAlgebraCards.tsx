import { useState, type ComponentType } from 'react';
import { ShapesCard } from './shapesCard';

export const LINEAR_ALGEBRA_COMPONENTS: Record<string, ComponentType> = {
  shapes: ShapesCard,
  embedding: EmbeddingCard,
  dot: DotCard,
  distance: DistanceCard,
  norm: NormCard,
  projection: ProjectionCard,
  'matrix-meaning': MatrixMeaningCard,
  'matrix-transform': MatrixCard,
  rank: RankCard,
  basis: BasisCard,
  inverse: InverseCard,
  'least-squares': LeastSquaresCard,
  eigen: EigenCard,
  svd: SvdCard,
  'positive-definite': PositiveDefiniteCard,
  'condition-number': ConditionNumberCard,
  kernel: KernelCard,
  normalization: NormalizationCard,
};

type MatrixState = { a: number; b: number; c: number; d: number };

function MatrixMeaningCard() {
  const sales = [2, 1, 0, 0, 3, 1, 1, 0, 2];
  const recipes = [3, 2, 1, 1, 2, 4];
  const totals = [7, 5, 5, 7, 7, 10];
  return (
    <article className="basics-card">
      <p>
        矩阵乘法有两个核心意义：第一，它是“批量加权求和”——结果矩阵的每个元素等于左矩阵的一行与右矩阵的一列逐项相乘再相加；第二，它是“变换的复合”——先做左边的线性变换，再做右边的线性变换，整体效果可以用一个矩阵表示。形状规则 (m×k)·(k×n)=(m×n) 保证两边的“内维”对齐。
      </p>
      <div className="flow-chain">
        <div className="flow-node">
          <span>输入向量 / 批量 X</span>
          <strong>X · W₁</strong>
          <small>第一层加权求和</small>
        </div>
        <span className="flow-arrow">→</span>
        <div className="flow-node">
          <span>中间表示 h</span>
          <strong>h · W₂</strong>
          <small>第二层加权求和</small>
        </div>
        <span className="flow-arrow">→</span>
        <div className="flow-node">
          <span>整体变换</span>
          <strong>X · (W₁W₂)</strong>
          <small>两步复合 = 一个矩阵</small>
        </div>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 320 130" role="img" aria-label="三个加权输入汇总成一个输出">
          {[
            { y: 28, weight: 'w₁ = 2' },
            { y: 64, weight: 'w₂ = 1' },
            { y: 100, weight: 'w₃ = 3' },
          ].map((item, index) => (
            <g key={item.weight}>
              <circle cx="46" cy={item.y} r="14" fill="var(--surface-2)" stroke="var(--c1)" />
              <text x="46" y={item.y + 4} textAnchor="middle" className="chart-tick">
                x{index + 1}
              </text>
              <line x1="64" y1={item.y} x2="238" y2="64" stroke="var(--c1)" strokeWidth={index === 2 ? 3 : 1.8} opacity="0.7" />
              <text x="150" y={item.y - 6} className="chart-tick">
                {item.weight}
              </text>
            </g>
          ))}
          <circle cx="256" cy="64" r="18" fill="var(--surface-2)" stroke="var(--accent)" strokeWidth="2" />
          <text x="256" y="69" textAnchor="middle" className="chart-tick">
            Σ
          </text>
          <line x1="274" y1="64" x2="302" y2="64" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="308" cy="64" r="9" fill="var(--accent)" />
          <text x="8" y="122" className="chart-tick">
            y = w₁x₁ + w₂x₂ + w₃x₃
          </text>
        </svg>
      </figure>
      <div className="basics-example">
        <strong>生活例子：三家门店同时备料</strong>
        <p>
          每家门店卖出三种套餐的数量排成 3×3 矩阵 A，每种套餐所需的两种原料（面粉、牛奶）排成 3×2 矩阵 B。A×B 一次算出每家门店的面粉和牛奶总需求量，结果矩阵 C 的每个格子都是“某门店某套餐销量 × 某套餐某原料用量”的累加。
        </p>
        <div className="matrix-equation" role="img" aria-label="三家门店套餐销量矩阵乘以套餐原料矩阵得到各门店原料总需求">
          <div className="matrix-bracket">
            <div className="matrix-grid matrix-grid-3">
              {sales.map((value, index) => (
                <span className="matrix-cell" key={`sales-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">×</span>
          <div className="matrix-bracket">
            <div className="matrix-grid">
              {recipes.map((value, index) => (
                <span className="matrix-cell" key={`recipe-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <span className="matrix-op">=</span>
          <div className="matrix-bracket">
            <div className="matrix-grid">
              {totals.map((value, index) => (
                <span className="matrix-cell matrix-cell-result" key={`total-${index}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>
        <code className="formula">
          行 1 × 列 1：2×3 + 1×1 + 0×2 = 7（门店 1 的面粉）；行 1 × 列 2：2×2 + 1×1 + 0×4 = 5（门店 1 的牛奶）
        </code>
      </div>
      <div className="basics-example">
        <strong>另一个例子：神经网络的一层</strong>
        <p>
          一批 32 个样本、每个样本 4 个特征，排成 32×4 的输入矩阵 X；权重矩阵 W 是 4×3，那么 X×W 得到 32×3 的输出矩阵，一次算完整批样本对所有 3 个输出神经元的加权求和。
        </p>
      </div>
      <div className="basics-readout">
        <span>本质不是逐元素相乘，而是“一行与一列做点积”</span>
        <span>左列数必须等于右行数</span>
      </div>
    </article>
  );
}

function MatrixCard() {
  const [matrix, setMatrix] = useState<MatrixState>({ a: 1, b: 0.6, c: -0.4, d: 1 });
  const size = 240;
  const center = size / 2;
  const scale = 46;
  const point = (x: number, y: number): string =>
    `${(center + x * scale).toFixed(1)},${(center - y * scale).toFixed(1)}`;
  const transform = (x: number, y: number): [number, number] => [
    matrix.a * x + matrix.b * y,
    matrix.c * x + matrix.d * y,
  ];
  const gridLines = Array.from({ length: 9 }, (_, index) => (index - 4) * 0.5);
  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;
  const control = (
    key: keyof MatrixState,
    label: string,
  ) => (
    <label className="basics-control" key={key}>
      <span>
        {label} = {matrix[key].toFixed(2)}
      </span>
      <input
        type="range"
        min="-2"
        max="2"
        step="0.1"
        value={matrix[key]}
        onChange={(event) =>
          setMatrix({ ...matrix, [key]: Number(event.target.value) })
        }
      />
    </label>
  );
  return (
    <article className="basics-card">
      <p>
        把矩阵看成一张“变换指令表”：矩阵乘以向量时，每一行都与向量做加权求和。二阶矩阵会把平面上的点、向量和网格整体拉伸、旋转或剪切；神经网络中的一层，本质就是这样的矩阵乘法（Matrix Multiplication）加偏置（Bias）。
      </p>
      <div className="basics-example">
        <strong>生活例子：手机修图</strong>
        <p>
          把照片横向拉宽 2 倍、纵向压扁一半，可以用矩阵 [[2, 0], [0, 0.5]] 表示；旋转、倾斜也各有矩阵。先旋转再拉伸，整体效果就是两个矩阵相乘。
        </p>
      </div>
      <code className="formula">
        x′ = a·x + b·y · y′ = c·x + d·y · det(M) = ad - bc
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="矩阵对二维网格的线性变换">
          {gridLines.flatMap((value) => [
            <line
              key={`h-${value}`}
              x1={center - 2 * scale}
              y1={center - value * scale}
              x2={center + 2 * scale}
              y2={center - value * scale}
              stroke="var(--border)"
              strokeWidth="0.8"
            />,
            <line
              key={`v-${value}`}
              x1={center + value * scale}
              y1={center - 2 * scale}
              x2={center + value * scale}
              y2={center + 2 * scale}
              stroke="var(--border)"
              strokeWidth="0.8"
            />,
          ])}
          {gridLines.map((value) => {
            const startVertical = transform(value, -2);
            const endVertical = transform(value, 2);
            const startHorizontal = transform(-2, value);
            const endHorizontal = transform(2, value);
            return (
              <g key={`t-${value}`}>
                <line
                  x1={center + startVertical[0] * scale}
                  y1={center - startVertical[1] * scale}
                  x2={center + endVertical[0] * scale}
                  y2={center - endVertical[1] * scale}
                  stroke="var(--c1)"
                  strokeWidth="1.1"
                  opacity="0.55"
                />
                <line
                  x1={center + startHorizontal[0] * scale}
                  y1={center - startHorizontal[1] * scale}
                  x2={center + endHorizontal[0] * scale}
                  y2={center - endHorizontal[1] * scale}
                  stroke="var(--c1)"
                  strokeWidth="1.1"
                  opacity="0.55"
                />
              </g>
            );
          })}
          {[
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ].map(([x, y], index, corners) => {
            const [tx, ty] = transform(x, y);
            const [nx, ny] = corners[(index + 1) % corners.length];
            const [tnx, tny] = transform(nx, ny);
            return (
              <line
                key={`square-${index}`}
                x1={center + tx * scale}
                y1={center - ty * scale}
                x2={center + tnx * scale}
                y2={center - tny * scale}
                stroke="var(--accent)"
                strokeWidth="2.2"
              />
            );
          })}
          <polygon
            points={[
              transform(0, 0),
              transform(1, 0),
              transform(1, 1),
              transform(0, 1),
            ]
              .map(([x, y]) => point(x, y))
              .join(' ')}
            fill="var(--accent)"
            fillOpacity="0.18"
          />
        </svg>
      </figure>
      <div className="basics-controls">
        {control('a', 'a')}
        {control('b', 'b')}
        {control('c', 'c')}
        {control('d', 'd')}
      </div>
      <div className="basics-readout">
        <span>面积缩放 det(M) = {determinant.toFixed(2)}</span>
        <span>{Math.abs(determinant) < 0.05 ? '矩阵接近不可逆' : '变换可逆'}</span>
      </div>
    </article>
  );
}

function DotCard() {
  const [angle, setAngle] = useState(40);
  const radians = (angle * Math.PI) / 180;
  const size = 240;
  const centerX = size / 2;
  const centerY = size - 34;
  const scale = 64;
  const length = 1.8;
  const vx = length * Math.cos(radians);
  const vy = length * Math.sin(radians);
  const dot = length * length * Math.cos(radians);
  const toX = (x: number): number => centerX + x * scale;
  const toY = (y: number): number => centerY - y * scale;
  return (
    <article className="basics-card">
      <p>
        两个向量逐项相乘再相加，得到的就是点积（Dot Product）。几何上它等于模长乘积乘以夹角余弦：方向越一致点积越大，正交时为零，反向时为负。注意力机制（Attention）里的 Q·K 打分就是点积。
      </p>
      <div className="basics-example">
        <strong>生活例子：电影口味相似度</strong>
        <p>
          小明给三部电影打分 [5, 3, 1]，小红打 [4, 4, 0]。点积 = 5×4 + 3×4 + 1×0 = 32，数值很大，说明两人的口味方向很一致；如果一人喜欢、一人讨厌，点积就会变小甚至为负。
        </p>
      </div>
      <code className="formula">a·b = a₁b₁ + a₂b₂ = |a||b|cosθ</code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="两个向量与夹角">
          <line x1={toX(-2)} y1={toY(0)} x2={toX(2)} y2={toY(0)} stroke="var(--border)" />
          <line x1={toX(0)} y1={toY(-0.5)} x2={toX(0)} y2={toY(2)} stroke="var(--border)" />
          <path
            d={`M ${toX(0.55)} ${toY(0)} A ${0.55 * scale} ${0.55 * scale} 0 0 0 ${toX(0.55 * Math.cos(radians))} ${toY(0.55 * Math.sin(radians))}`}
            fill="none"
            stroke="var(--muted)"
            strokeWidth="1.2"
          />
          <text x={toX(0.72)} y={toY(0.2)} className="chart-tick">
            {angle}°
          </text>
          <line x1={toX(0)} y1={toY(0)} x2={toX(length)} y2={toY(0)} stroke="var(--c1)" strokeWidth="2.6" />
          <line x1={toX(0)} y1={toY(0)} x2={toX(vx)} y2={toY(vy)} stroke="var(--accent)" strokeWidth="2.6" />
          <circle cx={toX(length)} cy={toY(0)} r="3.5" fill="var(--c1)" />
          <circle cx={toX(vx)} cy={toY(vy)} r="3.5" fill="var(--accent)" />
          <text x={toX(length) + 6} y={toY(0) + 4} className="chart-tick">
            a
          </text>
          <text x={toX(vx) + 6} y={toY(vy)} className="chart-tick">
            b
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>夹角 θ = {angle}°</span>
          <input
            type="range"
            min="0"
            max="180"
            step="1"
            value={angle}
            onChange={(event) => setAngle(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>a·b = {dot.toFixed(3)}</span>
        <span>{dot > 0 ? '方向偏一致，正相关' : dot < 0 ? '方向相反，负相关' : '正交，无关'}</span>
      </div>
    </article>
  );
}








function EigenCard() {
  const [lambdaOne, setLambdaOne] = useState(2);
  const [lambdaTwo, setLambdaTwo] = useState(0.7);
  const [angle, setAngle] = useState(25);
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const m00 = lambdaOne * cos * cos + lambdaTwo * sin * sin;
  const m01 = (lambdaOne - lambdaTwo) * cos * sin;
  const m11 = lambdaOne * sin * sin + lambdaTwo * cos * cos;
  const size = 240;
  const center = size / 2;
  const scale = 48;
  const toPoint = (x: number, y: number): string =>
    `${(center + x * scale).toFixed(1)},${(center - y * scale).toFixed(1)}`;
  const ellipse = Array.from({ length: 49 }, (_, index) => {
    const theta = (index / 48) * Math.PI * 2;
    return toPoint(
      m00 * Math.cos(theta) + m01 * Math.sin(theta),
      m01 * Math.cos(theta) + m11 * Math.sin(theta),
    );
  }).join(' ');
  return (
    <article className="basics-card">
      <p>
        矩阵作用在大多数向量上会同时改变方向和长度，但存在一些特殊方向只被拉伸、不被旋转，这些方向就是特征向量（Eigenvector），拉伸倍数就是特征值（Eigenvalue）。把矩阵分解成“旋转 → 各方向缩放 → 再旋转”，是 PCA、谱聚类等算法的核心。
      </p>
      <div className="basics-example">
        <strong>生活例子：拉伸橡皮膜</strong>
        <p>
          把一块画了箭头的橡皮膜向两边拉，大多数箭头会歪掉，但有几个特殊方向只被拉长、方向不变，这些方向就是特征向量。反复作用同一个矩阵时，最终增长最快的往往是最大特征值对应的方向，PCA 正是找数据变化最大的方向。
        </p>
      </div>
      <code className="formula">M = Q · Λ · Qᵀ · Mv = λv</code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="特征值对单位圆的拉伸与特征向量方向">
          <circle cx={center} cy={center} r={scale} fill="none" stroke="var(--border)" strokeDasharray="4 4" />
          <polygon points={ellipse} fill="var(--c1)" fillOpacity="0.16" stroke="var(--c1)" strokeWidth="1.6" />
          <line
            x1={center}
            y1={center}
            x2={center + cos * lambdaOne * scale}
            y2={center - sin * lambdaOne * scale}
            stroke="var(--accent)"
            strokeWidth="2.4"
          />
          <line
            x1={center}
            y1={center}
            x2={center - sin * lambdaTwo * scale}
            y2={center - cos * lambdaTwo * scale}
            stroke="var(--c2)"
            strokeWidth="2.4"
          />
          <text x={center + 8} y={center - 8} className="chart-tick">
            λ₁ = {lambdaOne.toFixed(2)}
          </text>
          <text x={center + 8} y={center + 14} className="chart-tick">
            λ₂ = {lambdaTwo.toFixed(2)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>λ₁ = {lambdaOne.toFixed(1)}</span>
          <input type="range" min="0.4" max="2.6" step="0.1" value={lambdaOne} onChange={(event) => setLambdaOne(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>λ₂ = {lambdaTwo.toFixed(1)}</span>
          <input type="range" min="0.2" max="1.8" step="0.1" value={lambdaTwo} onChange={(event) => setLambdaTwo(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>旋转角 = {angle}°</span>
          <input type="range" min="0" max="180" step="5" value={angle} onChange={(event) => setAngle(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>金色与粉色箭头就是两个特征向量方向</span>
      </div>
    </article>
  );
}

function NormalizationCard() {
  const [method, setMethod] = useState<'zscore' | 'minmax'>('zscore');
  const [values] = useState([2, 4, 4, 5, 7, 9]);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance) || 1;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const normalized = values.map((value) =>
    method === 'zscore' ? (value - mean) / std : (value - min) / (max - min),
  );
  const width = 300;
  const height = 140;
  const xMin = 0;
  const xMax = 10;
  const mapX = (value: number, lo: number, hi: number): number =>
    30 + ((value - lo) / (hi - lo)) * (width - 50);
  return (
    <article className="basics-card">
      <p>
        如果某个特征（Feature）取值是 0~10000，另一个是 0~1，梯度下降（Gradient Descent）会被大尺度特征主导，距离类算法也会偏科。标准化（Standardization）把数据中心化（Centering）并缩放到相近范围，不改变分布形状，只改变坐标尺度。
      </p>
      <div className="basics-example">
        <strong>生活例子：比较体检指标</strong>
        <p>
          房产数据里“面积 90 平方米”和“房龄 5 年”数值差很多，直接算距离会被面积主导。把每个特征都变成均值 0、标准差 1 后，两者才站在同一把尺子上比较。
        </p>
      </div>
      <code className="formula">z = (x - μ) / σ · x′ = (x - min) / (max - min)</code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="标准化前后的数据分布">
          <line x1={25} y1={38} x2={width - 15} y2={38} stroke="var(--border)" />
          <line x1={25} y1={104} x2={width - 15} y2={104} stroke="var(--border)" />
          <text x={8} y={24} className="chart-tick">原始</text>
          <text x={8} y={90} className="chart-tick">归一</text>
          {values.map((value, index) => (
            <g key={index}>
              <circle cx={mapX(value, xMin, xMax)} cy={38} r="6" fill="var(--c1)" />
              <circle
                cx={mapX(normalized[index], method === 'zscore' ? -2.5 : 0, method === 'zscore' ? 2.5 : 1)}
                cy={104}
                r="6"
                fill="var(--accent)"
              />
            </g>
          ))}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>归一化方式</span>
          <select value={method} onChange={(event) => setMethod(event.target.value as 'zscore' | 'minmax')}>
            <option value="zscore">Z-Score 标准化</option>
            <option value="minmax">Min-Max 归一化</option>
          </select>
        </label>
      </div>
      <div className="basics-readout">
        <span>原始均值 {mean.toFixed(2)}</span>
        <span>原始标准差 {std.toFixed(2)}</span>
        <span>
          {method === 'zscore'
            ? `标准化后均值 ${(normalized.reduce((sum, value) => sum + value, 0) / normalized.length).toFixed(2)}，标准差 1.00`
            : '归一化后范围 [0, 1]'}
        </span>
      </div>
    </article>
  );
}

















function DistanceCard() {
  const [bx, setBx] = useState(0.5);
  const [by, setBy] = useState(1.5);
  const ax = 2;
  const ay = 0.5;
  const euclidean = Math.hypot(bx - ax, by - ay);
  const manhattan = Math.abs(bx - ax) + Math.abs(by - ay);
  const magnitudeA = Math.hypot(ax, ay);
  const magnitudeB = Math.hypot(bx, by);
  const cosine =
    magnitudeB === 0 ? 0 : (ax * bx + ay * by) / (magnitudeA * magnitudeB);
  const size = 260;
  const centerX = 130;
  const centerY = 118;
  const scale = 40;
  const toX = (value: number): number => centerX + value * scale;
  const toY = (value: number): number => centerY - value * scale;
  return (
    <article className="basics-card">
      <p>
        两点之间最直观的是欧氏距离（Euclidean Distance，直线距离）；曼哈顿距离（Manhattan Distance）只允许沿坐标轴走，更适合网格路径；余弦相似度（Cosine Similarity）只看两个向量的夹角、忽略长度，常用于文本和词向量比较。
      </p>
      <div className="basics-example">
        <strong>生活例子：送餐与文章相似度</strong>
        <p>
          在十字路口组成的城市里，无人机走直线看欧氏距离，外卖员沿街道拐弯看曼哈顿距离；两篇文章篇幅完全不同，但都高频出现“篮球、球鞋”，余弦相似度依然很高。
        </p>
      </div>
      <code className="formula">
        d₂ = √Σ(xᵢ-yᵢ)² · d₁ = Σ|xᵢ-yᵢ| · cosθ = a·b / (|a||b|)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size - 20}`} role="img" aria-label="两个向量的距离与夹角">
          <line x1={toX(-2.5)} y1={toY(0)} x2={toX(2.5)} y2={toY(0)} stroke="var(--border)" />
          <line x1={toX(0)} y1={toY(-2)} x2={toX(0)} y2={toY(2.5)} stroke="var(--border)" />
          <line x1={toX(0)} y1={toY(0)} x2={toX(ax)} y2={toY(ay)} stroke="var(--c1)" strokeWidth="2.6" />
          <line x1={toX(0)} y1={toY(0)} x2={toX(bx)} y2={toY(by)} stroke="var(--accent)" strokeWidth="2.6" />
          <line
            x1={toX(ax)}
            y1={toY(ay)}
            x2={toX(bx)}
            y2={toY(by)}
            stroke="var(--c2)"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          <circle cx={toX(ax)} cy={toY(ay)} r="4" fill="var(--c1)" />
          <circle cx={toX(bx)} cy={toY(by)} r="4" fill="var(--accent)" />
          <text x={toX(ax) + 6} y={toY(ay) + 4} className="chart-tick">A</text>
          <text x={toX(bx) + 6} y={toY(by) + 4} className="chart-tick">B</text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>B.x = {bx.toFixed(1)}</span>
          <input type="range" min="-2" max="2" step="0.1" value={bx} onChange={(event) => setBx(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>B.y = {by.toFixed(1)}</span>
          <input type="range" min="-2" max="2" step="0.1" value={by} onChange={(event) => setBy(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-readout">
        <span>欧氏距离 Euclidean {euclidean.toFixed(2)}</span>
        <span>曼哈顿 Manhattan {manhattan.toFixed(2)}</span>
        <span>余弦相似度 Cosine {cosine.toFixed(3)}</span>
      </div>
    </article>
  );
}





function ConditionNumberCard() {
  const [stretch, setStretch] = useState(5);
  const scale = 15;
  const centerX = 150;
  const centerY = 104;
  return (
    <article className="basics-card">
      <p>
        条件数（Condition Number）衡量矩阵对输入误差的放大倍数，对可逆矩阵等于最大奇异值除以最小奇异值。条件数为 1 时最稳定（如旋转、等比缩放）；条件数很大时矩阵接近奇异，输入有一点扰动，解就会被放大很多，数值求逆会不稳定。
      </p>
      <code className="formula">
        κ(A) = σmax / σmin = ‖A‖₂ · ‖A⁻¹‖₂ · 相对误差放大倍数上界 ≈ κ
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 208" role="img" aria-label="单位圆经过病态矩阵拉伸成狭长椭圆">
          <line x1={16} y1={centerY} x2={284} y2={centerY} stroke="var(--border)" />
          <line x1={centerX} y1={12} x2={centerX} y2={196} stroke="var(--border)" />
          <circle
            cx={centerX}
            cy={centerY}
            r={scale}
            fill="none"
            stroke="var(--muted)"
            strokeDasharray="4 3"
          />
          <ellipse
            cx={centerX}
            cy={centerY}
            rx={stretch * scale}
            ry={scale}
            fill="var(--accent)"
            fillOpacity="0.18"
            stroke="var(--accent)"
            strokeWidth="2.4"
          />
          <line
            x1={centerX - stretch * scale}
            y1={centerY}
            x2={centerX + stretch * scale}
            y2={centerY}
            stroke="var(--accent)"
            strokeWidth="1.4"
            strokeDasharray="3 4"
          />
          <text x={centerX + 8} y={centerY - 6} className="chart-tick" fill="var(--muted)">
            原始单位圆
          </text>
          <text x={centerX + 8} y={centerY + 18} className="chart-tick" fill="var(--accent)">
            拉伸后椭圆 σmax / σmin = {stretch.toFixed(1)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>最大/最小奇异值比 = {stretch.toFixed(1)}</span>
          <input type="range" min="1" max="10" step="0.5" value={stretch} onChange={(event) => setStretch(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：在极窄的山谷里找最低点</strong>
        <p>
          山谷一个方向很陡、另一个方向很平（条件数大），梯度下降会在平的方向走得很慢、在陡的方向来回震荡；标准化让各方向尺度接近，条件数变小。
        </p>
      </div>
      <div className="basics-readout">
        <span>σmax = {stretch.toFixed(2)}，σmin = 1.00</span>
        <span>条件数 κ(A) = {stretch.toFixed(2)}</span>
        <span>{stretch <= 2 ? '条件数较小：数值稳定' : stretch <= 5 ? '条件数中等：误差会被放大' : '条件数很大：接近病态，需标准化或正则化'}</span>
        <span>输入 1% 扰动最多可能放大为约 {(stretch * 1).toFixed(1)}% 解误差</span>
      </div>
    </article>
  );
}

function PositiveDefiniteCard() {
  const presets = [
    {
      label: '正定（碗形）',
      matrix: [
        [2, 0],
        [0, 1],
      ],
      note: '所有特征值大于 0，二次型恒正，图像向上开口像碗，有唯一极小值。',
    },
    {
      label: '半正定（山谷）',
      matrix: [
        [1, 1],
        [1, 1],
      ],
      note: '特征值为 2 和 0，二次型非负但存在非零向量取 0，像平底山谷。',
    },
    {
      label: '不定（鞍点）',
      matrix: [
        [1, 2],
        [2, 1],
      ],
      note: '特征值一正一负，有些方向上升、有些方向下降，像马鞍面，不是凸函数。',
    },
    {
      label: '负定（倒碗）',
      matrix: [
        [-2, 0],
        [0, -1],
      ],
      note: '所有特征值小于 0，二次型恒负，图像向下开口像倒扣的碗。',
    },
  ];
  const [selected, setSelected] = useState(0);
  const preset = presets[selected];
  const a = preset.matrix[0][0];
  const b = preset.matrix[0][1];
  const c = preset.matrix[1][1];
  const trace = a + c;
  const determinant = a * c - b * b;
  const disc = Math.sqrt(Math.max(0, trace * trace - 4 * determinant));
  const eig1 = (trace + disc) / 2;
  const eig2 = (trace - disc) / 2;
  const gridValues = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
  const classify =
    eig1 > 0 && eig2 > 0
      ? '正定'
      : eig1 >= 0 && eig2 >= 0
        ? '半正定'
        : eig1 < 0 && eig2 < 0
          ? '负定'
          : '不定';
  return (
    <article className="basics-card">
      <p>
        二次型是形如 xᵀAx 的二次函数，几何上决定碗、山谷或马鞍的形状。如果对所有非零向量都有 xᵀAx &gt; 0，矩阵 A 称为正定矩阵；对称矩阵正定等价于它的所有特征值都大于 0。
      </p>
      <code className="formula">
        xᵀAx = ax² + 2bxy + cy² · A 正定 ⇔ λ₁ &gt; 0 且 λ₂ &gt; 0
      </code>
      <div className="basics-actions">
        {presets.map((item, index) => (
          <button
            key={item.label}
            type="button"
            className={index === selected ? 'secondary active' : 'secondary'}
            onClick={() => setSelected(index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="pd-layout">
        <div className="pd-grid" role="img" aria-label="二次型正负区域分布">
          {gridValues.map((y) =>
            gridValues.map((x) => {
              const value = a * x * x + 2 * b * x * y + c * y * y;
              const strength = Math.min(100, Math.round(Math.abs(value) * 16));
              return (
                <span
                  key={`${x}-${y}`}
                  className="pd-cell"
                  style={{
                    background:
                      value > 0
                        ? `color-mix(in srgb, var(--c4) ${strength}%, var(--surface-2))`
                        : value < 0
                          ? `color-mix(in srgb, var(--c2) ${strength}%, var(--surface-2))`
                          : 'var(--surface-2)',
                  }}
                />
              );
            }),
          )}
        </div>
        <div className="pd-side">
          <div className="matrix-work">
            <span className="matrix-cell matrix-cell-active">{a}</span>
            <span className="matrix-cell">{b}</span>
            <span className="matrix-cell">{b}</span>
            <span className="matrix-cell matrix-cell-result">{c}</span>
          </div>
          <span className="pd-legend pd-legend-positive">正区域（上升）</span>
          <span className="pd-legend pd-legend-negative">负区域（下降）</span>
        </div>
      </div>
      <div className="basics-example">
        <strong>生活例子：碗与马鞍</strong>
        <p>
          位于碗底时不管往哪个方向走都会升高（正定）；位于马鞍中间时，沿一个方向升高、沿另一个方向下降（不定）。
        </p>
      </div>
      <div className="basics-readout">
        <span>
          特征值 λ₁ = {eig1.toFixed(2)}，λ₂ = {eig2.toFixed(2)}
        </span>
        <span>判定：{classify}</span>
        <span>{preset.note}</span>
      </div>
    </article>
  );
}



function BasisCard() {
  const [angleDeg, setAngleDeg] = useState(30);
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const vector = [2, 1];
  const c1 = vector[0] * cos + vector[1] * sin;
  const c2 = -vector[0] * sin + vector[1] * cos;
  const centerX = 150;
  const centerY = 112;
  const scale = 42;
  const vx = centerX + vector[0] * scale;
  const vy = centerY - vector[1] * scale;
  const e1x = centerX + cos * 62;
  const e1y = centerY - sin * 62;
  const e2x = centerX - sin * 62;
  const e2y = centerY - cos * 62;
  return (
    <article className="basics-card">
      <p>
        基（Basis）是一组线性无关的方向，空间中的每个向量都可以唯一表示成这些基向量的线性组合。换基就是换坐标系：向量本身不动，但坐标会随基的方向改变。特征分解和 PCA 都是寻找一组特殊基，让表示变简单。
      </p>
      <code className="formula">
        v = c₁e₁ + c₂e₂ · c₁ = v·e₁，c₂ = v·e₂（正交单位基）
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 226" role="img" aria-label="同一向量在旋转基下的坐标变化">
          <line x1={20} y1={centerY} x2={286} y2={centerY} stroke="var(--border)" />
          <line x1={centerX} y1={12} x2={centerX} y2={210} stroke="var(--border)" />
          <line x1={centerX} y1={centerY} x2={e1x} y2={e1y} stroke="var(--c1)" strokeWidth="2.4" />
          <line x1={centerX} y1={centerY} x2={e2x} y2={e2y} stroke="var(--c2)" strokeWidth="2.4" />
          <text x={e1x + 5} y={e1y - 4} className="chart-tick" fill="var(--c1)">e₁</text>
          <text x={e2x + 5} y={e2y - 4} className="chart-tick" fill="var(--c2)">e₂</text>
          <line x1={centerX} y1={centerY} x2={vx} y2={vy} stroke="var(--accent)" strokeWidth="2.8" />
          <circle cx={vx} cy={vy} r="4.5" fill="var(--accent)" />
          <text x={vx + 7} y={vy - 5} className="chart-tick" fill="var(--accent)">v = [2, 1]</text>
          <text x={24} y={26} className="chart-tick">
            坐标 = [{c1.toFixed(2)}, {c2.toFixed(2)}]
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>旋转基角度 θ = {angleDeg}°</span>
          <input type="range" min="-60" max="60" step="5" value={angleDeg} onChange={(event) => setAngleDeg(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-matrix-figure">
        <div className="matrix-work">
          <span className="matrix-cell matrix-cell-active">{cos.toFixed(2)}</span>
          <span className="matrix-cell matrix-cell-active">{(-sin).toFixed(2)}</span>
          <span className="matrix-cell matrix-cell-result">{sin.toFixed(2)}</span>
          <span className="matrix-cell matrix-cell-result">{cos.toFixed(2)}</span>
        </div>
      </div>
      <div className="basics-example">
        <strong>生活例子：同一地点换导航坐标</strong>
        <p>
          同一个地方，用“正北/正东”表示和用“城市街道方向”表示，坐标不同但位置不变。换基就是换一套描述方向。
        </p>
      </div>
      <div className="basics-readout">
        <span>标准坐标 v = [2.00, 1.00]</span>
        <span>
          新坐标 c = [{c1.toFixed(2)}, {c2.toFixed(2)}]
        </span>
        <span>c₁² + c₂² = {(c1 * c1 + c2 * c2).toFixed(2)}（长度平方不变）</span>
      </div>
    </article>
  );
}



function ProjectionCard() {
  const [bx, setBx] = useState(2.5);
  const [by, setBy] = useState(2);
  const a = [3, 1];
  const normSq = a[0] ** 2 + a[1] ** 2;
  const dot = a[0] * bx + a[1] * by;
  const factor = dot / normSq;
  const px = a[0] * factor;
  const py = a[1] * factor;
  const residualX = bx - px;
  const residualY = by - py;
  const centerX = 150;
  const centerY = 112;
  const scale = 26;
  const ax = centerX + a[0] * scale;
  const ay = centerY - a[1] * scale;
  const bvx = centerX + bx * scale;
  const bvy = centerY - by * scale;
  const pvx = centerX + px * scale;
  const pvy = centerY - py * scale;
  return (
    <article className="basics-card">
      <p>
        投影（Projection）把一个向量 b 投到另一个方向 a 上，得到 a 方向上最接近 b 的向量 p。投影系数 t = (a·b)/(a·a)，残差 b − p 与 a 正交（点积为 0）；这正是最小二乘误差最小的几何含义。
      </p>
      <code className="formula">
        p = (a·b / a·a) · a · r = b − p · r ⊥ a
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 230" role="img" aria-label="向量投影与正交残差">
          <line x1={20} y1={centerY} x2={286} y2={centerY} stroke="var(--border)" />
          <line x1={centerX} y1={12} x2={centerX} y2={214} stroke="var(--border)" />
          <line x1={centerX} y1={centerY} x2={ax} y2={ay} stroke="var(--c1)" strokeWidth="2.4" />
          <text x={ax + 6} y={ay - 4} className="chart-tick" fill="var(--c1)">a</text>
          <line x1={centerX} y1={centerY} x2={bvx} y2={bvy} stroke="var(--accent)" strokeWidth="2.6" />
          <text x={bvx + 6} y={bvy - 4} className="chart-tick" fill="var(--accent)">b</text>
          <line x1={centerX} y1={centerY} x2={pvx} y2={pvy} stroke="var(--c4)" strokeWidth="2.4" />
          <text x={pvx + 6} y={pvy + 14} className="chart-tick" fill="var(--c4)">p</text>
          <line
            x1={pvx}
            y1={pvy}
            x2={bvx}
            y2={bvy}
            stroke="var(--c2)"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          <text x={(pvx + bvx) / 2 + 6} y={(pvy + bvy) / 2} className="chart-tick" fill="var(--c2)">
            r
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>bₓ = {bx.toFixed(1)}</span>
          <input type="range" min="-4" max="4" step="0.1" value={bx} onChange={(event) => setBx(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>b_y = {by.toFixed(1)}</span>
          <input type="range" min="-4" max="4" step="0.1" value={by} onChange={(event) => setBy(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：太阳下的影子</strong>
        <p>
          太阳光线方向是 a，物体的向量是 b，落在地面上的影子就是 b 在 a 方向上的投影；物体与影子之间的垂直高度就是残差。
        </p>
      </div>
      <div className="basics-readout">
        <span>a = [3, 1]，b = [{bx.toFixed(1)}, {by.toFixed(1)}]</span>
        <span>a·b = {dot.toFixed(2)}，a·a = {normSq}</span>
        <span>
          p = [{px.toFixed(2)}, {py.toFixed(2)}]
        </span>
        <span>
          r = b − p = [{residualX.toFixed(2)}, {residualY.toFixed(2)}]
        </span>
        <span>a·r = {(a[0] * residualX + a[1] * residualY).toFixed(2)}（恒为 0，正交）</span>
      </div>
    </article>
  );
}

function InverseCard() {
  const presets = [
    {
      label: '缩放',
      matrix: [
        [2, 0],
        [0, 1],
      ],
      det: 2,
      inverse: [
        [0.5, 0],
        [0, 1],
      ],
      note: 'x 方向拉伸 2 倍，面积扩大 2 倍，逆矩阵把 x 缩回一半。',
    },
    {
      label: '剪切',
      matrix: [
        [1, 1],
        [0, 1],
      ],
      det: 1,
      inverse: [
        [1, -1],
        [0, 1],
      ],
      note: '水平错切，面积保持不变，逆矩阵向相反方向错切。',
    },
    {
      label: '一般变换',
      matrix: [
        [2, 1],
        [1, 2],
      ],
      det: 3,
      inverse: [
        [0.67, -0.33],
        [-0.33, 0.67],
      ],
      note: '面积扩大 3 倍，逆矩阵可以还原原向量。',
    },
    {
      label: '不可逆',
      matrix: [
        [1, 2],
        [2, 4],
      ],
      det: 0,
      inverse: null,
      note: '两列共线，矩阵把平面压成一条直线，det = 0，不存在逆矩阵。',
    },
  ];
  const [selected, setSelected] = useState(0);
  const preset = presets[selected];
  const [a, b] = preset.matrix[0];
  const [c, d] = preset.matrix[1];
  const centerX = 150;
  const centerY = 132;
  const scale = 20;
  const col1x = centerX + a * scale;
  const col1y = centerY - c * scale;
  const col2x = centerX + b * scale;
  const col2y = centerY - d * scale;
  const sumX = centerX + (a + b) * scale;
  const sumY = centerY - (c + d) * scale;
  return (
    <article className="basics-card">
      <p>
        行列式（Determinant）是矩阵对应线性变换的面积缩放倍数，正负表示是否翻转方向。行列式不为 0 时矩阵可逆，逆矩阵 A⁻¹ 能把变换后的向量还原回原向量；行列式为 0 说明变换把空间压扁，信息丢失，无法求逆。
      </p>
      <code className="formula">
        det([[a, b], [c, d]]) = ad − bc · A⁻¹ = 1/det · [[d, −b], [−c, a]]
      </code>
      <div className="basics-actions">
        {presets.map((item, index) => (
          <button
            key={item.label}
            type="button"
            className={index === selected ? 'secondary active' : 'secondary'}
            onClick={() => setSelected(index)}
          >
            {item.label}（det={item.det}）
          </button>
        ))}
      </div>
      <div className="matrix-work">
        <span className="matrix-cell matrix-cell-active">{a}</span>
        <span className="matrix-cell">{b}</span>
        <span className="matrix-cell">{c}</span>
        <span className="matrix-cell matrix-cell-result">{d}</span>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 246" role="img" aria-label="单位正方形经过矩阵变换后的面积变化">
          <line x1={24} y1={centerY} x2={286} y2={centerY} stroke="var(--border)" />
          <line x1={centerX} y1={12} x2={centerX} y2={236} stroke="var(--border)" />
          <polygon
            points={`${centerX},${centerY} ${centerX + scale},${centerY} ${centerX + scale},${centerY - scale} ${centerX},${centerY - scale}`}
            fill="none"
            stroke="var(--muted)"
            strokeDasharray="4 3"
          />
          <polygon
            points={`${centerX},${centerY} ${col1x},${col1y} ${sumX},${sumY} ${col2x},${col2y}`}
            fill="var(--c2)"
            fillOpacity="0.24"
            stroke="var(--c2)"
            strokeWidth="2"
          />
          <text x={centerX + 4} y={centerY + 16} className="chart-tick">原始单位方格</text>
          <text x={centerX + 4} y={centerY + 32} className="chart-tick" fill="var(--c2)">
            变换后面积 = |det| = {Math.abs(preset.det)}
          </text>
        </svg>
      </figure>
      {preset.inverse ? (
        <div className="matrix-work">
          {preset.inverse.map((row, rowIndex) =>
            row.map((value, colIndex) => (
              <span key={`${rowIndex}-${colIndex}`} className="matrix-cell">
                {value}
              </span>
            )),
          )}
        </div>
      ) : (
        <span className="basics-complete-note">行列式为 0，逆矩阵不存在</span>
      )}
      <div className="basics-example">
        <strong>生活例子：变形与还原</strong>
        <p>
          把照片横向拉宽 2 倍，像素面积变成 2 倍（det=2）；再用逆变换横向压缩一半，就能恢复原图。若把照片压成一条线（det=0），就再也无法恢复原来的细节。
        </p>
      </div>
      <div className="basics-readout">
        <span>det(A) = {a}×{d} − {b}×{c} = {preset.det}</span>
        <span>{preset.det === 0 ? '不可逆（秩亏）' : '可逆，变换能反向还原'}</span>
        <span>{preset.note}</span>
      </div>
    </article>
  );
}

function NormCard() {
  const [x, setX] = useState(2);
  const [y, setY] = useState(-1.5);
  const [kind, setKind] = useState<'l1' | 'l2' | 'linf'>('l2');
  const l1 = Math.abs(x) + Math.abs(y);
  const l2 = Math.hypot(x, y);
  const linf = Math.max(Math.abs(x), Math.abs(y));
  const selectedNorm = kind === 'l1' ? l1 : kind === 'l2' ? l2 : linf;
  const centerX = 150;
  const centerY = 108;
  const scale = 34;
  const px = centerX + x * scale;
  const py = centerY - y * scale;
  return (
    <article className="basics-card">
      <p>
        范数（Norm）是向量长度的度量。L1 范数是各分量绝对值之和（产生稀疏），L2 范数是欧氏长度（平方和开根号），L∞ 范数取绝对值最大的分量。不同范数对应不同的“单位圆”形状。
      </p>
      <code className="formula">
        ‖x‖₁ = Σ|xᵢ| · ‖x‖₂ = √Σxᵢ² · ‖x‖∞ = max|xᵢ|
      </code>
      <div className="basics-actions">
        {(['l1', 'l2', 'linf'] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={item === kind ? 'secondary active' : 'secondary'}
            onClick={() => setKind(item)}
          >
            {item === 'l1' ? 'L1 范数' : item === 'l2' ? 'L2 范数' : 'L∞ 范数'}
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 216" role="img" aria-label="不同范数的单位球形状与向量">
          <line x1={20} y1={centerY} x2={286} y2={centerY} stroke="var(--muted)" />
          <line x1={centerX} y1={16} x2={centerX} y2={196} stroke="var(--muted)" />
          {kind === 'l1' && (
            <polygon
              points={`${centerX},${centerY - scale} ${centerX + scale},${centerY} ${centerX},${centerY + scale} ${centerX - scale},${centerY}`}
              fill="var(--c2)"
              fillOpacity="0.18"
              stroke="var(--c2)"
            />
          )}
          {kind === 'l2' && (
            <circle
              cx={centerX}
              cy={centerY}
              r={scale}
              fill="var(--c2)"
              fillOpacity="0.18"
              stroke="var(--c2)"
            />
          )}
          {kind === 'linf' && (
            <rect
              x={centerX - scale}
              y={centerY - scale}
              width={scale * 2}
              height={scale * 2}
              fill="var(--c2)"
              fillOpacity="0.18"
              stroke="var(--c2)"
            />
          )}
          <line x1={centerX} y1={centerY} x2={px} y2={py} stroke="var(--accent)" strokeWidth="2.6" />
          <circle cx={px} cy={py} r="4.5" fill="var(--accent)" />
          <text x={px + 8} y={py - 6} className="chart-tick">
            x = [{x.toFixed(1)}, {y.toFixed(1)}]
          </text>
          <text x={24} y={34} className="chart-tick">
            {kind === 'l1' ? '菱形单位球' : kind === 'l2' ? '圆形单位球' : '方形单位球'}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x = {x.toFixed(1)}</span>
          <input type="range" min="-3.5" max="3.5" step="0.1" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>y = {y.toFixed(1)}</span>
          <input type="range" min="-2.5" max="2.5" step="0.1" value={y} onChange={(event) => setY(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：城市路网距离</strong>
        <p>
          L1 像只能沿街道横竖走的路程，L2 像直线穿过广场的距离；L∞ 类似只能一次移动一个坐标时最费力的那段。
        </p>
      </div>
      <div className="basics-readout">
        <span>‖x‖₁ = {l1.toFixed(2)}</span>
        <span>‖x‖₂ = {l2.toFixed(2)}</span>
        <span>‖x‖∞ = {linf.toFixed(2)}</span>
        <span>
          当前选中的 {kind === 'l1' ? 'L1' : kind === 'l2' ? 'L2' : 'L∞'} 范数 = {selectedNorm.toFixed(2)}
        </span>
      </div>
    </article>
  );
}

function RankCard() {
  const presets = [
    {
      label: '两行不共线',
      rows: [
        [1, 2],
        [3, 1],
      ],
      rank: 2,
      determinant: -5,
      note: '两行不共线，张成整个二维平面，矩阵满秩且可逆。',
    },
    {
      label: '两行共线',
      rows: [
        [1, 2],
        [2, 4],
      ],
      rank: 1,
      determinant: 0,
      note: '第二行是第一行的 2 倍，只张成一条直线，秩为 1、行列式为 0，不可逆。',
    },
    {
      label: '含零行',
      rows: [
        [1, 2],
        [0, 0],
      ],
      rank: 1,
      determinant: 0,
      note: '零行不提供任何独立信息，秩仍为 1，矩阵不可逆。',
    },
  ];
  const [selected, setSelected] = useState(0);
  const preset = presets[selected];
  const centerX = 150;
  const centerY = 108;
  const scale = 22;
  const rowColor = ['var(--c1)', 'var(--c2)'];
  return (
    <article className="basics-card">
      <p>
        矩阵的秩（Rank）是线性无关的行向量或列向量的最大数量，表示矩阵包含多少维独立信息。秩等于矩阵行数时称为满秩，方阵才可逆；秩亏时方程没有唯一解，需要伪逆或正则化。
      </p>
      <code className="formula">rank(A) = 行空间维数 = 列空间维数 · 满秩方阵 ⇔ det(A) ≠ 0</code>
      <div className="basics-actions">
        {presets.map((item, index) => (
          <button
            key={item.label}
            type="button"
            className={index === selected ? 'secondary active' : 'secondary'}
            onClick={() => setSelected(index)}
          >
            {item.label}（秩 {item.rank}）
          </button>
        ))}
      </div>
      <div className="matrix-work">
        {preset.rows.map((row, rowIndex) =>
          row.map((value, colIndex) => (
            <span
              key={`${rowIndex}-${colIndex}`}
              className={rowIndex === 0 ? 'matrix-cell matrix-cell-active' : 'matrix-cell matrix-cell-result'}
            >
              {value}
            </span>
          )),
        )}
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 216" role="img" aria-label="矩阵行向量是否线性无关的几何示意">
          <line x1={20} y1={centerY} x2={286} y2={centerY} stroke="var(--muted)" />
          <line x1={centerX} y1={16} x2={centerX} y2={196} stroke="var(--muted)" />
          {preset.rows.map((row, rowIndex) => {
            const ex = centerX + row[0] * scale;
            const ey = centerY - row[1] * scale;
            return (
              <g key={rowIndex}>
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={ex}
                  y2={ey}
                  stroke={rowColor[rowIndex]}
                  strokeWidth="2.6"
                />
                <circle cx={ex} cy={ey} r="4" fill={rowColor[rowIndex]} />
                <text x={ex + 6} y={ey - 6} className="chart-tick" fill={rowColor[rowIndex]}>
                  r{rowIndex + 1}
                </text>
              </g>
            );
          })}
          <text x={24} y={34} className="chart-tick">
            {preset.rank === 2 ? '两条独立方向 → 秩 2' : '两条方向落在线性同一直线 → 秩 1'}
          </text>
        </svg>
      </figure>
      <div className="basics-example">
        <strong>生活例子：重复的信息</strong>
        <p>
          如果表格里“身高（厘米）”和“身高（米）”高度相关，它们提供的是重复信息；秩描述独立信息的数量，删掉冗余列不会损失信息。
        </p>
      </div>
      <div className="basics-readout">
        <span>rank(A) = {preset.rank}</span>
        <span>det(A) = {preset.determinant}</span>
        <span>{preset.rank === 2 ? '满秩，矩阵可逆' : '秩亏，矩阵不可逆'}</span>
        <span>{preset.note}</span>
      </div>
    </article>
  );
}













function KernelCard() {
  const [gamma, setGamma] = useState(0.6);
  const blue = [-0.4, 0.1, 0.5];
  const red = [-2.2, -1.8, 1.8, 2.3];
  const curve = Array.from({ length: 61 }, (_, index) => {
    const x = -2 + (index / 60) * 4;
    return `${(20 + ((x + 2) / 4) * 260).toFixed(1)},${(90 - Math.exp(-gamma * x * x) * 70).toFixed(1)}`;
  }).join(' ');
  return (
    <article className="basics-card">
      <p>
        线性模型只能画直线，但很多数据在一维里被两类点夹在中间、无法用一条直线分开。核技巧（Kernel Trick）把这些点映射到更高维的特征空间，在新空间里一个平面就能分开；RBF 核用距离的指数衰减来度量两点相似度，不需要真的算出高维坐标。
      </p>
      <code className="formula">
        K(x, z) = exp(-γ‖x - z‖²) · 核技巧：高维内积用低维核函数计算
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 150" role="img" aria-label="一维不可分数据映射到二维后可被直线分开">
          <rect x="6" y="8" width="138" height="116" rx="8" fill="var(--surface-2)" stroke="var(--border)" />
          <line x1="16" y1="70" x2="134" y2="70" stroke="var(--border)" />
          {blue.map((value, index) => (
            <circle key={`k-blue-${index}`} cx={75 + value * 24} cy="70" r="5" fill="var(--c1)" />
          ))}
          {red.map((value, index) => (
            <circle key={`k-red-${index}`} cx={75 + value * 24} cy="70" r="5" fill="var(--c2)" />
          ))}
          <text x="75" y="112" textAnchor="middle" className="chart-tick">
            一维：一条线分不开
          </text>
          <rect x="156" y="8" width="138" height="116" rx="8" fill="var(--surface-2)" stroke="var(--border)" />
          <line x1="166" y1="42" x2="284" y2="42" stroke="var(--accent)" strokeDasharray="4 4" />
          {blue.map((value, index) => (
            <circle key={`k2-blue-${index}`} cx={225 + value * 5} cy={96 - value * 6} r="5" fill="var(--c1)" />
          ))}
          {red.map((value, index) => (
            <circle key={`k2-red-${index}`} cx={225 + value * 5} cy={30 - Math.abs(value) * 3} r="5" fill="var(--c2)" />
          ))}
          <text x="225" y="112" textAnchor="middle" className="chart-tick">
            特征 (x, x²)：可线性分开
          </text>
        </svg>
      </figure>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 95" role="img" aria-label="RBF 核相似度曲线">
          <line x1="20" y1="90" x2="280" y2="90" stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--c1)" strokeWidth="2.4" />
          <text x="20" y="14" className="chart-tick">
            K(x, 0) = exp(-γx²)，γ = {gamma.toFixed(2)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>γ = {gamma.toFixed(2)}</span>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={gamma}
            onChange={(event) => setGamma(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：给数据加一个“高度”维度</strong>
        <p>
          一维线上红色点分居两端、蓝色点在中间，没法用一刀切分开；把每个点的高度设为 x² 后，蓝点落在低处、红点落在高处，横着切一刀就分开了。
        </p>
      </div>
      <div className="basics-readout">
        <span>γ 越大相似度衰减越快，模型只关注很近的点</span>
      </div>
    </article>
  );
}













function EmbeddingCard() {
  const [selected, setSelected] = useState(0);
  const words = ['猫', '狗', '鸟', '鱼'];
  const vectors: Array<[number, number]> = [
    [1.2, 0.8],
    [1.0, 0.6],
    [-0.8, 1.0],
    [-0.9, 0.7],
  ];
  const similarities = words.map((_, index) => {
    const [ax, ay] = vectors[selected];
    const [bx, by] = vectors[index];
    const magnitudeA = Math.hypot(ax, ay) || 1;
    const magnitudeB = Math.hypot(bx, by) || 1;
    return (ax * bx + ay * by) / (magnitudeA * magnitudeB);
  });
  const size = 220;
  const center = size / 2;
  const scale = 55;
  return (
    <article className="basics-card">
      <p>
        神经网络不能直接输入文字，必须先编码成数字。独热编码（One-Hot Encoding）用一个长度等于词表大小的稀疏向量表示词，不同词之间完全正交、看不出相似度；词嵌入（Embedding）则把每个词学成一个低维稠密向量，语义相近的词在空间中靠得更近。
      </p>
      <code className="formula">
        one-hot：只有一位为 1 · embedding：v ∈ Rᵈ，相似度用余弦/点积
      </code>
      <div className="matrix-work">
        <div>
          <span className="matrix-label">One-Hot（词表大小 4）</span>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(4, 34px)' }}>
            {words.map((_, index) => (
              <span
                key={`onehot-${index}`}
                className={
                  index === selected ? 'matrix-cell matrix-cell-result' : 'matrix-cell'
                }
              >
                {index === selected ? 1 : 0}
              </span>
            ))}
          </div>
        </div>
        <div>
          <span className="matrix-label">Embedding（2 维示意）</span>
          <div className="matrix-grid">
            {vectors[selected].map((value, index) => (
              <span className="matrix-cell" key={index}>
                {value.toFixed(1)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="词嵌入二维空间中的词向量位置">
          <line x1={16} y1={center} x2={size - 16} y2={center} stroke="var(--border)" />
          <line x1={center} y1={16} x2={center} y2={size - 16} stroke="var(--border)" />
          {vectors.map(([x, y], index) => (
            <g key={words[index]}>
              <line
                x1={center}
                y1={center}
                x2={center + x * scale}
                y2={center - y * scale}
                stroke={index === selected ? 'var(--accent)' : 'var(--c1)'}
                strokeWidth={index === selected ? 2.6 : 1.5}
              />
              <circle
                cx={center + x * scale}
                cy={center - y * scale}
                r="4"
                fill={index === selected ? 'var(--accent)' : 'var(--c1)'}
              />
              <text
                x={center + x * scale + 7}
                y={center - y * scale + 4}
                className="chart-tick"
              >
                {words[index]}
              </text>
            </g>
          ))}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>选择当前词</span>
          <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
            {words.map((word, index) => (
              <option key={word} value={index}>
                {word}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：给每个词一张“坐标名片”</strong>
        <p>
          独热编码像每个词拿着一张只有自己座位号的票，词与词之间完全没有相似度；词嵌入像地图上的坐标，“猫”“狗”挨得近，“鸟”“鱼”挨得近，模型可以直接计算距离与方向。
        </p>
      </div>
      <div className="basics-readout">
        {words.map((word, index) => (
          <span key={word}>
            与{word}余弦 {similarities[index].toFixed(2)}
          </span>
        ))}
      </div>
    </article>
  );
}

















function LeastSquaresCard() {
  const [slope, setSlope] = useState(0.8);
  const [intercept, setIntercept] = useState(0);
  const xs = [1, 2, 3, 4, 5];
  const ys = [1.8, 3.4, 4.6, 6.0, 7.5];
  const meanX = xs.reduce((sum, value) => sum + value, 0) / xs.length;
  const meanY = ys.reduce((sum, value) => sum + value, 0) / ys.length;
  const bestSlope =
    xs.reduce((sum, x, index) => sum + (x - meanX) * (ys[index] - meanY), 0) /
    xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0);
  const bestIntercept = meanY - bestSlope * meanX;
  const sse = (m: number, b: number): number =>
    xs.reduce((sum, x, index) => sum + (m * x + b - ys[index]) ** 2, 0);
  const currentSse = sse(slope, intercept);
  const bestSse = sse(bestSlope, bestIntercept);
  const width = 300;
  const height = 180;
  const plotLeft = 34;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const sx = (value: number): number =>
    plotLeft + (value / 6) * (plotRight - plotLeft);
  const sy = (value: number): number =>
    plotBottom - (value / 9) * (plotBottom - plotTop);
  return (
    <article className="basics-card">
      <p>
        当方程个数多于未知数、没有精确解时，最小二乘（Least Squares）找让残差平方和最小的参数。线性回归的解是正规方程 w = (XᵀX)⁻¹Xᵀy；矩阵的秩（Rank）决定 XᵀX 是否可逆，特征共线时它不可逆，就加上岭回归的 λI 变成稳定可逆。
      </p>
      <code className="formula">
        min ‖Xw - y‖² → w = (XᵀX)⁻¹Xᵀy · 秩不足时用 (XᵀX + λI)⁻¹Xᵀy
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="散点与最小二乘拟合直线及残差">
          <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotBottom} x2={plotLeft} y2={plotTop} stroke="var(--border)" />
          <line
            x1={sx(0.5)}
            y1={sy(slope * 0.5 + intercept)}
            x2={sx(5.5)}
            y2={sy(slope * 5.5 + intercept)}
            stroke="var(--accent)"
            strokeWidth="2.4"
          />
          {xs.map((x, index) => (
            <g key={index}>
              <line
                x1={sx(x)}
                y1={sy(ys[index])}
                x2={sx(x)}
                y2={sy(slope * x + intercept)}
                stroke="var(--c2)"
                strokeDasharray="3 3"
              />
              <circle cx={sx(x)} cy={sy(ys[index])} r="4.5" fill="var(--c1)" />
            </g>
          ))}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>斜率 w = {slope.toFixed(2)}</span>
          <input type="range" min="0" max="2" step="0.05" value={slope} onChange={(event) => setSlope(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>截距 b = {intercept.toFixed(1)}</span>
          <input type="range" min="-2" max="2" step="0.1" value={intercept} onChange={(event) => setIntercept(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-actions">
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setSlope(bestSlope);
            setIntercept(bestIntercept);
          }}
        >
          跳到最优解
        </button>
      </div>
      <div className="basics-example">
        <strong>生活例子：用直线预测房价</strong>
        <p>
          数据点不会刚好落在一条直线上，最小二乘选择让所有竖直误差平方和最小的直线；如果两个特征完全线性相关（秩不足），就存在无数条同样的最优线，必须加正则化或删掉冗余特征。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前 SSE = {currentSse.toFixed(2)}</span>
        <span>最优 SSE = {bestSse.toFixed(2)}</span>
        <span>最优 w = {bestSlope.toFixed(2)}, b = {bestIntercept.toFixed(2)}</span>
      </div>
    </article>
  );
}





function SvdCard() {
  const [rank, setRank] = useState(1);
  const root = 1 / Math.sqrt(2);
  const u1 = [root, root, 0, 0];
  const u2 = [0, 0, root, -root];
  const v1 = [0.5, 0.5, 0.5, 0.5];
  const v2 = [0.5, -0.5, 0.5, -0.5];
  const matrix = u1.map((value, row) =>
    v1.map((_, col) => value * v1[col] + 0.6 * u2[row] * v2[col]),
  );
  const approximation = u1.map((value, row) =>
    v1.map((_, col) => value * v1[col] + (rank >= 2 ? 0.6 * u2[row] * v2[col] : 0)),
  );
  const error = Math.sqrt(
    matrix.reduce(
      (sum, row, rowIndex) =>
        sum + row.reduce((inner, value, colIndex) => inner + (value - approximation[rowIndex][colIndex]) ** 2, 0),
      0,
    ),
  );
  const maxAbs = Math.max(1, ...matrix.flat().map((value) => Math.abs(value)));
  const drawMatrix = (source: number[][], offsetX: number, label: string) => (
    <g>
      <text x={offsetX} y="14" className="chart-tick">
        {label}
      </text>
      {source.map((row, rowIndex) =>
        row.map((value, colIndex) => (
          <rect
            key={`${label}-${rowIndex}-${colIndex}`}
            x={offsetX + colIndex * 30}
            y={22 + rowIndex * 30}
            width="28"
            height="28"
            rx="4"
            fill={value >= 0 ? 'var(--c1)' : 'var(--c2)'}
            fillOpacity={0.12 + (Math.abs(value) / maxAbs) * 0.75}
          />
        )),
      )}
    </g>
  );
  return (
    <article className="basics-card">
      <p>
        奇异值分解（Singular Value Decomposition, SVD）把任意矩阵写成 A = UΣVᵀ，每一项 σᵢuᵢvᵢᵀ 是按重要性排序的秩 1 外积。只保留最大的 r 项得到最佳低秩近似：压缩图片、推荐系统隐因子和 PCA 都依赖它。
      </p>
      <code className="formula">
        A = UΣVᵀ = Σᵢ σᵢ uᵢ vᵢᵀ · Aᵣ = 保留前 r 个最大的奇异值
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 165" role="img" aria-label="原矩阵与低秩近似矩阵热力图">
          {drawMatrix(matrix, 18, '原矩阵 A')}
          {drawMatrix(approximation, 168, `秩 ${rank} 近似 A${rank}`)}
          {[0, 1, 2, 3].map((value) => (
            <text key={`svd-row-${value}`} x={6} y={40 + value * 30} className="chart-tick">
              {value + 1}
            </text>
          ))}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>保留奇异值个数 r = {rank}</span>
          <input
            type="range"
            min="1"
            max="2"
            step="1"
            value={rank}
            onChange={(event) => setRank(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：压缩一张表格</strong>
        <p>
          如果一张评分表大部分信息只由“用户偏好”和“物品风格”两个方向决定，SVD 能找到这两个主方向；只存最大的两个奇异值就能重建大部分值，丢掉的两个小奇异值只带来一点误差。
        </p>
      </div>
      <div className="basics-readout">
        <span>奇异值 σ = [1.00, 0.60]</span>
        <span>重构误差 = {error.toFixed(3)}</span>
        <span>秩越低压缩率越高</span>
      </div>
    </article>
  );
}
























































































