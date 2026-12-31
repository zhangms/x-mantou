import { SectionHeading } from '@/components/SectionHeading';
import { OverallArchitecture } from '@/features/overall/OverallArchitecture';

export function OverallSection() {
  return (
    <section
      className="section architecture overall-page"
      id="overall"
      aria-labelledby="overall-title"
    >
      <div className="wrap">
        <SectionHeading
          id="overall-title"
          eyebrow="08 / Service architecture"
          title="总简要架构：Personal Agent 服务架构"
          className="architecture__head overall-page__head"
          lead="消息经连接器与事件总线直接投递给用户 Runtime；Runtime 不存在时由调度器创建或快照恢复，所有推理与工具调用都在 Runtime 内的 Agent Loop 中完成。"
        />

        <div className="architecture__map" data-reveal>
          <OverallArchitecture />
        </div>
      </div>
    </section>
  );
}
