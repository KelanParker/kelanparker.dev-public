import type { ModuleInit } from '../core/registry';

/**
 * Mobile menu (docs/02 §0). Native modal <dialog>: showModal() makes the page inert and Tab is wrapped
 * inside the dialog, Esc closes (native "cancel"), focus returns to the opener. Page scroll is locked
 * while open. Every [data-menu-open] that controls this dialog (aria-controls) opens it, wherever it is:
 * on the homepage the hero's button and the after-hero header's button share the hero's dialog. Focus
 * returns to the button that opened it.
 */
export const init: ModuleInit = (root) => {
  const dialog = root.querySelector<HTMLDialogElement>('[data-menu]');
  if (!dialog) return;
  const openers = [
    ...new Set([
      ...root.querySelectorAll<HTMLButtonElement>('[data-menu-open]'),
      ...(dialog.id
        ? document.querySelectorAll<HTMLButtonElement>(`[data-menu-open][aria-controls="${dialog.id}"]`)
        : []),
    ]),
  ];
  if (!openers.length) return;
  let opener = openers[0]!;

  const html = document.documentElement;
  const controller = new AbortController();
  const { signal } = controller;

  const open = (event: Event) => {
    opener = event.currentTarget as HTMLButtonElement;
    dialog.showModal();
    opener.setAttribute('aria-expanded', 'true');
    html.classList.add('is-scroll-locked');
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  for (const button of openers) button.addEventListener('click', open, { signal });

  // "close" fires for Esc, the close button and link clicks alike.
  dialog.addEventListener(
    'close',
    () => {
      opener.setAttribute('aria-expanded', 'false');
      html.classList.remove('is-scroll-locked');
      opener.focus();
    },
    { signal },
  );

  dialog.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement;
      if (target.closest('[data-menu-close], [data-menu-link]')) close();
    },
    { signal },
  );

  // Explicit focus containment. showModal() makes the page inert, but Tab can still escape to the
  // browser chrome, and Safari skips links by default. Cycle through the dialog's controls instead.
  const focusables = () =>
    [...dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );

  dialog.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      event.preventDefault();
      const current = items.indexOf(document.activeElement as HTMLElement);
      const step = event.shiftKey ? -1 : 1;
      const next = current === -1 ? 0 : (current + step + items.length) % items.length;
      items[next]?.focus();
    },
    { signal },
  );

  // Leaving the mobile layout (e.g. rotating a tablet) closes the menu.
  const desktop = window.matchMedia('(width >= 900px)');
  desktop.addEventListener('change', (e) => e.matches && close(), { signal });

  return () => {
    close();
    controller.abort();
  };
};
