/**
 * Selected Work scroll transitions (2026-12-09). The cards already stick in turn (CSS, SelectedWork);
 * this module only reports how far the next card has travelled over each card, as --p (0 → 1), and
 * CSS fades and slightly shrinks the covered card from that value. One presentation at a time.
 *
 * - Runs only at ≥ 900px (where the cards stick) with full motion; phones, reduced motion and no-JS
 *   keep the plain sticky stack / list. Nothing is pinned or hijacked: scrolling stays native.
 * - One passive scroll listener, attached only while the list is on screen (IntersectionObserver),
 *   throttled to one frame: all rect reads first, then the style writes (no layout thrash).
 */
import type { Cleanup } from '../core/registry';

export function init(list: HTMLElement): Cleanup {
  const html = document.documentElement;
  const wide = window.matchMedia('(min-width: 900px)');
  const items = [...list.querySelectorAll<HTMLElement>(':scope > .work__item')];
  const cards = items.map((li) => li.querySelector<HTMLElement>('.card'));
  let active = false;
  let listening = false;
  let frame = 0;
  let stuck: number[] = [];

  const measure = () => {
    stuck = items.map((li) => parseFloat(getComputedStyle(li).top) || 0);
  };

  const update = () => {
    frame = 0;
    const vh = window.innerHeight;
    const tops = items.map((li) => li.getBoundingClientRect().top);
    const values = cards.map((_, i) => {
      if (i === items.length - 1) return 0;
      const travel = vh - stuck[i + 1];
      return travel > 0 ? Math.min(1, Math.max(0, (vh - tops[i + 1]) / travel)) : 0;
    });
    cards.forEach((card, i) => card?.style.setProperty('--p', values[i].toFixed(3)));
  };

  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const onResize = () => {
    measure();
    onScroll();
  };

  const listen = (on: boolean) => {
    if (on === listening) return;
    listening = on;
    if (on) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      onResize();
    } else {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const io = new IntersectionObserver(([entry]) => listen(active && entry.isIntersecting));

  const setActive = () => {
    const on = wide.matches && html.dataset.motion !== 'reduce' && items.length > 1;
    if (on === active) return;
    active = on;
    list.toggleAttribute('data-stack', on);
    if (on) {
      io.observe(list);
    } else {
      io.disconnect();
      listen(false);
      cards.forEach((card) => card?.style.removeProperty('--p'));
    }
  };

  const motion = new MutationObserver(setActive);
  motion.observe(html, { attributes: true, attributeFilter: ['data-motion'] });
  wide.addEventListener('change', setActive);
  setActive();

  return () => {
    motion.disconnect();
    wide.removeEventListener('change', setActive);
    io.disconnect();
    listen(false);
    list.removeAttribute('data-stack');
    cards.forEach((card) => card?.style.removeProperty('--p'));
  };
}
