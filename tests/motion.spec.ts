import { expect, test } from '@playwright/test';

/** TC7 (reduced motion, single source of truth) and TC1 (cascade layers). */

const URL = '/styleguide/';
const seconds = (v: string) => parseFloat(v) * (v.trim().endsWith('ms') ? 0.001 : 1);
const durationOf = (page: import('@playwright/test').Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration);

test.describe('reduced motion (TC7)', () => {
  test('data-motion="full" by default; component transition intact', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(URL);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
    expect(seconds(await durationOf(page, '[data-layer-proof="motion"]'))).toBeCloseTo(2, 3);
  });

  test('data-motion="reduce" is set before first paint and the motion layer wins', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // Capture the attribute as early as possible: at DOMContentLoaded, before any module script ran.
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        (window as unknown as { __motionAtDCL: string | null }).__motionAtDCL =
          document.documentElement.getAttribute('data-motion');
      });
    });
    await page.goto(URL);
    expect(await page.evaluate(() => (window as unknown as { __motionAtDCL: string | null }).__motionAtDCL)).toBe(
      'reduce',
    );
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    expect(seconds(await durationOf(page, '[data-layer-proof="motion"]'))).toBeLessThan(0.001);
    // Button transitions collapse too.
    expect(seconds(await durationOf(page, '.btn'))).toBeLessThan(0.001);
  });

  test('attribute follows a live preference change', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(URL);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    await expect(page.locator('[data-motion-state]').first()).toHaveText('reduce');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('content is fully visible and the @media fallback reduces motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(URL);
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', /.*/);
    await expect(page.locator('h1')).toBeVisible();
    const hidden = await page
      .locator('main section')
      .evaluateAll(
        (els) =>
          els.filter((el) => getComputedStyle(el).opacity !== '1' || getComputedStyle(el).visibility === 'hidden')
            .length,
      );
    expect(hidden).toBe(0);
    expect(seconds(await durationOf(page, '[data-layer-proof="motion"]'))).toBeLessThan(0.001);
  });
});

test.describe('cascade layers (TC1)', () => {
  test('utility overrides component; component applies on its own', async ({ page }) => {
    await page.goto(URL);
    const color = (sel: string) => page.locator(sel).evaluate((el) => getComputedStyle(el).color);
    expect(await color('[data-layer-proof="component"]')).toBe('rgb(184, 50, 15)'); // --c-ember-ink
    expect(await color('[data-layer-proof="utility"]')).toBe('rgb(17, 19, 24)'); // --c-ink via .u-fg
  });

  test('layer order is declared before any stylesheet', async ({ page }) => {
    await page.goto(URL);
    const firstStyleText = await page.evaluate(() => {
      const first = document.head.querySelector('style, link[rel="stylesheet"]');
      return first?.tagName === 'STYLE' ? first.textContent?.trim() : first?.outerHTML;
    });
    expect(firstStyleText).toBe('@layer reset, tokens, base, layout, components, utilities, motion;');
  });
});
