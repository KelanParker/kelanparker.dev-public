/**
 * Contact panel pattern (2026-12-09; reference: ashishtewari.in closing card — each stepped line draws in
 * over 1.6s, 70ms apart, once the card is 40% visible). Only with full motion; otherwise the lines are
 * simply shown. Styles: ClosingCta.astro (`data-draw` ready → run).
 */
import type { Cleanup } from '../core/registry';

const reduced = () =>
  document.documentElement.dataset.motion === 'reduce' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function init(root: HTMLElement): Cleanup {
  const svg = root.querySelector<SVGSVGElement>('.cta__pattern');
  if (!svg || reduced() || !('IntersectionObserver' in window)) return () => {};
  if (svg.getBoundingClientRect().top < window.innerHeight * 0.6) return () => {};

  svg.dataset.draw = 'ready';
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      svg.dataset.draw = 'run';
      io.disconnect();
    },
    { threshold: 0.4 },
  );
  io.observe(root.querySelector('.cta__panel') ?? svg);
  return () => io.disconnect();
}
