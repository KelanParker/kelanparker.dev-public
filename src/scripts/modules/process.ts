/**
 * Process bento motion (2026-12-09 rebuild, reference: ashishtewari.in process section).
 * - Entrance: the cards rise and fade in once, staggered, when the grid's top reaches 88% of the viewport.
 *   Cards already on screen when this runs are left alone (no flash).
 * - Build graphic: when 45% visible, the dots pop in from the centre outwards, then the route draws in
 *   small steps with a head dot following the line. It resets when it leaves the viewport.
 * With reduced motion (or no IntersectionObserver) nothing is hidden: the markup's final state stays.
 */
import type { Cleanup } from '../core/registry';

const reduced = () =>
  document.documentElement.dataset.motion === 'reduce' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function init(root: HTMLElement): Cleanup {
  if (reduced() || !('IntersectionObserver' in window)) return () => {};

  const observers: IntersectionObserver[] = [];
  const timers: number[] = [];
  let frame = 0;

  const grid = root.querySelector<HTMLElement>('.process__grid');
  if (grid && grid.getBoundingClientRect().top > window.innerHeight * 0.88) {
    grid.dataset.enter = 'pending';
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        grid.dataset.enter = 'done';
        io.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(grid);
    observers.push(io);
  }

  const svg = root.querySelector<SVGSVGElement>('.pc__graphic');
  const route = svg?.querySelector<SVGPathElement>('.pc__route');
  const head = svg?.querySelector<SVGCircleElement>('.pc__head');
  if (svg && route && head) {
    const length = route.getTotalLength();
    const setProgress = (p: number) => {
      route.style.strokeDashoffset = String(length * (1 - p));
      const pt = route.getPointAtLength(length * p);
      head.setAttribute('cx', String(pt.x));
      head.setAttribute('cy', String(pt.y));
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      timers.splice(0).forEach((t) => clearTimeout(t));
      svg.dataset.draw = 'ready';
      setProgress(0);
    };
    const run = () => {
      svg.dataset.draw = 'run';
      timers.push(
        window.setTimeout(() => {
          const start = performance.now();
          const step = (now: number) => {
            const t = Math.min((now - start) / 3400, 1);
            setProgress(easeInOutCubic(t));
            if (t < 1) frame = requestAnimationFrame(step);
          };
          frame = requestAnimationFrame(step);
        }, 650),
      );
    };

    route.style.strokeDasharray = String(length);
    reset();
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.intersectionRatio >= 0.45 && svg.dataset.draw === 'ready') run();
        else if (!entry.isIntersecting) reset();
      },
      { threshold: [0, 0.45] },
    );
    io.observe(svg);
    observers.push(io);
  }

  return () => {
    observers.forEach((o) => o.disconnect());
    timers.forEach((t) => clearTimeout(t));
    cancelAnimationFrame(frame);
  };
}
