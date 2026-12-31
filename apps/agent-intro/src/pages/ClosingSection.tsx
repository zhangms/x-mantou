import { ClosingEffect } from '@/features/closing/ClosingEffect';

export function ClosingSection() {
  return (
    <section className="section closing-page" id="thanks" aria-labelledby="thanks-title">
      <ClosingEffect />

      <div className="wrap closing-page__inner" data-reveal>
        <h2 id="thanks-title">谢谢</h2>
        <span className="closing-page__end">END</span>
      </div>
    </section>
  );
}
