/**
 * Footer motion (2026-12-09; reference: ashishtewari.in footer — GSAP ScrollTrigger + Lenis there; here
 * plain scroll + rAF, no library). Root: footer[data-module="footer"].
 *
 * 1. Fit: the wordmark's font size is solved so the word spans the container exactly. Each letter's width
 *    is measured at 17 weights (100…900) of Inter's `wght` axis; later frames interpolate that table.
 * 2. Rise (full motion): letters slide up from 108%, 70ms apart, when the word reaches 95% of the
 *    viewport, and drop back when it is scrolled out below (as the reference's `toggleActions` reverse).
 * 3. Weight (full motion): the axis follows scroll progress, light (200) while the word enters → rest
 *    (560) once it is in view; on hover-capable screens it also swells around the pointer. The spacing
 *    between letters is solved every frame so the total width never changes: no reflow, no clipping.
 * 4. Parallax (full motion, ≥ 900px): the footer's inner block moves from -28% to 0 while the footer
 *    scrolls in (top at the viewport bottom → bottom at the viewport bottom), as in the reference.
 * 5. Back to top: smooth (instant with reduced motion), then focus moves to <main>.
 * Reduced motion: fit only, at rest weight. No JS: CSS size (16.6cqi), rest weight, static.
 */
import type { Cleanup } from '../core/registry';

const REST = 560;
const LIGHT = 200;
const SAMPLES = 17; // 100, 150 … 900

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const reducedMotion = () =>
  document.documentElement.dataset.motion === 'reduce' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function init(root: HTMLElement): Cleanup {
  const controller = new AbortController();
  const { signal } = controller;
  const observers: IntersectionObserver[] = [];
  let frame = 0;
  let schedule = () => {};
  let resizeTimer = 0;
  const reduced = reducedMotion();

  // 5. Back to top
  root.querySelector<HTMLAnchorElement>('[data-top]')?.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      document.getElementById('main')?.focus({ preventScroll: true });
    },
    { signal },
  );

  const word = root.querySelector<HTMLElement>('[data-wordmark]');
  const mark = word?.parentElement;
  const inner = root.querySelector<HTMLElement>('.footer__in');
  if (!word || !mark || !inner) return () => controller.abort();
  const cells = [...word.querySelectorAll<HTMLElement>('.footer__wc')];
  const n = cells.length;

  // 1. Fit
  let table: number[][] = [];
  let size = 0; // px
  let target = 0; // px
  const widthAt = (i: number, w: number) => {
    const r = (clamp(w, 100, 900) - 100) / 50;
    const k = Math.min(SAMPLES - 2, Math.floor(r));
    const f = r - k;
    return table[i]![k]! * (1 - f) + table[i]![k + 1]! * f;
  };
  const weights = cells.map(() => REST);
  const apply = () => {
    if (!table.length) return;
    let total = 0;
    weights.forEach((w, i) => {
      cells[i]!.style.setProperty('--w', w.toFixed(1));
      total += (widthAt(i, w) * size) / 100;
    });
    word.style.setProperty('--gap', `${((target - total) / (n - 1)).toFixed(2)}px`);
  };
  const measure = () => {
    word.style.setProperty('--fw', '100px');
    word.style.setProperty('--gap', '0px');
    table = cells.map(() => []);
    for (let k = 0; k < SAMPLES; k++) {
      cells.forEach((c) => c.style.setProperty('--w', String(100 + k * 50)));
      cells.forEach((c, i) => (table[i]![k] = c.getBoundingClientRect().width));
    }
    target = mark.clientWidth;
    const rest = cells.reduce((sum, _, i) => sum + widthAt(i, REST), 0);
    size = (100 * target) / rest;
    word.style.setProperty('--fw', `${size.toFixed(2)}px`);
    apply();
  };
  void document.fonts.ready.then(measure);
  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measure();
        schedule();
      }, 150);
    },
    { signal },
  );

  if (reduced || !('IntersectionObserver' in window)) {
    return () => {
      controller.abort();
      window.clearTimeout(resizeTimer);
    };
  }

  // 2. Rise
  const vh = () => window.innerHeight;
  if (word.getBoundingClientRect().top > vh()) word.dataset.anim = 'down';
  const rise = new IntersectionObserver(
    ([entry]) => {
      if (!entry) return;
      if (entry.isIntersecting) word.dataset.anim = 'up';
      else if (entry.boundingClientRect.top > 0) word.dataset.anim = 'down';
    },
    { rootMargin: '0px 0px -5% 0px' },
  );
  rise.observe(word);
  observers.push(rise);

  // 3 + 4. Scroll- and pointer-linked frames, only while the footer is near the viewport.
  const wide = window.matchMedia('(min-width: 900px)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let near = false;
  let base = LIGHT;
  let swell = 0;
  let px = 0.5;
  let pxTarget = 0.5;
  let hovering = false;

  const tick = () => {
    frame = 0;
    const rect = word.getBoundingClientRect();
    const p = clamp((vh() - rect.top) / (rect.height * 0.9), 0, 1);
    const baseTarget = LIGHT + (REST - LIGHT) * easeOut(p);
    base += (baseTarget - base) * 0.22;
    swell += ((hovering ? 320 : 0) - swell) * 0.09;
    px += (pxTarget - px) * 0.12;

    // Letter centres (as fractions of the width) at the current weights.
    let x = 0;
    const centres = weights.map((w, i) => {
      const width = (widthAt(i, w) * size) / 100;
      const c = x + width / 2;
      x += width;
      return c / (target || 1);
    });
    weights.forEach((_, i) => {
      const d = (centres[i]! - px) / 0.14;
      weights[i] = clamp(base + swell * Math.exp(-d * d), 100, 900);
    });
    apply();

    if (wide.matches) {
      const box = root.getBoundingClientRect();
      const q = clamp((vh() - box.top) / box.height, 0, 1);
      inner.style.transform = q < 1 ? `translate3d(0, ${(-0.28 * inner.offsetHeight * (1 - q)).toFixed(1)}px, 0)` : '';
    } else if (inner.style.transform) {
      inner.style.transform = '';
    }

    const settling = Math.abs(baseTarget - base) > 0.5 || Math.abs(swell - (hovering ? 320 : 0)) > 0.5;
    if (settling || Math.abs(pxTarget - px) > 0.001) schedule();
  };
  schedule = () => {
    if (!frame && near) frame = requestAnimationFrame(tick);
  };

  const proximity = new IntersectionObserver(
    ([entry]) => {
      near = !!entry?.isIntersecting;
      schedule();
    },
    { rootMargin: '200px 0px' },
  );
  proximity.observe(root);
  observers.push(proximity);
  window.addEventListener('scroll', schedule, { passive: true, signal });

  if (finePointer.matches) {
    root.addEventListener(
      'pointermove',
      (e) => {
        const r = word.getBoundingClientRect();
        hovering = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (hovering) pxTarget = clamp((e.clientX - r.left) / r.width, 0, 1);
        schedule();
      },
      { signal },
    );
    root.addEventListener(
      'pointerleave',
      () => {
        hovering = false;
        schedule();
      },
      { signal },
    );
  }

  return () => {
    controller.abort();
    observers.forEach((o) => o.disconnect());
    cancelAnimationFrame(frame);
    window.clearTimeout(resizeTimer);
    inner.style.transform = '';
  };
}
