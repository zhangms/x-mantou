import { useMemo, useState, type ComponentType } from 'react';

export const RL_COMPONENTS: Record<string, ComponentType> = {
  'rl-loop': RlLoopCard,
  exploration: ExplorationCard,
  'value-bellman': ValueBellmanCard,
  'q-value': QValueCard,
  'on-off-policy': OnOffPolicyCard,
  'policy-gradient': PolicyGradientCard,
  'actor-critic': ActorCriticCard,
};









































































































































function OnOffPolicyCard() {
  const [mode, setMode] = useState<'on-policy' | 'off-policy'>('off-policy');
  const isOffPolicy = mode === 'off-policy';
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：学开车</strong>
        <p>
          自己边开边根据当前驾驶习惯调整（on-policy，数据必须来自当前自己）；看教练录像学习并更新自己的驾驶策略（off-policy，行为来自教练，目标是自己），后者还能反复回放旧录像（经验回放）。
        </p>
      </div>
      <p>
        同策略（On-policy）指采样数据的策略和正在更新的策略是同一个，例如 SARSA 用实际执行的下一个动作 a′ 更新；异策略（Off-policy）指用另一个行为策略采集数据，去更新目标策略，例如 Q-Learning 用 max Q(s′,a*) 作为目标，因此可以复用旧经验与经验回放。
      </p>
      <code className="formula">
        {isOffPolicy
          ? 'Q-Learning（off-policy）：Q(s,a) ← Q + α[r + γ maxₐ′ Q(s′,a′) − Q]'
          : 'SARSA（on-policy）：Q(s,a) ← Q + α[r + γ Q(s′,a′) − Q]，a′ ~ π'}
      </code>
      <div className="basics-actions">
        <button
          type="button"
          className={!isOffPolicy ? 'secondary active' : 'secondary'}
          onClick={() => setMode('on-policy')}
        >
          同策略 SARSA
        </button>
        <button
          type="button"
          className={isOffPolicy ? 'secondary active' : 'secondary'}
          onClick={() => setMode('off-policy')}
        >
          异策略 Q-Learning
        </button>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 168" role="img" aria-label="行为策略与目标策略关系">
          <rect x="16" y="28" width="108" height="48" rx="10" fill="var(--surface-2)" stroke="var(--c1)" />
          <text x="70" y="48" textAnchor="middle" className="chart-tick">行为策略 π_b</text>
          <text x="70" y="64" textAnchor="middle" className="chart-tick">采样动作与环境交互</text>
          <rect x="176" y="28" width="108" height="48" rx="10" fill="var(--surface-2)" stroke="var(--c2)" />
          <text x="230" y="48" textAnchor="middle" className="chart-tick">目标策略 π_t</text>
          <text x="230" y="64" textAnchor="middle" className="chart-tick">
            {isOffPolicy ? 'max Q 更新目标' : '当前策略本身'}
          </text>
          <path
            d="M124 52 H176"
            stroke={isOffPolicy ? 'var(--accent)' : 'var(--muted)'}
            strokeWidth="2"
            strokeDasharray={isOffPolicy ? '5 4' : '0'}
          />
          <text x="150" y="42" textAnchor="middle" className="chart-tick">
            {isOffPolicy ? '≠ 可复用旧数据' : '= 数据必须新鲜'}
          </text>
          <rect x="54" y="104" width="192" height="42" rx="10" fill="var(--surface-2)" stroke="var(--border)" />
          <text x="150" y="122" textAnchor="middle" className="chart-tick">
            {isOffPolicy ? '经验池 / 旧轨迹 / 行为策略' : '当前策略自己探索的新样本'}
          </text>
          <text x="150" y="138" textAnchor="middle" className="chart-tick">训练数据来源</text>
        </svg>
      </figure>
      <div className="basics-readout">
        <span>{isOffPolicy ? 'Off-policy：行为策略 ≠ 目标策略' : 'On-policy：行为策略 = 目标策略'}</span>
        <span>{isOffPolicy ? '可以用经验回放、离线数据，样本效率更高' : '数据必须由当前策略产生，旧数据过期'}</span>
        <span>{isOffPolicy ? '代表：Q-Learning、DQN、RLHF 离线偏好' : '代表：SARSA、REINFORCE、PPO（在线采样）'}</span>
        <span>{isOffPolicy ? 'Q-Learning 目标：r + γ maxₐ′ Q(s′,a′)' : 'SARSA 目标：r + γ Q(s′,a′)'}</span>
      </div>
    </article>
  );
}





function ActorCriticCard() {
  const [mode, setMode] = useState<'policy' | 'actor-critic'>('actor-critic');
  const isActorCritic = mode === 'actor-critic';
  const variance = isActorCritic ? 0.32 : 0.82;
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：运动员与教练</strong>
        <p>
          运动员（Actor）负责尝试投篮动作，教练（Critic）在旁边根据比赛局面判断“这次出手比预期好多少”，把评价反馈给运动员。没有教练时，只能等最终输赢才反思，学习慢且波动大。
        </p>
      </div>
      <p>
        Actor-Critic（演员-评论家）结合了策略梯度和值函数：Actor 是策略网络，负责输出动作概率并更新策略；Critic 是价值网络，负责估计当前状态的价值 V(s) 或优势 A(s,a)，给 Actor 提供“这个动作比预期好多少”的低方差反馈信号。PPO 与 RLHF 都采用 Actor-Critic 思想。
      </p>
      <code className="formula">
        Critic：δ = r + γV(s′) − V(s) · Actor：θ ← θ + η·δ·∇log π(a|s)
      </code>
      <div className="basics-actions">
        <button
          type="button"
          className={!isActorCritic ? 'secondary active' : 'secondary'}
          onClick={() => setMode('policy')}
        >
          纯策略梯度（无 Critic）
        </button>
        <button
          type="button"
          className={isActorCritic ? 'secondary active' : 'secondary'}
          onClick={() => setMode('actor-critic')}
        >
          Actor-Critic（有 Critic）
        </button>
      </div>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 176" role="img" aria-label="Actor 与 Critic 交互回路">
          <rect x="12" y="60" width="70" height="46" rx="10" fill="var(--surface-2)" stroke="var(--border)" />
          <text x="47" y="80" textAnchor="middle" className="chart-tick">Actor π</text>
          <text x="47" y="96" textAnchor="middle" className="chart-tick">选择动作</text>
          <rect x="216" y="60" width="74" height="46" rx="10" fill="var(--surface-2)" stroke="var(--accent)" />
          <text x="253" y="80" textAnchor="middle" className="chart-tick">环境 Env</text>
          <text x="253" y="96" textAnchor="middle" className="chart-tick">返回奖励</text>
          <line x1="82" y1="78" x2="216" y2="78" stroke="var(--c1)" strokeWidth="2" />
          <text x="149" y="70" textAnchor="middle" className="chart-tick">动作 a</text>
          <line x1="216" y1="96" x2="82" y2="96" stroke="var(--c2)" strokeWidth="2" />
          <text x="149" y="112" textAnchor="middle" className="chart-tick">状态 s′ + 奖励 r</text>
          {isActorCritic && (
            <g>
              <rect x="108" y="122" width="96" height="42" rx="10" fill="var(--surface-2)" stroke="var(--c4)" />
              <text x="156" y="140" textAnchor="middle" className="chart-tick">Critic V(s)</text>
              <text x="156" y="155" textAnchor="middle" className="chart-tick">估计优势 δ</text>
              <line x1="150" y1="122" x2="82" y2="96" stroke="var(--c4)" strokeWidth="1.8" strokeDasharray="4 3" />
              <text x="128" y="34" textAnchor="middle" className="chart-tick" fill="var(--c4)">指导 Actor 更新</text>
            </g>
          )}
          <text x="150" y="24" textAnchor="middle" className="chart-tick">
            {isActorCritic ? 'Actor + Critic 实时反馈' : '只靠采样回报，梯度方差大'}
          </text>
        </svg>
      </figure>
      <div className="softmax-bars">
        <div className="softmax-row">
          <span>梯度方差</span>
          <div className="softmax-track">
            <div className="softmax-fill" style={{ width: `${variance * 100}%` }} />
          </div>
          <span className="softmax-value">{variance.toFixed(2)}</span>
        </div>
      </div>
      <div className="basics-readout">
        <span>{isActorCritic ? '启用 Critic：用优势 δ 代替整段回报' : '无 Critic：用采样累计回报估计梯度'}</span>
        <span>梯度方差相对估计：{variance.toFixed(2)}</span>
        <span>Actor 更新策略概率，Critic 回归估计价值</span>
        <span>PPO / RLHF：Actor 生成回答，Critic / 奖励模型打分</span>
      </div>
    </article>
  );
}





function QValueCard() {
  const actions = ['上', '右', '下', '左'];
  const [selected, setSelected] = useState(4);
  const qValues = (stateIndex: number) =>
    [1.2, 0.8, 0.3, -0.2].map(
      (base, actionIndex) => base + (((stateIndex * 3 + actionIndex * 7) % 5) - 2) * 0.1,
    );
  const stateValues = Array.from({ length: 9 }, (_, index) => {
    const values = qValues(index);
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  });
  const currentQ = qValues(selected);
  const currentV = stateValues[selected];
  const advantages = currentQ.map((value) => value - currentV);
  const bestAction = currentQ.indexOf(Math.max(...currentQ));
  const minQ = Math.min(...currentQ);
  const maxQ = Math.max(...currentQ);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：下棋时评估每一手</strong>
        <p>
          V(s) 像“这个棋局目前整体怎么样”，Q(s,a) 像“如果我现在走这一步会怎样”；优势 A 则回答“这一步比当前局面平均水平更好还是更差”。
        </p>
      </div>
      <p>
        Q 值 Q(s,a) 表示在状态 s 采取动作 a 后能获得的期望累计回报，同时依赖状态和动作；状态价值 V(s) 则概括状态本身有多好。优势函数 A(s,a) = Q(s,a) − V(s) 表示这个动作比状态基准水平好多少，是 Actor-Critic 与 RLHF 中降低策略梯度方差的核心量。
      </p>
      <code className="formula">
        Q(s,a) = E[回报 | s,a] · A(s,a) = Q(s,a) − V(s)
      </code>
      <div className="rl-grid">
        {stateValues.map((value, index) => (
          <button
            key={index}
            type="button"
            className={index === selected ? 'rl-cell rl-cell-active' : 'rl-cell'}
            onClick={() => setSelected(index)}
          >
            <span>s{index}</span>
            <strong>{value.toFixed(2)}</strong>
          </button>
        ))}
      </div>
      <div className="softmax-bars">
        {actions.map((action, index) => (
          <div className="softmax-row" key={action}>
            <span>动作 {action}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{
                  width: `${Math.max(
                    4,
                    ((currentQ[index] - minQ) / Math.max(0.001, maxQ - minQ)) * 100,
                  )}%`,
                }}
              />
            </div>
            <span className="softmax-value">{currentQ[index].toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="basics-readout">
        <span>当前状态 s{selected}：V(s) = {currentV.toFixed(2)}</span>
        <span>Q(s,a) = [{currentQ.map((value) => value.toFixed(2)).join(', ')}]</span>
        <span>优势 A(s,a) = [{advantages.map((value) => value.toFixed(2)).join(', ')}]</span>
        <span>最佳动作：{actions[bestAction]}，优势 = {advantages[bestAction].toFixed(2)}</span>
        <span>Q-Learning 用 maxₐ Q(s′,a′) 更新目标；优势为正表示比基准更好</span>
      </div>
    </article>
  );
}























function PolicyGradientCard() {
  const actionNames = ['A', 'B', 'C'];
  const rewards = [1, 0.3, -0.4];
  const softmax = (logits: number[]) => {
    const exps = logits.map((value) => Math.exp(value));
    const sum = exps.reduce((total, value) => total + value, 0);
    return exps.map((value) => value / sum);
  };
  type PolicyState = {
    logits: number[];
    steps: number;
    lastAction: number;
    lastReward: number;
  };
  const [state, setState] = useState<PolicyState>({
    logits: [0, 0, 0],
    steps: 0,
    lastAction: -1,
    lastReward: 0,
  });
  const probabilities = softmax(state.logits);
  const runSteps = (count: number) => {
    setState((current) => {
      let logits = [...current.logits];
      let steps = current.steps;
      let lastAction = current.lastAction;
      let lastReward = current.lastReward;
      for (let step = 0; step < count; step += 1) {
        const probs = softmax(logits);
        const random = ((Math.sin((steps + 1) * 12.9898) * 43758.5453) % 1 + 1) % 1;
        let threshold = 0;
        let chosen = probabilities.length - 1;
        for (let index = 0; index < probs.length; index += 1) {
          threshold += probs[index];
          if (random <= threshold) {
            chosen = index;
            break;
          }
        }
        const noise = Math.sin((steps + 1) * 4.7) * 0.2;
        const reward = rewards[chosen] + noise;
        logits = logits.map((value, index) =>
          index === chosen ? Math.max(-3, Math.min(3, value + 0.25 * reward)) : value,
        );
        lastAction = chosen;
        lastReward = reward;
        steps += 1;
      }
      return { logits, steps, lastAction, lastReward };
    });
  };
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：练习投篮方式</strong>
        <p>
          你有三种投篮方式（动作 A/B/C）。每次选一种试投，命中得分高就下次更倾向这种姿势，没中就减少选择；策略梯度就是这样靠奖励直接调整动作概率。
        </p>
      </div>
      <p>
        策略（Policy）是状态到动作概率分布的映射。策略梯度方法直接调整策略参数：执行动作并拿到奖励后，用“奖励 × log 概率的梯度”更新，让高回报动作出现的概率变大、低回报动作变小，而不是先估计 Q 值。
      </p>
      <code className="formula">
        动作概率 π(a|s) = softmax(logits) · θ ← θ + η · R · ∇ log π(a|s)
      </code>
      <div className="basics-actions">
        <button type="button" className="secondary" onClick={() => runSteps(1)}>
          训练 1 步
        </button>
        <button type="button" className="secondary" onClick={() => runSteps(20)}>
          训练 20 步
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => setState({ logits: [0, 0, 0], steps: 0, lastAction: -1, lastReward: 0 })}
        >
          重置
        </button>
      </div>
      <div className="softmax-bars">
        {actionNames.map((name, index) => (
          <div className="softmax-row" key={name}>
            <span>动作 {name}</span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${probabilities[index] * 100}%` }}
              />
            </div>
            <span className="softmax-value">{(probabilities[index] * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      <div className="basics-readout">
        <span>已训练 {state.steps} 步</span>
        <span>
          {state.lastAction >= 0
            ? `最近动作：${actionNames[state.lastAction]}，奖励 ${state.lastReward.toFixed(2)}`
            : '点击“训练”开始采样动作并更新策略'}
        </span>
        <span>真实回报预期：A(1.0) &gt; B(0.3) &gt; C(-0.4)</span>
        <span>多训练后高奖励动作概率逐渐升高</span>
      </div>
    </article>
  );
}















function RlLoopCard() {
  const [position, setPosition] = useState(0);
  const [lastAction, setLastAction] = useState('—');
  const [lastReward, setLastReward] = useState(0);
  const goal = 4;
  const step = (label: string, delta: number) => {
    if (position === goal) {
      return;
    }
    const next = Math.min(goal, Math.max(0, position + delta));
    setLastAction(label);
    setLastReward(next === goal ? 10 : -0.05);
    setPosition(next);
  };
  const reset = () => {
    setPosition(0);
    setLastAction('—');
    setLastReward(0);
  };
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：学骑自行车</strong>
        <p>
          身体感受车把是否倾斜（状态），转方向或刹车（动作），保持平衡得到“没摔倒”的奖励；练久了大脑就学会在什么状态做什么动作。
        </p>
      </div>
      <p>
        强化学习（Reinforcement Learning）里，智能体（Agent）观察环境（Environment）给出的状态，选择一个动作（Action），环境返回奖励（Reward）和下一状态（Next State），循环反复。智能体没有“正确答案”标签，只能通过奖励学会策略（Policy）。
      </p>
      <code className="formula">
        循环：状态 sₜ → 动作 aₜ → 奖励 rₜ + 新状态 sₜ₊₁ → 更新策略 π
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 130" role="img" aria-label="智能体与环境交互循环">
          <rect x="18" y="34" width="90" height="54" rx="10" fill="var(--surface-2)" stroke="var(--c1)" />
          <text x="63" y="58" textAnchor="middle" className="chart-tick">智能体 Agent</text>
          <text x="63" y="76" textAnchor="middle" className="chart-tick">策略 π</text>
          <rect x="190" y="34" width="94" height="54" rx="10" fill="var(--surface-2)" stroke="var(--accent)" />
          <text x="237" y="58" textAnchor="middle" className="chart-tick">环境 Env</text>
          <text x="237" y="76" textAnchor="middle" className="chart-tick">状态 s</text>
          <line x1="108" y1="48" x2="190" y2="48" stroke="var(--c1)" strokeWidth="2" />
          <text x="149" y="40" textAnchor="middle" className="chart-tick">动作 a</text>
          <line x1="190" y1="78" x2="108" y2="78" stroke="var(--accent)" strokeWidth="2" />
          <text x="149" y="94" textAnchor="middle" className="chart-tick">状态 s′ + 奖励 r</text>
        </svg>
      </figure>
      <div className="matrix-work">
        {Array.from({ length: 5 }, (_, index) => (
          <span
            key={index}
            className={
              index === goal
                ? 'matrix-cell matrix-cell-result'
                : index === position
                  ? 'matrix-cell matrix-cell-active'
                  : 'matrix-cell'
            }
          >
            {index === goal ? '终点' : index === position ? '智能体' : index}
          </span>
        ))}
      </div>
      <div className="basics-actions">
        <button type="button" className="secondary" onClick={() => step('左', -1)}>
          动作：左
        </button>
        <button type="button" className="secondary" onClick={() => step('右', 1)}>
          动作：右
        </button>
        <button type="button" className="secondary" onClick={reset}>
          重置
        </button>
      </div>
      <div className="basics-readout">
        <span>当前状态 s = {position}</span>
        <span>最近动作 a = {lastAction}</span>
        <span>奖励 r = {lastReward.toFixed(2)}</span>
        <span>{position === goal ? '已到达终点' : '继续选择动作'}</span>
      </div>
    </article>
  );
}

function ExplorationCard() {
  const [epsilon, setEpsilon] = useState(0.3);
  const simulation = useMemo(() => {
    const means = [0.8, 0.6, 0.4, 0.2];
    const counts = [0, 0, 0, 0];
    const totals = [0, 0, 0, 0];
    let state = 42;
    const random = () => {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    let totalReward = 0;
    for (let step = 0; step < 400; step += 1) {
      let arm = 0;
      if (random() < epsilon) {
        arm = Math.floor(random() * means.length);
      } else {
        for (let candidate = 1; candidate < means.length; candidate += 1) {
          const estimate = counts[candidate] === 0 ? 1 : totals[candidate] / counts[candidate];
          const bestEstimate = counts[arm] === 0 ? 1 : totals[arm] / counts[arm];
          if (estimate > bestEstimate) {
            arm = candidate;
          }
        }
      }
      const reward = random() < means[arm] ? 1 : 0;
      counts[arm] += 1;
      totals[arm] += reward;
      totalReward += reward;
    }
    return {
      means,
      pulls: counts.map((count) => count),
      estimates: counts.map((count, index) => (count === 0 ? 0 : totals[index] / count)),
      averageReward: totalReward / 400,
    };
  }, [epsilon]);
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：找最好吃的餐厅</strong>
        <p>
          一直去已知最好吃的那家是“利用”；偶尔尝试新开的餐厅是“探索”。只利用可能错过真正更好的店，只探索则总是吃到不熟悉的菜。
        </p>
      </div>
      <p>
        探索（Exploration）是尝试未知动作以获取信息，利用（Exploitation）是选择当前看起来最好的动作获取收益。ε-贪心策略以概率 ε 随机探索、以概率 1-ε 选当前估计最好的臂；ε 太小会困在次优选择，太大会浪费收益。
      </p>
      <code className="formula">
        ε 概率随机探索 · 1-ε 概率选择估计均值最大的动作
      </code>
      <div className="softmax-bars">
        {simulation.means.map((mean, index) => (
          <div className="softmax-row" key={index}>
            <span>
              臂 {index + 1} · 真实 {mean.toFixed(1)}
            </span>
            <div className="softmax-track">
              <div
                className="softmax-fill"
                style={{ width: `${Math.max(3, simulation.estimates[index] * 100)}%` }}
              />
            </div>
            <span className="softmax-value">
              估计 {simulation.estimates[index].toFixed(2)} · 拉动 {simulation.pulls[index]}
            </span>
          </div>
        ))}
      </div>
      <div className="basics-controls">
        <label className="basics-control">
          <span>探索率 ε = {epsilon.toFixed(1)}</span>
          <input
            type="range"
            min="0"
            max="0.8"
            step="0.05"
            value={epsilon}
            onChange={(event) => setEpsilon(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        <span>真实均值：{simulation.means.join(' / ')}</span>
        <span>400 次平均奖励 = {simulation.averageReward.toFixed(3)}</span>
        <span>最佳臂是第 1 个（0.80）</span>
      </div>
    </article>
  );
}

function ValueBellmanCard() {
  const [gamma, setGamma] = useState(0.9);
  const values = Array.from({ length: 4 }, (_, index) => 10 * gamma ** (3 - index));
  return (
    <article className="basics-card">
      <div className="basics-example">
        <strong>生活例子：为了期末奖励而复习</strong>
        <p>
          离目标越远，未来奖励需要乘更多次折扣因子，当前价值越低；γ 越接近 1 表示越有耐心看重长期回报，γ 接近 0 表示只在乎眼前奖励。
        </p>
      </div>
      <p>
        值函数（Value Function）衡量一个状态有多好，定义为从该状态开始能获得的折扣累计回报。贝尔曼方程把它拆成“即时奖励 + 折扣 × 下一状态价值”：当前价值只依赖于一步奖励与下一状态的价值，因此可以递归求解。
      </p>
      <code className="formula">
        V(s) = R(s) + γ · V(s′) · Q(s,a) = R + γ · maxₐ′ Q(s′,a′)
      </code>
      <figure className="basics-figure">
        <svg viewBox="0 0 300 120" role="img" aria-label="状态链上的折扣价值与贝尔曼递归">
          {values.map((value, index) => (
            <g key={index}>
              <rect
                x={14 + index * 70}
                y={28}
                width="58"
                height="46"
                rx="8"
                fill={index === 3 ? 'var(--accent)' : 'var(--surface-2)'}
                fillOpacity={index === 3 ? 0.35 : 1}
                stroke="var(--c1)"
              />
              <text x={43 + index * 70} y={48} textAnchor="middle" className="chart-tick">
                s{index}
              </text>
              <text x={43 + index * 70} y={64} textAnchor="middle" className="chart-tick">
                {value.toFixed(1)}
              </text>
              {index < 3 && (
                <path
                  d={`M${72 + index * 70} 51 H${82 + index * 70}`}
                  stroke="var(--muted)"
                  markerEnd=""
                />
              )}
            </g>
          ))}
          <text x="150" y="102" textAnchor="middle" className="chart-tick">
            目标在 s3，折扣因子 γ = {gamma.toFixed(2)}
          </text>
        </svg>
      </figure>
      <div className="basics-controls">
        <label className="basics-control">
          <span>折扣因子 γ = {gamma.toFixed(2)}</span>
          <input
            type="range"
            min="0.1"
            max="0.99"
            step="0.01"
            value={gamma}
            onChange={(event) => setGamma(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="basics-readout">
        {values.map((value, index) => (
          <span key={index}>
            V(s{index}) = {value.toFixed(2)}
          </span>
        ))}
      </div>
    </article>
  );
}




