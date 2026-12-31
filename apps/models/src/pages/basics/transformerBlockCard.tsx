import { useState } from 'react';

export function TransformerBlockCard() {
  const stages = [
    { name: 'Token 嵌入 + 位置编码', detail: '输入 Token ID → 嵌入向量，加位置编码；形状保持 (序列长度, d)' },
    { name: '多头注意力', detail: '跨 Token 交换信息；解码器使用因果掩码防止看到未来' },
    { name: 'Add & LayerNorm', detail: '残差连接 x + Attention(x)，再做层归一化稳定数值' },
    { name: '前馈网络 FFN', detail: '对每个 Token 独立升维 (通常 4d) → 激活 → 降维回 d' },
    { name: 'Add & LayerNorm', detail: '第二次残差与层归一化，输出维度仍为 d' },
    { name: '重复 N 层 → 输出头', detail: '把同一个块堆叠 N 层，最后接线性层 + Softmax 输出概率' },
  ];
  const [selected, setSelected] = useState(0);
  return (
    <article className="basics-card">
      <p>
        Transformer 块（Transformer Block）是 Transformer 的核心重复单元：先做多头注意力让 Token 之间交换信息，经 Add & LayerNorm 稳定后再做逐 Token 的前馈网络 FFN，再次 Add & LayerNorm。整个块输入输出形状相同，所以可以连续堆叠 N 层（如 12、24、96 层）形成大模型。
      </p>
      <code className="formula">
        x ← x + MultiHeadAttention(LayerNorm(x)) · x ← x + FFN(LayerNorm(x))
      </code>
      <div className="basics-actions">
        {stages.map((stage, index) => (
          <button
            key={stage.name}
            type="button"
            className={index === selected ? 'secondary active' : 'secondary'}
            onClick={() => setSelected(index)}
          >
            {index + 1}. {stage.name}
          </button>
        ))}
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 256" role="img" aria-label="Transformer 块内部数据流">
          {stages.map((stage, index) => {
            const y = 8 + index * 40;
            return (
              <g key={stage.name}>
                <rect
                  x="34"
                  y={y}
                  width="232"
                  height="28"
                  rx="7"
                  fill={index === selected ? 'var(--accent)' : 'var(--surface-2)'}
                  fillOpacity={index === selected ? 0.35 : 1}
                  stroke={index === selected ? 'var(--accent)' : 'var(--border)'}
                  strokeWidth={index === selected ? 2 : 1}
                />
                <text x="150" y={y + 18} textAnchor="middle" className="chart-tick">
                  {stage.name}
                </text>
                {index < stages.length - 1 && (
                  <line x1="150" y1={y + 28} x2="150" y2={y + 40} stroke="var(--muted)" />
                )}
              </g>
            );
          })}
        </svg>
      </figure>
      <div className="basics-example">
        <strong>生活例子：流水线多个相同工位</strong>
        <p>
          一个 Transformer 块像一条标准加工工位：先开会交流（注意力），再各自整理（FFN），然后把原始材料和加工结果一起传到下一个工位（残差）；同一条工位重复 96 次，就完成了深层理解。
        </p>
      </div>
      <div className="basics-readout">
        <span>当前步骤：{stages[selected].name}</span>
        <span>{stages[selected].detail}</span>
        <span>输入输出形状不变，因此可以堆叠 N 层</span>
        <span>GPT/BERT 都是这套块的编码器或解码器堆叠</span>
      </div>
    </article>
  );
}
