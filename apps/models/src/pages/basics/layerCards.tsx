import { useState, type ComponentType } from 'react';

export const LAYER_COMPONENTS: Record<string, ComponentType> = {
  'linear-layer': LinearLayerCard,
  activation: ActivationCard,
  'decision-boundary': DecisionBoundaryCard,
  'normalization-layer': NormLayerCard,
  convolution: ConvolutionCard,
  pooling: PoolingCard,
  'sequence-state': SequenceStateCard,
};










type ActivationName = 'sigmoid' | 'tanh' | 'relu';

const activationValue = (name: ActivationName, value: number): number => {
  if (name === 'sigmoid') {
    return 1 / (1 + Math.exp(-value));
  }
  if (name === 'tanh') {
    return Math.tanh(value);
  }
  return Math.max(0, value);
};

function ActivationCard() {
  const [name, setName] = useState<ActivationName>('sigmoid');
  const [x, setX] = useState(1);
  const width = 280;
  const height = 210;
  const plotLeft = 36;
  const plotRight = width - 14;
  const plotTop = 14;
  const plotBottom = height - 28;
  const yMin = -1.2;
  const yMax = 1.2;
  const scaleX = (value: number): number =>
    plotLeft + ((value + 4) / 8) * (plotRight - plotLeft);
  const scaleY = (value: number): number =>
    plotBottom - ((value - yMin) / (yMax - yMin)) * (plotBottom - plotTop);
  const curve = Array.from({ length: 97 }, (_, index) => {
    const value = -4 + (index / 96) * 8;
    return `${scaleX(value).toFixed(1)},${scaleY(activationValue(name, value)).toFixed(1)}`;
  }).join(' ');
  const y = activationValue(name, x);
  const formulas: Record<ActivationName, string> = {
    sigmoid: 'σ(x) = 1 / (1 + e⁻ˣ)',
    tanh: 'tanh(x) = (eˣ - e⁻ˣ) / (eˣ + e⁻ˣ)',
    relu: 'ReLU(x) = max(0, x)',
  };
  return (
    <article className="basics-card">
      <p>
        如果每一层都只是矩阵乘法加偏置，叠多少层都等价于一个线性变换（Linear Transformation）。激活函数（Activation Function）在神经元之后引入非线性（Non-linearity），让网络能拟合弯曲的边界和复杂函数；Sigmoid 压到 0~1 适合概率，Tanh 压到 -1~1，ReLU 简单高效。
      </p>
      <div className="basics-example">
        <strong>生活例子：只能画直线的笔</strong>
        <p>
          只用矩阵乘法，就像一支只能画直线的笔，叠再多层也画不出弯曲线条；激活函数像可弯曲的关节，ReLU 更像一个开关：负数直接关成 0，正数原样通过。
        </p>
      </div>
      <code className="formula">{formulas[name]}</code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="激活函数曲线">
          <line x1={plotLeft} y1={scaleY(0)} x2={plotRight} y2={scaleY(0)} stroke="var(--border)" />
          <line x1={scaleX(0)} y1={plotTop} x2={scaleX(0)} y2={plotBottom} stroke="var(--border)" />
          <polyline points={curve} fill="none" stroke="var(--accent)" strokeWidth="2.6" />
          <line x1={scaleX(x)} y1={plotTop} x2={scaleX(x)} y2={plotBottom} stroke="var(--c2)" strokeDasharray="3 4" />
          <circle cx={scaleX(x)} cy={scaleY(y)} r="4" fill="var(--c2)" />
          <text x={plotLeft} y={height - 8} className="chart-tick">
            -4
          </text>
          <text x={plotRight} y={height - 8} textAnchor="end" className="chart-tick">
            4
          </text>
        </svg>
      </figure>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 160" role="img" aria-label="没有激活函数只能画直线，有激活函数能画曲线">
          <rect x="8" y="8" width="134" height="112" rx="8" fill="var(--surface-2)" stroke="var(--border)" />
          <line x1="20" y1="104" x2="130" y2="24" stroke="var(--accent)" strokeWidth="2" />
          {[[30, 35], [52, 48], [78, 32], [98, 58]].map(([cx, cy], index) => (
            <circle key={`linear-blue-${index}`} cx={cx} cy={cy} r="4" fill="var(--c1)" />
          ))}
          {[[42, 88], [72, 92], [104, 82], [118, 62]].map(([cx, cy], index) => (
            <circle key={`linear-pink-${index}`} cx={cx} cy={cy} r="4" fill="var(--c2)" />
          ))}
          <text x="75" y="138" textAnchor="middle" className="chart-tick">
            无激活：多层 = 一条直线
          </text>
          <rect x="158" y="8" width="134" height="112" rx="8" fill="var(--surface-2)" stroke="var(--border)" />
          <path d="M168 108 Q 220 20 282 100" fill="none" stroke="var(--accent)" strokeWidth="2" />
          {[[182, 38], [206, 30], [232, 42], [252, 36]].map(([cx, cy], index) => (
            <circle key={`curve-blue-${index}`} cx={cx} cy={cy} r="4" fill="var(--c1)" />
          ))}
          {[[180, 88], [204, 96], [236, 90], [264, 74]].map(([cx, cy], index) => (
            <circle key={`curve-pink-${index}`} cx={cx} cy={cy} r="4" fill="var(--c2)" />
          ))}
          <text x="225" y="138" textAnchor="middle" className="chart-tick">
            有激活：可以弯曲
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>函数</span>
          <select
            value={name}
            onChange={(event) => setName(event.target.value as ActivationName)}
          >
            <option value="sigmoid">Sigmoid</option>
            <option value="tanh">Tanh</option>
            <option value="relu">ReLU</option>
          </select>
        </label>
        <label className="basics-control">
          <span>x = {x.toFixed(1)}</span>
          <input
            type="range"
            min="-4"
            max="4"
            step="0.1"
            value={x}
            onChange={(event) => setX(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>f({x.toFixed(1)}) = {y.toFixed(3)}</span>
      </div>
    </article>
  );
}



















function ConvolutionCard() {
  const [positionRow, setPositionRow] = useState(1);
  const [positionCol, setPositionCol] = useState(1);
  const input = [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 0, 0],
  ];
  const kernel = [
    [1, 0, -1],
    [1, 0, -1],
    [1, 0, -1],
  ];
  const output = Array.from({ length: 3 }, (_, row) =>
    Array.from({ length: 3 }, (_, column) => {
      let sum = 0;
      for (let kernelRow = 0; kernelRow < 3; kernelRow += 1) {
        for (let kernelCol = 0; kernelCol < 3; kernelCol += 1) {
          sum += input[row + kernelRow][column + kernelCol] * kernel[kernelRow][kernelCol];
        }
      }
      return sum;
    }),
  );
  const selectedSum = output[positionRow][positionCol];
  return (
    <article className="basics-card">
      <p>
        卷积（Convolution）用同一个 3×3 卷积核（Kernel）在输入上滑动，每个位置把窗口内数字与核逐项相乘再求和，得到输出特征图（Feature Map）。卷积核参数在所有位置共享，因此能用很少参数捕捉边缘、纹理；池化（Pooling）再对局部区域取最大值或平均值，缩小尺寸并保留最显著特征。
      </p>
      <div className="basics-example">
        <strong>生活例子：找照片里的竖线</strong>
        <p>
          拿一个 3×3 的“小印章”（卷积核）在照片上逐格滑动，每次把覆盖的像素与印章数字相乘求和，就能得到一条边缘特征图。池化像缩小缩略图，每 2×2 块只留下最明显的那个数。
        </p>
      </div>
      <code className="formula">out[i,j] = Σₘ Σₙ input[i+m, j+n] · kernel[m,n]</code>
      <div className="conv-work">
        <div>
          <span className="matrix-label">输入 5×5</span>
          <div className="conv-grid conv-input">
            {input.flatMap((rowValues, rowIndex) =>
              rowValues.map((value, columnIndex) => {
                const active =
                  rowIndex >= positionRow &&
                  rowIndex < positionRow + 3 &&
                  columnIndex >= positionCol &&
                  columnIndex < positionCol + 3;
                return (
                  <span
                    key={`in-${rowIndex}-${columnIndex}`}
                    className={active ? 'conv-cell conv-cell-active' : 'conv-cell'}
                  >
                    {value}
                  </span>
                );
              }),
            )}
          </div>
        </div>
        <div>
          <span className="matrix-label">卷积核 3×3</span>
          <div className="conv-grid conv-kernel">
            {kernel.flatMap((rowValues, rowIndex) =>
              rowValues.map((value, columnIndex) => (
                <span key={`k-${rowIndex}-${columnIndex}`} className="conv-cell">
                  {value}
                </span>
              )),
            )}
          </div>
        </div>
        <div>
          <span className="matrix-label">输出 3×3</span>
          <div className="conv-grid conv-output">
            {output.flatMap((rowValues, rowIndex) =>
              rowValues.map((value, columnIndex) => (
                <span
                  key={`out-${rowIndex}-${columnIndex}`}
                  className={
                    rowIndex === positionRow && columnIndex === positionCol
                      ? 'conv-cell conv-cell-result'
                      : 'conv-cell'
                  }
                >
                  {value}
                </span>
              )),
            )}
          </div>
        </div>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>窗口行 = {positionRow}</span>
          <input
            type="range"
            min="0"
            max="2"
            step="1"
            value={positionRow}
            onChange={(event) => setPositionRow(Number(event.target.value))}
          />
        </label>
        <label className="basics-control">
          <span>窗口列 = {positionCol}</span>
          <input
            type="range"
            min="0"
            max="2"
            step="1"
            value={positionCol}
            onChange={(event) => setPositionCol(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>当前位置卷积结果 = {selectedSum}</span>
        <span>2×2 最大池化会把每 2×2 区域压缩成最大值</span>
      </div>
    </article>
  );
}

































































function NormLayerCard() {
  const [mode, setMode] = useState<'batch' | 'layer'>('batch');
  const matrix = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
  ];
  const rows = matrix.length;
  const cols = matrix[0].length;
  const normalized = matrix.map((row) => [...row]);
  if (mode === 'batch') {
    for (let col = 0; col < cols; col += 1) {
      const mean = matrix.reduce((sum, row) => sum + row[col], 0) / rows;
      const variance =
        matrix.reduce((sum, row) => sum + (row[col] - mean) ** 2, 0) / rows;
      const std = Math.sqrt(variance) || 1;
      for (let row = 0; row < rows; row += 1) {
        normalized[row][col] = (matrix[row][col] - mean) / std;
      }
    }
  } else {
    for (let row = 0; row < rows; row += 1) {
      const mean = matrix[row].reduce((sum, value) => sum + value, 0) / cols;
      const variance =
        matrix[row].reduce((sum, value) => sum + (value - mean) ** 2, 0) / cols;
      const std = Math.sqrt(variance) || 1;
      for (let col = 0; col < cols; col += 1) {
        normalized[row][col] = (matrix[row][col] - mean) / std;
      }
    }
  }
  const isHighlighted = (row: number, col: number): boolean =>
    mode === 'batch' ? col === 1 : row === 1;
  return (
    <article className="basics-card">
      <p>
        深层网络中间激活值会随训练漂移。归一化层（Normalization Layer）把中间结果重新变成均值 0、方差 1：Batch Norm 沿“样本维”对每个特征统计均值和方差；Layer Norm 沿“特征维”对每个样本统计，因此不依赖批大小，是 Transformer 的标配。
      </p>
      <code className="formula">
        Batch Norm：同一特征跨样本归一化 · Layer Norm：同一样本跨特征归一化
      </code>
      <div className="matrix-work">
        <div>
          <span className="matrix-label">输入（3 样本 × 4 特征）</span>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(4, 34px)' }}>
            {matrix.flatMap((row, rowIndex) =>
              row.map((value, colIndex) => (
                <span
                  key={`norm-in-${rowIndex}-${colIndex}`}
                  className={
                    isHighlighted(rowIndex, colIndex)
                      ? 'matrix-cell matrix-cell-active'
                      : 'matrix-cell'
                  }
                >
                  {value}
                </span>
              )),
            )}
          </div>
        </div>
        <span className="matrix-op">→</span>
        <div>
          <span className="matrix-label">归一化后（{mode === 'batch' ? '按列' : '按行'}）</span>
          <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(4, 44px)' }}>
            {normalized.flatMap((row, rowIndex) =>
              row.map((value, colIndex) => (
                <span
                  key={`norm-out-${rowIndex}-${colIndex}`}
                  className={
                    isHighlighted(rowIndex, colIndex)
                      ? 'matrix-cell matrix-cell-result'
                      : 'matrix-cell'
                  }
                >
                  {value.toFixed(1)}
                </span>
              )),
            )}
          </div>
        </div>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>归一化方式</span>
          <select value={mode} onChange={(event) => setMode(event.target.value as 'batch' | 'layer')}>
            <option value="batch">Batch Norm（按列跨样本）</option>
            <option value="layer">Layer Norm（按行跨特征）</option>
          </select>
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：不同科目的分数单位不同</strong>
        <p>
          Batch Norm 像把同一场考试里所有学生的分数标准化，看某人相对全班的位置；Layer Norm 像把某个学生自己所有科目的分数标准化，只看他偏科不偏科，不受全班人数影响。
        </p>
      </div>
      <div className="basics-readout">
        <span>{mode === 'batch' ? '高亮同一列：跨 3 个样本统计' : '高亮同一行：跨 4 个特征统计'}</span>
        <span>归一化后均值为 0，标准差约为 1</span>
      </div>
    </article>
  );
}

















function DecisionBoundaryCard() {
  const [kind, setKind] = useState<'linear' | 'nonlinear'>('linear');
  const bluePoints: Array<[number, number]> = [
    [-0.4, 0.2],
    [0.3, -0.3],
    [0.1, 0.5],
    [-0.3, -0.4],
  ];
  const redPoints: Array<[number, number]> = [
    [-1.5, 0.2],
    [1.4, 0.4],
    [0.2, 1.6],
    [-0.3, -1.5],
    [1.3, -1.2],
    [-1.4, -1.1],
  ];
  const size = 240;
  const center = size / 2;
  const scale = 42;
  const px = (value: number): number => center + value * scale;
  return (
    <article className="basics-card">
      <p>
        决策边界（Decision Boundary）是模型把特征空间划分成不同预测类别的分界线或曲面。逻辑回归只能画直线，遇到“中心一类、外围另一类”的数据必然分不开；加入非线性激活函数后，网络可以围出弯曲的封闭边界。
      </p>
      <code className="formula">
        线性模型：wᵀx + b = 0 · 非线性模型：可以形成曲线或闭合区域
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="线性直线边界与非线性圆形决策边界">
          <line x1={px(-2)} y1={center} x2={px(2)} y2={center} stroke="var(--border)" />
          <line x1={center} y1={px(-2)} x2={center} y2={px(2)} stroke="var(--border)" />
          {kind === 'linear' ? (
            <line x1={px(-2)} y1={px(1.8)} x2={px(2)} y2={px(-1.8)} stroke="var(--accent)" strokeWidth="2.2" />
          ) : (
            <circle cx={center} cy={center} r={scale * 1.0} fill="var(--accent)" fillOpacity="0.08" stroke="var(--accent)" strokeWidth="2.2" />
          )}
          {bluePoints.map(([x, y], index) => (
            <circle key={`db-blue-${index}`} cx={px(x)} cy={px(-y)} r="5" fill="var(--c1)" />
          ))}
          {redPoints.map(([x, y], index) => (
            <circle key={`db-red-${index}`} cx={px(x)} cy={px(-y)} r="5" fill="var(--c2)" />
          ))}
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>模型能力</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as 'linear' | 'nonlinear')}>
            <option value="linear">线性模型（直线边界）</option>
            <option value="nonlinear">非线性模型（曲线边界）</option>
          </select>
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：用一根直尺分内外</strong>
        <p>
          用一根直尺只能把纸上分成两边，无法把画在中心的蓝点圈起来、同时把外围红点挡在外面；用圆规画一个圈就行。激活函数与多层结构就是给模型配上“圆规”。
        </p>
      </div>
      <div className="basics-readout">
        <span>{kind === 'linear' ? '直线边界会误分部分红蓝点' : '圆形边界把蓝点围在内部'}</span>
      </div>
    </article>
  );
}





function PoolingCard() {
  const input = [
    [1, 3, 2, 4],
    [5, 6, 1, 2],
    [7, 1, 8, 3],
    [2, 4, 1, 9],
  ];
  const [mode, setMode] = useState<'max' | 'avg'>('max');
  const [selected, setSelected] = useState({ row: 0, col: 0 });
  const output = [0, 1].map((row) =>
    [0, 1].map((col) => {
      const window = [
        input[row * 2][col * 2],
        input[row * 2][col * 2 + 1],
        input[row * 2 + 1][col * 2],
        input[row * 2 + 1][col * 2 + 1],
      ];
      if (mode === 'max') {
        return Math.max(...window);
      }
      return window.reduce((sum, value) => sum + value, 0) / window.length;
    }),
  );
  return (
    <article className="basics-card">
      <p>
        池化（Pooling）对特征图做局部汇总：用 2×2 窗口取最大值（Max Pooling）或平均值（Average Pooling），步长为 2 时把长和宽各缩小一半。它没有可训练参数，主要作用是降低计算量、扩大感受野，并保留最显著特征。
      </p>
      <code className="formula">输出尺寸 = ⌊(H - K) / S⌋ + 1 · 4×4 经 2×2 步长 2 池化 → 2×2</code>
      <div className="basics-actions">
        <button
          type="button"
          className={mode === 'max' ? 'secondary active' : 'secondary'}
          onClick={() => setMode('max')}
        >
          最大池化 Max
        </button>
        <button
          type="button"
          className={mode === 'avg' ? 'secondary active' : 'secondary'}
          onClick={() => setMode('avg')}
        >
          平均池化 Avg
        </button>
      </div>
      <div className="pooling-board">
        <div className="pooling-grid">
          {input.map((rowValues, row) =>
            rowValues.map((value, col) => {
              const inWindow =
                Math.floor(row / 2) === selected.row && Math.floor(col / 2) === selected.col;
              return (
                <button
                  key={`${row}-${col}`}
                  type="button"
                  className={inWindow ? 'pooling-cell pooling-cell-window' : 'pooling-cell'}
                  onClick={() => setSelected({ row: Math.floor(row / 2), col: Math.floor(col / 2) })}
                >
                  {value}
                </button>
              );
            }),
          )}
        </div>
        <span className="pooling-arrow">→ 2×2 池化 →</span>
        <div className="pooling-grid pooling-grid-output">
          {output.map((rowValues, row) =>
            rowValues.map((value, col) => (
              <button
                key={`${row}-${col}`}
                type="button"
                className={
                  row === selected.row && col === selected.col
                    ? 'pooling-cell pooling-cell-selected'
                    : 'pooling-cell'
                }
                onClick={() => setSelected({ row, col })}
              >
                {Number.isInteger(value) ? value : value.toFixed(1)}
              </button>
            )),
          )}
        </div>
      </div>
      <div className="basics-example">
        <strong>生活例子：把照片缩略图</strong>
        <p>
          一张照片缩小一半时，不需要保留每个像素细节，只需在每 2×2 区块里挑出最亮的像素（最大池化）或取平均，图像轮廓仍然清楚。
        </p>
      </div>
      <div className="basics-readout">
        <span>
          当前窗口：第 {selected.row + 1} 行第 {selected.col + 1} 列（4 个输入值）
        </span>
        <span>
          {mode === 'max' ? '最大值' : '平均值'} ={' '}
          {typeof output[selected.row][selected.col] === 'number'
            ? output[selected.row][selected.col].toFixed(1)
            : ''}
        </span>
        <span>池化没有可训练参数</span>
      </div>
    </article>
  );
}











































function SequenceStateCard() {
  const tokens = ['我', '爱', '学习', '模型'];
  const [step, setStep] = useState(0);
  const hidden = [0.1, 0, 0];
  for (let index = 0; index < step; index += 1) {
    const seed = Array.from(tokens[index]).reduce(
      (sum, char) => sum + (char.codePointAt(0) ?? 0),
      0,
    );
    const previous = [...hidden];
    hidden[0] = Math.tanh(previous[0] * 0.6 + Math.sin(seed * 0.13 + index) * 0.8);
    hidden[1] = Math.tanh(previous[1] * 0.6 + Math.cos(seed * 0.17 + index) * 0.8);
    hidden[2] = Math.tanh(previous[2] * 0.6 + Math.sin(seed * 0.23 - index) * 0.8);
  }
  return (
    <article className="basics-card">
      <p>
        序列（Sequence）是有先后顺序的数据，比如一句话、一段语音或股票价格。循环网络（RNN）按时间步逐个读入 Token，每读一个就用公式 hₜ = tanh(Wₕhₜ₋₁ + Wₓxₜ) 更新隐藏状态，把读过的历史压缩成一个向量继续传给下一步。
      </p>
      <code className="formula">
        hₜ = tanh(Wₕ · hₜ₋₁ + Wₓ · xₜ) · yₜ = f(hₜ)
      </code>
      <div className="token-pipeline" aria-hidden="true">
        <span>Token 序列</span>
        <i>→</i>
        <span>逐步读入</span>
        <i>→</i>
        <span>更新隐藏状态 h</span>
        <i>→</i>
        <span>输出当前结果</span>
      </div>
      <div className="token-board">
        {tokens.map((token, index) => (
          <div
            key={token}
            className={
              index < step ? 'token-chip token-chip-processed' : 'token-chip'
            }
          >
            <strong>{token}</strong>
            <span>{index < step ? '已读' : index === step ? '下一个' : '未读'}</span>
          </div>
        ))}
      </div>
      <div className="basics-actions">
        <button
          type="button"
          className="secondary"
          onClick={() => setStep((value) => Math.min(tokens.length, value + 1))}
        >
          读入下一个 Token
        </button>
        <button type="button" className="secondary" onClick={() => setStep(0)}>
          重置状态
        </button>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 138" role="img" aria-label="隐藏状态随序列读入更新">
          <rect x="16" y="42" width="76" height="48" rx="10" fill="var(--surface-2)" stroke="var(--border)" />
          <text x="54" y="62" textAnchor="middle" className="chart-tick">
            RNN Cell
          </text>
          <text x="54" y="80" textAnchor="middle" className="chart-tick">
            tanh(W 组合)
          </text>
          <line x1="92" y1="66" x2="128" y2="66" stroke="var(--accent)" strokeWidth="2" />
          <text x="110" y="56" textAnchor="middle" className="chart-tick">hₜ</text>
          {hidden.map((value, index) => (
            <g key={index}>
              <rect
                x={132 + index * 52}
                y="40"
                width="42"
                height="52"
                rx="8"
                fill="var(--surface-2)"
                stroke="var(--accent)"
              />
              <text x={153 + index * 52} y="58" textAnchor="middle" className="chart-tick">
                h{index + 1}
              </text>
              <text x={153 + index * 52} y="76" textAnchor="middle" className="chart-tick">
                {value.toFixed(2)}
              </text>
            </g>
          ))}
          <text x="150" y="122" textAnchor="middle" className="chart-tick">
            已读 {step} / {tokens.length} 个 Token，历史信息压缩进 3 维隐藏状态
          </text>
        </svg>
      </figure>
      <div className="basics-example">
        <strong>生活例子：边听故事边记笔记</strong>
        <p>
          你听侦探故事时不会记住每个字，而是不断更新脑中的“人物关系摘要” → 每听一句就更新摘要，这就是隐藏状态；读完最后一句时的摘要决定了你如何理解结局。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前时间步 t = {step}</span>
        <span>
          {step > 0 ? `刚读入 Token：${tokens[step - 1]}` : '尚未读入 Token'}
        </span>
        <span>
          隐藏状态 h = [{hidden.map((value) => value.toFixed(2)).join(', ')}]
        </span>
        <span>普通 RNN 长序列易梯度消失，长记忆用 LSTM/GRU 或注意力</span>
      </div>
    </article>
  );
}



function LinearLayerCard() {
  const [x1, setX1] = useState(2);
  const [x2, setX2] = useState(1);
  const weights = [
    [1.5, -0.5],
    [0.5, 1],
  ];
  const biases = [0.2, -0.3];
  const y1 = weights[0][0] * x1 + weights[0][1] * x2 + biases[0];
  const y2 = weights[1][0] * x1 + weights[1][1] * x2 + biases[1];
  const inputNodes = [
    { x: 58, y: 64, label: 'x₁', value: x1 },
    { x: 58, y: 126, label: 'x₂', value: x2 },
  ];
  const outputNodes = [
    { x: 226, y: 78, label: 'y₁', value: y1 },
    { x: 226, y: 114, label: 'y₂', value: y2 },
  ];
  return (
    <article className="basics-card">
      <p>
        线性层（Linear Layer / Fully Connected Layer）是最基本的神经网络层：每个输出神经元都对全部输入做加权求和，再加上一个可学习的偏置。写成矩阵形式就是 y = Wx + b，其中权重矩阵 W 的形状是“输出维度 × 输入维度”。
      </p>
      <code className="formula">
        y = Wx + b · W 形状 (out, in) · b 长度 out
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 196" role="img" aria-label="两个输入经权重连线计算两个输出">
          {inputNodes.map((input) =>
            outputNodes.map((output, outIndex) => {
              const weight = weights[outIndex][inputNodes.indexOf(input)];
              return (
                <line
                  key={`${input.label}-${output.label}`}
                  x1={input.x + 18}
                  y1={input.y}
                  x2={output.x - 18}
                  y2={output.y}
                  stroke={outIndex === 0 ? 'var(--c1)' : 'var(--c2)'}
                  strokeOpacity={0.25 + Math.min(0.7, Math.abs(weight) * 0.35)}
                  strokeWidth={1 + Math.abs(weight) * 1.3}
                />
              );
            }),
          )}
          {inputNodes.map((node) => (
            <g key={node.label}>
              <circle cx={node.x} cy={node.y} r="18" fill="var(--surface-2)" stroke="var(--muted)" />
              <text x={node.x} y={node.y - 2} textAnchor="middle" className="chart-tick">
                {node.label}
              </text>
              <text x={node.x} y={node.y + 11} textAnchor="middle" className="chart-tick">
                {node.value.toFixed(1)}
              </text>
            </g>
          ))}
          {outputNodes.map((node, index) => (
            <g key={node.label}>
              <circle
                cx={node.x}
                cy={node.y}
                r="20"
                fill="var(--surface-2)"
                stroke={index === 0 ? 'var(--c1)' : 'var(--c2)'}
                strokeWidth="2"
              />
              <text x={node.x} y={node.y - 2} textAnchor="middle" className="chart-tick">
                {node.label}
              </text>
              <text x={node.x} y={node.y + 11} textAnchor="middle" className="chart-tick">
                {node.value.toFixed(1)}
              </text>
            </g>
          ))}
          <text x={140} y={28} textAnchor="middle" className="chart-tick">W 权重 + b 偏置</text>
        </svg>
      </figure>
      <div className="matrix-work">
        {weights.map((row, rowIndex) =>
          row.map((value, colIndex) => (
            <span
              key={`${rowIndex}-${colIndex}`}
              className={rowIndex === 0 ? 'matrix-cell matrix-cell-active' : 'matrix-cell matrix-cell-result'}
            >
              {value.toFixed(1)}
            </span>
          )),
        )}
        <span className="matrix-cell">{biases[0].toFixed(1)}</span>
        <span className="matrix-cell">{biases[1].toFixed(1)}</span>
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>x₁ = {x1.toFixed(1)}</span>
          <input type="range" min="0" max="3" step="0.1" value={x1} onChange={(event) => setX1(Number(event.target.value))} />
        </label>
        <label className="basics-control">
          <span>x₂ = {x2.toFixed(1)}</span>
          <input type="range" min="0" max="3" step="0.1" value={x2} onChange={(event) => setX2(Number(event.target.value))} />
        </label>
      </div>
      <div className="basics-example">
        <strong>生活例子：综合评分</strong>
        <p>
          总评 = 平时成绩 × 0.3 + 期末成绩 × 0.7 + 基础分：每个输入乘一个权重再相加，最后加偏置，就是一个线性层。
        </p>
      </div>
      <div className="basics-readout">
        <span>
          输入 x = [{x1.toFixed(1)}, {x2.toFixed(1)}]
        </span>
        <span>
          y₁ = 1.5x₁ − 0.5x₂ + 0.2 = {y1.toFixed(2)}
        </span>
        <span>
          y₂ = 0.5x₁ + 1.0x₂ − 0.3 = {y2.toFixed(2)}
        </span>
        <span>线性层没有非线性；后面需要接激活函数</span>
      </div>
    </article>
  );
}




























