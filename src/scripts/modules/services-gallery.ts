/**
 * /services/ sticky visual (2026-12-09 rebuild; behaviour measured on ashishtewari.in/services/).
 *
 * A chapter is active while the line at 55% of the viewport height is inside it, so the visual changes as
 * the next chapter's top crosses that line, in either scroll direction; above the first chapter the first
 * stays, below the last the last stays. On a change: the new stage is layered over the previous one and
 * animates in (CSS), the rail fills up to the active chapter, the tag names its project, and the index
 * link of the active chapter gets its accent rule (none while the line is outside the chapters).
 * The visual is position: sticky in CSS; this only reads positions on scroll (rAF, passive listener).
 */
import type { Cleanup } from '../core/registry';

const pad = (n: number) => String(n).padStart(2, '0');

export function init(root: HTMLElement): Cleanup {
  const items = [...root.querySelectorAll<HTMLElement>('.svd__item')];
  const shots = [...root.querySelectorAll<HTMLElement>('.svd__shot')];
  const rail = [...root.querySelectorAll<HTMLElement>('.svd__rail span')];
  const tag = root.querySelector<HTMLElement>('.svd__tag');
  const media = root.querySelector<HTMLElement>('.svd__media');
  const toc = [...document.querySelectorAll<HTMLElement>('[data-toc]')];
  const total = pad(items.length);
  let shown = 0;
  let marked = -2;
  let frame = 0;

  const show = (i: number) => {
    if (i === shown) return;
    shots.forEach((s) => s.classList.remove('is-was'));
    shots[shown]?.classList.remove('is-on', 'is-anim');
    shots[shown]?.classList.add('is-was');
    shots[i]?.classList.add('is-on', 'is-anim');
    rail.forEach((r, k) => r.classList.toggle('is-on', k <= i));
    if (tag) tag.textContent = `${pad(i + 1)} / ${total} · ${items[i]?.dataset.project ?? ''}`;
    if (media && shots[i]?.dataset.tone) media.dataset.tone = shots[i].dataset.tone;
    shown = i;
    root.dataset.active = String(i);
  };

  const update = () => {
    frame = 0;
    const line = window.innerHeight * 0.55;
    let active = -1;
    items.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) active = i;
    });
    if (active >= 0) show(active);
    if (active !== marked) {
      toc.forEach((a, k) => a.classList.toggle('is-on', k === active));
      marked = active;
    }
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  root.dataset.active = '0';
  root.setAttribute('data-js', '');
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (frame) cancelAnimationFrame(frame);
    toc.forEach((a) => a.classList.remove('is-on'));
    root.removeAttribute('data-js');
  };
}
