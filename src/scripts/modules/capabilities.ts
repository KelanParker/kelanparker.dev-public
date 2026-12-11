/**
 * Capabilities (2026-12-09 rebuild, reference: ashishtewari.in homepage services index), ≥ 900px only.
 * - Pointer over a row or keyboard focus on its link: one ink highlight slides to that row (it appears in
 *   place the first time, then slides), and the dock swaps to the row's stage over the previous one.
 * - Pointer leaves the list (or focus leaves it): the highlight fades; the dock keeps the last stage.
 * Scrolling never changes anything. Below 900px the rows are plain links and nothing here runs visibly.
 */
import type { Cleanup } from '../core/registry';

const pad = (n: number) => String(n).padStart(2, '0');

export function init(root: HTMLElement): Cleanup {
  const list = root.querySelector<HTMLElement>('.caps__list');
  const hl = root.querySelector<HTMLElement>('.caps__hl');
  const rows = [...root.querySelectorAll<HTMLElement>('.caps__row')];
  const shots = [...root.querySelectorAll<HTMLElement>('.caps__shot')];
  const tagNum = root.querySelector<HTMLElement>('.caps__tag-num');
  const wide = window.matchMedia('(min-width: 900px)');
  if (!list || !hl || !rows.length) return () => {};

  let shown = 0;
  let lit = -1;

  const show = (i: number) => {
    if (i === shown) return;
    shots.forEach((s) => s.classList.remove('is-was'));
    shots[shown]?.classList.remove('is-on', 'is-anim');
    shots[shown]?.classList.add('is-was');
    shots[i]?.classList.add('is-on', 'is-anim');
    shown = i;
    root.dataset.active = String(i);
    if (tagNum) tagNum.textContent = pad(i + 1);
  };

  const place = (i: number) => {
    const row = rows[i]!;
    hl.style.translate = `0 ${row.offsetTop}px`;
    hl.style.height = `${row.offsetHeight}px`;
  };

  const light = (i: number) => {
    if (!wide.matches) return;
    if (lit < 0) {
      // First row lit since the pointer entered: appear in place, then slide from here on.
      hl.classList.add('is-snap');
      place(i);
      void hl.offsetHeight;
      hl.classList.remove('is-snap');
    } else {
      place(i);
    }
    list.classList.add('is-lit');
    rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    lit = i;
    show(i);
  };

  const unlight = () => {
    lit = -1;
    list.classList.remove('is-lit');
    rows.forEach((r) => r.classList.remove('is-active'));
  };

  const rowOf = (t: EventTarget | null) =>
    t instanceof Element ? rows.indexOf(t.closest<HTMLElement>('.caps__row')!) : -1;

  const onOver = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const i = rowOf(e.target);
    if (i >= 0 && i !== lit) light(i);
  };
  const onFocusIn = (e: FocusEvent) => {
    const i = rowOf(e.target);
    if (i >= 0) light(i);
  };
  const onFocusOut = (e: FocusEvent) => {
    if (!(e.relatedTarget instanceof Node) || !list.contains(e.relatedTarget)) unlight();
  };
  const onResize = () => {
    if (lit >= 0) place(lit);
  };

  root.setAttribute('data-js', '');
  list.addEventListener('pointerover', onOver, { passive: true });
  list.addEventListener('pointerleave', unlight, { passive: true });
  list.addEventListener('focusin', onFocusIn);
  list.addEventListener('focusout', onFocusOut);
  window.addEventListener('resize', onResize, { passive: true });

  return () => {
    list.removeEventListener('pointerover', onOver);
    list.removeEventListener('pointerleave', unlight);
    list.removeEventListener('focusin', onFocusIn);
    list.removeEventListener('focusout', onFocusOut);
    window.removeEventListener('resize', onResize);
    root.removeAttribute('data-js');
  };
}
