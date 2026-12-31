import { LifeExample } from '../components/LifeExample';

const TRAINING_LOOP = [
  { title: '拿出一道题', desc: '给出一套房子的面积、房间数和真实成交价' },
  { title: '先算一次', desc: '用 w₁、w₂、b 算出一个预测房价' },
  { title: '看差多少', desc: '比较预测房价和真实成交价，得出一个误差' },
  { title: '想怎么改', desc: '判断 w₁、w₂、b 往哪边调，误差会变小' },
  { title: '稍微改一点', desc: 'w₁、w₂、b 各挪一小步；改太多容易走过头' },
  { title: '多练几轮', desc: '重复以上步骤，再用没练过的题检查' },
];

const WHY_TOPICS = [
  { plain: '把现实变成数字', term: '数据与特征' },
  { plain: '批量算乘法加法', term: '线性代数' },
  { plain: '把结果变成概率', term: '概率与信息论' },
  { plain: '让公式能拐弯、能组合', term: '线性层 / 激活函数 / 特征交叉' },
  { plain: '衡量错了多少', term: '损失函数' },
  { plain: '判断 w₁、w₂、b 怎么改', term: '微积分 / 反向传播' },
  { plain: '真正动手改 w₁、w₂、b', term: '梯度下降 / 优化器' },
  { plain: '用没见过的题检查', term: '泛化与评估' },
];

type BasicsOverviewPageProps = {
  onStartPath: () => void;
};

export function BasicsOverviewPage({ onStartPath }: BasicsOverviewPageProps) {
  return (
    <article className="model-page basics-page">
      <header className="hero">
        <span className="eyebrow">基础概念 · 先看全局</span>
        <h1>
          模型是什么？
          <span>How Models Learn</span>
        </h1>
        <LifeExample text="预测房价：给公式面积和房间数，它算出一个接近真实成交价的预测值。" />
        <p className="lead">
          不用先背名词。机器学习只做一件事：从例子里找规律，看到新输入时给出接近正确答案的预测。
        </p>
      </header>

      <section className="overview-panel" aria-label="模型与训练总览">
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
            <h3>训练 = 反复改公式里的数</h3>
            <p>
              公式里的 w₁、w₂、b 一开始都是乱猜的，算出的房价当然不准。训练就是不断重复：先算一次预测，再看差了多少，然后分别判断 w₁、w₂、b 该往哪边改，最后稍微改一点。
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
            w₁、w₂、b 调好后就不再变了，模型只拿新输入算预测。只有在没参与训练的题上也做对，才算真的学会规律，而不是背答案。
          </p>
        </div>
      </section>

      <div className="basics-actions">
        <button type="button" className="secondary" onClick={onStartPath}>
          进入学习路线 →
        </button>
      </div>
    </article>
  );
}
