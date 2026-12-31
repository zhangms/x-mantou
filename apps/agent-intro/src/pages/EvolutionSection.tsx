import { SectionHeading } from '@/components/SectionHeading';
import { EvolutionPath } from '@/features/evolution/EvolutionPath';

export function EvolutionSection() {
  return (
    <section
      className="section architecture evolution-page"
      id="evolution"
      aria-labelledby="evolution-title"
    >
      <div className="wrap">
        <SectionHeading
          id="evolution-title"
          eyebrow="08 / Product and architecture co-evolution"
          title="产品与架构同步演进：从专业工具到大众 Agent"
          className="architecture__head evolution-page__head"
          lead="产品从专业工具走向大众助手，感知、决策、行动三层架构同步演进。"
        />

        <div className="architecture__map" data-reveal>
          <EvolutionPath />
        </div>
      </div>
    </section>
  );
}
