import { useState, type ComponentType } from 'react';
import { TransformerBlockCard } from './transformerBlockCard';

export const TRANSFORMER_COMPONENTS: Record<string, ComponentType> = {
  positional: PositionalCard,
  qkv: QkvCard,
  'attention-mask': AttentionMaskCard,
  attention: AttentionCard,
  'multi-head': MultiHeadCard,
  'feed-forward': FeedForwardCard,
  residual: ResidualCard,
  'transformer-block': TransformerBlockCard,
  'sentence-vector': SentenceVectorCard,
  'encoder-decoder': EncoderDecoderCard,
  autoregressive: AutoregressiveCard,
};













































































function SentenceVectorCard() {
  const tokens = [
    { token: '模', vector: [0.2, 0.8, 0.4, 0.1] },
    { token: '型', vector: [0.6, 0.3, 0.9, 0.2] },
    { token: '学', vector: [0.1, 0.5, 0.7, 0.8] },
    { token: '习', vector: [0.9, 0.2, 0.3, 0.6] },
  ];
  type PoolingMethod = 'mean' | 'max' | 'last' | 'cls' | 'concat';
  const methods: Array<{ id: PoolingMethod; label: string }> = [
    { id: 'mean', label: '平均池化 Mean' },
    { id: 'max', label: '最大池化 Max' },
    { id: 'last', label: '最后 Token Last' },
    { id: 'cls', label: '首 Token [CLS]' },
    { id: 'concat', label: '拼接 Flatten' },
  ];
  const [method, setMethod] = useState<PoolingMethod>('mean');
  const columnMax = [0, 1, 2, 3].map((dimension) =>
    Math.max(...tokens.map((item) => item.vector[dimension])),
  );
  const averaged = [0, 1, 2, 3].map(
    (dimension) =>
      tokens.reduce((sum, item) => sum + item.vector[dimension], 0) / tokens.length,
  );
  const result =
    method === 'mean'
      ? averaged
      : method === 'max'
        ? columnMax
        : method === 'last'
          ? tokens[tokens.length - 1].vector
          : method === 'cls'
            ? tokens[0].vector
            : tokens.flatMap((item) => item.vector);
  const methodLabel = methods.find((item) => item.id === method)?.label ?? '';
  const cellActive = (row: number, column: number) => {
    if (method === 'last') {
      return row === tokens.length - 1;
    }
    if (method === 'cls') {
      return row === 0;
    }
    if (method === 'max') {
      return tokens[row].vector[column] === columnMax[column];
    }
    return method === 'concat' || method === 'mean';
  };
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：四位评委打分</strong>
        <p>
          四位评委分别给四个维度打分排成 4×4 表格：平均池化像取每位评委打分的平均（保留 4 个维度）；最大池化像记录每个维度的最高分；最后 Token 像只听最后一位评委总结；拼接则是把所有评分表原样排成 16 列，句子一长维度就跟着变长。
        </p>
      </div>
      <p>
        分词并经过嵌入/Transformer 后，一句话得到的是一张“Token 数 × 向量维度”的矩阵。要让整句话变成固定维度的一个向量，常见做法是池化：平均池化对每一维求均值、最大池化每维取最大值、最后 Token 或 [CLS] 取指定位置、拼接 Flatten 把所有 Token 首尾相连。标准 Transformer 通常使用池化，而不是直接拼接。
      </p>
      <code className="formula">
        矩阵 n×d → Mean/Max → 1×d · Last/[CLS] → 1×d · Concat → 1×(n·d)
      </code>
      <div className="basics-actions">
        {methods.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === method ? 'secondary active' : 'secondary'}
            onClick={() => setMethod(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <div className="sv-pipeline">
          <div className="sv-matrix">
            {tokens.map((item, row) => (
              <div className="sv-row" key={item.token}>
                <span className="sv-token">{item.token}</span>
                {item.vector.map((value, column) => (
                  <span
                    key={column}
                    className={
                      cellActive(row, column) ? 'sv-cell sv-cell-active' : 'sv-cell'
                    }
                  >
                    {value.toFixed(1)}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <span className="sv-arrow">→ {methodLabel} →</span>
          <div className="sv-output">
            <span className="brief-label">句向量 · {result.length} 维</span>
            <div
              className={
                method === 'concat' ? 'sv-result-grid sv-result-concat' : 'sv-result-grid'
              }
            >
              {result.map((value, index) => (
                <span key={index} className="sv-result-cell">
                  {value.toFixed(2)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </figure>
      <div className="basics-readout">
        <span>输入矩阵：{tokens.length} 个 Token × 4 维</span>
        <span>当前方法：{methodLabel}</span>
        <span>
          输出句向量：{method === 'concat' ? `${result.length} 维（4×4 拼接，长度随 Token 数变化）` : `${result.length} 维（固定维度）`}
        </span>
        <span>真实模型池化的是 Transformer 多层后的上下文向量，并可再做 L2 归一化</span>
      </div>
    </article>
  );
}

function AttentionCard() {
  const [scores, setScores] = useState([2, 1, 0, -1]);
  const tokens = ['猫', '狗', '鸟', '鱼'];
  const values: Array<[number, number]> = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  const max = Math.max(...scores);
  const exps = scores.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  const weights = exps.map((value) => value / total);
  const mixedX = weights.reduce((sum, weight, index) => sum + weight * values[index][0], 0);
  const mixedY = weights.reduce((sum, weight, index) => sum + weight * values[index][1], 0);
  const size = 220;
  const center = size / 2;
  const scale = 55;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：听一句话时抓关键词</strong>
        <p>
          “今天北京下暴雨，带伞出门”里，“暴雨”“伞”对理解句意最重要，注意力会给它们更高权重；最终表示是各词含义按权重的混合，而不是只看最后一个词。
        </p>
      </div>
      <p>
        注意力（Attention）先给每个候选词打一个相关性分数，经过 Softmax 变成权重，再对所有值向量（Value）做加权求和。权重高的词对当前输出贡献大，就像听人说话时把注意力集中在关键词上。
      </p>
      <code className="formula">
        wᵢ = softmax(q·kᵢ / √d) · output = Σᵢ wᵢ · vᵢ
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="注意力权重对值向量的加权求和">
          <line x1={20} y1={center} x2={size - 20} y2={center} stroke="var(--border)" />
          <line x1={center} y1={16} x2={center} y2={size - 16} stroke="var(--border)" />
          {values.map(([vx, vy], index) => (
            <g key={`value-${index}`}>
              <line
                x1={center}
                y1={center}
                x2={center + vx * scale}
                y2={center - vy * scale}
                stroke="var(--muted)"
                strokeWidth="1.3"
                strokeDasharray="3 3"
              />
              <circle
                cx={center + vx * scale}
                cy={center - vy * scale}
                r="4"
                fill="var(--c1)"
                opacity={0.25 + weights[index] * 0.75}
              />
              <text
                x={center + vx * scale + 6}
                y={center - vy * scale}
                className="chart-tick"
              >
                {tokens[index]}
              </text>
            </g>
          ))}
          <line
            x1={center}
            y1={center}
            x2={center + mixedX * scale}
            y2={center - mixedY * scale}
            stroke="var(--accent)"
            strokeWidth="2.8"
          />
          <circle
            cx={center + mixedX * scale}
            cy={center - mixedY * scale}
            r="5"
            fill="var(--accent)"
          />
        </svg>
      </figure>
      <div className="softmax-bars">
        {weights.map((weight, index) => (
          <div className="softmax-row" key={tokens[index]}>
            <span>{tokens[index]}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${Math.max(2, weight * 100)}%` }}
              />
            </div>
            <span className="softmax-value">{(weight * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <div className="basics-controls">
        {scores.map((value, index) => (
          <label className="basics-control" key={tokens[index]}>
            <span>{tokens[index]} 分数 = {value.toFixed(1)}</span>
            <input
              type="range"
              min="-3"
              max="4"
              step="0.5"
              value={value}
              onChange={(event) => {
                const next = [...scores];
                next[index] = Number(event.target.value);
                setScores(next);
              }}
            />
          </label>
        ))}
      </div>
      <div className="basics-readout">
        <span>混合输出 = [{mixedX.toFixed(2)}, {mixedY.toFixed(2)}]</span>
        <span>权重之和 = 1.00</span>
      </div>
    </article>
  );
}





















function PositionalCard() {
  const [position, setPosition] = useState(3);
  const positions = 8;
  const dimensions = 8;
  const encodings = Array.from({ length: positions }, (_, pos) =>
    Array.from({ length: dimensions }, (_, dim) => {
      const exponent = (2 * Math.floor(dim / 2)) / dimensions;
      const denominator = 10000 ** exponent;
      return dim % 2 === 0
        ? Math.sin(pos / denominator)
        : Math.cos(pos / denominator);
    }),
  );
  const cellSize = 22;
  const size = 250;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：排队时记住自己的位置</strong>
        <p>
          如果所有人只报“职业”不报座位号，教练分不清队列顺序；位置编码像给每个人别上不同频率闪烁的灯牌，不同位置波形不同，模型就能区分第 1 个词和第 5 个词。
        </p>
      </div>
      <p>
        自注意力（Self-Attention）本身不关心顺序：把词序打乱，输出集合不变。位置编码（Positional Encoding）给每个位置生成一组不同的向量，与词嵌入相加，让模型知道“谁在前谁在后”。常用正弦/余弦函数产生固定编码，也可以使用可学习的向量表。
      </p>
      <code className="formula">
        PE(pos, 2i) = sin(pos / 10000^(2i/d)) · PE(pos, 2i+1) = cos(pos / 10000^(2i/d))
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${size - 20}`} role="img" aria-label="位置编码矩阵热力图">
          {encodings.map((row, rowIndex) =>
            row.map((value, colIndex) => (
              <rect
                key={`pe-${rowIndex}-${colIndex}`}
                x={42 + colIndex * cellSize}
                y={22 + rowIndex * cellSize}
                width={cellSize - 2}
                height={cellSize - 2}
                rx="3"
                fill={value >= 0 ? 'var(--c1)' : 'var(--c2)'}
                fillOpacity={0.15 + Math.abs(value) * 0.75}
                stroke={rowIndex === position ? 'var(--accent)' : 'none'}
                strokeWidth="1.5"
              />
            )),
          )}
          {Array.from({ length: positions }, (_, index) => (
            <text
              key={index}
              x="34"
              y={22 + index * cellSize + 15}
              textAnchor="end"
              className="chart-tick"
            >
              {index}
            </text>
          ))}
          <text x={42} y="14" className="chart-tick">
            维度 0 → 7
          </text>
          <text x={52} y={size - 26} className="chart-tick">
            蓝色为正、粉色为负，每一行是一个位置的编码向量
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>查看位置 token = {position}</span>
          <input
            type="range"
            min="0"
            max={positions - 1}
            step="1"
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        {encodings[position].slice(0, 4).map((value, index) => (
          <span key={index}>
            dim {index}: {value.toFixed(3)}
          </span>
        ))}
      </div>
    </article>
  );
}

function ResidualCard() {
  const [slope, setSlope] = useState(0.1);
  const [depth, setDepth] = useState(10);
  const plain = Math.abs(slope) ** depth;
  const residual = Math.abs(1 + slope) ** depth;
  const size = 320;
  const height = 170;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：楼梯 vs 直达电梯</strong>
        <p>
          没有残差的深层网络像只能走楼梯，每层都可能削弱信号；残差连接像每层都配一部直达电梯，原始信号和梯度可以绕过多层直接到达，同时仍能选择走楼梯学习新特征。
        </p>
      </div>
      <p>
        在很深的网络里，普通堆叠的每一层都要重新传递信息，梯度容易衰减或爆炸。残差连接（Residual Connection / Skip Connection）把模块输出 F(x) 与原始输入 x 相加：y = x + F(x)。这样前向信息有一条直达通道，反向梯度也多了恒等项 1，优化深层网络容易得多。
      </p>
      <code className="formula">
        y = x + F(x) · ∂L/∂x = ∂L/∂y · (1 + ∂F/∂x)
      </code>
      <figure className="basics-figure">
        <svg viewBox={`0 0 ${size} ${height}`} role="img" aria-label="残差连接：输入直通路径与模块输出相加">
          <circle cx="34" cy="80" r="14" fill="var(--surface-2)" stroke="var(--c1)" />
          <text x="34" y="85" textAnchor="middle" className="chart-tick">
            x
          </text>
          <line x1="48" y1="80" x2="92" y2="80" stroke="var(--c1)" strokeWidth="2" />
          <rect x="92" y="56" width="72" height="48" rx="8" fill="var(--surface-2)" stroke="var(--c1)" />
          <text x="128" y="85" textAnchor="middle" className="chart-tick">
            F(x)
          </text>
          <line x1="164" y1="80" x2="216" y2="80" stroke="var(--c1)" strokeWidth="2" />
          <circle cx="230" cy="80" r="14" fill="var(--surface-2)" stroke="var(--accent)" />
          <text x="230" y="85" textAnchor="middle" className="chart-tick">
            +
          </text>
          <line x1="244" y1="80" x2="292" y2="80" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="300" cy="80" r="10" fill="var(--accent)" />
          <text x="300" y="108" textAnchor="middle" className="chart-tick">
            y
          </text>
          <path d="M34 94 C34 138 196 138 230 94" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="5 4" />
          <text x="150" y="138" textAnchor="middle" className="chart-tick">
            恒等捷径 Identity Path
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>F 的局部导数 = {slope.toFixed(2)}</span>
          <input
            type="range"
            min="-0.4"
            max="0.4"
            step="0.05"
            value={slope}
            onChange={(event) => setSlope(Number(event.target.value))}
          />
        </label>
        <label className="basics-control">
          <span>层数 = {depth}</span>
          <input
            type="range"
            min="2"
            max="16"
            step="1"
            value={depth}
            onChange={(event) => setDepth(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>普通堆叠梯度倍率 ≈ {plain.toExponential(2)}</span>
        <span>残差连接梯度倍率 ≈ {residual.toExponential(2)}</span>
      </div>
    </article>
  );
}





function AutoregressiveCard() {
  const [temperature, setTemperature] = useState(0.8);
  const tokens = ['我', '爱', '学', '习'];
  const candidates = ['数学', '编程', '睡觉', '跑步'];
  const logits = [2.5, 1.5, 0.5, -0.2];
  const scaled = logits.map((value) => value / temperature);
  const max = Math.max(...scaled);
  const exps = scaled.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  const probabilities = exps.map((value) => value / total);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：输入法续写</strong>
        <p>
          打完“我今天”后，输入法会根据前文逐个预测下一个词，再把猜出的词接回前文继续猜。
        </p>
      </div>
      <p>
        自回归（Autoregressive）模型把一句话的概率拆成“每个位置在已知前文时预测下一个词”的乘积。训练时用真实前文预测下一个词（教师强制），生成时把刚预测出的词接回输入，循环得到整段文本；Transformer 用因果掩码保证每个位置只能看到自己左侧的词。
      </p>
      <code className="formula">
        P(x₁, ..., xₙ) = ∏ₜ P(xₜ | x₁, ..., xₜ₋₁)
      </code>
      <div className="matrix-work">
        <div className="flow-chain">
          {tokens.map((token, index) => (
            <span className="flow-node" key={token}>
              <span>位置 {index + 1}</span>
              <strong>{token}</strong>
              <small>只能看左侧</small>
            </span>
          ))}
          <span className="flow-node">
            <span>预测下一个词</span>
            <strong>?</strong>
            <small>Softmax 概率</small>
          </span>
        </div>
      </div>
      <div className="softmax-bars">
        {probabilities.map((probability, index) => (
          <div className="softmax-row" key={candidates[index]}>
            <span>{candidates[index]}</span>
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
        <label className="basics-control">
          <span>温度 Temperature = {temperature.toFixed(1)}</span>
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
      <div className="basics-example">
        <strong>因果掩码（Causal Mask）始终是下三角</strong>
        <div className="matrix-grid matrix-grid-4">
          {tokens.flatMap((_, row) =>
            tokens.map((__, col) => (
              <span
                key={`mask-${row}-${col}`}
                className={
                  col <= row ? 'matrix-cell matrix-cell-result' : 'matrix-cell'
                }
              >
                {col <= row ? '✓' : '×'}
              </span>
            )),
          )}
        </div>
        <p>
          打比方：写接龙小说时只能参考前面已经写出的内容，不能提前看结局；训练时模型同时学习每个位置的下一个词概率，推理时一次次把新词接上去。
        </p>
      </div>
      <div className="basics-readout">
        <span>已知前文：{tokens.join(' ')}</span>
        <span>最可能下一个词：{candidates[probabilities.indexOf(Math.max(...probabilities))]}</span>
      </div>
    </article>
  );
}





function QkvCard() {
  const [query, setQuery] = useState(1);
  const tokens = ['猫', '坐', '在', '垫子'];
  const scores = [
    [2.5, 1.2, 0.3, 0.1],
    [1.0, 2.3, 0.8, 0.2],
    [0.2, 1.5, 2.0, 1.0],
    [0.1, 0.8, 1.8, 2.2],
  ];
  const selectedScores = scores[query];
  const max = Math.max(...selectedScores);
  const exps = selectedScores.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  const weights = exps.map((value) => value / total);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：检索图书馆藏书</strong>
        <p>
          查询像你在书目检索系统输入的关键词，键像每本书的标签，值像书的正文内容；系统先算你的查询与每个标签有多匹配（Q·K），再按匹配度把最相关的书内容加权汇总给你。
        </p>
      </div>
      <p>
        注意力计算前，每个输入表示会经过三个投影矩阵：查询 Query 表示“我现在想找什么”，键 Key 表示“我能被怎样匹配”，值 Value 表示“如果被选中我提供什么”。查询和所有键做缩放点积得到相关性分数，Softmax 归一化成权重后对值向量加权求和。
      </p>
      <code className="formula">
        Q = XWq · K = XWk · V = XWv · Attention = softmax(QKᵀ/√d)·V
      </code>
      <div className="flow-chain">
        <div className="flow-node">
          <span>输入 X</span>
          <strong>X · Wq</strong>
          <small>查询 Query</small>
        </div>
        <span className="flow-arrow">→</span>
        <div className="flow-node">
          <span>Q 与所有 K 点积</span>
          <strong>Q·Kᵀ / √d</strong>
          <small>相关性分数</small>
        </div>
        <span className="flow-arrow">→</span>
        <div className="flow-node">
          <span>Softmax</span>
          <strong>注意力权重</strong>
          <small>× 值 V 加权求和</small>
        </div>
      </div>
      <div className="softmax-bars">
        {tokens.map((token, index) => (
          <div className="softmax-row" key={token}>
            <span>{token}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${Math.max(2, weights[index] * 100)}%` }}
              />
            </div>
            <span className="softmax-value">{(weights[index] * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>选择查询 Query</span>
          <select value={query} onChange={(event) => setQuery(Number(event.target.value))}>
            {tokens.map((token, index) => (
              <option key={token} value={index}>
                {token} 的查询
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="basics-readout">
        <span>当前查询：{tokens[query]}</span>
        <span>最匹配键：{tokens[weights.indexOf(Math.max(...weights))]}</span>
        <span>权重之和 = 1.00</span>
      </div>
    </article>
  );
}



























function MultiHeadCard() {
  const heads = [
    {
      label: '头 1 · 局部语法',
      weights: [
        [0.7, 0.2, 0.1],
        [0.2, 0.6, 0.2],
        [0.1, 0.2, 0.7],
      ],
    },
    {
      label: '头 2 · 指代关系',
      weights: [
        [0.5, 0.4, 0.1],
        [0.1, 0.5, 0.4],
        [0.2, 0.2, 0.6],
      ],
    },
    {
      label: '头 3 · 全局语义',
      weights: [
        [0.4, 0.3, 0.3],
        [0.25, 0.5, 0.25],
        [0.3, 0.3, 0.4],
      ],
    },
  ];
  const tokens = ['我', '爱', '学习'];
  const [selectedHead, setSelectedHead] = useState(0);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：三个人同时读同一句话</strong>
        <p>
          读“小明把书给了他”时，一人关注语法主谓宾（头 1），一人追踪“他”指谁（头 2），一人理解整句含义（头 3）；三人各自记下重点，最后拼在一起得到完整理解。
        </p>
      </div>
      <p>
        多头注意力（Multi-Head Attention）把同一组 Q、K、V 通过不同权重矩阵投影到多个子空间，每个头独立计算一次注意力，最后把所有头的结果拼接起来再做一次线性变换。这样模型可以同时关注不同关系：有的头关注相邻词，有的头关注指代对象，有的头关注整句语义。
      </p>
      <code className="formula">
        MultiHead(Q,K,V) = Concat(head₁, …, headₕ) Wᴼ · headᵢ = Attention(QWᵠᵢ, KWᴷᵢ, VWⱽᵢ)
      </code>
      <div className="mha-heads">
        {heads.map((head, headIndex) => (
          <button
            key={head.label}
            type="button"
            className={headIndex === selectedHead ? 'mha-head mha-head-active' : 'mha-head'}
            onClick={() => setSelectedHead(headIndex)}
          >
            <span>{head.label}</span>
            <span className="mha-grid">
              {head.weights.map((row, rowIndex) =>
                row.map((weight, colIndex) => (
                  <i
                    key={`${rowIndex}-${colIndex}`}
                    style={{
                      background: `color-mix(in srgb, var(--c1) ${Math.round(weight * 100)}%, var(--surface))`,
                    }}
                  >
                    {weight.toFixed(1)}
                  </i>
                )),
              )}
            </span>
          </button>
        ))}
      </div>
      <div className="mha-tokens">
        {tokens.map((token, index) => (
          <span key={token}>
            K{index + 1} · {token}
          </span>
        ))}
      </div>
      <div className="basics-readout">
        <span>头数量 h = 3</span>
        <span>当前查看：{heads[selectedHead].label}</span>
        <span>每个头输出维度 d/h，拼接后总维度保持 d</span>
        <span>注意力矩阵行 = Query，列 = Key，值越大权重越高</span>
      </div>
    </article>
  );
}



function AttentionMaskCard() {
  const tokens = ['我', '爱', '学习', '模型', 'PAD'];
  const [mode, setMode] = useState<'causal' | 'none' | 'padding'>('causal');
  const [selectedRow, setSelectedRow] = useState(2);
  const isMasked = (row: number, col: number) => {
    if (mode === 'causal' && col > row) {
      return true;
    }
    if (mode === 'padding' && col === 4) {
      return true;
    }
    return false;
  };
  const visibleKeys = tokens.filter((_, col) => !isMasked(selectedRow, col));
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：考试不能翻后面的页</strong>
        <p>
          做第 1 题时不能翻看第 5 题的答案（因果掩码）；空白草稿纸（PAD）也不应该干扰答题（padding 掩码）。
        </p>
      </div>
      <p>
        注意力掩码（Attention Masking）用一个 0/1 矩阵告诉模型哪些位置可以被关注。最常见的因果掩码把未来位置（列号大于当前行号）屏蔽掉，让每个 Token 只能看自己和之前的 Token，这样训练时可并行计算又不会偷看答案；Padding 掩码则屏蔽补齐用的占位符。
      </p>
      <code className="formula">
        score(i, j) = (Qᵢ·Kⱼ)/√d，若 mask(i,j)=0 则 score = −∞ → softmax 权重 = 0
      </code>
      <div className="basics-actions">
        <button
          type="button"
          className={mode === 'causal' ? 'secondary active' : 'secondary'}
          onClick={() => setMode('causal')}
        >
          因果掩码 Causal
        </button>
        <button
          type="button"
          className={mode === 'none' ? 'secondary active' : 'secondary'}
          onClick={() => setMode('none')}
        >
          无掩码
        </button>
        <button
          type="button"
          className={mode === 'padding' ? 'secondary active' : 'secondary'}
          onClick={() => setMode('padding')}
        >
          Padding 掩码
        </button>
      </div>
      <figure className="basics-figure">
        <div className="mask-grid">
          <span />
          {tokens.map((token, col) => (
            <span className="mask-head" key={col}>
              {token}
            </span>
          ))}
          {tokens.map((token, row) => (
            <div className="mask-row" key={row}>
              <button
                type="button"
                className={row === selectedRow ? 'mask-row-label mask-row-label-active' : 'mask-row-label'}
                onClick={() => setSelectedRow(row)}
              >
                {row}·{token}
              </button>
              {tokens.map((_, col) => (
                <button
                  key={col}
                  type="button"
                  className={
                    isMasked(row, col)
                      ? 'mask-cell mask-cell-masked'
                      : 'mask-cell mask-cell-allowed'
                  }
                  aria-label={`第 ${row} 行第 ${col} 列${isMasked(row, col) ? '屏蔽' : '可见'}`}
                  onClick={() => setSelectedRow(row)}
                >
                  {isMasked(row, col) ? '×' : '1'}
                </button>
              ))}
            </div>
          ))}
        </div>
      </figure>
      <div className="basics-readout">
        <span>当前模式：{mode === 'causal' ? '因果掩码' : mode === 'none' ? '无掩码' : 'Padding 掩码'}</span>
        <span>
          位置 {selectedRow}（{tokens[selectedRow]}）可见 Key：{visibleKeys.join('、')}
        </span>
        <span>被掩码位置 softmax 后权重为 0</span>
        <span>{mode === 'causal' ? '未来位置 × 被屏蔽，防止信息泄露' : mode === 'padding' ? 'PAD 列被所有行屏蔽' : '所有位置互相可见（编码器自注意力）'}</span>
      </div>
    </article>
  );
}











function FeedForwardCard() {
  const presets = [
    { label: '猫', vector: [1, 0.2, -0.5, 0.8] },
    { label: '跑', vector: [0.1, 0.9, 0.4, -0.2] },
    { label: '快', vector: [-0.6, 0.3, 1, 0.5] },
  ];
  const [selected, setSelected] = useState(0);
  const input = presets[selected].vector;
  const hidden = Array.from({ length: 8 }, (_, hiddenIndex) => {
    const sum = input.reduce(
      (total, value, inputIndex) =>
        total + value * Math.sin((hiddenIndex + 1) * 1.7 + (inputIndex + 1) * 0.9),
      0,
    );
    return Math.max(0, sum + 0.1);
  });
  const output = Array.from({ length: 4 }, (_, outputIndex) =>
    hidden.reduce(
      (total, value, hiddenIndex) =>
        total + value * Math.sin((outputIndex + 1) * 0.8 + (hiddenIndex + 1) * 1.3),
      0,
    ),
  );
  const maxHidden = Math.max(...hidden, 0.01);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：小组讨论</strong>
        <p>
          开会时每个人先各自整理自己的思路（FFN 独立加工每个 Token），再一起交流汇总（注意力在 Token 之间传递信息）；两种操作交替进行，模型既懂上下文又理解每个词的深层含义。
        </p>
      </div>
      <p>
        前馈网络（Feed-Forward Network，FFN，又称 MLP 层）对序列中的每个位置独立做两层线性变换：先把维度扩大（如 4 维 → 8 维），经过激活函数引入非线性，再降回原维度。它不混合不同 Token，只负责加工每个 Token 自身的特征；Transformer 中注意力负责跨 Token 交流，FFN 负责逐 Token 深度加工。
      </p>
      <code className="formula">
        FFN(x) = W₂ · σ(W₁x + b₁) + b₂ · 升维 d→4d→降维 d
      </code>
      <div className="basics-actions">
        {presets.map((preset, index) => (
          <button
            key={preset.label}
            type="button"
            className={index === selected ? 'secondary active' : 'secondary'}
            onClick={() => setSelected(index)}
          >
            输入 Token：{preset.label}
          </button>
        ))}
      </div>
      <div className="ffn-flow">
        <div className="ffn-group">
          <span className="brief-label">输入 d=4</span>
          <div className="matrix-work">
            {input.map((value, index) => (
              <span key={index} className="matrix-cell">
                {value.toFixed(1)}
              </span>
            ))}
          </div>
        </div>
        <span className="ffn-arrow">Linear + ReLU → 8 维</span>
        <div className="ffn-group">
          <span className="brief-label">隐藏层 8 维</span>
          <div className="ffn-hidden">
            {hidden.map((value, index) => (
              <i
                key={index}
                style={{ height: `${Math.max(8, (value / maxHidden) * 100)}%` }}
                title={`h${index + 1} = ${value.toFixed(2)}`}
              />
            ))}
          </div>
        </div>
        <span className="ffn-arrow">Linear → 降维</span>
        <div className="ffn-group">
          <span className="brief-label">输出 d=4</span>
          <div className="matrix-work">
            {output.map((value, index) => (
              <span key={index} className="matrix-cell matrix-cell-result">
                {value.toFixed(1)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="basics-readout">
        <span>当前输入 Token：「{presets[selected].label}」，4 维向量</span>
        <span>隐藏层 8 维，ReLU 把负值变成 0</span>
        <span>输出回到 4 维，可与输入做残差相加</span>
        <span>FFN 不混合 Token 顺序，只逐位置独立计算</span>
      </div>
    </article>
  );
}



function EncoderDecoderCard() {
  const sourceTokens = ['我', '爱', '学习'];
  const targetTokens = ['I', 'love', 'learning'];
  const [step, setStep] = useState(0);
  const context = [0.74, -0.36, 0.58];
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：现场翻译</strong>
        <p>
          译员先听完整句中文并在脑中形成语义摘要（编码器上下文），再用英文一个词接一个词地说出翻译。
        </p>
      </div>
      <p>
        编码器-解码器（Encoder-Decoder / Seq2Seq）由两部分组成：编码器一次性读入完整输入序列，把它压缩成上下文表示（Context）；解码器再基于上下文和已经生成的 Token，逐步生成输出序列。Transformer 翻译模型、摘要模型和语音识别都采用这种结构。
      </p>
      <code className="formula">
        编码器：x₁…xₙ → Context c · 解码器：p(yₜ | c, y₁…yₜ₋₁)
      </code>
      <div className="token-pipeline" aria-hidden="true">
        <span>源序列</span>
        <i>→</i>
        <span>编码器 Encoder</span>
        <i>→</i>
        <span>上下文 c</span>
        <i>→</i>
        <span>解码器 Decoder</span>
        <i>→</i>
        <span>目标序列</span>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 174" role="img" aria-label="编码器压缩源序列再由解码器逐步生成目标序列">
          <rect x="10" y="24" width="82" height="56" rx="10" fill="var(--surface-2)" stroke="var(--c1)" />
          <text x="51" y="46" textAnchor="middle" className="chart-tick">编码器</text>
          <text x="51" y="64" textAnchor="middle" className="chart-tick">
            {sourceTokens.join(' ')}
          </text>
          <line x1="92" y1="52" x2="118" y2="52" stroke="var(--accent)" strokeWidth="2" />
          {context.map((value, index) => (
            <g key={index}>
              <rect
                x={122 + index * 20}
                y="34"
                width="17"
                height="36"
                rx="4"
                fill="var(--surface-2)"
                stroke="var(--accent)"
              />
              <text x={130.5 + index * 20} y="56" textAnchor="middle" className="chart-tick">
                {value.toFixed(1)}
              </text>
            </g>
          ))}
          <line x1="184" y1="52" x2="206" y2="52" stroke="var(--accent)" strokeWidth="2" />
          <rect x="208" y="24" width="82" height="56" rx="10" fill="var(--surface-2)" stroke="var(--c2)" />
          <text x="249" y="46" textAnchor="middle" className="chart-tick">解码器</text>
          <text x="249" y="64" textAnchor="middle" className="chart-tick">
            {step === 0 ? '等待输入' : targetTokens.slice(0, step).join(' ')}
          </text>
          <text x="150" y="108" textAnchor="middle" className="chart-tick">
            上下文向量 c 压缩整句语义
          </text>
          <text x="150" y="156" textAnchor="middle" className="chart-tick">
            已生成 {step} / {targetTokens.length} 个目标 Token
          </text>
        </svg>
      </figure>
      <div className="basics-actions">
        <button
          type="button"
          className="secondary"
          onClick={() => setStep((value) => Math.min(targetTokens.length, value + 1))}
        >
          解码下一个词
        </button>
        <button type="button" className="secondary" onClick={() => setStep(0)}>
          重置解码
        </button>
      </div>
      <div className="token-board">
        {targetTokens.map((token, index) => (
          <div
            key={token}
            className={index < step ? 'token-chip token-chip-processed' : 'token-chip'}
          >
            <strong>{token}</strong>
            <span>{index < step ? '已生成' : index === step ? '下一个' : '待生成'}</span>
          </div>
        ))}
      </div>
      <div className="basics-readout">
        <span>源序列：{sourceTokens.join(' → ')}</span>
        <span>上下文 c = [{context.map((value) => value.toFixed(2)).join(', ')}]</span>
        <span>
          已生成：{step === 0 ? '（空）' : targetTokens.slice(0, step).join(' ')}
        </span>
        <span>训练时直接给正确的前一个词，推理时只能用自己的预测</span>
      </div>
    </article>
  );
}




































