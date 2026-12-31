import { useEffect } from 'react';

export const FIT_SCALE_EVENT = 'fit-scale-change';

type FitEntry = {
  section: HTMLElement;
  wrap: HTMLElement;
};

function measureAvailableHeight(section: HTMLElement) {
  const styles = getComputedStyle(section);
  const paddingTop = parseFloat(styles.paddingTop) || 0;
  const paddingBottom = parseFloat(styles.paddingBottom) || 0;
  return section.clientHeight - paddingTop - paddingBottom;
}

export function useFitScale() {
  useEffect(() => {
    const entries: FitEntry[] = [];
    document.querySelectorAll<HTMLElement>('main section').forEach((section) => {
      const wrap = section.querySelector<HTMLElement>(':scope > .wrap');
      if (wrap) entries.push({ section, wrap });
    });
    const leads = Array.from(document.querySelectorAll<HTMLElement>('main .section-lead'));

    let frame = 0;
    let lastKey = '';

    const fitLeads = () => {
      if (!leads.length) return;
      leads.forEach((lead) => {
        lead.style.fontSize = '';
      });

      let baseSize = Infinity;
      leads.forEach((lead) => {
        const size = parseFloat(getComputedStyle(lead).fontSize);
        if (size > 0) baseSize = Math.min(baseSize, size);
      });
      if (!Number.isFinite(baseSize) || baseSize <= 0) return;

      leads.forEach((lead) => {
        lead.style.fontSize = `${baseSize}px`;
      });

      let ratio = 1;
      leads.forEach((lead) => {
        const available = lead.clientWidth;
        const textWidth = lead.scrollWidth;
        if (!available || textWidth <= available + 0.5) return;
        ratio = Math.min(ratio, (available / textWidth) * 0.995);
      });

      const nextSize = Math.max(4, baseSize * ratio);
      leads.forEach((lead) => {
        lead.style.fontSize = `${nextSize}px`;
      });
    };

    const fit = () => {
      frame = 0;
      fitLeads();
      let key = '';
      entries.forEach(({ section, wrap }) => {
        const available = measureAvailableHeight(section);
        const natural = wrap.offsetHeight;
        if (available <= 0 || natural <= 0) return;
        const scale = natural > available ? Math.max(0.05, available / natural) : 1;
        const rounded = Math.round(scale * 10000) / 10000;
        wrap.style.setProperty('--fit-scale', String(rounded));
        key += `${rounded},`;
      });
      if (key !== lastKey) {
        lastKey = key;
        window.dispatchEvent(new Event(FIT_SCALE_EVENT));
      }
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(fit);
    };

    fit();

    const observer = new ResizeObserver(schedule);
    entries.forEach(({ section, wrap }) => {
      observer.observe(section);
      observer.observe(wrap);
    });
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);

    let cancelled = false;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(() => {
      if (!cancelled) schedule();
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
    };
  }, []);
}
