import type { ModuleInit } from '../core/registry';

/**
 * Copy to clipboard (A-81, static version). Root: [data-module="clipboard"] with data-copy="text".
 * Announces the result through a polite live region inside the root ([data-copy-status]).
 * Without JS (or without clipboard access) the visible text stays selectable; a mailto: link is used once
 * a real email exists. The toast animation arrives in Phase 7.
 */
export const init: ModuleInit = (root) => {
  const button = root.querySelector<HTMLButtonElement>('[data-copy-button]');
  const status = root.querySelector<HTMLElement>('[data-copy-status]');
  const text = root.dataset.copy;
  if (!button || !status || !text) return;

  button.hidden = false;
  let timer: number | undefined;
  const controller = new AbortController();

  button.addEventListener(
    'click',
    async () => {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = 'Copied to clipboard';
      } catch {
        status.textContent = 'Copy failed. Select the text to copy it.';
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => (status.textContent = ''), 4000);
    },
    { signal: controller.signal },
  );

  return () => {
    window.clearTimeout(timer);
    controller.abort();
  };
};
