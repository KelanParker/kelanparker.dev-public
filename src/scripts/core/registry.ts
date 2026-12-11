/**
 * Module registry (docs/05 §4). Finds [data-module] elements and lazy-loads the matching module, so a
 * page only downloads the behaviour it uses. Phase 2: no scroll-linked modules yet (TC2 ordering arrives
 * with them in Phase 6). Each module's init() may return a cleanup function.
 */
export type Cleanup = () => void;
export type ModuleInit = (root: HTMLElement) => Cleanup | void;

type Loader = () => Promise<{ init: ModuleInit }>;

const loaders: Record<string, Loader> = {
  'mobile-menu': () => import('../modules/mobile-menu'),
  clipboard: () => import('../modules/clipboard'),
  'hero-depth': () => import('../modules/hero-depth'),
  cursor: () => import('../modules/cursor'),
  'smooth-anchors': () => import('../modules/smooth-anchors'),
  'site-header': () => import('../modules/site-header'),
  'work-stack': () => import('../modules/work-stack'),
  capabilities: () => import('../modules/capabilities'),
  'services-gallery': () => import('../modules/services-gallery'),
  process: () => import('../modules/process'),
  reveal: () => import('../modules/reveal'),
  faq: () => import('../modules/faq'),
  contact: () => import('../modules/contact'),
  footer: () => import('../modules/footer'),
};

const cleanups: Cleanup[] = [];

export async function startModules(scope: ParentNode = document): Promise<void> {
  const elements = [...scope.querySelectorAll<HTMLElement>('[data-module]')];
  await Promise.all(
    elements.flatMap((el) =>
      (el.dataset.module ?? '').split(/\s+/).map(async (name) => {
        const load = loaders[name];
        if (!load) {
          if (import.meta.env.DEV) console.warn(`[registry] unknown module "${name}"`);
          return;
        }
        const { init } = await load();
        const cleanup = init(el);
        if (cleanup) cleanups.push(cleanup);
      }),
    ),
  );
}

export function stopModules(): void {
  while (cleanups.length) cleanups.pop()?.();
}
