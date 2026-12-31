import type { ReactNode } from 'react';

type CompareCardProps = {
  title: string;
  english: string;
  leftTitle: string;
  rightTitle: string;
  leftNote: string;
  rightNote: string;
  children: ReactNode;
};

function CompareCard({
  title,
  english,
  leftTitle,
  rightTitle,
  leftNote,
  rightNote,
  children,
}: CompareCardProps) {
  return (
    <article className="compare-card">
      <h2>
        {title}
        <span className="basics-english">{english}</span>
      </h2>
      <div className="compare-sides">
        <div className="compare-side">
          <strong>{leftTitle}</strong>
          {children}
          <p>{leftNote}</p>
        </div>
        <span className="compare-vs">VS</span>
        <div className="compare-side">
          <strong>{rightTitle}</strong>
          <p>{rightNote}</p>
        </div>
      </div>
    </article>
  );
}

function L1L2Visual() {
  return (
    <svg viewBox="0 0 220 120" role="img" aria-label="L1 菱形与 L2 圆形对比">
      <polygon points="52,14 90,60 52,106 14,60" fill="none" stroke="var(--accent)" strokeWidth="2" />
      <circle cx="52" cy="60" r="4" fill="var(--accent)" />
      <text x="52" y="118" textAnchor="middle" className="chart-tick">L1</text>
      <circle cx="166" cy="60" r="46" fill="none" stroke="var(--c2)" strokeWidth="2" />
      <circle cx="198" cy="46" r="4" fill="var(--c2)" />
      <text x="166" y="118" textAnchor="middle" className="chart-tick">L2</text>
    </svg>
  );
}

function NormVisual() {
  const cells = Array.from({ length: 12 }, (_, index) => index);
  return (
    <div className="compare-norm">
      <div>
        <div className="compare-grid" style={{ gridTemplateColumns: 'repeat(4, 18px)' }}>
          {cells.map((cell) => (
            <i key={`bn-${cell}`} className={cell % 4 === 1 ? 'compare-cell-active' : 'compare-cell'} />
          ))}
        </div>
        <small>按列统计（跨样本）</small>
      </div>
      <div>
        <div className="compare-grid" style={{ gridTemplateColumns: 'repeat(4, 18px)' }}>
          {cells.map((cell) => (
            <i key={`ln-${cell}`} className={Math.floor(cell / 4) === 1 ? 'compare-cell-active-alt' : 'compare-cell'} />
          ))}
        </div>
        <small>按行统计（跨特征）</small>
      </div>
    </div>
  );
}

function PrecisionRecallVisual() {
  return (
    <svg viewBox="0 0 220 100" role="img" aria-label="精确率与召回率示意">
      <rect x="14" y="18" width="192" height="26" rx="6" fill="var(--surface-2)" stroke="var(--border)" />
      <rect x="14" y="18" width="88" height="26" rx="6" fill="var(--c4)" opacity="0.7" />
      <text x="110" y="62" textAnchor="middle" className="chart-tick">精确率 = TP / (TP+FP)</text>
      <text x="110" y="82" textAnchor="middle" className="chart-tick">召回率 = TP / (TP+FN)</text>
    </svg>
  );
}

function CrossEntropyVisual() {
  return (
    <svg viewBox="0 0 220 100" role="img" aria-label="交叉熵等于熵加 KL 散度">
      <rect x="18" y="42" width="184" height="26" rx="6" fill="var(--surface-2)" stroke="var(--border)" />
      <rect x="18" y="42" width="108" height="26" rx="6" fill="var(--c1)" opacity="0.75" />
      <rect x="126" y="42" width="76" height="26" rx="6" fill="var(--c2)" opacity="0.75" />
      <text x="72" y="60" textAnchor="middle" className="chart-tick">H(p) 熵</text>
      <text x="164" y="60" textAnchor="middle" className="chart-tick">KL(p‖q)</text>
      <text x="110" y="86" textAnchor="middle" className="chart-tick">H(p,q) = H(p) + KL(p‖q)</text>
    </svg>
  );
}

function MseMaeVisual() {
  return (
    <svg viewBox="0 0 220 110" role="img" aria-label="MSE 平方曲线与 MAE 绝对值折线">
      <line x1="18" y1="92" x2="202" y2="92" stroke="var(--border)" />
      <polyline points="20,88 60,32 100,10 140,32 180,88" fill="none" stroke="var(--c2)" strokeWidth="2.2" />
      <polyline points="20,88 100,6 110,10 190,88" fill="none" stroke="var(--c1)" strokeWidth="2.2" strokeDasharray="4 3" />
      <text x="110" y="106" textAnchor="middle" className="chart-tick">误差大小</text>
    </svg>
  );
}

function EncodingVisual() {
  return (
    <svg viewBox="0 0 220 120" role="img" aria-label="标签编码与独热编码对比">
      <text x="10" y="20" className="chart-tick">标签编码 红=0 绿=1 蓝=2</text>
      <rect x="10" y="28" width="44" height="18" rx="4" fill="var(--c1)" opacity="0.35" />
      <rect x="60" y="28" width="44" height="18" rx="4" fill="var(--c1)" opacity="0.55" />
      <rect x="110" y="28" width="44" height="18" rx="4" fill="var(--c1)" opacity="0.75" />
      <text x="32" y="41" textAnchor="middle" className="chart-tick">0 红</text>
      <text x="82" y="41" textAnchor="middle" className="chart-tick">1 绿</text>
      <text x="132" y="41" textAnchor="middle" className="chart-tick">2 蓝</text>
      <text x="10" y="70" className="chart-tick">独热编码 只有一个位置为 1</text>
      {[0, 1, 2].map((row) => (
        <g key={row}>
          <rect
            x={10 + row * 26}
            y={80}
            width="22"
            height="22"
            rx="4"
            fill={row === 0 ? 'var(--c2)' : 'var(--surface-2)'}
            stroke="var(--border)"
          />
          <rect
            x={36 + row * 26}
            y={80}
            width="22"
            height="22"
            rx="4"
            fill={row === 1 ? 'var(--c2)' : 'var(--surface-2)'}
            stroke="var(--border)"
          />
          <rect
            x={62 + row * 26}
            y={80}
            width="22"
            height="22"
            rx="4"
            fill={row === 2 ? 'var(--c2)' : 'var(--surface-2)'}
            stroke="var(--border)"
          />
        </g>
      ))}
      <text x="140" y="95" className="chart-tick">任意两类距离相等</text>
    </svg>
  );
}

function MissingVisual() {
  return (
    <svg viewBox="0 0 220 110" role="img" aria-label="删除缺失行与中位数填补对比">
      <text x="10" y="20" className="chart-tick">删除缺失行</text>
      <rect x="10" y="28" width="74" height="18" rx="4" fill="var(--c1)" opacity="0.55" />
      <rect x="92" y="28" width="24" height="18" rx="4" fill="var(--surface-2)" stroke="var(--border)" />
      <text x="150" y="42" className="chart-tick">样本变少</text>
      <text x="10" y="70" className="chart-tick">中位数填补</text>
      <rect x="10" y="78" width="74" height="18" rx="4" fill="var(--c2)" opacity="0.55" />
      <rect x="92" y="78" width="24" height="18" rx="4" fill="var(--c2)" opacity="0.8" />
      <rect x="124" y="78" width="26" height="18" rx="4" fill="var(--c2)" opacity="0.55" />
      <text x="158" y="92" className="chart-tick">保留全部样本</text>
    </svg>
  );
}

function ExploreVisual() {
  return (
    <svg viewBox="0 0 220 110" role="img" aria-label="探索与利用比例条">
      <text x="10" y="20" className="chart-tick">ε 小：更多利用当前最优</text>
      <rect x="10" y="28" width="180" height="18" rx="5" fill="var(--c1)" opacity="0.7" />
      <rect x="10" y="28" width="36" height="18" rx="5" fill="var(--c2)" opacity="0.8" />
      <text x="10" y="68" className="chart-tick">ε 大：更多探索新动作</text>
      <rect x="10" y="76" width="180" height="18" rx="5" fill="var(--c1)" opacity="0.7" />
      <rect x="10" y="76" width="108" height="18" rx="5" fill="var(--c2)" opacity="0.8" />
      <text x="120" y="89" className="chart-tick">蓝=探索 红=利用</text>
    </svg>
  );
}

export function BasicsComparePage() {
  return (
    <article className="model-page basics-page">
      <header className="hero">
        <span className="eyebrow">基础概念 · 易混对比 Compare</span>
        <h1>
          容易混淆的概念
          <span>Concept Comparisons</span>
        </h1>
        <p className="lead">
          并排对比最容易混淆的概念：先看图形差异，再记一句区别，避免“看起来都差不多”的误解。
        </p>
      </header>

      <section className="compare-cards" aria-label="易混概念对比">
        <CompareCard
          title="L1 vs L2 正则化"
          english="L1 vs L2 Regularization"
          leftTitle="L1（Lasso）"
          rightTitle="L2（Ridge）"
          leftNote="约束形状是菱形，最优解容易落在坐标轴上，产生 0 权重（稀疏、特征选择）。"
          rightNote="约束形状是圆形，权重整体平滑收缩但很少变成 0，适合处理共线性。"
        >
          <L1L2Visual />
        </CompareCard>

        <CompareCard
          title="Batch Norm vs Layer Norm"
          english="Batch Norm vs Layer Norm"
          leftTitle="Batch Norm"
          rightTitle="Layer Norm"
          leftNote="同一特征跨样本统计均值和方差，适合 CNN 大 batch 训练。"
          rightNote="同一样本跨特征统计，不依赖 batch 大小，适合 Transformer 和变长序列。"
        >
          <NormVisual />
        </CompareCard>

        <CompareCard
          title="精确率 vs 召回率"
          english="Precision vs Recall"
          leftTitle="精确率 Precision"
          rightTitle="召回率 Recall"
          leftNote="关注“报出来的是否准确”：分母是 TP+FP，阈值调高通常精确率上升。"
          rightNote="关注“该找的是否漏掉”：分母是 TP+FN，阈值调高通常召回率下降。"
        >
          <PrecisionRecallVisual />
        </CompareCard>

        <CompareCard
          title="交叉熵 vs KL 散度"
          english="Cross-Entropy vs KL Divergence"
          leftTitle="交叉熵 H(p,q)"
          rightTitle="KL 散度 KL(p‖q)"
          leftNote="真实分布 p 自身的熵加上两个分布的差异；模型训练直接最小化交叉熵。"
          rightNote="只衡量分布差异，p=q 时为 0；不对称，不是严格意义上的距离。"
        >
          <CrossEntropyVisual />
        </CompareCard>

        <CompareCard
          title="Bagging vs Boosting"
          english="Bagging vs Boosting"
          leftTitle="Bagging（并行）"
          rightTitle="Boosting（串行）"
          leftNote="多个模型独立训练后平均/投票，主要降低方差；例如随机森林。"
          rightNote="后一个模型专门拟合前一个模型的残差，主要降低偏差；例如 AdaBoost、梯度提升树。"
        >
          <svg viewBox="0 0 220 100" role="img" aria-label="Bagging 并行平均与 Boosting 串行拟合">
            <rect x="12" y="14" width="38" height="20" rx="4" fill="var(--c1)" opacity="0.7" />
            <rect x="12" y="40" width="38" height="20" rx="4" fill="var(--c1)" opacity="0.5" />
            <rect x="12" y="66" width="38" height="20" rx="4" fill="var(--c1)" opacity="0.3" />
            <path d="M56 24 H88 M56 50 H88 M56 76 H88" stroke="var(--muted)" />
            <path d="M88 24 L112 50 M88 50 H112 M88 76 L112 50" stroke="var(--accent)" />
            <rect x="114" y="38" width="34" height="24" rx="4" fill="var(--accent)" opacity="0.7" />
            <text x="28" y="96" className="chart-tick">并行平均</text>
            <rect x="160" y="12" width="34" height="20" rx="4" fill="var(--c2)" opacity="0.7" />
            <path d="M177 34 V44" stroke="var(--muted)" />
            <rect x="160" y="46" width="34" height="20" rx="4" fill="var(--c2)" opacity="0.5" />
            <path d="M177 68 V78" stroke="var(--muted)" />
            <rect x="160" y="80" width="34" height="20" rx="4" fill="var(--c2)" opacity="0.3" />
            <text x="177" y="112" textAnchor="middle" className="chart-tick">串行拟合残差</text>
          </svg>
        </CompareCard>

        <CompareCard
          title="标签编码 vs 独热编码"
          english="Label Encoding vs One-Hot Encoding"
          leftTitle="标签编码"
          rightTitle="独热编码"
          leftNote="把类别映射成 0、1、2 等整数，节省维度，但会制造虚假的大小顺序与距离。"
          rightNote="每个类别一个 0/1 向量，任意两类距离相同，适合线性模型和神经网络输入。"
        >
          <EncodingVisual />
        </CompareCard>

        <CompareCard
          title="删除缺失 vs 填补缺失"
          english="Drop vs Impute Missing Values"
          leftTitle="删除缺失行"
          rightTitle="填补缺失值"
          leftNote="简单直接，但样本量少或缺失不随机时会丢失信息、引入偏差。"
          rightNote="用均值、中位数或模型预测补全，保留更多样本；注意只用训练集统计量避免数据泄露。"
        >
          <MissingVisual />
        </CompareCard>

        <CompareCard
          title="探索 vs 利用"
          english="Exploration vs Exploitation"
          leftTitle="探索 Exploration"
          rightTitle="利用 Exploitation"
          leftNote="随机尝试新动作获取信息，短期收益低但能发现更好的策略。"
          rightNote="选择当前估计最好的动作，短期收益高，但可能长期困在次优选择。"
        >
          <ExploreVisual />
        </CompareCard>

        <CompareCard
          title="MSE vs MAE"
          english="MSE vs MAE"
          leftTitle="MSE / RMSE"
          rightTitle="MAE"
          leftNote="误差平方，对大离群值非常敏感；曲线光滑、梯度随误差变大。"
          rightNote="误差绝对值，对离群值更稳健；但零点附近梯度不光滑。"
        >
          <MseMaeVisual />
        </CompareCard>
      </section>
    </article>
  );
}
