/**
 * FAQ accordion (2026-12-09; reference: ashishtewari.in `.acc` — height 0.55s expo-out, answer fades in
 * 6px from above after 80ms, one item open at a time, the plus turns into an Ember minus).
 * Progressive enhancement of native <details>/<summary>: without JS the items open and close natively
 * (and `name` keeps them exclusive). With JS, the summary click is animated with the Web Animations API;
 * keyboard (Enter/Space on the summary) goes through the same click. Reduced motion: no animation.
 */
import type { Cleanup } from '../core/registry';

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const reduced = () =>
  document.documentElement.dataset.motion === 'reduce' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function init(root: HTMLElement): Cleanup {
  const items = [...root.querySelectorAll<HTMLDetailsElement>('details.faq__item')];
  const controller = new AbortController();
  const running = new Map<HTMLDetailsElement, Animation>();

  // Exclusivity is handled here so that the item being closed can animate too.
  items.forEach((d) => d.removeAttribute('name'));

  const panel = (d: HTMLDetailsElement) => d.querySelector<HTMLElement>('.faq__answer')!;

  const stop = (d: HTMLDetailsElement) => {
    const p = panel(d);
    const from = p.getBoundingClientRect().height;
    running.get(d)?.cancel();
    running.delete(d);
    return from;
  };

  const close = (d: HTMLDetailsElement) => {
    if (!d.open || d.classList.contains('is-closing')) return;
    if (reduced()) {
      d.open = false;
      return;
    }
    const from = stop(d);
    d.classList.add('is-closing');
    const a = panel(d).animate([{ height: `${from}px` }, { height: '0px' }], { duration: 420, easing: EASE });
    running.set(d, a);
    a.onfinish = () => {
      d.open = false;
      d.classList.remove('is-closing');
      running.delete(d);
    };
  };

  const open = (d: HTMLDetailsElement) => {
    const wasClosing = d.classList.contains('is-closing');
    const from = d.open ? stop(d) : 0;
    d.classList.remove('is-closing');
    d.open = true;
    if (reduced()) return;
    const p = panel(d);
    const to = p.getBoundingClientRect().height;
    const a = p.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 550, easing: EASE });
    running.set(d, a);
    a.onfinish = () => running.delete(d);
    if (!wasClosing) {
      p.firstElementChild?.animate(
        [
          { opacity: 0, transform: 'translateY(-6px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 450,
          delay: 80,
          easing: EASE,
          fill: 'backwards',
        },
      );
    }
  };

  for (const d of items) {
    d.querySelector('summary')?.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        if (d.open && !d.classList.contains('is-closing')) {
          close(d);
        } else {
          items.filter((other) => other !== d).forEach(close);
          open(d);
        }
      },
      { signal: controller.signal },
    );
  }

  return () => {
    controller.abort();
    running.forEach((a) => a.cancel());
  };
}
