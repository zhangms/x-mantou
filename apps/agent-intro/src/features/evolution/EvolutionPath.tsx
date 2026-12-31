type Shift = {
  index: string;
  label: string;
  steps: [string, string, string];
};

const SHIFTS: Shift[] = [
  {
    index: '01',
    label: '感知层',
    steps: ['显式指令', '应用事件', '连接器 · 事件总线'],
  },
  {
    index: '02',
    label: '决策层',
    steps: ['会话任务', '文档 + 记忆', '持久调度 · 时空记忆'],
  },
  {
    index: '03',
    label: '行动层',
    steps: ['任务沙箱', '工作空间', '每用户 Runtime'],
  },
];

export function EvolutionPath() {
  return (
    <div className="evolution-board">
      <div className="evolution-stages">
        <article className="evolution-stage evolution-stage--coding">
          <div className="evolution-stage__visual">
            <img
              src="./images/excavator.webp"
              alt="工程领域作业的挖掘机"
              width={1600}
              height={1000}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
            <div className="evolution-stage__overlay">
              <span>CODING AGENT</span>
              <h3>工程领域的挖掘机</h3>
              <p>显式指令 · 会话任务 · 任务沙箱</p>
            </div>
          </div>
        </article>

        <div className="evolution-stage__arrow" aria-hidden="true">
          →
        </div>

        <article className="evolution-stage evolution-stage--office">
          <div className="evolution-stage__visual">
            <img
              src="./images/commuter-bus.webp"
              alt="城市道路行驶的通勤巴士"
              width={1600}
              height={1000}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
            <div className="evolution-stage__overlay">
              <span>OFFICE AGENT</span>
              <h3>办公领域的通勤车</h3>
              <p>应用事件 · 文档记忆 · 工作空间</p>
            </div>
          </div>
        </article>

        <div className="evolution-stage__arrow" aria-hidden="true">
          →
        </div>

        <article className="evolution-stage evolution-stage--personal">
          <div className="evolution-stage__visual">
            <img
              src="./images/offroad.webp"
              alt="越野路段行驶的黑色越野车"
              width={1600}
              height={1000}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
            <div className="evolution-stage__overlay">
              <span>PERSONAL AGENT</span>
              <h3>面向大众的越野车</h3>
              <p>多源事件 · 持久调度 · 常驻 Runtime</p>
            </div>
          </div>
        </article>
      </div>

      <div className="evolution-shifts">
        {SHIFTS.map((shift) => (
          <article className="evolution-shift" key={shift.index}>
            <em>
              {shift.index} · {shift.label}
            </em>
            <ol className="evolution-shift__track">
              {shift.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
        ))}
      </div>

      <div className="evolution-summary">
        <p className="evolution-summary__lead">
          产品与架构同步演进：感知从显式指令接入多源事件，决策走向持久调度与时空记忆，行动演进为每用户 Runtime。
        </p>
        <ul className="evolution-summary__stages">
          <li>
            <em>Coding Agent</em>
            <strong>专业工具</strong>
            <span>显式指令 · 会话任务 · 任务沙箱</span>
          </li>
          <li>
            <em>Office Agent</em>
            <strong>职场助手</strong>
            <span>应用事件 · 文档记忆 · 工作空间</span>
          </li>
          <li>
            <em>Personal Agent</em>
            <strong>个人智能体</strong>
            <span>多源事件 · 持久调度 · 常驻 Runtime</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
