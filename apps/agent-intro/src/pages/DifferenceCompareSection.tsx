import { useEffect, useRef, useState } from 'react';
import { CompareCar } from '@/components/CompareCar';
import { SectionHeading } from '@/components/SectionHeading';
import { AgentLoop } from '@/features/compare/AgentLoop';

type Phase = 'intro' | 'compare';

const SWIPE_THRESHOLD = 36;

type PageStepDetail = {
  pageId: string;
  direction: 1 | -1;
};

export function DifferenceCompareSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let morphCleanup: (() => void) | null = null;

    const clearMorph = () => {
      if (!morphCleanup) return;
      morphCleanup();
      morphCleanup = null;
    };

    const switchPhase = (next: Phase) => {
      clearMorph();

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const fromPanel = phaseRef.current;
      const fromImages = Array.from(
        section.querySelectorAll<HTMLImageElement>(
          `.compare-merged__panel--${fromPanel} .compare-car img`,
        ),
      );
      const toImages = Array.from(
        section.querySelectorAll<HTMLImageElement>(
          `.compare-merged__panel--${next} .compare-car img`,
        ),
      );

      const clones: HTMLElement[] = [];
      const animations: Animation[] = [];
      const easing = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
      const duration = 640;

      if (!reducedMotion) {
        if (fromImages.length > 0 && fromImages.length === toImages.length) {
          const fromRects = fromImages.map((image) => image.getBoundingClientRect());
          const toRects = toImages.map((image) => image.getBoundingClientRect());
          toImages.forEach((image, index) => {
            const clone = document.createElement('img');
            const rect = fromRects[index];
            const figure = fromImages[index].closest('.compare-car');
            const figureStyles = figure ? getComputedStyle(figure) : null;
            clone.src = image.currentSrc || image.src;
            clone.alt = '';
            clone.setAttribute('aria-hidden', 'true');
            Object.assign(clone.style, {
              position: 'fixed',
              left: `${rect.left}px`,
              top: `${rect.top}px`,
              width: `${rect.width}px`,
              height: `${rect.height}px`,
              margin: '0',
              objectFit: 'cover',
              objectPosition: getComputedStyle(image).objectPosition,
              borderRadius: figureStyles?.borderRadius ?? '',
              boxShadow: figureStyles?.boxShadow ?? '',
              zIndex: '5',
              pointerEvents: 'none',
            });
            document.body.appendChild(clone);
            clones.push(clone);
            const from = fromRects[index];
            const to = toRects[index];
            animations.push(
              clone.animate(
                [
                  {
                    left: `${from.left}px`,
                    top: `${from.top}px`,
                    width: `${from.width}px`,
                    height: `${from.height}px`,
                  },
                  {
                    left: `${to.left}px`,
                    top: `${to.top}px`,
                    width: `${to.width}px`,
                    height: `${to.height}px`,
                  },
                ],
                { duration, easing, fill: 'both' },
              ),
            );
          });
        }

        for (const selector of ['h2', '.eyebrow']) {
          const fromText = section.querySelector<HTMLElement>(
            `.compare-merged__panel--${fromPanel} ${selector}`,
          );
          const toText = section.querySelector<HTMLElement>(
            `.compare-merged__panel--${next} ${selector}`,
          );
          if (!fromText || !toText) continue;

          const fromRange = document.createRange();
          fromRange.selectNodeContents(fromText);
          const fromRect = fromRange.getBoundingClientRect();
          const toRange = document.createRange();
          toRange.selectNodeContents(toText);
          const toRect = toRange.getBoundingClientRect();
          const styles = getComputedStyle(fromText);
          const toStyles = getComputedStyle(toText);

          const textClone = fromText.cloneNode(true) as HTMLElement;
          textClone.removeAttribute('id');
          textClone.removeAttribute('data-reveal');
          textClone.setAttribute('aria-hidden', 'true');
          Object.assign(textClone.style, {
            position: 'fixed',
            left: '0px',
            top: '0px',
            margin: '0',
            padding: '0',
            color: styles.color,
            fontFamily: styles.fontFamily,
            fontSize: styles.fontSize,
            fontStyle: styles.fontStyle,
            fontWeight: styles.fontWeight,
            lineHeight: styles.lineHeight,
            letterSpacing: styles.letterSpacing,
            whiteSpace: 'nowrap',
            textAlign: 'left',
            zIndex: '6',
            pointerEvents: 'none',
          });
          document.body.appendChild(textClone);

          const cloneRange = document.createRange();
          cloneRange.selectNodeContents(textClone);
          const cloneRect = cloneRange.getBoundingClientRect();
          const fromFontSize = parseFloat(styles.fontSize);
          const toFontSize = parseFloat(toStyles.fontSize);
          const ratio = fromFontSize > 0 ? toFontSize / fromFontSize : 1;
          const startLeft = fromRect.left - cloneRect.left;
          const startTop = fromRect.top - cloneRect.top;
          const endLeft = toRect.left - cloneRect.left * ratio;
          const endTop = toRect.top - cloneRect.top * ratio;

          textClone.style.left = `${startLeft}px`;
          textClone.style.top = `${startTop}px`;
          clones.push(textClone);
          animations.push(
            textClone.animate(
              [
                {
                  left: `${startLeft}px`,
                  top: `${startTop}px`,
                  fontSize: styles.fontSize,
                  lineHeight: styles.lineHeight,
                  letterSpacing: styles.letterSpacing,
                },
                {
                  left: `${endLeft}px`,
                  top: `${endTop}px`,
                  fontSize: toStyles.fontSize,
                  lineHeight: toStyles.lineHeight,
                  letterSpacing: toStyles.letterSpacing,
                },
              ],
              { duration, easing, fill: 'both' },
            ),
          );
        }
      }

      if (clones.length > 0) {
        section.classList.add('is-morphing');
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          clones.forEach((clone) => clone.remove());
          section.classList.remove('is-morphing');
          morphCleanup = null;
        };

        morphCleanup = () => {
          if (finished) return;
          finished = true;
          animations.forEach((animation) => animation.cancel());
          clones.forEach((clone) => clone.remove());
          section.classList.remove('is-morphing');
        };

        Promise.all(animations.map((animation) => animation.finished.catch(() => undefined))).then(
          finish,
        );
      }

      phaseRef.current = next;
      setPhase(next);
    };

    const tryStep = (direction: 1 | -1) => {
      if (phaseRef.current === 'intro' && direction === 1) {
        switchPhase('compare');
        return true;
      }
      if (phaseRef.current === 'compare' && direction === -1) {
        switchPhase('intro');
        return true;
      }
      return false;
    };

    const onPageStep = (event: Event) => {
      const detail = (event as CustomEvent<PageStepDetail>).detail;
      if (!detail || detail.pageId !== 'compare' || !tryStep(detail.direction)) return;
      event.preventDefault();
    };

    const coversViewport = () => {
      const rect = section.getBoundingClientRect();
      const anchor = window.innerHeight * 0.45;
      return rect.top <= anchor && rect.bottom > anchor;
    };

    let touchStartY = 0;
    let touchActive = false;
    let touchConsumed = false;

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || !coversViewport()) return;
      touchActive = true;
      touchStartY = event.touches[0].clientY;
      touchConsumed = false;
    };

    const onTouchEnd = () => {
      touchActive = false;
      touchConsumed = false;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1 || !touchActive) return;
      if (touchConsumed) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }

      const delta = touchStartY - event.touches[0].clientY;
      const direction = delta > 0 ? 1 : delta < 0 ? -1 : 0;
      if (!direction || Math.abs(delta) < SWIPE_THRESHOLD) return;

      if (tryStep(direction)) {
        touchConsumed = true;
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    window.addEventListener('page-step', onPageStep);
    window.addEventListener('touchstart', onTouchStart, { passive: true, capture: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    window.addEventListener('touchend', onTouchEnd, { capture: true });
    window.addEventListener('touchcancel', onTouchEnd, { capture: true });

    return () => {
      clearMorph();
      window.removeEventListener('page-step', onPageStep);
      window.removeEventListener('touchstart', onTouchStart, { capture: true });
      window.removeEventListener('touchmove', onTouchMove, { capture: true });
      window.removeEventListener('touchend', onTouchEnd, { capture: true });
      window.removeEventListener('touchcancel', onTouchEnd, { capture: true });
    };
  }, []);

  const introActive = phase === 'intro';

  return (
    <section
      ref={sectionRef}
      className="section compare-agents compare-merged"
      id="compare"
      aria-labelledby={introActive ? 'difference-title' : 'compare-title'}
    >
      <div className="wrap compare-merged__stage">
        <div
          className={`compare-merged__panel compare-merged__panel--intro${introActive ? ' is-active' : ''}`}
          aria-hidden={!introActive}
          inert={!introActive}
        >
          <div className="bridge-page bridge-page__inner">
            <p className="eyebrow" data-reveal>
              02 / Different agents, different goals
            </p>
            <h2 id="difference-title" data-reveal>
              <span className="nowrap">Personal Agent</span> 和其他 Agent 有什么
              <span className="bridge-page__accent">区别</span>？
            </h2>

            <div className="compare-cars" data-reveal>
              <CompareCar agent="coding" />
              <CompareCar agent="personal" />
            </div>

            <p className="compare-credit">Photos: Unsplash · @basitxd / Josh Duke</p>
          </div>
        </div>

        <div
          className={`compare-merged__panel compare-merged__panel--compare${!introActive ? ' is-active' : ''}`}
          aria-hidden={introActive}
          inert={introActive}
        >
          <SectionHeading
            id="compare-title"
            eyebrow="02 / Different agents, different goals"
            title={
              <>
                <span className="nowrap">Personal Agent</span> 和其他 Agent 有什么
                <span className="bridge-page__accent">区别</span>？
              </>
            }
            className="compare-agents__head"
            lead="同一颗内燃机，不同的设计目标与能力边界。"
          />

          <div className="compare-layout">
            <div className="compare-left">
              <div className="compare-cars" data-reveal>
                <CompareCar agent="coding" showFacts />
                <CompareCar agent="personal" showFacts />
              </div>

              <p className="compare-credit">Photos: Unsplash · @basitxd / Josh Duke</p>
            </div>

            <div className="compare-loop" data-reveal>
              <AgentLoop />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
