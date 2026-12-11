import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * After-hero site header (R3; components/blocks/Header.astro + scripts/modules/site-header.ts; reference
 * docs/18 §2.2): hidden while the hero is on screen, shown once it has been scrolled past, hidden again
 * on the way back; the link to the section in view is marked; it shares the hero's mobile menu.
 */

const header = (page: Page) => page.locator('header.header');
const links = (page: Page) => page.locator('.header__links a');

const ready = async (page: Page) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.documentElement.dataset.motion !== undefined);
};

/** Instant scroll so the section's top sits at `at` (0…1) of the viewport. */
const scrollToSection = (page: Page, sel: string, at = 0.2) =>
  page.evaluate(
    ([s, f]) => {
      const el = document.querySelector(s as string)!;
      window.scrollTo({
        top: el.getBoundingClientRect().top + scrollY - innerHeight * (f as number),
        behavior: 'instant',
      });
    },
    [sel, at] as const,
  );

const current = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.header__links a[aria-current="true"]')].map((a) => a.textContent),
  );

test.describe('site header after the hero', () => {
  test('hidden over the hero, shown once past it, hidden again on return', async ({ page }) => {
    await ready(page);
    await expect(header(page)).toBeHidden();
    await scrollToSection(page, '#work');
    await expect(header(page)).toBeVisible();
    await expect(header(page)).toHaveAttribute('data-shown', '');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header(page)).toBeHidden();
    await expect(header(page)).not.toHaveAttribute('data-shown', '');
  });

  test('the hidden header is out of the tab order; keyboard reaches it once shown', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'keyboard order checked once (WebKit skips links on Tab)');
    await ready(page);
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('header.header'))).toBe(false);
    }
    await scrollToSection(page, '#services');
    await expect(header(page)).toBeVisible();
    await links(page).first().focus();
    await expect(links(page).first()).toBeFocused();
    expect(
      await links(page)
        .first()
        .evaluate((a) => getComputedStyle(a).outlineStyle),
    ).not.toBe('none');
    // While focus is inside, it stays shown even back over the hero.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header(page)).toBeVisible();
  });

  test('same destinations and order as the hero; the section in view is marked', async ({ page }, info) => {
    test.skip(info.project.name === 'chromium-mobile', 'the link pill is hidden below 900px (Menu instead)');
    await ready(page);
    await scrollToSection(page, '#work');
    await expect(links(page)).toHaveText(['Work', 'About', 'Services', 'Contact']);
    expect(await links(page).evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(
      await page.locator('.ah__pnav a').evaluateAll((as) => as.map((a) => a.getAttribute('href'))),
    );
    await expect(page.locator('.header__cta')).toBeVisible();
    for (const [sel, label] of [
      ['#work', 'Work'],
      ['#services', 'Services'],
      ['#about', 'About'],
      ['#contact', 'Contact'],
    ] as const) {
      await scrollToSection(page, sel, 0.1);
      await expect.poll(() => current(page), sel).toEqual([label]);
    }
    // Between the four sections (e.g. the process section), nothing is marked.
    await scrollToSection(page, '#about', 1.5);
    await expect.poll(() => current(page)).toEqual([]);
  });

  test('a header link scrolls smoothly to its section, moves focus there and marks it', async ({ page }, info) => {
    test.skip(info.project.name === 'chromium-mobile', 'the link pill is hidden below 900px');
    await ready(page);
    await scrollToSection(page, '#work');
    await expect(header(page)).toBeVisible();
    await page.locator('.header__links a', { hasText: 'About' }).click();
    await expect(page).toHaveURL(/#about$/);
    await page.waitForFunction(() => Math.abs(document.querySelector('#about')!.getBoundingClientRect().top) < 200);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('about');
    await expect.poll(() => current(page)).toEqual(['About']);
    // Lands below the header, not under it.
    const m = await page.evaluate(() => ({
      top: document.querySelector('#about')!.getBoundingClientRect().top,
      bar: document.querySelector('header.header')!.getBoundingClientRect().bottom,
    }));
    expect(m.top).toBeGreaterThanOrEqual(m.bar - 1);
  });

  test('reduced motion: shows and hides at once', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'checked once');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ready(page);
    await scrollToSection(page, '#work');
    await expect(header(page)).toBeVisible();
    const t = await header(page).evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(t.split(',').every((d) => parseFloat(d) <= 0.0001)).toBe(true);
    expect(await header(page).evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  });

  test('the custom cursor works over the header', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'fine pointer, checked once');
    await ready(page);
    await scrollToSection(page, '#work');
    await expect(header(page)).toBeVisible();
    // Measure once the slide-in has finished.
    await expect.poll(() => header(page).evaluate((el) => getComputedStyle(el).transform)).toBe('none');
    const box = (await links(page).nth(1).boundingBox())!;
    await page.mouse.move(box.x - 20, box.y);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('.cur')).toHaveAttribute('data-hover', '');
  });

  test('accessibility (axe) with the header shown; one menu dialog, unique nav labels', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'checked once');
    await ready(page);
    await scrollToSection(page, '#work');
    await expect(header(page)).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include('header.header')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    await expect(page.locator('dialog#mobile-menu')).toHaveCount(1);
    const labels = await page.locator('nav').evaluateAll((ns) => ns.map((n) => n.getAttribute('aria-label')));
    expect(new Set(labels).size).toBe(labels.length);
  });
});

test.describe('site header below 900px', () => {
  test('wordmark and Menu pill; the Menu opens the shared menu and focus returns to it', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-mobile', 'touch phone');
    await ready(page);
    await scrollToSection(page, '#work');
    await expect(header(page)).toBeVisible();
    await expect(page.locator('.header__nav')).toBeHidden();
    await expect(page.locator('.header__cta')).toBeHidden();
    const menu = page.locator('.header__menu[data-menu-open]');
    await expect(menu).toBeVisible();
    await menu.tap();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toBeHidden();
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('site header without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('stays out of the way (the hero and footer navs remain)', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 3000));
    await expect(header(page)).toBeHidden();
    await expect(page.locator('#footer-nav')).toBeAttached();
  });
});

/** Nav refinement (2026-12-09): no underline; the active section and hover use an accent pill. */
test('header nav: no underline, active section shown by an accent pill', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the pill nav is desktop only');
  await page.goto('/');
  const y = await page.locator('#work').evaluate((e) => e.getBoundingClientRect().top + scrollY);
  await page.evaluate((v) => scrollTo(0, v + 200), y);
  const active = page.locator('header.header .header__links a[aria-current]');
  await expect(active).toHaveText('Work');
  for (const a of await page.locator('header.header .header__links a').all()) {
    expect(await a.evaluate((el) => getComputedStyle(el, '::after').content)).toBe('none');
    await expect(a).toHaveCSS('text-decoration-line', 'none');
  }
  await expect(active).toHaveCSS('color', 'rgb(184, 50, 15)');
  await expect(active).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});
