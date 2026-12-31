import { SectionHeading } from '@/components/SectionHeading';
import { InputLayer } from '@/features/input-layer/InputLayer';

export function InputLayerSection() {
  return (
    <section
      className="section architecture architecture--examples"
      id="input-layer"
      aria-labelledby="input-layer-title"
    >
      <div className="wrap">
        <SectionHeading
          id="input-layer-title"
          eyebrow="05 / Perception layer"
          title="感知层：显式指令 vs 多源事件感知"
          className="architecture__head"
          lead="Coding Agent 由显式指令（用户或其他 Agent 发起）触发任务；Personal Agent 通过连接器与事件总线，持续感知邮件、日历、工作群等多源事件。"
        />

        <div className="architecture__map" data-reveal>
          <InputLayer />
        </div>
      </div>
    </section>
  );
}
