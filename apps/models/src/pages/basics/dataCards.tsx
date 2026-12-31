import { useMemo, useState, type ComponentType } from 'react';

export const DATA_CARD_COMPONENTS: Record<string, ComponentType> = {
  'sample-feature': SampleFeatureCard,
  'one-hot': OneHotCard,
  'data-cleaning': DataCleaningCard,
  tokenization: TokenizationCard,
  'feature-crossing': FeatureCrossingCard,
  'feature-selection': FeatureSelectionCard,
  'data-augmentation': DataAugmentationCard,
  'data-leakage': DataLeakageCard,
};





























































































































function TokenizationCard() {
  const [text, setText] = useState('模型 学习 很有趣');
  const [selectedToken, setSelectedToken] = useState(0);
  const tokens = text.match(/[\u4e00-\u9fff]|[a-zA-Z]+|[0-9]+/g) ?? [];
  const hashToken = (token: string) => {
    let hash = 0;
    for (const char of token) {
      hash = (hash * 31 + char.codePointAt(0)!) % 997;
    }
    return hash + 1;
  };
  const vectorFor = (token: string) =>
    Array.from({ length: 4 }, (_, index) => {
      let hash = 0;
      for (const char of `${token}-${index}`) {
        hash = (hash * 31 + char.codePointAt(0)!) % 97;
      }
      return (hash + 1) / 100;
    });
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：乐高积木</strong>
        <p>
          句子像拼好的乐高模型，Tokenizer 把它拆成一块块积木（Token），每块积木有编号（ID），再用编号取到带颜色的积木（嵌入向量）。
        </p>
      </div>
      <p>
        模型无法直接读文字，分词（Tokenization）先把文本切成词元 Token，再查词表把每个 Token 映射成整数 ID。之后嵌入层用 ID 去嵌入表里取对应向量，输入就变成了数字矩阵。实际模型常用子词 BPE/SentencePiece，一个 Token 不一定等于一个词。下面是流程演示：ID 由本页字符哈希生成，向量由哈希派生，仅用于展示形状与查表流程；真实模型的词表 ID 和嵌入向量来自训练。
      </p>
      <code className="formula">
        文本 → Token 序列 → ID 序列 → 嵌入矩阵（Token 数 × 向量维度）
      </code>
      <label className="basics-control token-input-label">
        <span>输入任意中英文文本</span>
        <input
          type="text"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setSelectedToken(0);
          }}
          aria-label="输入用于分词的文本"
        />
      </label>
      <div className="token-pipeline" aria-hidden="true">
        <span>文本</span>
        <i>→</i>
        <span>Token ×{tokens.length}</span>
        <i>→</i>
        <span>ID 序列</span>
        <i>→</i>
        <span>嵌入矩阵 {tokens.length}×4</span>
      </div>
      <div className="token-board">
        {tokens.length === 0 ? (
          <span className="table-note">请输入文字查看分词结果。</span>
        ) : (
          tokens.map((token, tokenIndex) => {
            const id = hashToken(token);
            const vector = vectorFor(token);
            return (
              <button
                type="button"
                className={
                  tokenIndex === selectedToken
                    ? 'token-chip token-chip-button token-chip-active'
                    : 'token-chip token-chip-button'
                }
                key={`${token}-${tokenIndex}`}
                aria-pressed={tokenIndex === selectedToken}
                onClick={() => setSelectedToken(tokenIndex)}
              >
                <strong>{token}</strong>
                <span>#{id}</span>
                <div className="token-bars">
                  {vector.map((value, index) => (
                    <i key={index} style={{ height: `${Math.max(12, value * 100)}%` }} />
                  ))}
                </div>
              </button>
            );
          })
        )}
      </div>
      {tokens.length > 0 && (
        <div className="embedding-panel">
          <span className="brief-label">演示嵌入矩阵（每个 Token → 1 行 4 维向量，真实向量由训练学习）</span>
          <div className="embedding-rows">
            {tokens.slice(0, 8).map((token, tokenIndex) => {
              const id = hashToken(token);
              const vector = vectorFor(token);
              return (
                <button
                  type="button"
                  className={
                    tokenIndex === selectedToken
                      ? 'embedding-row embedding-row-active'
                      : 'embedding-row'
                  }
                  key={`embedding-${token}-${tokenIndex}`}
                  onClick={() => setSelectedToken(tokenIndex)}
                >
                  <span className="embedding-token">{token}</span>
                  <span className="embedding-id">#{id}</span>
                  {vector.map((value, dimension) => (
                    <span
                      key={dimension}
                      className="embedding-dim"
                      style={{
                        background: `color-mix(in srgb, var(--c2) ${Math.round(value * 100)}%, var(--surface))`,
                      }}
                    >
                      {value.toFixed(2)}
                    </span>
                  ))}
                </button>
              );
            })}
          </div>
          {tokens.length > 8 && (
            <span className="table-note">仅展示前 8 个 Token 的嵌入向量。</span>
          )}
        </div>
      )}
      <div className="basics-readout">
        <span>字符数：{text.length}</span>
        <span>Token 数：{tokens.length}</span>
        <span>
          演示 ID 序列：[{tokens.slice(0, 8).map(hashToken).join(', ')}{tokens.length > 8 ? ', …' : ''}]
        </span>
        <span>
          演示嵌入矩阵：{tokens.length} 行 × 4 维（上方每行 = {tokens.length > 0 ? tokens[Math.min(selectedToken, tokens.length - 1)] : ''} 的演示向量）
        </span>
      </div>
    </article>
  );
}

function DataLeakageCard() {
  const [mode, setMode] = useState<'leak' | 'clean'>('leak');
  const isLeak = mode === 'leak';
  const score = isLeak ? 0.98 : 0.86;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：考前偷看试卷</strong>
        <p>
          如果平时练习就提前看到了考试原题，模拟考分数会很高，但真正统考未必；数据泄露就像让测试题偷偷参与平时训练。
        </p>
      </div>
      <p>
        数据泄露（Data Leakage）是指测试集或验证集的信息在训练阶段被提前看到。最常见的情况是先对全量数据做标准化、填充缺失或特征选择，再划分训练/测试集——测试集信息已经渗入预处理参数，模型评估会虚高。
      </p>
      <code className="formula">
        正确流程：先划分 → 只在训练集拟合预处理参数 → 应用到验证/测试集
      </code>
      <div className="basics-actions">
        <button
          type="button"
          className={isLeak ? 'secondary active' : 'secondary'}
          onClick={() => setMode('leak')}
        >
          错误：先全量预处理
        </button>
        <button
          type="button"
          className={!isLeak ? 'secondary active' : 'secondary'}
          onClick={() => setMode('clean')}
        >
          正确：先划分再拟合
        </button>
      </div>
      <div className={isLeak ? 'leak-diagram leak-diagram-bad' : 'leak-diagram leak-diagram-good'}>
        <div className="leak-split">
          <span>训练集 Train</span>
          <span>验证集 Val</span>
          <span>测试集 Test</span>
        </div>
        <div className="leak-arrow">
          {isLeak ? '全量数据一起计算均值/方差/特征 → 信息泄露到训练' : '只用训练集计算均值/方差/特征 → 再应用到验证/测试'}
          <b>→</b>
        </div>
        <div className="leak-preprocess">
          <span>标准化 / 填补 / 特征选择</span>
          <strong>{isLeak ? '预处理看到了测试集' : '预处理只看到训练集'}</strong>
        </div>
        <div className="leak-metrics">
          <span>验证集报告分数</span>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${score * 100}%` }} />
          </div>
          <strong>{score.toFixed(2)}</strong>
        </div>
        <span className="leak-verdict">
          {isLeak
            ? '验证分数过高，上线面对新数据可能大幅下降'
            : '评估可信，验证分数接近真实上线表现'}
        </span>
      </div>
      <div className="basics-readout">
        <span>{isLeak ? '错误做法：划分前对全量数据 fit 预处理器' : '正确做法：划分后只在训练集 fit，再 transform 验证/测试集'}</span>
        <span>同一模型：泄露评估 {isLeak ? '0.98' : '0.86'} 对比真实泛化</span>
        <span>预处理、特征选择、模型设置选择都必须防止使用验证/测试集信息</span>
      </div>
    </article>
  );
}





function FeatureCrossingCard() {
  const [withInteraction, setWithInteraction] = useState(false);
  const samples = [
    { x1: 0, x2: 0, label: 0 },
    { x1: 0, x2: 1, label: 1 },
    { x1: 1, x2: 0, label: 1 },
    { x1: 1, x2: 1, label: 0 },
  ];
  const width = 300;
  const height = 232;
  const plotLeft = 44;
  const plotRight = 256;
  const plotTop = 40;
  const plotBottom = 176;
  const scaleX = (value: number) => plotLeft + value * (plotRight - plotLeft);
  const scaleY = (value: number) => plotBottom - value * (plotBottom - plotTop);
  const pointX = (value: number) => scaleX(0.25 + value * 0.5);
  const pointY = (value: number) => scaleY(0.25 + value * 0.5);
  const midX = scaleX(0.5);
  const midY = scaleY(0.5);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：体感温度</strong>
        <p>
          只看温度和只看湿度都不够：同样 30°C，干燥时舒服，潮湿时闷热。把“温度 × 湿度”交叉成新特征，模型才能学出这种联合效果。
        </p>
      </div>
      <p>
        特征交叉（Feature Crossing）把两个或多个原始特征组合成新特征，例如 面积 = 长 × 宽、BMI = 体重 / 身高²、体感温度 = 温度 × 湿度。很多规律只在特征同时取某组合时才出现（如 XOR），单独看每个特征线性模型无法分开，加入交互项后就能表达。
      </p>
      <code className="formula">
        原特征：[x₁, x₂] · 加交互项：[x₁, x₂, x₁·x₂] · 目标 y = x₁ XOR x₂
      </code>
      <div className="table-scroll">
        <table className="data-table xor-table">
          <caption>XOR（异或）真值表：两个输入不同时输出 1</caption>
          <thead>
            <tr>
              <th scope="col">x₁</th>
              <th scope="col">x₂</th>
              <th scope="col">x₁ XOR x₂</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>0</td>
              <td>0</td>
              <td>0</td>
            </tr>
            <tr>
              <td>0</td>
              <td>1</td>
              <td>1</td>
            </tr>
            <tr>
              <td>1</td>
              <td>0</td>
              <td>1</td>
            </tr>
            <tr>
              <td>1</td>
              <td>1</td>
              <td>0</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="basics-actions">
        <button
          type="button"
          className={!withInteraction ? 'secondary active' : 'secondary'}
          onClick={() => setWithInteraction(false)}
        >
          只用 x₁、x₂
        </button>
        <button
          type="button"
          className={withInteraction ? 'secondary active' : 'secondary'}
          onClick={() => setWithInteraction(true)}
        >
          加入交互项 x₁·x₂
        </button>
      </div>
      <figure className="basics-figure">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={
            withInteraction
              ? '加入交互项后的 XOR 交叉决策边界'
              : '原始空间中的 XOR 样本分布与对角分类'
          }
        >
          <text x={150} y={14} textAnchor="middle" className="chart-tick">
            {withInteraction ? '加入 x₁·x₂：决策边界变成交叉线' : '原始空间：两类各占一条对角线'}
          </text>
          <text x={150} y={28} textAnchor="middle" className="chart-tick">
            {withInteraction ? '四个象限被完全分开（准确率 1.0）' : '单条直线最多分对 3/4（无法完全分开）'}
          </text>

          {withInteraction && (
            <>
              <rect x={plotLeft} y={plotTop} width={midX - plotLeft} height={midY - plotTop} fill="var(--c2)" opacity="0.12" />
              <rect x={midX} y={plotTop} width={plotRight - midX} height={midY - plotTop} fill="var(--c1)" opacity="0.12" />
              <rect x={plotLeft} y={midY} width={midX - plotLeft} height={plotBottom - midY} fill="var(--c1)" opacity="0.12" />
              <rect x={midX} y={midY} width={plotRight - midX} height={plotBottom - midY} fill="var(--c2)" opacity="0.12" />
              <line x1={midX} y1={plotTop} x2={midX} y2={plotBottom} stroke="var(--accent)" strokeWidth="2" />
              <line x1={plotLeft} y1={midY} x2={plotRight} y2={midY} stroke="var(--accent)" strokeWidth="2" />
              <text x={plotLeft + 6} y={plotTop + 12} className="chart-tick">判为 1</text>
              <text x={plotRight - 6} y={plotTop + 12} textAnchor="end" className="chart-tick">判为 0</text>
              <text x={plotLeft + 6} y={plotBottom - 6} className="chart-tick">判为 0</text>
              <text x={plotRight - 6} y={plotBottom - 6} textAnchor="end" className="chart-tick">判为 1</text>
            </>
          )}

          <line x1={plotLeft} y1={plotBottom} x2={plotRight + 12} y2={plotBottom} stroke="var(--border)" />
          <line x1={plotLeft} y1={plotTop - 6} x2={plotLeft} y2={plotBottom} stroke="var(--border)" />

          {!withInteraction && (
            <>
              <line
                x1={pointX(0)}
                y1={pointY(1)}
                x2={pointX(1)}
                y2={pointY(0)}
                stroke="var(--c2)"
                strokeWidth="2"
                strokeDasharray="5 5"
                opacity="0.55"
              />
              <line
                x1={pointX(0)}
                y1={pointY(0)}
                x2={pointX(1)}
                y2={pointY(1)}
                stroke="var(--c1)"
                strokeWidth="2"
                strokeDasharray="5 5"
                opacity="0.55"
              />
            </>
          )}

          <text x={pointX(0)} y={plotBottom + 16} textAnchor="middle" className="chart-tick">x₁=0</text>
          <text x={pointX(1)} y={plotBottom + 16} textAnchor="middle" className="chart-tick">x₁=1</text>
          <text x={plotLeft - 6} y={pointY(0) + 4} textAnchor="end" className="chart-tick">x₂=0</text>
          <text x={plotLeft - 6} y={pointY(1) + 4} textAnchor="end" className="chart-tick">x₂=1</text>

          {samples.map((sample) => {
            const score = sample.x1 + sample.x2 - 2 * sample.x1 * sample.x2;
            return (
              <g key={`${sample.x1}-${sample.x2}`}>
                <title>
                  {`(${sample.x1}, ${sample.x2}) → y=${sample.label}`}
                </title>
                <circle
                  cx={pointX(sample.x1)}
                  cy={pointY(sample.x2)}
                  r="9"
                  fill={sample.label === 1 ? 'var(--c2)' : 'var(--c1)'}
                  fillOpacity="0.85"
                  stroke="var(--surface)"
                  strokeWidth="1.5"
                />
                <text
                  x={pointX(sample.x1)}
                  y={pointY(sample.x2) - 14}
                  textAnchor="middle"
                  className="chart-tick"
                >
                  {withInteraction ? `s=${score}` : `(${sample.x1},${sample.x2}) y=${sample.label}`}
                </text>
              </g>
            );
          })}

          <text x={150} y={height - 8} textAnchor="middle" className="chart-tick">
            {withInteraction
              ? '蓝区 s<0.5 判为 0，粉区 s>0.5 判为 1'
              : '蓝点 y=0，粉点 y=1，同类点各占一条对角线'}
          </text>
        </svg>
      </figure>
      {withInteraction ? (
        <div className="basics-example">
          <strong>为什么加入 x₁·x₂ 后能分开？</strong>
          <p>
            加入新特征 z = x₁·x₂ 后，线性打分是 s = w₁x₁ + w₂x₂ + w₃z + b。想让 s 在
            (0,1)、(1,0) 得 1，在 (0,0)、(1,1) 得 0，把四个点代入可解出
            w₁=1、w₂=1、w₃=−2、b=0，于是 s = x₁ + x₂ − 2z。
          </p>
          <p>
            直观理解：x₁ + x₂ 是“成立的条件个数”，z = x₁·x₂ 只在两个条件同时成立时为 1；
            减去 2z 把 (1,1) 的 2 扣回 0，所以恰好一个成立时 s = 1，其余情况 s = 0。
          </p>
          <p>
            令 s = 0.5 得到 (x₁ − 0.5)(x₂ − 0.5) = 0，所以边界是两条中线 x₁ = 0.5 和
            x₂ = 0.5。蓝色象限 s &lt; 0.5 判为 0，粉色象限 s &gt; 0.5 判为 1，四个点全对。
          </p>
        </div>
      ) : (
        <div className="basics-example">
          <strong>为什么一条直线分不开？</strong>
          <p>
            四个点在正方形四角，同色点位于两条对角线上。任意一条直线切下去，都会把某一对同色点分到两侧，所以线性模型最多只能分对 3 个点。
          </p>
        </div>
      )}
      <div className="basics-readout">
        <span>样本表：[x₁, x₂] → y</span>
        <span>{withInteraction ? '特征向量扩展为 [x₁, x₂, x₁·x₂]' : '只有两个原始特征 [x₁, x₂]'}</span>
        <span>
          {withInteraction
            ? '一种线性打分：s = x₁ + x₂ − 2·x₁·x₂，以 0.5 为阈值即可分开两类'
            : '线性打分无论怎么调权重，都无法把 XOR 四组全部划对（最多 3/4）'}
        </span>
        <span>四组 (0,0)→0、(0,1)→1、(1,0)→1、(1,1)→0</span>
      </div>
    </article>
  );
}



















function DataAugmentationCard() {
  const base = [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
  ];
  const [useFlip, setUseFlip] = useState(true);
  const [useShift, setUseShift] = useState(false);
  const [useNoise, setUseNoise] = useState(false);
  const augmented = base.map((_, rowIndex) =>
    base[rowIndex].map((_, colIndex) => {
      const sourceRow = rowIndex;
      let sourceCol = colIndex;
      if (useShift) {
        sourceCol = colIndex - 1;
        if (sourceCol < 0) {
          return 0;
        }
      }
      if (useFlip) {
        sourceCol = 4 - sourceCol;
      }
      let next = base[sourceRow][sourceCol];
      if (useNoise && (rowIndex * 5 + colIndex) % 7 === 0) {
        next = next === 1 ? 0 : 1;
      }
      return next;
    }),
  );
  const count = [useFlip, useShift, useNoise].filter(Boolean).length;
  const multiplier = 2 ** count;
  const renderGrid = (grid: number[][], label: string) => (
    <div className="aug-panel">
      <span className="brief-label">{label}</span>
      <div className="aug-grid" role="img" aria-label={label}>
        {grid.map((row, rowIndex) =>
          row.map((value, colIndex) => (
            <span
              key={`${rowIndex}-${colIndex}`}
              className={value === 1 ? 'aug-cell aug-cell-on' : 'aug-cell'}
            />
          )),
        )}
      </div>
    </div>
  );
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：同一道题换数字问法</strong>
        <p>
          学会“3 个苹果加 2 个苹果”后，再做“5 支铅笔拿走 2 支”就是数据增强：核心规律不变，表面形式变化，能防止死记某一堆数字。
        </p>
      </div>
      <p>
        数据增强（Data Augmentation）通过对现有训练样本做保持语义的变换来生成更多样本：图像可以翻转、裁剪、旋转、加噪，文本可以同义替换或回译。它不增加新标注，却能扩大数据多样性、减少死记训练样本。验证集和测试集不能做随机增强，否则评估会偏离真实分布。
      </p>
      <code className="formula">
        增强只在训练集 → 多样变化 → 模型学到更稳定特征；测试集保持原始
      </code>
      <div className="basics-actions">
        <button
          type="button"
          className={useFlip ? 'secondary active' : 'secondary'}
          onClick={() => setUseFlip((value) => !value)}
        >
          水平翻转
        </button>
        <button
          type="button"
          className={useShift ? 'secondary active' : 'secondary'}
          onClick={() => setUseShift((value) => !value)}
        >
          平移一格
        </button>
        <button
          type="button"
          className={useNoise ? 'secondary active' : 'secondary'}
          onClick={() => setUseNoise((value) => !value)}
        >
          随机加噪
        </button>
      </div>
      <div className="aug-compare">
        {renderGrid(base, '原始样本')}
        <span className="pooling-arrow">→ 增强 →</span>
        {renderGrid(augmented, '增强后样本')}
      </div>
      <div className="basics-readout">
        <span>启用增强：{[useFlip && '翻转', useShift && '平移', useNoise && '加噪'].filter(Boolean).join('、') || '无'}</span>
        <span>理论样本组合倍数 ≈ {multiplier}×</span>
        <span>增强必须保持任务语义，并只应用于训练集</span>
      </div>
    </article>
  );
}





function FeatureSelectionCard() {
  const features = [
    { name: '强相关特征', importance: 0.85 },
    { name: '年龄', importance: 0.62 },
    { name: '收入', importance: 0.41 },
    { name: '随机编号', importance: 0.18 },
    { name: '纯噪声列', importance: 0.05 },
  ];
  const [selected, setSelected] = useState<boolean[]>([true, true, true, false, false]);
  const selectedCount = selected.filter(Boolean).length;
  const rawScore = features.reduce((score, feature, index) => {
    if (!selected[index]) {
      return score;
    }
    return score + (feature.importance >= 0.4 ? feature.importance * 0.25 : -0.05);
  }, 0.5);
  const score = Math.max(0.4, Math.min(0.98, rawScore));
  const toggle = (index: number) => {
    setSelected((current) => current.map((value, position) => (position === index ? !value : value)));
  };
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：做菜选食材</strong>
        <p>
          做一道菜不是把所有食材都放进锅里越好；选对主料（强相关特征）能让味道更好，乱加奇怪配料（噪声特征）反而破坏效果。
        </p>
      </div>
      <p>
        特征选择（Feature Selection）是从候选特征中保留真正有预测价值的列、去掉无关噪声和冗余列。无关特征会增加噪声和计算量，还可能让模型死记偶然规律。常用过滤法（相关性/方差）、包裹法（逐步选择）和嵌入法（L1 惩罚、模型重要性）。重要：特征选择只能使用训练部分的数据，不能提前用测试数据。
      </p>
      <code className="formula">
        特征重要性排序 → 选择 top-k 或阈值筛选 → 只用验证/测试集评估最终模型
      </code>
      <div className="fs-list">
        {features.map((feature, index) => (
          <button
            key={feature.name}
            type="button"
            className={selected[index] ? 'fs-row fs-row-active' : 'fs-row'}
            aria-pressed={selected[index]}
            onClick={() => toggle(index)}
          >
            <span className="fs-name">{feature.name}</span>
            <span className="fs-track">
              <span
                className="fs-fill"
                style={{ width: `${feature.importance * 100}%` }}
              />
            </span>
            <span className="fs-pct">{feature.importance.toFixed(2)}</span>
          </button>
        ))}
      </div>
      <div className="basics-readout">
        <span>已选择 {selectedCount} / {features.length} 个特征</span>
        <span>验证集估计分数 = {score.toFixed(2)}</span>
        <span>
          {selectedCount <= 2
            ? '特征太少：信息不足，模型学不到规律'
            : selectedCount >= 4
              ? '包含低重要性/噪声特征：可能让模型死记噪声'
              : '特征数量较合适：保留主要信息'}
        </span>
        <span>特征重要性必须在训练集上计算，避免测试集泄露</span>
      </div>
    </article>
  );
}























function SampleFeatureCard() {
  const samples = [
    { area: 85, rooms: 2, floor: 3, label: 1 },
    { area: 120, rooms: 3, floor: 8, label: 1 },
    { area: 60, rooms: 1, floor: 1, label: 0 },
    { area: 150, rooms: 4, floor: 12, label: 1 },
  ];
  const featureKeys = ['area', 'rooms', 'floor'] as const;
  const featureLabels: Record<(typeof featureKeys)[number], string> = {
    area: '面积 m²',
    rooms: '房间数',
    floor: '楼层',
  };
  const featureNames = ['面积', '房间数', '楼层'];
  const [rowIndex, setRowIndex] = useState(1);
  const [columnIndex, setColumnIndex] = useState(0);
  const selectedSample = samples[rowIndex];
  const activeKey = featureKeys[columnIndex];
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：预测房子是否好卖</strong>
        <p>
          每套房子是一行样本：面积、房间数、楼层是特征；是否快速卖出（1/0）是标签。我们想让模型根据前 3 列预测最后一列。
        </p>
      </div>
      <p>
        机器学习的数据通常是一张表：每一行是一个样本（Sample），每一列是一个特征（Feature），需要预测的目标列叫标签（Label，记作 y）。模型接收的特征组成矩阵 X，形状是“样本数 × 特征数”。
      </p>
      <code className="formula">X 形状 = (样本数 n, 特征数 d) · y 形状 = (n,)</code>
      <div className="basics-actions">
        {samples.map((_, index) => (
          <button
            key={index}
            type="button"
            className={index === rowIndex ? 'secondary active' : 'secondary'}
            onClick={() => setRowIndex(index)}
          >
            样本 {index + 1}
          </button>
        ))}
      </div>
      <div className="basics-actions">
        {featureNames.map((name, index) => (
          <button
            key={name}
            type="button"
            className={index === columnIndex ? 'secondary active' : 'secondary'}
            onClick={() => setColumnIndex(index)}
          >
            特征：{name}
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <table className="data-table">
          <thead>
            <tr>
              <th>样本</th>
              {featureNames.map((name, index) => (
                <th key={name} className={index === columnIndex ? 'data-col-active' : ''}>
                  {name}
                </th>
              ))}
              <th className="data-label-head">标签 y</th>
            </tr>
          </thead>
          <tbody>
            {samples.map((sample, sampleIndex) => (
              <tr key={sampleIndex} className={sampleIndex === rowIndex ? 'data-row-active' : ''}>
                <td>s{sampleIndex + 1}</td>
                {featureKeys.map((key, keyIndex) => (
                  <td
                    key={key}
                    className={
                      sampleIndex === rowIndex && keyIndex === columnIndex
                        ? 'data-cell-active'
                        : ''
                    }
                  >
                    {sample[key]}
                  </td>
                ))}
                <td className="data-label-cell">{sample.label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
      <div className="basics-readout">
        <span>
          选中样本 s{rowIndex + 1} 的特征向量 x = [
          {featureKeys.map((key) => selectedSample[key]).join(', ')}]
        </span>
        <span>
          当前关注特征：{featureLabels[activeKey]} = {selectedSample[activeKey]}
        </span>
        <span>标签 y = {selectedSample.label}</span>
      </div>
    </article>
  );
}

function OneHotCard() {
  const categories = ['红', '绿', '蓝'];
  const [selected, setSelected] = useState(0);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：给颜色贴编号牌</strong>
        <p>
          红、绿、蓝没有大小顺序，用 [1,0,0]、[0,1,0]、[0,0,1] 三个坐标牌表示，避免模型误以为蓝色比绿色“更大”。
        </p>
      </div>
      <p>
        很多模型只能接收数字。类别特征不能直接用 0、1、2 表示——这会让模型以为“蓝 &gt; 绿 &gt; 红”且距离相等。独热编码（One-Hot Encoding）为每个类别分配一个位置：选中的类别对应 1，其余全为 0。
      </p>
      <code className="formula">红 = [1, 0, 0] · 绿 = [0, 1, 0] · 蓝 = [0, 0, 1]</code>
      <div className="basics-actions">
        {categories.map((category, index) => (
          <button
            key={category}
            type="button"
            className={index === selected ? 'secondary active' : 'secondary'}
            onClick={() => setSelected(index)}
          >
            选择：{category}
          </button>
        ))}
      </div>
      <div className="basics-vectors">
        {categories.map((category, index) => (
          <div className="basics-vector-row" key={category}>
            <span className="basics-vector-label">{category}</span>
            <div className="matrix-work">
              {categories.map((_, position) => (
                <span
                  key={position}
                  className={
                    index === selected && position === index
                      ? 'matrix-cell matrix-cell-active'
                      : 'matrix-cell'
                  }
                >
                  {position === index ? 1 : 0}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="basics-example">
        <strong>为什么不用 0、1、2？</strong>
        <p>
          如果编码成 红=0、绿=1、蓝=2，模型会算出“蓝 − 绿 = 1、绿 − 红 = 1”，误以为类别之间有大小顺序。独热编码下任意两个不同类别的距离都相同。
        </p>
      </div>
      <div className="basics-readout">
        <span>
          当前类别「{categories[selected]}」的编码 = [
          {categories.map((_, index) => (index === selected ? 1 : 0)).join(', ')}]
        </span>
        <span>向量长度 = 类别数量 = {categories.length}</span>
      </div>
    </article>
  );
}

function DataCleaningCard() {
  const raw = [12, 15, null, 14, 13, 120] as Array<number | null>;
  type CleaningMode = 'none' | 'drop' | 'median' | 'clip';
  const modes: Array<{ id: CleaningMode; label: string; note: string }> = [
    { id: 'none', label: '原始数据', note: '包含缺失值（?）和极端异常值（120）。' },
    { id: 'drop', label: '删除缺失行', note: '把缺失值所在的那一行直接删掉，简单但会损失样本。' },
    { id: 'median', label: '中位数填补', note: '缺失值用中位数 14 填补，避免均值被异常值拉高。' },
    { id: 'clip', label: '填补 + 截断异常', note: '中位数填补缺失值，并把异常值 120 截断到合理上限 20。' },
  ];
  const [mode, setMode] = useState<CleaningMode>('none');
  const values = useMemo(() => {
    if (mode === 'none') {
      return raw;
    }
    if (mode === 'drop') {
      return raw.filter((value): value is number => value !== null);
    }
    const median = 14;
    if (mode === 'median') {
      return raw.map((value) => (value === null ? median : value));
    }
    return raw.map((value) => {
      if (value === null) {
        return median;
      }
      return value > 20 ? 20 : value;
    });
  }, [mode]);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：整理体检表</strong>
        <p>
          体检表里有人年龄漏填、有人身高写成 300cm：先把缺失值补上，把明显异常值修正或截断，再开始分析。
        </p>
      </div>
      <p>
        真实数据常有缺失值（空值、?、NaN）和异常值（录入错误或极端个例）。缺失值可以删除行或按列用均值/中位数填补；异常值可用检测算法发现后修正或截断（缩尾）。先清洗再建模，比直接换更复杂模型更有效。
      </p>
      <code className="formula">缺失值：删除 / 均值填补 / 中位数填补 · 异常值：检测 → 修正或截断</code>
      <div className="basics-actions">
        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === mode ? 'secondary active' : 'secondary'}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="data-clean-values">
        {values.map((value, index) => (
          <span
            key={index}
            className={
              value === null
                ? 'matrix-cell data-missing'
                : value === 120
                  ? 'matrix-cell data-outlier'
                  : value === 20
                    ? 'matrix-cell matrix-cell-active'
                    : 'matrix-cell'
            }
          >
            {value === null ? '?' : value}
          </span>
        ))}
      </div>
      <div className="basics-example">
        <strong>处理说明</strong>
        <p>{modes.find((item) => item.id === mode)?.note}</p>
      </div>
      <div className="basics-readout">
        <span>当前数值：{values.map((value) => (value === null ? '?' : value)).join('、')}</span>
        <span>异常值：120（明显偏离 12–15 的常见范围）</span>
        <span>缺失值：第 3 个位置的 ?</span>
      </div>
    </article>
  );
}










