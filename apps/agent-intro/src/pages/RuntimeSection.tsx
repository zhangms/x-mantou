import { SectionHeading } from '@/components/SectionHeading';
import { RuntimeComparison } from '@/features/runtime/RuntimeComparison';

export function RuntimeSection() {
  return (
    <section className="section architecture runtime-page" id="runtime" aria-labelledby="runtime-title">
      <div className="wrap">
        <SectionHeading
          id="runtime-title"
          eyebrow="07 / Action layer"
          title="行动层：任务沙箱 vs 每用户 Runtime"
          className="architecture__head runtime-page__head"
          lead="重点不是行动工具本身，而是如何调度与承载行动：对比 Coding Agent 与 Personal Agent 在网络连接、资源调度、隔离与运行形态上的技术差异。"
        />

        <div className="architecture__map" data-reveal>
          <RuntimeComparison />

          <div className="runtime-summary">
            <article className="runtime-summary__card runtime-summary__card--coding">
              <span className="runtime-summary__tag">普通任务型 Agent</span>
              <strong>任务级短沙箱</strong>
              <p>
                沙箱生命周期短、按需启停，编排复杂度相对可控，K8s 基本能覆盖常规编排场景。
              </p>
            </article>
            <article className="runtime-summary__card runtime-summary__card--personal">
              <span className="runtime-summary__tag">Personal Agent</span>
              <strong>用户级持久 Runtime</strong>
              <p>
                面向大规模用户时，需长期维护大量隔离 Runtime，对资源的要求更高，隔离、调度与连接管理的复杂度显著上升。
              </p>
            </article>
            <article className="runtime-summary__card runtime-summary__card--scale">
              <span className="runtime-summary__tag">规模差异</span>
              <strong>机器与用户接近 1:1</strong>
              <p>
                普通互联网应用通常是少量机器服务大量用户；Personal Agent 按用户隔离
                Runtime 后，机器与用户接近 1:1，资源需求与管理复杂度都会上升几个数量级。
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
