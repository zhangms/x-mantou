import { SectionHeading } from '@/components/SectionHeading';
import { Architecture } from '@/features/architecture/Architecture';

export function ArchitectureSection() {
  return (
    <section className="section architecture" id="architecture" aria-labelledby="architecture-title">
      <div className="wrap">
        <SectionHeading
          id="architecture-title"
          eyebrow="04 / Perception · Decision · Action"
          title="架构分化：同一内核，不同设计"
          className="architecture__head"
          lead="Coding Agent 围绕单任务会话与任务沙箱；Personal Agent 以显式指令 + 多源事件接入，把 Agent Loop 放进每用户 Runtime，并以集群管理、调度层与快照数据层为基座。"
        />

        <div className="architecture__map" data-reveal>
          <Architecture />
        </div>
      </div>
    </section>
  );
}
