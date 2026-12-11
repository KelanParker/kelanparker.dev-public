/**
 * Site header behaviour (components/blocks/Header.astro; reference docs/18 §2.2).
 * - data-after="<selector>" (homepage): shows the header (data-shown) once that element (the hero) has
 *   been scrolled past, and hides it again on the way back. Motion is CSS only, so reduced motion is a
 *   plain show/hide (motion.css).
 * - Active section: the nav link whose section crosses a line 35% down the viewport carries
 *   aria-current="true"; between the four sections, none does.
 */
import type { Cleanup } from '../core/registry';

export function init(header: HTMLElement): Cleanup {
  const cleanups: (() => void)[] = [];

  const after = header.dataset.after ? document.querySelector(header.dataset.after) : null;
  if (after) {
    const io = new IntersectionObserver(
      ([entry]) => {
        // Past = no longer intersecting the area below the bar, and above it (not below the fold).
        const past = !!entry && !entry.isIntersecting && entry.boundingClientRect.top < 0;
        header.toggleAttribute('data-shown', past);
      },
      { rootMargin: `-${header.offsetHeight || 72}px 0px 0px 0px` },
    );
    io.observe(after);
    cleanups.push(() => io.disconnect());
  }

  const links = [...header.querySelectorAll<HTMLAnchorElement>('.header__links a[href*="#"]')]
    .map((a) => ({ a, section: document.getElementById(new URL(a.href).hash.slice(1)) }))
    .filter((l): l is { a: HTMLAnchorElement; section: HTMLElement } => !!l.section);

  if (links.length) {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * 0.35;
      for (const { a, section } of links) {
        const r = section.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    update();
    cleanups.push(() => {
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    });
  }

  return () => cleanups.forEach((c) => c());
}
