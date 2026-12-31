type LayerTone = 'perception' | 'decision' | 'action';

type LayerCardProps = {
  tone: LayerTone;
  index: string;
  en: string;
  name: string;
  role: string;
};

function LayerCard({ tone, index, en, name, role }: LayerCardProps) {
  return (
    <article className={`layer-card layer-card--${tone}`}>
      <div className="layer-card__head">
        <span className="layer-card__index">{index}</span>
        <span className="layer-card__en">{en}</span>
      </div>
      <h3>{name}</h3>
      <p className="layer-card__role">{role}</p>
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
            role="接收并理解输入，整理为上下文"
          />
        </div>

        <FlowLink label="上下文" to="decision" />

        <div className="overview-slot">
          <LayerCard
            tone="decision"
            index="02"
            en="Decision"
            name="决策层"
            role="结合记忆与目标，推理规划下一步"
          />
        </div>

        <FlowLink label="计划 · 动作" to="action" />

        <div className="overview-slot">
          <LayerCard
            tone="action"
            index="03"
            en="Action"
            name="行动层"
            role="调用工具执行，并返回观察结果"
          />
        </div>
      </div>

      <div className="overview-return" aria-hidden="true">
        <span className="overview-return__stub overview-return__stub--from" />
        <span className="overview-return__stub overview-return__stub--to" />
        <span className="overview-return__rail overview-return__rail--from" />
        <span className="overview-return__rail overview-return__rail--mid" />
        <span className="overview-return__rail overview-return__rail--to" />
        <span className="overview-return__label">观察回写</span>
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
