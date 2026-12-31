import { AgentGraph } from '@/features/hero/AgentGraph';

export function HeroSection() {
  return (
    <section className="section hero" id="top" aria-labelledby="hero-title">
      <div className="wrap hero__wrap">
        <div className="hero__copy" data-reveal>
          <p className="eyebrow">01 / Meet your AI agent</p>
          <h1 id="hero-title">Personal Agent</h1>
          <p className="hero__lead">
            一个替你
            <strong className="hero__highlight">持续推进目标</strong>的 AI 智能体。
          </p>
          <ol className="hero__flow" aria-label="Personal Agent 的工作流程">
            <li>
              <span className="hero__flow-label">目标</span>
              <span className="hero__flow-case">订周五晚餐</span>
            </li>
            <li>
              <span className="hero__flow-label">连接应用</span>
              <span className="hero__flow-case">外卖平台、日历</span>
            </li>
            <li>
              <span className="hero__flow-label">自主执行</span>
              <span className="hero__flow-case">查餐厅、比价</span>
            </li>
            <li>
              <span className="hero__flow-label">记忆累积</span>
              <span className="hero__flow-case">不吃辣、预算 300</span>
            </li>
            <li>
              <span className="hero__flow-label">关键动作确认</span>
              <span className="hero__flow-case">付款</span>
            </li>
          </ol>
        </div>

        <div className="hero__visual" data-reveal>
          <AgentGraph />
        </div>
      </div>
    </section>
  );
}
