import { useState } from 'react';
import { BASIC_CONCEPTS, BASIC_CONCEPT_ORDER, BASIC_GROUPS } from '../basicsConcepts';
import { BASIC_GUIDES } from '../basicsGuides';
import { readMasteredConcepts } from '../basicsProgress';

type PathStage = {
  title: string;
  english: string;
  section: string;
  goal: string;
  concepts: string[];
};

const STAGES: PathStage[] = [
  {
    title: '数据与特征',
    english: 'Data & Features',
    section: '数据与特征',
    goal: '从数据表、独热编码与数据清洗开始，再理解标量、向量、矩阵与张量形状。',
    concepts: ['sample-feature', 'data-cleaning', 'one-hot', 'tokenization', 'feature-selection', 'data-augmentation', 'shapes'],
  },
  {
    title: '线性运算',
    english: 'Linear Algebra',
    section: '数学基础 · 向量与表示 / 矩阵与分解 / 核方法与归一化',
    goal: '用点积比较方向、用矩阵批量加权、用标准化统一尺度。',
    concepts: ['dot', 'distance', 'norm', 'projection', 'matrix-meaning', 'matrix-transform', 'inverse', 'normalization'],
  },
  {
    title: '微积分基础',
    english: 'Calculus',
    section: '数学基础 · 微积分与近似',
    goal: '理解导数斜率、偏导数与梯度、链式法则以及积分累积面积。',
    concepts: ['limit', 'derivative', 'partial-derivative', 'chain-rule', 'integral'],
  },
  {
    title: '概率建模',
    english: 'Probability',
    section: '概率与信息论',
    goal: '把分数变成概率，用数据估计参数，再用贝叶斯和熵衡量分布。',
    concepts: ['distribution', 'expectation', 'joint-independent', 'covariance', 'softmax', 'lln-clt', 'confidence-interval', 'mle', 'bayes', 'markov', 'probability'],
  },
  {
    title: '模型结构',
    english: 'Model Architecture',
    section: '模型结构',
    goal: '引入非线性、特征交叉与局部窗口，让网络表达复杂边界并关注重要信息。',
    concepts: ['linear-layer', 'activation', 'decision-boundary', 'feature-crossing', 'convolution', 'pooling', 'sequence-state', 'attention-mask', 'attention', 'multi-head', 'feed-forward', 'transformer-block', 'sentence-vector', 'encoder-decoder'],
  },
  {
    title: '训练优化',
    english: 'Training',
    section: '训练与优化',
    goal: '定义损失、反向传播求梯度，再用梯度下降与优化器更新参数。',
    concepts: ['weight-initialization', 'loss', 'backprop', 'mini-batch', 'gradient-descent', 'optimizer', 'gradient-clipping'],
  },
  {
    title: '泛化与评估',
    english: 'Evaluation',
    section: '泛化与评估',
    goal: '用训练/验证划分、正则化和指标判断模型是否真正学会。',
    concepts: ['data-split', 'data-leakage', 'cross-validation', 'hyperparameter', 'overfitting', 'regularization', 'early-stopping', 'metrics', 'class-imbalance', 'roc-auc', 'pr-curve', 'calibration', 'regression-metrics'],
  },
  {
    title: '强化学习入门',
    english: 'Reinforcement Learning',
    section: '强化学习基础',
    goal: '理解智能体与环境循环、探索利用权衡，以及贝尔曼价值方程。',
    concepts: ['rl-loop', 'exploration', 'value-bellman', 'q-value', 'on-off-policy', 'policy-gradient', 'actor-critic'],
  },
];

const TRAINING_LOOP = [
  { title: '拿出一道题', desc: '给出输入 x 和正确答案 y' },
  { title: '先算一次', desc: '用现在的数算出预测 ŷ' },
  { title: '看差多少', desc: '比较 ŷ 和 y，得出一个误差' },
  { title: '想怎么改', desc: '判断每个数往哪边调，误差会变小' },
  { title: '稍微改一点', desc: '每个数挪一小步；改太多容易走过头' },
  { title: '多练几轮', desc: '重复以上步骤，再用没练过的题检查' },
];

const WHY_TOPICS = [
  { plain: '把现实变成数字', term: '数据与特征' },
  { plain: '批量算乘法加法', term: '线性代数' },
  { plain: '把结果变成概率', term: '概率与信息论' },
  { plain: '让公式能拐弯、能组合', term: '线性层 / 激活函数 / 特征交叉' },
  { plain: '衡量错了多少', term: '损失函数' },
  { plain: '判断每个数怎么改', term: '微积分 / 反向传播' },
  { plain: '真正动手改这些数', term: '梯度下降 / 优化器' },
  { plain: '用没见过的题检查', term: '泛化与评估' },
];

const glyph = (index: number) => {
  if (index === 0) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 19 L10 5 M9 19 L15 5 M14 19 L20 5" />
        <path d="M4 4 L20 20" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="13" width="4" height="7" rx="1" />
        <rect x="10" y="8" width="4" height="12" rx="1" />
        <rect x="16" y="4" width="4" height="16" rx="1" />
      </svg>
    );
  }
  if (index === 3) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="5" cy="6" r="2" />
        <circle cx="5" cy="18" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="19" cy="6" r="2" />
        <circle cx="19" cy="18" r="2" />
        <path d="M7 7 L10 11 M7 17 L10 13 M14 11 L17 7 M14 13 L17 17" />
      </svg>
    );
  }
  if (index === 4) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 18 Q8 4 21 18" />
        <circle cx="11" cy="13" r="2" />
        <path d="M13 16 L19 17" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 10 H20 M10 4 V20" />
    </svg>
  );
};

type BasicsPathPageProps = {
  onSelectConcept: (conceptId: string) => void;
};

export function BasicsPathPage({ onSelectConcept }: BasicsPathPageProps) {
  const [mastered] = useState<Set<string>>(() => readMasteredConcepts());
  const coreSlugs = BASIC_CONCEPT_ORDER.filter(
    (slug) => BASIC_GUIDES[slug]?.level === 'core',
  );
  const masteredCore = coreSlugs.filter((slug) => mastered.has(slug)).length;
  const nextCore = coreSlugs.find((slug) => !mastered.has(slug));
  const nextConcept = nextCore
    ? BASIC_CONCEPTS.find((concept) => concept.slug === nextCore)
    : undefined;
  return (
    <article className="model-page basics-page">
      <header className="hero">
        <span className="eyebrow">基础概念 · 初学者路线</span>
        <h1>
          从数据到评估
          <span>Beginner Learning Path</span>
        </h1>
        <p className="lead">
          按 {STAGES.length} 个阶段串联 {coreSlugs.length} 个核心概念，每一步都先看图、再记一句话、最后自测。
        </p>
      </header>

      <section className="overview-panel" aria-labelledby="overview-heading">
        <div className="section-head">
          <span className="eyebrow">先看全局 · Big Picture</span>
          <h2 id="overview-heading">模型是什么？怎么训练？</h2>
          <p>
            不用先背名词。机器学习只做一件事：从例子里找规律，看到新输入时给出接近正确答案的预测。
          </p>
        </div>

        <div className="overview-grid">
          <article className="overview-card">
            <h3>模型 = 一个会算数的公式</h3>
            <p>
              给它面积和房间数，它算出一个预测房价。公式里有三个一开始随便填的数：
            </p>
            <code className="formula">房价 ≈ 面积 × w₁ + 房间数 × w₂ + b</code>
            <p>
              w₁ 是“每平米大约值多少钱”，w₂ 是“每个房间大约值多少钱”，b 是基础价。这些可以调整的数，以后就叫“参数”。
            </p>
            <p>
              这里先假设各项贡献能直接相加，是最简单的模型；如果规律更复杂（比如大户型有额外溢价），以后再把公式升级。
            </p>
          </article>
          <article className="overview-card">
            <h3>训练 = 反复改这些数</h3>
            <p>
              一开始这些数都是乱猜的，预测当然不准。训练就是不断重复：先算一次预测，再看差了多少，然后想每个数该往哪边改，最后稍微改一点。
            </p>
            <p>
              重复很多轮，预测会越来越接近答案。但“学得好”不是背下训练题，而是在没见过的题上也能答对。
            </p>
          </article>
        </div>

        <div className="overview-why">
          <h3>训练就是重复这六步</h3>
          <ol className="overview-loop" aria-label="模型训练闭环">
            {TRAINING_LOOP.map((step, index) => (
              <li className="overview-loop-step" key={step.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{step.title}</strong>
                <small>{step.desc}</small>
              </li>
            ))}
          </ol>
        </div>

        <div className="overview-why">
          <h3>后面会学到的名字，各管哪一步？</h3>
          <ul className="overview-map">
            {WHY_TOPICS.map((item) => (
              <li key={item.term}>
                <strong>{item.plain}</strong>
                <span>{item.term}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="overview-note">
          <strong>学会之后呢？</strong>
          <p>
            这些数调好后就不再变了，模型只拿新输入算预测。只有在没参与训练的题上也做对，才算真的学会规律，而不是背答案。
          </p>
        </div>
      </section>

      <section className="basics-progress-panel" aria-label="核心掌握进度">
        <div className="basics-progress-head">
          <span>核心掌握进度 Mastery</span>
          <strong>
            {masteredCore} / {coreSlugs.length}
          </strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${coreSlugs.length === 0 ? 0 : (masteredCore / coreSlugs.length) * 100}%` }}
          />
        </div>
        {nextConcept ? (
          <button
            type="button"
            className="secondary basics-continue"
            onClick={() => onSelectConcept(nextConcept.slug)}
          >
            继续学习：{nextConcept.title} →
          </button>
        ) : (
          <span className="basics-complete-note">全部核心概念已掌握，可以探索进阶概念了。</span>
        )}
      </section>

      <section className="basics-path-grid" aria-label="初学者学习路线">
        {STAGES.map((stage, stageIndex) => (
          <article className="path-stage" key={stage.title}>
            <div className="path-stage-head">
              <span className="path-stage-index">{String(stageIndex + 1).padStart(2, '0')}</span>
              <span className="path-stage-mastered">
                已掌握 {stage.concepts.filter((slug) => mastered.has(slug)).length}/
                {stage.concepts.length}
              </span>
              <span className="flow-stage-icon">{glyph(stageIndex)}</span>
            </div>
            <h2>{stage.title}</h2>
            <span className="category-card-english">{stage.english}</span>
            <span className="path-stage-section">{stage.section}</span>
            <p className="path-stage-goal">{stage.goal}</p>
            <div className="path-stage-chips">
              {stage.concepts.map((slug) => {
                const concept = BASIC_CONCEPTS.find((item) => item.slug === slug);
                if (!concept) {
                  return null;
                }
                return (
                  <button
                    type="button"
                    className={
                      mastered.has(slug)
                        ? 'path-concept-chip path-concept-chip-done'
                        : 'path-concept-chip'
                    }
                    key={slug}
                    onClick={() => onSelectConcept(slug)}
                  >
                    <span>
                      {concept.title}
                      {mastered.has(slug) && <em>已掌握 ✓</em>}
                    </span>
                    <small>{concept.tagline}</small>
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </section>

      <section className="basics-sequence" aria-label="全部概念逻辑顺序">
        <div className="basics-section-head">
          <div>
            <h2>全部概念逻辑顺序</h2>
            <span className="category-card-english">All Concepts in Learning Order</span>
          </div>
          <span className="category-card-english">
            共 {BASIC_CONCEPTS.length} 个 · 核心 {coreSlugs.length} 个
          </span>
        </div>
        <div className="sequence-groups">
          {BASIC_GROUPS.map((group, groupIndex) => (
            <section className="sequence-group" key={group.id}>
              <div className="sequence-group-head">
                <span className="sequence-group-index">
                  {String(groupIndex + 1).padStart(2, '0')}
                </span>
                <strong>{group.label}</strong>
                <span>{group.english}</span>
                <span className="sequence-group-count">{group.concepts.length} 个概念</span>
              </div>
              <p className="sequence-group-description">{group.description}</p>
              <div className="sequence-subgroups">
                {(group.sections ?? [
                  {
                    id: group.id,
                    label: '',
                    english: '',
                    description: '',
                    concepts: group.concepts,
                  },
                ]).map((section) => (
                  <div className="sequence-subgroup" key={section.id}>
                    {section.label && (
                      <div className="sequence-subgroup-head">
                        <strong>{section.label}</strong>
                        <span>{section.english}</span>
                      </div>
                    )}
                    <ol className="sequence-list">
                      {section.concepts.map((slug) => {
                        const concept = BASIC_CONCEPTS.find((item) => item.slug === slug);
                        const guide = BASIC_GUIDES[slug];
                        const order = BASIC_CONCEPT_ORDER.indexOf(slug) + 1;
                        if (!concept) {
                          return null;
                        }
                        return (
                          <li key={slug}>
                            <button
                              type="button"
                              className={
                                mastered.has(slug)
                                  ? 'sequence-item sequence-item-done'
                                  : 'sequence-item'
                              }
                              onClick={() => onSelectConcept(slug)}
                            >
                              <span className="sequence-index">
                                {String(order).padStart(2, '0')}
                              </span>
                              <span className="sequence-title">
                                {concept.title}
                                <em>{concept.english}</em>
                              </span>
                              <span
                                className={`level-pill level-pill-${guide?.level ?? 'advanced'}`}
                              >
                                {guide?.level === 'core' ? '核心' : '进阶'}
                              </span>
                              {mastered.has(slug) && (
                                <span className="sequence-done">已掌握 ✓</span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <div className="basics-example basics-path-note">
        <strong>怎么快速掌握？</strong>
        <p>
          每个概念先看「一句话记住」和交互图，再点击关联模型看真实应用；能独立答出「学完自测」里的问题，就进入下一阶段。路线完成后，可以回到左侧分类继续探索进阶概念。
        </p>
      </div>
    </article>
  );
}
