/**
 * Hero depth (R2 Stage A): a subtle pointer-responsive parallax on the hero's layers.
 *
 * The module only writes two numbers, --dx and --dy (−1…1, the pointer's position across the hero),
 * on the stage. The CSS in Hero.astro turns them into per-layer `translate`/`rotate`, and only while
 * the stage carries data-depth="active", so the idle hero renders exactly as the approved static one.
 *
 * Runs only with a fine, hovering pointer and full motion (html[data-motion] is the single source of
 * truth, kept in sync live by BaseLayout). Touch and other coarse, non-hover pointers, keyboard
 * input and reduced motion never move anything. No layout reads per frame: the hero's rect is read
 * once per pointer entry and again only after a scroll or resize.
 */
import type { Cleanup } from '../core/registry';

/** Smoothing time constant (ms): about 95% of the way to the target in 3τ (≈ 0.5s). */
const TAU = 170;
/** Below this distance from the target the motion is considered settled and the loop stops. */
const EPSILON = 0.0015;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export function init(root: HTMLElement): Cleanup {
  const stage = root.querySelector<HTMLElement>('.ah__stage') ?? root;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const html = document.documentElement;

  let enabled = false;
  let raf = 0;
  let last = 0;
  let x = 0;
  let y = 0;
  let tx = 0;
  let ty = 0;
  let rect: DOMRect | null = null;

  const write = () => {
    stage.style.setProperty('--dx', x.toFixed(4));
    stage.style.setProperty('--dy', y.toFixed(4));
  };

  const rest = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    x = y = tx = ty = 0;
    rect = null;
    stage.style.removeProperty('--dx');
    stage.style.removeProperty('--dy');
    delete stage.dataset.depth;
  };

  const frame = (time: number) => {
    const dt = Math.min(last ? time - last : 16, 64);
    last = time;
    const k = 1 - Math.exp(-dt / TAU);
    x += (tx - x) * k;
    y += (ty - y) * k;
    const settled = Math.abs(tx - x) < EPSILON && Math.abs(ty - y) < EPSILON;
    if (settled) {
      x = tx;
      y = ty;
    }
    write();
    if (!settled) {
      raf = requestAnimationFrame(frame);
      return;
    }
    raf = 0;
    last = 0;
    // Back at rest: drop the transforms entirely so the hero is the approved static render again.
    if (x === 0 && y === 0) rest();
  };

  const kick = () => {
    if (raf) return;
    stage.dataset.depth = 'active';
    raf = requestAnimationFrame(frame);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    // Measured against the orange stage (the whole card on wide layouts; on stacked layouts the panel
    // sits below it). Over the stacked panel the hero rests, so reading it never leaves it tilted.
    rect ??= stage.getBoundingClientRect();
    const inside = e.clientY <= rect.bottom && e.clientY >= rect.top;
    tx = inside ? clamp(((e.clientX - rect.left) / rect.width) * 2 - 1) : 0;
    ty = inside ? clamp(((e.clientY - rect.top) / rect.height) * 2 - 1) : 0;
    if (inside || x !== 0 || y !== 0) kick();
  };

  const onLeave = () => {
    tx = 0;
    ty = 0;
    rect = null;
    if (x !== 0 || y !== 0) kick();
  };

  const invalidate = () => {
    rect = null;
  };

  const attach = () => {
    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('blur', onLeave);
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
  };

  const detach = () => {
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', onLeave);
    window.removeEventListener('scroll', invalidate);
    window.removeEventListener('resize', invalidate);
  };

  const motionReduced = () => (html.dataset.motion ? html.dataset.motion === 'reduce' : reducedQuery.matches);

  // Switching to reduced motion or to touch stops at once (no animated return).
  const update = () => {
    const want = finePointer.matches && !motionReduced();
    if (want === enabled) return;
    enabled = want;
    if (want) {
      attach();
    } else {
      detach();
      rest();
    }
  };

  const observer = new MutationObserver(update);
  observer.observe(html, { attributes: true, attributeFilter: ['data-motion'] });
  finePointer.addEventListener('change', update);
  reducedQuery.addEventListener('change', update);
  update();

  return () => {
    observer.disconnect();
    finePointer.removeEventListener('change', update);
    reducedQuery.removeEventListener('change', update);
    detach();
    rest();
    enabled = false;
  };
}
