import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Section 06 "How a project runs" (rebuilt 2026-12-09, reference: ashishtewari.in process bento). */
const STAGES = ['Discover', 'Design', 'Build', 'Launch', 'Support'];

const cardBoxes = (page: Page) =>
  page.locator('.pc').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));

test.describe('process', () => {
  test('five stages in order, no durations or timing claims', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('section.process');
    await expect(s.locator('h2')).toHaveText('How a project runs');
    await expect(s.locator('.pc h3')).toHaveText(STAGES);
    await expect(s.locator('.pc__meta')).toHaveText(STAGES.map((_, i) => new RegExp(`0${i + 1}\\s*/ 05`)));
    await expect(s).not.toContainText(/\bweeks?\b|\bdays?\b|\bmonths?\b|\[Duration\]|\[Ongoing\]/i);
  });

  test('photo cards use genuine assets: the portrait and the live Manuja short films index', async ({ page }) => {
    await page.goto('/');
    const discover = page.locator('.pc--discover img');
    const launch = page.locator('.pc--launch img');
    await expect(discover).toHaveAttribute('src', /\/images\/hero\/kelan-portrait-/);
    await expect(launch).toHaveAttribute('src', /\/images\/work\/manuja-portfolio-films-/);
    await expect(launch).toHaveAttribute(
      'alt',
      'Short films index on Manuja’s live site, with film titles in large condensed capitals',
    );
    for (const img of [discover, launch]) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
        .toBeGreaterThan(0);
    }
  });

  test('bento at 1440 and 1024, one column at 768 and 390, no overflow', async ({ page }) => {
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
      const [d, g, b, l, s] = await cardBoxes(page);
      if (width >= 900) {
        expect(Math.abs(d!.y - g!.y), `${width} row 1`).toBeLessThan(2);
        expect(d!.width, `${width} discover wider`).toBeGreaterThan(g!.width);
        expect(Math.abs(b!.y - l!.y), `${width} row 2`).toBeLessThan(2);
        expect(l!.width, `${width} launch wider`).toBeGreaterThan(b!.width);
        expect(s!.y, `${width} support below`).toBeGreaterThan(l!.y + l!.height - 1);
        expect(Math.abs(s!.width - (d!.width + g!.width)), `${width} support full width`).toBeLessThan(16);
      } else {
        for (const box of [g, b, l, s]) expect(Math.abs(box!.x - d!.x), `${width} one column`).toBeLessThan(1);
      }
    }
  });

  test('cards rise in and the Build route draws once in view', async ({ page }) => {
    await page.goto('/');
    const grid = page.locator('.process__grid');
    await expect(grid).toHaveAttribute('data-enter', 'pending');
    await expect(page.locator('.pc__graphic')).toHaveAttribute('data-draw', 'ready');
    await page.locator('.pc--build').scrollIntoViewIfNeeded();
    await expect(grid).toHaveAttribute('data-enter', 'done');
    await expect(page.locator('.pc__graphic')).toHaveAttribute('data-draw', 'run');
    await expect
      .poll(() => page.locator('.pc').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity)), {
        timeout: 5000,
      })
      .toEqual(['1', '1', '1', '1', '1']);
    const route = page.locator('.pc__route');
    await expect
      .poll(() => route.evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset)), { timeout: 8000 })
      .toBeLessThan(0.5);
  });

  test('photo hover zooms the image', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover needs a fine pointer');
    await page.goto('/');
    const card = page.locator('.pc--launch');
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await expect
      .poll(() => card.locator('img').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a), {
        timeout: 4000,
      })
      .toBeGreaterThan(1.04);
  });

  test('reduced motion: nothing hidden, the route is drawn statically', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.process__grid')).not.toHaveAttribute('data-enter', /.*/);
    await expect(page.locator('.pc__graphic')).not.toHaveAttribute('data-draw', /.*/);
    expect(await page.locator('.pc').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))).toEqual([
      '1',
      '1',
      '1',
      '1',
      '1',
    ]);
    expect(await page.locator('.pc__route').evaluate((el) => getComputedStyle(el).strokeDasharray)).toBe('none');
  });

  test('no axe violations in the section (settled, reduced motion)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const results = await new AxeBuilder({ page }).include('section.process').analyze();
    expect(results.violations).toEqual([]);
  });
});
