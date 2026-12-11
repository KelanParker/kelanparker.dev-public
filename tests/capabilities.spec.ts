import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** "What I bring to a project." — the Capabilities section (#services), rebuilt 2026-12-09. */
const TITLES = [
  'Web design',
  'Full-stack development',
  'UI/UX & product design',
  'Business systems & automation',
  'Performance & ongoing support',
];
const IDS = ['web-design', 'full-stack', 'ui-ux', 'business-systems', 'performance-support'];

const shotState = (page: Page) =>
  page.locator('.caps__shot').evaluateAll((els) => els.map((e) => e.classList.contains('is-on')));

/** Scroll so the list sits just under the header, then let the page settle. */
const toList = async (page: Page) => {
  await page.goto('/');
  await page.locator('.caps__list').evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 110));
  await page.waitForTimeout(300);
};

test.describe('capabilities', () => {
  test('heading, intro, five rows linking to their /services/ chapter', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('section#services');
    await expect(s.locator('h2')).toHaveText('What I bring to a project.');
    await expect(s.locator('.caps__intro')).toContainText('thoughtful design, practical engineering');
    await expect(s.locator('.caps__row-title')).toHaveText(TITLES);
    expect(await s.locator('.caps__link').evaluateAll((a) => a.map((e) => e.getAttribute('href')))).toEqual(
      IDS.map((id) => `/services/#${id}`),
    );
    await expect(s.locator('.caps__more-link')).toHaveAttribute('href', '/services/');
    // Minimal metadata: no tag lists under the rows.
    await expect(s.locator('.caps__details')).toHaveCount(0);
  });

  test('stages use real project captures (or sourced facts) only', async ({ page }) => {
    await page.goto('/');
    const srcs = await page
      .locator('.caps__dock img')
      .evaluateAll((els) => els.map((e) => (e as HTMLImageElement).getAttribute('src')!));
    expect(srcs.length).toBeGreaterThan(8);
    for (const src of srcs) expect(src).toMatch(/^\/images\/work\//);
    // Developer test counts are not shown as outcomes (Kelan, 2026-12-10): the care stage lists facts only.
    await expect(page.locator('.caps__dock .stage__lead')).toHaveCount(0);
    await expect(page.locator('.caps__dock .stage__rows div')).toHaveCount(3);
  });
});

test.describe('capabilities desktop (≥ 900px)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop layout');

  test('sticky 3:4 dock beside the rows, first stage shown, no highlight at rest', async ({ page }) => {
    await toList(page);
    const dock = page.locator('.caps__dock');
    expect(await dock.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
    const box = (await dock.boundingBox())!;
    expect(Math.abs(box.width / box.height - 0.75)).toBeLessThan(0.01);
    const list = (await page.locator('.caps__list').boundingBox())!;
    expect(box.x).toBeGreaterThan(list.x + list.width - 1);
    expect(await shotState(page)).toEqual([true, false, false, false, false]);
    await expect(page.locator('.caps__list')).not.toHaveClass(/is-lit/);
  });

  test('hover lights the row, slides the highlight and swaps the stage; leaving keeps the stage', async ({ page }) => {
    await toList(page);
    await page.locator('.caps__row').nth(1).hover();
    await expect(page.locator('.caps__row').nth(1)).toHaveClass(/is-active/);
    await expect(page.locator('.caps__tag-num')).toHaveText('02');
    expect(await shotState(page)).toEqual([false, true, false, false, false]);

    await page.locator('.caps__row').nth(3).hover();
    await expect(page.locator('.caps__body')).toHaveAttribute('data-active', '3');
    // The highlight sits exactly on the lit row once it has slid there.
    await expect
      .poll(async () => {
        const hl = (await page.locator('.caps__hl').boundingBox())!;
        const row = (await page.locator('.caps__row').nth(3).boundingBox())!;
        return Math.round(Math.abs(hl.y - row.y) + Math.abs(hl.height - row.height));
      })
      .toBeLessThan(2);

    await page.mouse.move(5, 5);
    await expect(page.locator('.caps__list')).not.toHaveClass(/is-lit/);
    expect(await shotState(page)).toEqual([false, false, false, true, false]);
  });

  test('the dock does not change size between stages', async ({ page }) => {
    await toList(page);
    const before = await page.locator('.caps__dock').boundingBox();
    for (const i of [1, 2, 4]) {
      await page.locator('.caps__row').nth(i).hover();
      await page.waitForTimeout(100);
      expect(await page.locator('.caps__dock').boundingBox()).toEqual(before);
    }
  });

  test('scrolling does not change the active row', async ({ page }) => {
    await toList(page);
    for (let i = 0; i < 6; i++) {
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(80);
    }
    expect(await shotState(page)).toEqual([true, false, false, false, false]);
  });

  test('keyboard focus lights a row and shows a focus ring', async ({ page }) => {
    await toList(page);
    await page.keyboard.press('Shift');
    await page.locator('.caps__link').nth(2).focus();
    await expect(page.locator('.caps__row').nth(2)).toHaveClass(/is-active/);
    expect(await shotState(page)).toEqual([false, false, true, false, false]);
    const outline = await page
      .locator('.caps__link')
      .nth(2)
      .evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
  });

  test('every page column runs off the bottom of its stage (no empty band)', async ({ page }) => {
    await toList(page);
    for (let i = 0; i < 4; i++) {
      await page.locator('.caps__row').nth(i).hover();
      await page.waitForTimeout(950);
      const shot = page.locator('.caps__shot').nth(i);
      await shot.locator('img').evaluateAll((els) => els.forEach((e) => ((e as HTMLImageElement).loading = 'eager')));
      const gap = await shot.evaluate((el) => {
        const stage = el.querySelector('.stage')!.getBoundingClientRect();
        const col = el.querySelector('.stage__col')!;
        return stage.bottom - (col.getBoundingClientRect().top + col.scrollHeight);
      });
      expect(gap, TITLES[i]).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('capabilities mobile (< 900px)', () => {
  test('rows with a 3:4 thumbnail; no dock; no overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('.caps__dock')).toBeHidden();
    for (const t of await page.locator('.caps__thumb').all()) {
      await expect(t).toBeVisible();
      const b = (await t.boundingBox())!;
      expect(Math.abs(b.width / b.height - 0.75)).toBeLessThan(0.02);
    }
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
  });
});

test.describe('capabilities robustness', () => {
  test('no horizontal overflow at 1440, 1024, 768 and 390', async ({ page }) => {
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
    }
  });

  test('reduced motion: no slide, no stage animation', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await toList(page);
    await page.locator('.caps__row').nth(1).hover();
    const anim = await page
      .locator('.caps__shot')
      .nth(1)
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe('none');
    const dur = await page.locator('.caps__hl').evaluate((el) => getComputedStyle(el).transitionDuration);
    for (const d of dur.split(',')) expect(parseFloat(d)).toBe(0);
  });

  test('accessibility (axe) on the section', async ({ page }) => {
    await page.goto('/');
    const r = await new AxeBuilder({ page })
      .include('#services')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });

  test('works without JavaScript: first stage shown, all rows present', async ({ browser, isMobile }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.caps__row-title')).toHaveCount(5);
    if (!isMobile) {
      const op = await page
        .locator('.caps__shot')
        .evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).opacity)));
      expect(op).toEqual([1, 0, 0, 0, 0]);
    }
    await ctx.close();
  });
});
