import { SectionHeading } from '@/components/SectionHeading';
import { Memory } from '@/features/memory/Memory';

export function MemorySection() {
  return (
    <section
      className="section architecture architecture--examples"
      id="memory"
      aria-labelledby="memory-title"
    >
      <div className="wrap">
        <SectionHeading
          id="memory-title"
          eyebrow="06 / Decision layer: Memory"
          title="决策层：记忆 RAG 检索 vs 时空记忆与联想"
          className="architecture__head"
          lead="Coding Agent 依赖仓库级索引与 RAG 片段召回；Personal Agent 需要跨时间、跨应用关联人物与事件，形成时空记忆与联想。"
        />

        <div className="architecture__map" data-reveal>
          <Memory />
        </div>
      </div>
    </section>
  );
}
