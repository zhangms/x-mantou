import { SectionHeading } from '@/components/SectionHeading';
import { OverviewLayers } from '@/features/overview/OverviewLayers';

export function OverviewSection() {
  return (
    <section
      className="section architecture overview-page"
      id="overview"
      aria-labelledby="overview-title"
    >
      <div className="wrap">
        <SectionHeading
          id="overview-title"
          eyebrow="03 / Three-layer architecture"
          title="共同内核：感知、决策、行动"
          className="architecture__head"
          lead="不论 Coding Agent 还是 Personal Agent，都遵循同一套三层闭环：感知输入、决策规划、行动反馈。"
        />

        <div className="architecture__map" data-reveal>
          <OverviewLayers />
        </div>
      </div>
    </section>
  );
}
