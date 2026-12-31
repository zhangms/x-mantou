type LayerTone = 'perception' | 'decision' | 'action';

type LayerItem = {
  label: string;
  text: string;
};

type LayerCardProps = {
  tone: LayerTone;
  index: string;
  en: string;
  name: string;
  role: string;
  items: LayerItem[];
};

function LayerCard({ tone, index, en, name, role, items }: LayerCardProps) {
  return (
    <article className={`layer-card layer-card--${tone}`}>
      <div className="layer-card__head">
        <span className="layer-card__index">{index}</span>
        <span className="layer-card__en">{en}</span>
      </div>
      <h3>{name}</h3>
      <p className="layer-card__role">{role}</p>
      <ul className="layer-card__items">
        {items.map((item) => (
          <li key={item.label}>
            <em>{item.label}</em>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function FlowLink({ label, to }: { label: string; to: 'decision' | 'action' }) {
  return (
    <div
      className={to === 'decision' ? 'overview-link' : 'overview-link overview-link--to-action'}
      aria-hidden="true"
    >
      <span className="overview-link__label">{label}</span>
      <span className="overview-link__rail" />
    </div>
  );
}

export function OverviewLayers() {
  return (
    <div className="overview-map">
      <div className="overview-flow">
        <div className="overview-slot">
          <LayerCard
            tone="perception"
            index="01"
            en="Perception"
            name="感知层"
            role="接收并理解多源输入，整理为可用的上下文"
            items={[
              { label: '输入', text: '显式指令 · 外部事件 · 工具返回' },
              { label: '通道', text: '连接器 · 事件总线' },
              { label: '输出', text: '上下文整理' },
            ]}
          />
        </div>

        <FlowLink label="上下文" to="decision" />

        <div className="overview-slot overview-slot--decision">
          <aside className="overview-memory">
            <span className="overview-memory__tag">MEMORY</span>
            <span className="overview-memory__text">偏好 · 历史 · 目标</span>
          </aside>
          <LayerCard
            tone="decision"
            index="02"
            en="Decision"
            name="决策层"
            role="结合记忆与目标推理规划，决定下一步"
            items={[
              { label: '目标', text: '当前目标 · 计划 · 待办' },
              { label: '推理', text: '任务拆解 · 工具选择' },
              { label: '编排', text: 'Agent Loop · 持久调度' },
            ]}
          />
        </div>

        <FlowLink label="计划 · 动作" to="action" />

        <div className="overview-slot">
          <LayerCard
            tone="action"
            index="03"
            en="Action"
            name="行动层"
            role="在环境中调用工具执行，并返回观察结果"
            items={[
              { label: '工具', text: '连接器 · 浏览器 · 文件 · 终端' },
              { label: '环境', text: '任务沙箱 / 用户级 Runtime' },
              { label: '反馈', text: '执行结果 · 观察回写' },
            ]}
          />
        </div>
      </div>

      <p className="overview-loop">
        <span className="overview-loop__arrow" aria-hidden="true">
          ←
        </span>
        执行结果与观察反馈回写决策层，形成持续闭环
      </p>
    </div>
  );
}
