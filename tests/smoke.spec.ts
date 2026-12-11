import { expect, test } from '@playwright/test';

const URL = '/styleguide/';

test.describe('styleguide smoke', () => {
  test('loads with no console errors and correct document basics', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
    page.on('pageerror', (err) => errors.push(err.message));

    const response = await page.goto(URL);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('load');

    await expect(page).toHaveTitle(/Styleguide · Kelan Parker/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveClass(/\bjs\b/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main#main')).toBeVisible();
    expect(errors, `console errors: ${errors.join('\n')}`).toEqual([]);
  });

  test('the site families load: Inter and Spline Sans Mono (typography refinement, 2026-12-09)', async ({ page }) => {
    await page.goto(URL);
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        sans: document.fonts.check('600 16px "Inter"'),
        mono: document.fonts.check('500 16px "Spline Sans Mono"'),
        faces: [...document.fonts]
          .filter((f) => f.status === 'loaded')
          .map((f) => f.family.replace(/"/g, ''))
          .filter((f) => !f.endsWith('Fallback')),
      };
    });
    expect(loaded.sans).toBe(true);
    expect(loaded.mono).toBe(true);
    expect(loaded.faces).toContain('Inter');
    expect(loaded.faces).toContain('Spline Sans Mono');
    expect(loaded.faces).not.toContain('Geist');
  });

  test('only Inter is preloaded', async ({ page }) => {
    await page.goto(URL);
    const preloads = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(preloads).toEqual(['/fonts/inter-latin-variable.woff2']);
  });

  test('skip link is the first tab stop and moves focus to main', async ({ page, browserName, isMobile }) => {
    test.skip(isMobile, 'keyboard path tested on desktop projects');
    // Safari/WebKit skips links on Tab by default (users press Option+Tab), so links are not tab stops there.
    test.skip(browserName === 'webkit', 'WebKit does not tab to links by default (platform behaviour)');
    const tab = 'Tab';
    await page.goto(URL);
    await page.keyboard.press(tab);
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('no horizontal overflow', async ({ page }) => {
    await page.goto(URL);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('grid overlay toggle', async ({ page }) => {
    await page.goto(URL);
    const toggle = page.locator('[data-grid-toggle]');
    const overlay = page.locator('[data-grid-overlay]');
    await expect(overlay).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(overlay).toBeVisible();
    await toggle.click();
    await expect(overlay).toBeHidden();
  });
});
