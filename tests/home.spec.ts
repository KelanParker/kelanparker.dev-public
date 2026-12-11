import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Phase 2 homepage checks (docs/07 Phase 2). Served from the preview build (dist-preview), which shows
 * the pending projects with their labels; the production build is checked in build.spec.ts.
 * R1: the hero is checked in hero.spec.ts. R3: the fixed site header appears only after the hero
 * (tests/header.spec.ts); it is --header-h tall, so header offsets use that band.
 */
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920];

const settle = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
};

const axe = async (page: Page) => {
  // Let finite entrance animations (the hero panel nav fades in after 1s) finish, so axe sees final colours.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
};

test.describe('homepage', () => {
  test('loads without console errors; one h1 with name and role; landmarks', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await settle(page);

    expect(errors).toEqual([]);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toContainText('Kelan Parker');
    await expect(page.locator('h1')).toContainText('Full-Stack Developer');
    // R3: the site header exists but waits above the viewport until the hero has been scrolled past.
    await expect(page.locator('header.header')).toHaveCount(1);
    await expect(page.locator('header.header')).toBeHidden();
    await expect(page.locator('.ah__logo')).toBeVisible();
    await expect(page.locator('main#main')).toBeVisible();
    await expect(page.locator('footer#site-footer')).toBeAttached();
  });

  test('no horizontal overflow from 360 to 1920px', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'width sweep runs once');
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await settle(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test('accessibility (axe): no violations', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    expect(await axe(page)).toEqual([]);
  });

  test('accessibility (axe): no violations with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await settle(page);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    expect(await axe(page)).toEqual([]);
  });

  test('draft copy is marked', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('[data-draft]').count()).toBeGreaterThan(10);
    await expect(page.locator('.ah__name-text')).toHaveText('Kelan');
    // Capabilities copy was approved (2026-12-09), so its rows carry no draft marker; the footer (rebuilt
    // 2026-12-09) links the same approved titles to their /services/ chapters, unmarked.
    await expect(page.locator('.caps__row-title')).toHaveCount(5);
    await expect(page.locator('.caps [data-draft]')).toHaveCount(0);
    const footer = page.locator('#site-footer .footer__col:nth-child(2) a');
    expect(await footer.count()).toBe(5);
    await expect(footer.locator('[data-draft]')).toHaveCount(0);
    await expect(footer.first()).toHaveAttribute('href', /^\/services\/#/);
  });
});

test.describe('mobile menu (< 900px)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await settle(page);
  });

  test('opens as a modal dialog, traps focus, Esc closes and returns focus', async ({ page }) => {
    const button = page.locator('.ah__menu[data-menu-open]');
    const dialog = page.locator('#mobile-menu');
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.click();
    await expect(dialog).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('html')).toHaveClass(/is-scroll-locked/);

    // Focus stays inside the dialog while tabbing (the rest of the page is inert).
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => !!document.activeElement?.closest('#mobile-menu'));
      expect(inside, `focus left the menu after ${i + 1} tabs`).toBe(true);
    }
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Shift+Tab');
      const inside = await page.evaluate(() => !!document.activeElement?.closest('#mobile-menu'));
      expect(inside, `focus left the menu after ${i + 1} shift-tabs`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/is-scroll-locked/);
  });

  test('a menu link closes the menu and navigates to its section', async ({ page }) => {
    await page.locator('.ah__menu[data-menu-open]').click();
    await page.locator('#mobile-menu a[href="/#about"]').click();
    await expect(page.locator('#mobile-menu')).toBeHidden();
    await expect(page).toHaveURL(/#about$/);
  });

  test('accessibility (axe) with the menu open', async ({ page }) => {
    await page.locator('.ah__menu[data-menu-open]').click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    expect(await axe(page)).toEqual([]);
  });

  test('project cards do not stick on phones; FAQ heading is not sticky', async ({ page }) => {
    const positions = await page.evaluate(() => ({
      card: getComputedStyle(document.querySelector('.work__item')!).position,
      faq: getComputedStyle(document.querySelector('.faq__sticky')!).position,
    }));
    expect(positions).toEqual({ card: 'static', faq: 'static' });
  });
});

test.describe('header / sticky spacing (TC6)', () => {
  for (const size of [
    { width: 1440, height: 900 },
    { width: 1366, height: 700 },
  ]) {
    test(`stuck cards sit below the header and fit the viewport at ${size.width}×${size.height}`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'chromium-desktop', 'geometry check runs once');
      await page.setViewportSize(size);
      await page.goto('/');
      await settle(page);

      const count = await page.locator('.work__item').count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const m = await page.evaluate((i) => {
          const items = [...document.querySelectorAll<HTMLElement>('.work__item')];
          items.forEach((el) => (el.style.position = 'static'));
          const natural = items[i].getBoundingClientRect().top + window.scrollY;
          items.forEach((el) => (el.style.position = ''));
          const stickTop = parseFloat(getComputedStyle(items[i]).top);
          // Scroll past the stick point; the last card ends the list, so it cannot hold and scrolls away (R4: 3 cards).
          window.scrollTo(0, natural - stickTop + (i < items.length - 1 ? 40 : 0));
          const card = items[i].querySelector('.card')!.getBoundingClientRect();
          // The after-hero site header (R3) is --header-h tall.
          const headerBottom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'));
          const text = items[i].querySelector<HTMLElement>('.card__text')!;
          return {
            top: card.top,
            bottom: card.bottom,
            headerBottom,
            textOverflow: text.scrollHeight - text.clientHeight,
          };
        }, i);
        expect(m.top, `card ${i + 1} under the header`).toBeGreaterThanOrEqual(m.headerBottom);
        expect(m.bottom, `card ${i + 1} taller than the viewport`).toBeLessThanOrEqual(size.height);
        expect(m.textOverflow, `card ${i + 1} text overflows`).toBeLessThanOrEqual(1);
      }
    });
  }

  test('the hero panel Work link lands below the reserved header band', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'geometry check runs once');
    await page.goto('/');
    await settle(page);
    await page.locator('.ah__pnav a[href="/#work"]').click();
    await expect(page).toHaveURL(/#work$/);
    await page.waitForFunction(() => Math.abs(document.querySelector('#work')!.getBoundingClientRect().top) < 200);
    const m = await page.evaluate(() => ({
      section: document.querySelector('#work')!.getBoundingClientRect().top,
      header: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')),
    }));
    expect(m.section).toBeGreaterThanOrEqual(m.header);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('content is visible, FAQ opens natively, the menu falls back to a link', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/js/);
    await expect(page.locator('.ah__name-text')).toBeVisible();
    await expect(page.locator('.ah__menu--nojs')).toBeVisible();
    await expect(page.locator('.ah__menu[data-menu-open]')).toBeHidden();

    // The first item starts open (reference); open the second natively.
    const item = page.locator('.faq__item').nth(1);
    await item.locator('summary').click();
    await expect(item).toHaveAttribute('open', '');
    await expect(item.locator('.faq__answer')).toBeVisible();
  });
});
