/**
 * Custom cursor (hero completion; reference: docs/18 §1.4, a 10px dot on fine pointers that grows to
 * 34px over interactive targets). A white dot with mix-blend-mode: difference, so it inverts whatever is
 * under it (orange, cream, text, the portrait, dark cards).
 *
 * The dot follows the pointer 1:1 (one write per frame, no easing), so there is no lag. It is enabled
 * only for a hovering fine pointer with full motion: touch, coarse pointers and reduced motion keep the
 * native cursor, as the reference does. html.has-cur (which hides the native cursor) is set only while
 * the dot is actually shown, so the native cursor is never hidden without a replacement. The dot is
 * hidden when the pointer leaves the window, when the window loses focus, over text fields and while a
 * modal (the mobile menu) is open. pointer-events: none, so clicks, selection and focus are untouched.
 */
import type { Cleanup } from '../core/registry';

const INTERACTIVE = 'a[href], button:not(:disabled), [role="button"], summary, label[for], select, [data-cur]';
const TEXT =
  'input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"]), textarea, [contenteditable="true"]';

export function init(dot: HTMLElement): Cleanup {
  const html = document.documentElement;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  let enabled = false;
  let x = 0;
  let y = 0;
  let frame = 0;

  const draw = () => {
    frame = 0;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const show = (on: boolean) => {
    dot.toggleAttribute('data-on', on);
    html.classList.toggle('has-cur', on);
  };

  const label = dot.querySelector<HTMLElement>('.cur__view');

  /**
   * Project visuals: the "View case" state. A card's link is stretched over the whole card, so the
   * element under the pointer is that link; the state is decided by the pointer's position inside the
   * card's [data-cur-view] box instead, so the text column never triggers it. One rect read per move,
   * only while the pointer is over such a card.
   */
  const inside = (el: Element, px: number, py: number) => {
    const r = el.getBoundingClientRect();
    return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
  };
  const viewAt = (t: Element | null, px: number, py: number) => {
    const zone = t?.closest('.card')?.querySelector<HTMLElement>('[data-cur-view]');
    return zone && inside(zone, px, py) ? zone : null;
  };

  /** Hover size, text fields and modals, from whatever is under the pointer. */
  const target = (e: PointerEvent) => {
    const t = e.target instanceof Element ? e.target : null;
    const zone = viewAt(t, e.clientX, e.clientY);
    if (zone && label && label.textContent !== zone.dataset.curView) label.textContent = zone.dataset.curView ?? '';
    dot.toggleAttribute('data-view', !!zone);
    // Inside a project card the stretched link covers the text column too; keep the plain dot there and
    // grow only over the visible "View case study" link itself.
    const stretched = t?.closest<HTMLElement>('.card__link--case');
    const overLink = stretched ? inside(stretched, e.clientX, e.clientY) : !!t?.closest(INTERACTIVE);
    dot.toggleAttribute('data-hover', !zone && overLink);
    return !t?.closest(TEXT) && !document.querySelector('dialog[open]');
  };

  // Only a real mouse move turns the dot on. Content scrolling under a still pointer fires pointerover
  // too; that only updates the hover state of a dot already shown, so the page is never put into the
  // blended state without a moving mouse.
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return show(false);
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(draw);
    const allowed = target(e);
    // First frame after (re)entry: jump straight to the pointer, no slide in from the old spot.
    if (!dot.hasAttribute('data-on')) draw();
    show(allowed);
  };

  const onOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !dot.hasAttribute('data-on')) return;
    if (!target(e)) show(false);
  };

  // Scrolling moves cards under a still pointer without a new pointer event: re-check the view state
  // once per frame while the dot is shown.
  let scrollFrame = 0;
  const recheck = () => {
    scrollFrame = 0;
    if (!dot.hasAttribute('data-on')) return;
    const zone = viewAt(document.elementFromPoint(x, y), x, y);
    if (zone && label) label.textContent = zone.dataset.curView ?? '';
    dot.toggleAttribute('data-view', !!zone);
    if (zone) dot.removeAttribute('data-hover');
  };
  const onScroll = () => {
    if (!scrollFrame && dot.hasAttribute('data-on')) scrollFrame = requestAnimationFrame(recheck);
  };

  const hide = () => show(false);
  const onOut = (e: PointerEvent) => {
    if (!e.relatedTarget) hide(); // left the window
  };

  const enable = () => {
    if (enabled) return;
    enabled = true;
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerout', onOut, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
  };

  const disable = () => {
    if (!enabled) return;
    enabled = false;
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerover', onOver);
    document.removeEventListener('pointerout', onOut);
    window.removeEventListener('scroll', onScroll);
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    document.documentElement.removeEventListener('mouseleave', hide);
    window.removeEventListener('blur', hide);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    dot.removeAttribute('data-hover');
    dot.removeAttribute('data-view');
    hide();
  };

  const update = () => (fine.matches && html.dataset.motion !== 'reduce' ? enable() : disable());

  const observer = new MutationObserver(update);
  observer.observe(html, { attributes: true, attributeFilter: ['data-motion'] });
  fine.addEventListener('change', update);
  update();
  dot.toggleAttribute('data-ready', true); // listeners are attached (used by tests to avoid a load race)

  return () => {
    observer.disconnect();
    fine.removeEventListener('change', update);
    disable();
  };
}
