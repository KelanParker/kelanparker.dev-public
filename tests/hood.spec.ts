import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Section 05 "Under the hood" (refined 2026-12-09): verified build facts on a Blueprint sheet. */
const LABELS = ['Framework', 'Languages', 'Architecture', 'Accessibility', 'Performance', 'Quality'];

test.describe('under the hood', () => {
  test('approved copy, six verified rows, no placeholders or draft markers', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('section.hood');
    await expect(s.locator('h2')).toHaveText('This site is a working sample of how I build.');
    await expect(s.locator('.hood__body')).toContainText('true of the page you’re reading');
    await expect(s.locator('.hood__sheet-head')).toContainText(/Sheet KP-05\s*Build facts/i);
    await expect(s.locator('.hood__fact-label')).toHaveText(LABELS);
    await expect(s.locator('.hood__facts')).not.toContainText(/\[|Lighthouse|Hosting|To be decided/);
    await expect(s.locator('[data-draft]')).toHaveCount(0);
  });

  test('row hover tints the row without moving anything', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover needs a fine pointer');
    await page.goto('/');
    const row = page.locator('.hood__fact').nth(2);
    await row.scrollIntoViewIfNeeded();
    const before = await page
      .locator('.hood__fact')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    await row.hover();
    await expect.poll(() => row.evaluate((el) => Number(getComputedStyle(el, '::before').opacity))).toBe(1);
    const after = await page
      .locator('.hood__fact')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
    expect(after).toEqual(before);
  });

  test('every value fits on one line at 1440, 1024 and 768; no overflow at any width', async ({ page }) => {
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, `${width}px`).toBeLessThanOrEqual(0);
      const sheet = (await page.locator('.hood__sheet').boundingBox())!;
      for (const dd of await page.locator('.hood__fact dd').all()) {
        const b = (await dd.boundingBox())!;
        expect(b.x + b.width, `${width}px`).toBeLessThanOrEqual(sheet.x + sheet.width);
        if (width >= 768) expect(b.height, `${width}px one line`).toBeLessThan(32);
      }
    }
  });

  test('reduced motion: no hover transitions', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const d = await page
      .locator('.hood__fact')
      .first()
      .evaluate((el) => getComputedStyle(el, '::before').transitionDuration);
    for (const v of d.split(',')) expect(parseFloat(v)).toBeLessThan(0.001);
  });

  test('accessibility (axe) on the section', async ({ page }) => {
    await page.goto('/');
    const r = await new AxeBuilder({ page })
      .include('section.hood')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
});
