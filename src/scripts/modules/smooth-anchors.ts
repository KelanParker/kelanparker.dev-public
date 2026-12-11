/**
 * Smooth in-page anchors (hero completion; reference: docs/18 §1.4 smooth scroll). Clicks on links to a
 * section of the current page scroll there smoothly, update the URL and move focus to the section, so
 * keyboard and screen-reader users continue from where they landed. Reduced motion, modified clicks
 * (new tab, etc.) and links to other pages keep the browser's default behaviour.
 */
import type { Cleanup } from '../core/registry';

export function init(root: HTMLElement): Cleanup {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (document.documentElement.dataset.motion === 'reduce') return;
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
    if (!link || !root.contains(link)) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== url.hash) history.pushState(null, '', url.hash);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}
