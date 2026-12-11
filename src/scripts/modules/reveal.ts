/**
 * Scroll reveal (2026-12-09; reference: ashishtewari.in `.rv` — 24px rise + fade, 1s expo-out, once).
 * Root: any [data-module~="reveal"]. Targets: its [data-reveal] descendants (or the root itself).
 * Only targets still below the fold are hidden first (no flash for content already on screen); each is
 * shown once when it crosses 90% of the viewport. Stagger with an inline `--reveal-delay`.
 * Reduced motion or no IntersectionObserver: nothing is hidden. Styles: utilities.css.
 */
import type { Cleanup } from '../core/registry';

const reduced = () =>
  document.documentElement.dataset.motion === 'reduce' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function init(root: HTMLElement): Cleanup {
  if (reduced() || !('IntersectionObserver' in window)) return () => {};

  const found = [...root.querySelectorAll<HTMLElement>('[data-reveal]')];
  const targets = found.length ? found : root.hasAttribute('data-reveal') ? [root] : [];
  const below = targets.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9);
  if (!below.length) return () => {};

  below.forEach((el) => (el.dataset.reveal = 'pending'));
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.reveal = 'in';
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  below.forEach((el) => io.observe(el));

  return () => io.disconnect();
}
