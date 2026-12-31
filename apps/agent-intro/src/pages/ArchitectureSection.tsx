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
          lead="Coding Agent 围绕单任务会话；Personal Agent 面向多源事件、持久调度与每用户 Runtime，三层架构随目标而变。"
        />

        <div className="architecture__map" data-reveal>
          <Architecture />
        </div>
      </div>
    </section>
  );
}
