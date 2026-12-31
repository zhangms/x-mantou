type AgentKind = 'coding' | 'personal';

type CarConfig = {
  src: string;
  alt: string;
  tag: string;
  goal: string;
  boundary: string;
};

const CARS: Record<AgentKind, CarConfig> = {
  coding: {
    src: './images/excavator.webp',
    alt: '露天矿场中作业的黄色小松挖掘机',
    tag: 'Coding Agent',
    goal: '交付可评审、可回滚的代码改动',
    boundary: '单用户任务沙箱内运行；交付可执行的代码',
  },
  personal: {
    src: './images/offroad.webp',
    alt: '越野路段行驶的黑色越野车',
    tag: 'Personal Agent',
    goal: '持续推进跨应用的真实事务',
    boundary: '每用户隔离 Runtime 内运行；处理多源事件与跨应用操作',
  },
};

export function CompareCar({ agent, showFacts = false }: { agent: AgentKind; showFacts?: boolean }) {
  const car = CARS[agent];

  return (
    <figure className="compare-car">
      <img
        src={car.src}
        alt={car.alt}
        width={1600}
        height={1000}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
      />
      {showFacts ? (
        <figcaption className="compare-car__caption">
          <span className="compare-car__tag">{car.tag}</span>
          <dl className="compare-car__facts">
            <div className="compare-car__fact">
              <dt>目标</dt>
              <dd>{car.goal}</dd>
            </div>
            <div className="compare-car__fact">
              <dt>边界</dt>
              <dd>{car.boundary}</dd>
            </div>
          </dl>
        </figcaption>
      ) : null}
    </figure>
  );
}
