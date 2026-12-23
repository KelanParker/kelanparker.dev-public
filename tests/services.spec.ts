import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** /services/ (rebuilt 2026-12-09): intro + index, five chapters beside a sticky visual, technology, process, CTA. */
const IDS = ['web-design', 'full-stack', 'ui-ux', 'business-systems', 'performance-support'];

const onShot = (page: Page) =>
  page.locator('.svd__shot').evaluateAll((els) => els.findIndex((e) => e.classList.contains('is-on')));

test.describe('services page', () => {
  test('structure: one h1, five chapters in order, technology, process, CTA', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/services/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.svd__item')).toHaveCount(5);
    expect(await page.locator('.svd__item').evaluateAll((a) => a.map((e) => e.id))).toEqual(IDS);
    await expect(page.locator('.svd__title')).toHaveText([
      'Web design',
      'Full-stack development',
      'UI/UX & product design',
      'Business systems & automation',
      'Performance & ongoing support',
    ]);
    // Evidence-only stack (2026-12-10): WordPress / Elementor removed until Kelan confirms active use.
    await expect(page.locator('.svt__name')).toHaveCount(5);
    await expect(page.locator('.svt')).not.toContainText(/Framer|Wix|Shopify/);
    await expect(page.locator('.svp__title')).toHaveText(['Discover', 'Design', 'Build', 'Launch']);
    await expect(page.locator('.svc a[href="/#contact"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('index links reach each chapter; case-study links resolve', async ({ page, request }) => {
    await page.goto('/services/');
    for (const id of IDS) await expect(page.locator(`.svh__toc a[href="#${id}"]`)).toHaveCount(1);
    await page.locator('.svh__toc a[href="#ui-ux"]').click();
    await expect(page).toHaveURL(/#ui-ux$/);
    await expect(page.locator('#ui-ux .svd__title')).toBeInViewport();
    const hrefs = await page
      .locator('.svd__seen a, .svc__cases a')
      .evaluateAll((a) => [...new Set(a.map((e) => e.getAttribute('href')!))]);
    expect(hrefs.length).toBe(5);
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
    // Every list of projects keeps the portfolio's order.
    const order = [
      'nexora-gaming-arena',
      'sandagiri-trading',
      'manuja-creator-portfolio',
      'tharu-fm-mcr',
      'pasan-mahela',
    ];
    for (const list of await page.locator('.svd__seen, .svc__cases').all()) {
      const at = await list.locator('a').evaluateAll((a) => a.map((e) => e.getAttribute('href')!.split('/')[2]));
      expect(at).toEqual(order.filter((slug) => at.includes(slug)));
    }
  });

  test('all stage images are real captures and load', async ({ page }) => {
    await page.goto('/services/');
    const imgs = page.locator('.svd img');
    for (const src of await imgs.evaluateAll((els) => els.map((e) => e.getAttribute('src')!)))
      expect(src).toMatch(/^\/images\/work\//);
    await imgs.evaluateAll((els) => els.forEach((e) => ((e as HTMLImageElement).loading = 'eager')));
    // display:none copies are not fetched; check the ones the current layout shows.
    await expect
      .poll(() =>
        imgs.evaluateAll((els) =>
          els
            .filter((e) => (e as HTMLElement).offsetParent !== null)
            .every((e) => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0),
        ),
      )
      .toBe(true);
  });

  test('desktop: sticky 3:4 visual; the chapter under the 55% line is shown, both directions', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'desktop layout');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/services/');
    const media = page.locator('.svd__media');
    await expect(media).toBeVisible();
    expect(await media.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
    const m = (await media.boundingBox())!;
    expect(Math.abs(m.width / m.height - 0.75)).toBeLessThan(0.01);
    await expect(page.locator('.svd__inline').first()).toBeHidden();

    const chapterTop = (i: number) =>
      page
        .locator('.svd__item')
        .nth(i)
        .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const visit = async (i: number) => {
      // Put the chapter's top just above the 55% line.
      await page.evaluate((y) => window.scrollTo(0, y), (await chapterTop(i)) - 900 * 0.55 + 20);
      await expect.poll(() => onShot(page)).toBe(i);
      await expect(page.locator('.svd__tag')).toContainText(`0${i + 1} / 05`);
      const rail = await page
        .locator('.svd__rail span')
        .evaluateAll((els) => els.map((e) => e.classList.contains('is-on')));
      expect(rail).toEqual([0, 1, 2, 3, 4].map((k) => k <= i));
      await expect(page.locator('[data-toc]').nth(i)).toHaveClass(/is-on/);
      const g = (await media.boundingBox())!;
      const b = (await page.locator('.svd__item').nth(i).boundingBox())!;
      expect(b.x).toBeGreaterThan(g.x + g.width - 1);
      // From chapter 2 on the visual is stuck (top 96px) and wholly in view; for chapter 1 it is still arriving.
      if (i > 0) {
        expect(Math.round(g.y)).toBe(96);
        expect(g.y + g.height).toBeLessThanOrEqual(900);
      }
    };
    for (const i of [0, 1, 2, 3, 4]) await visit(i);
    for (const i of [3, 1, 0]) await visit(i);

    // Just before the line: still the previous chapter (no early change).
    await page.evaluate((y) => window.scrollTo(0, y), (await chapterTop(2)) - 900 * 0.55 - 40);
    await page.waitForTimeout(150);
    expect(await onShot(page)).toBe(1);
  });

  test('every page column runs off the bottom of its stage (no empty band)', async ({ page, isMobile }) => {
    await page.goto('/services/');
    const sel = isMobile ? '.svd__inline' : '.svd__shot';
    const stages = page.locator(`${sel} .stage`);
    await page
      .locator(`${sel} img`)
      .evaluateAll((els) => els.forEach((e) => ((e as HTMLImageElement).loading = 'eager')));
    for (let i = 0; i < IDS.length; i++) {
      const gap = await stages.nth(i).evaluate(async (el) => {
        await Promise.all([...el.querySelectorAll('img')].map((img) => img.decode().catch(() => {})));
        const col = el.querySelector('.stage__col')!;
        return el.getBoundingClientRect().bottom - (col.getBoundingClientRect().top + col.scrollHeight);
      });
      expect(gap, IDS[i]).toBeLessThanOrEqual(0);
    }
  });

  test('phones: each chapter shows its own 1:1 visual, nothing is sticky', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/services/');
    await expect(page.locator('.svd__media')).toBeHidden();
    for (const fig of await page.locator('.svd__inline').all()) {
      await expect(fig).toBeVisible();
      const b = (await fig.boundingBox())!;
      expect(Math.abs(b.width - b.height)).toBeLessThan(1);
    }
  });

  test('reduced motion: the visual swaps without animation', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/services/');
    await page
      .locator('#full-stack')
      .evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 200));
    await expect.poll(() => onShot(page)).toBe(1);
    expect(
      await page
        .locator('.svd__shot')
        .nth(1)
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
  });

  test('no horizontal overflow at 1440, 1024, 768 and 390', async ({ page }) => {
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/services/');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        `${width}px`,
      ).toBeLessThanOrEqual(0);
    }
  });

  test('keyboard focus is visible on the index links', async ({ page }) => {
    await page.goto('/services/');
    const link = page.locator('.svh__toc a').first();
    // A key press first puts the page in keyboard mode, so focus() matches :focus-visible (WebKit's Tab skips links).
    await page.keyboard.press('Shift');
    await link.focus();
    expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
  });

  test('accessibility (axe): no violations, also with reduced motion', async ({ page }) => {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      await page.emulateMedia({ reducedMotion });
      await page.goto('/services/');
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(r.violations.map((v) => v.id)).toEqual([]);
    }
  });

  test('works without JavaScript: every chapter keeps its own visual', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/services/');
    await expect(page.locator('.svd__item')).toHaveCount(5);
    for (const t of await page.locator('.svd__title').all()) await expect(t).toBeVisible();
    await expect(page.locator('.svd__media')).toBeHidden();
    for (const f of await page.locator('.svd__inline').all()) await expect(f).toBeVisible();
    await ctx.close();
  });
});
