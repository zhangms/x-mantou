import { useCallback, useEffect, useRef, useState } from 'react';
import { PAGES } from '@/app/pages';

const DESKTOP_QUERY = '(min-width: 900px)';
const WHEEL_THRESHOLD = 18;
const SCROLL_LOCK_MS = 520;
const WHEEL_SETTLE_MS = 100;
const WHEEL_IDLE_MS = 90;

function getPageTop(id: string) {
  const element = document.getElementById(id);
  if (!element) return null;
  return element.getBoundingClientRect().top + window.scrollY;
}

function getCurrentPageElement() {
  const y = window.scrollY + 2;
  let current: HTMLElement | null = null;
  for (const page of PAGES) {
    const element = document.getElementById(page.id);
    if (!element) continue;
    const top = element.getBoundingClientRect().top + window.scrollY;
    if (top <= y) current = element;
  }
  return current;
}

function getTargetPage(direction: 1 | -1) {
  const y = window.scrollY;
  if (direction > 0) {
    for (const page of PAGES) {
      const top = getPageTop(page.id);
      if (top !== null && top > y + 4) return page.id;
    }
    return null;
  }
  for (let index = PAGES.length - 1; index >= 0; index -= 1) {
    const top = getPageTop(PAGES[index].id);
    if (top !== null && top < y - 4) return PAGES[index].id;
  }
  return null;
}

function sectionCanScroll(section: HTMLElement | null, direction: 1 | -1) {
  if (!section) return false;
  const rect = section.getBoundingClientRect();
  if (rect.height <= window.innerHeight + 1) return false;
  if (direction > 0) return rect.bottom > window.innerHeight + 4;
  return rect.top < -4;
}

export function usePageTracking() {
  const [activePage, setActivePage] = useState(PAGES[0].id);
  const activePageRef = useRef(activePage);
  activePageRef.current = activePage;

  const goToPage = useCallback((id: string, smooth = true) => {
    const element = document.getElementById(id);
    if (!element) return;
    activePageRef.current = id;
    setActivePage(id);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({
      behavior: smooth && !reduceMotion ? 'smooth' : 'auto',
      block: 'start',
    });
  }, []);

  useEffect(() => {
    let frame = 0;

    const updateActivePage = () => {
      frame = 0;
      const anchor = window.innerHeight * 0.45;
      let current = PAGES[0].id;
      for (const page of PAGES) {
        const element = document.getElementById(page.id);
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        if (rect.top <= anchor && rect.bottom > anchor) {
          current = page.id;
          break;
        }
      }
      if (current !== activePageRef.current) {
        activePageRef.current = current;
        setActivePage(current);
      }
    };

    const scheduleUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(updateActivePage);
    };

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
      revealObserver.observe(element);
    });

    updateActivePage();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      revealObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia(DESKTOP_QUERY);
    let locked = false;
    let accumulated = 0;
    let lastWheelAt = 0;
    let lockUntil = 0;
    let unlockTimer = 0;

    const navigateBy = (direction: 1 | -1) => {
      const stepEvent = new CustomEvent('page-step', {
        cancelable: true,
        detail: { pageId: activePageRef.current, direction },
      });
      window.dispatchEvent(stepEvent);
      if (stepEvent.defaultPrevented) return true;

      const target = getTargetPage(direction);
      if (!target) return false;
      goToPage(target);
      return true;
    };

    const scheduleUnlock = () => {
      window.clearTimeout(unlockTimer);
      const delay = Math.max(WHEEL_IDLE_MS, lockUntil - performance.now());
      unlockTimer = window.setTimeout(() => {
        const now = performance.now();
        if (now < lockUntil || now - lastWheelAt < WHEEL_IDLE_MS) {
          scheduleUnlock();
          return;
        }
        locked = false;
        accumulated = 0;
      }, delay);
    };

    const lockScroll = (duration = SCROLL_LOCK_MS) => {
      locked = true;
      accumulated = 0;
      lockUntil = performance.now() + duration;
      scheduleUnlock();
    };

    const onWheel = (event: WheelEvent) => {
      if (!desktopQuery.matches || event.ctrlKey) return;
      const deltaY =
        event.deltaMode === 1
          ? event.deltaY * 16
          : event.deltaMode === 2
            ? event.deltaY * window.innerHeight
            : event.deltaY;
      const direction = deltaY > 0 ? 1 : deltaY < 0 ? -1 : 0;
      if (!direction) return;

      const now = performance.now();
      if (locked) {
        event.preventDefault();
        lastWheelAt = now;
        scheduleUnlock();
        return;
      }

      if (sectionCanScroll(getCurrentPageElement(), direction)) {
        accumulated = 0;
        return;
      }

      event.preventDefault();
      if (now - lastWheelAt > WHEEL_SETTLE_MS) accumulated = 0;
      lastWheelAt = now;
      accumulated += deltaY;

      if (Math.abs(accumulated) < WHEEL_THRESHOLD) return;

      accumulated = 0;
      if (navigateBy(direction)) lockScroll();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!desktopQuery.matches) return;
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        tagName === 'BUTTON' ||
        tagName === 'A' ||
        target?.isContentEditable
      ) {
        return;
      }

      let direction: 1 | -1 | 0 = 0;
      if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
        direction = 1;
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        direction = -1;
      }
      if (!direction) return;

      if (locked) {
        event.preventDefault();
        return;
      }

      if (sectionCanScroll(getCurrentPageElement(), direction)) return;

      event.preventDefault();
      if (navigateBy(direction)) lockScroll();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(unlockTimer);
    };
  }, [goToPage]);

  return { activePage, goToPage };
}
