import { test, expect } from '@playwright/test';
import { deniedTermHits } from './support/anonymity';

/** Selected Work (R4, 2026-12-08; NEXORA added 2026-12-22, Pasan Mahela 2026-12-23): five confirmed projects, honest status labels, genuine images. */
test.describe('selected work', () => {
  test('shows exactly the five confirmed projects, in order', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#work .card__title')).toHaveText([
      'NEXORA Gaming Arena',
      'Sandagiri Trading',
      'Manuja Creator Portfolio',
      'Tharu FM MCR (demo)',
      'Pasan Mahela',
    ]);
    await expect(page.locator('#work .work__count')).toHaveText(/05\s+projects/);
  });

  test('each card and its case study carry the same number', async ({ page }) => {
    const slugs = [
      'nexora-gaming-arena',
      'sandagiri-trading',
      'manuja-creator-portfolio',
      'tharu-fm-mcr',
      'pasan-mahela',
    ];
    await page.goto('/');
    for (const [i, slug] of slugs.entries())
      await expect(page.locator(`#${slug} .label__index`)).toHaveText(`0${i + 1} / 05`);
    for (const [i, slug] of slugs.entries()) {
      await page.goto(`/work/${slug}/`);
      await expect(page.locator('.cs-intro .label__index')).toHaveText(`0${i + 1} / 05`);
    }
  });

  test('each card states its status honestly; Tharu FM MCR (demo) is an anonymized demo', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#sandagiri-trading .card__status')).toHaveText('Public demo');
    await expect(page.locator('#manuja-creator-portfolio .card__status')).toHaveText('Live');
    await expect(page.locator('#nexora-gaming-arena .card__status')).toHaveText('Portfolio demo');
    await expect(page.locator('#pasan-mahela .card__status')).toHaveText('Live, pre-launch');
    const tharu = page.locator('#tharu-fm-mcr');
    await expect(tharu.locator('.card__status')).toHaveText('Anonymized demo');
    await expect(tharu).toContainText('Internal system');
    expect(deniedTermHits((await tharu.innerHTML()) + (await tharu.innerText()))).toEqual([]);
    await expect(tharu).not.toContainText(/reconstructed|public demo build/i);
  });

  test('card links: each card opens its case study (R5, R6, R7)', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('#work .card__link');
    await expect(links).toHaveCount(5);
    await expect(links.nth(0)).toHaveAttribute('href', '/work/nexora-gaming-arena/');
    await expect(links.nth(1)).toHaveAttribute('href', '/work/sandagiri-trading/');
    await expect(links.nth(2)).toHaveAttribute('href', '/work/manuja-creator-portfolio/');
    await expect(links.nth(3)).toHaveAttribute('href', '/work/tharu-fm-mcr/');
    await expect(links.nth(4)).toHaveAttribute('href', '/work/pasan-mahela/');
    for (const link of await links.all()) await expect(link).not.toHaveAttribute('target', /.+/);
  });

  test('screenshots load, with alt text and explicit dimensions', async ({ page }) => {
    await page.goto('/');
    const imgs = page.locator('#work img');
    for (const img of await imgs.all()) {
      await expect(img).toHaveAttribute('alt', /\w{3,}/);
      await expect(img).toHaveAttribute('width', /\d+/);
      await expect(img).toHaveAttribute('height', /\d+/);
    }
    for (const img of await page.locator('#work .card__shot').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });

  test('no horizontal overflow and no clipped text at any width', async ({ page }) => {
    await page.goto('/');
    await page.locator('#work').scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    for (const card of await page.locator('#work .card').all()) {
      const bad = await card.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [...el.querySelectorAll('.card__text *')]
          .filter((n) => {
            const r = n.getBoundingClientRect();
            return r.width > 0 && (r.right > box.right + 1 || r.left < box.left - 1);
          })
          .map((n) => n.className || n.tagName);
      });
      expect(bad).toEqual([]);
    }
  });
});

/** Hover and scroll refinement (2026-12-09): "View case" over the visual only; covered cards fade out. */
test.describe('selected work: view-case hover and scroll transitions', () => {
  const toList = async (page: import('@playwright/test').Page) => {
    const y = await page.locator('.work__list').evaluate((e) => e.getBoundingClientRect().top + scrollY);
    await page.evaluate((v) => scrollTo(0, v - 90), y);
    await page.waitForTimeout(300);
  };

  test('only the project visual turns the cursor into “View case”', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'pointer behaviour checked once');
    await page.goto('/');
    await expect(page.locator('.cur')).toHaveAttribute('data-ready', '');
    await toList(page);
    const cur = page.locator('.cur');
    const text = (await page.locator('#nexora-gaming-arena .card__summary').boundingBox())!;
    await page.mouse.move(text.x + 20, text.y + 5);
    await page.mouse.move(text.x + 40, text.y + 8);
    await expect(cur).toHaveAttribute('data-on', '');
    await expect(cur).not.toHaveAttribute('data-view', /.*/);
    await expect(cur).not.toHaveAttribute('data-hover', /.*/);
    const media = (await page.locator('#nexora-gaming-arena .card__media').boundingBox())!;
    await page.mouse.move(media.x + media.width / 2, media.y + media.height / 2, { steps: 4 });
    await expect(cur).toHaveAttribute('data-view', '');
    await expect(cur.locator('.cur__view')).toHaveText('View case');
    await page.mouse.move(text.x + 40, text.y + 8, { steps: 4 });
    await expect(cur).not.toHaveAttribute('data-view', /.*/);
    await page.mouse.click(media.x + media.width / 2, media.y + media.height / 2);
    await expect(page).toHaveURL(/\/work\/nexora-gaming-arena\/$/);
  });

  test('keyboard focus on the card link shows the “View case” disc on the visual', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard path');
    await page.goto('/');
    const disc = page.locator('#nexora-gaming-arena .card__view');
    await expect(disc).toHaveCSS('opacity', '0');
    await page.locator('#nexora-gaming-arena .card__link--case').focus();
    await expect(disc).toHaveCSS('opacity', '1');
  });

  test('scrolling: the covered card fades out as the next one takes over, the last stays', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'desktop sticky presentation');
    await page.goto('/');
    await toList(page);
    await expect(page.locator('.work__list')).toHaveAttribute('data-stack', '');
    const opacity = (sel: string) => page.locator(sel).evaluate((e) => Number(getComputedStyle(e).opacity));
    expect(await opacity('#nexora-gaming-arena')).toBe(1);
    const next = await page
      .locator('.work__item')
      .nth(1)
      .evaluate((e) => e.getBoundingClientRect().top + scrollY);
    await page.evaluate((v) => scrollTo(0, v), next);
    await expect.poll(() => opacity('#nexora-gaming-arena')).toBe(0);
    expect(await opacity('#sandagiri-trading')).toBe(1);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => opacity('#pasan-mahela')).toBe(1);
  });

  test('scrolling: every project settles fully visible and holds before the next arrives, at any height', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'desktop sticky presentation');
    for (const [width, height] of [
      [1366, 768],
      [1920, 1080],
      [2560, 1440],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await toList(page);
      await expect(page.locator('.work__list')).toHaveAttribute('data-stack', '');
      const holds = await page.locator('.work__list').evaluate((list) => {
        const items = [...list.children] as HTMLElement[];
        // Exact heights: offsetHeight rounds 614.4 down to 614.
        const step = items[0].getBoundingClientRect().height + parseFloat(getComputedStyle(list).rowGap);
        const stuck = items.map((li) => parseFloat(getComputedStyle(li).top));
        // Scroll from the moment card i sticks until card i + 1 enters the viewport.
        return items.slice(1).map((_, i) => Math.round((step + stuck[i] - window.innerHeight) * 10) / 10);
      });
      for (const hold of holds) expect(hold, `${width}x${height}`).toBeGreaterThanOrEqual(200);
    }
  });

  test('scrolling: a jump past the section and back leaves no card hidden', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop sticky presentation');
    await page.goto('/');
    await expect(page.locator('.work__list')).toHaveAttribute('data-stack', '');
    const opacities = () =>
      page.locator('.work__item .card').evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).opacity)));
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(opacities).toEqual([0, 0, 0, 0, 1]);
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(opacities).toEqual([1, 1, 1, 1, 1]);
  });

  test('no transitions on phones or with reduced motion', async ({ page, isMobile }) => {
    if (!isMobile) await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await toList(page);
    await expect(page.locator('.work__list')).not.toHaveAttribute('data-stack', /.*/);
  });
});
