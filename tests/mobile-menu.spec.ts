import { expect, test, type Page } from '@playwright/test';

/**
 * Mobile menu on every public page (regression, 2026-12-10). Off the homepage the menu <dialog> is
 * rendered inside the fixed header, whose transparent bar has pointer-events: none; the dialog used to
 * inherit it, so its links and Close button could not be tapped or clicked on these pages.
 */

const PAGES = [
  '/',
  '/services/',
  '/work/sandagiri-trading/',
  '/work/manuja-creator-portfolio/',
  '/work/tharu-fm-mcr/',
  '/work/nexora-gaming-arena/',
  '/work/pasan-mahela/',
];

const menu = (page: Page) => page.locator('dialog#mobile-menu');
const opener = (page: Page) => page.locator('[data-menu-open]:visible').first();

const load = async (page: Page, path: string) => {
  await page.goto(path);
  await page.waitForFunction(() => document.documentElement.dataset.motion !== undefined);
};

/** Every link and the Close button receive pointer events at their centre (nothing covers them). */
const hitTestable = (page: Page) =>
  page.evaluate(() => {
    const dlg = document.querySelector('dialog#mobile-menu')!;
    const targets = [...dlg.querySelectorAll<HTMLElement>('a, button')];
    return targets
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !(hit && el.contains(hit));
      })
      .map((el) => el.textContent?.trim().replace(/\s+/g, ' '));
  });

test.describe('mobile menu on a touch phone (all pages)', () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== 'chromium-mobile', 'touch phone');
  });

  for (const path of PAGES) {
    test(`${path}: opens, every link is tappable, Close works, a link navigates`, async ({ page }) => {
      await load(page, path);

      await opener(page).tap();
      await expect(menu(page)).toBeVisible();
      await expect(opener(page)).toHaveAttribute('aria-expanded', 'true');
      expect(await hitTestable(page)).toEqual([]);

      await menu(page).locator('[data-menu-close]').tap();
      await expect(menu(page)).toBeHidden();
      await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');

      await opener(page).tap();
      await expect(menu(page)).toBeVisible();
      await menu(page).locator('.menu__links a[href="/#contact"]').tap();
      await expect(page).toHaveURL(/\/#contact$/);
      await expect(menu(page)).toBeHidden();
      await expect
        .poll(() => page.evaluate(() => document.querySelector('#contact')!.getBoundingClientRect().top))
        .toBeLessThan(400);
    });

    test(`${path}: keyboard still works (Escape closes, focus returns)`, async ({ page }) => {
      await load(page, path);
      await opener(page).focus();
      await page.keyboard.press('Enter');
      await expect(menu(page)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(menu(page)).toBeHidden();
      await expect(page.locator('[data-menu-open][aria-expanded="false"]:visible').first()).toBeFocused();
    });
  }
});

/** Regression (2026-12-22): the unwrapped availability line pushed Close past the screen edge below ~395px. */
test.describe('the open menu fits narrow phones', () => {
  for (const width of [320, 360, 375, 390, 395, 414, 430]) {
    test(`${width}px: no horizontal overflow; Close is fully on screen and works by mouse and keyboard`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 780 });
      // The menu sits inside the hero on the homepage and inside the header on every other page.
      for (const path of ['/', '/work/nexora-gaming-arena/']) {
        await load(page, path);
        const close = menu(page).locator('[data-menu-close]');

        await opener(page).click();
        await expect(menu(page)).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const outside = await menu(page).evaluate(
          (dlg, w) =>
            [dlg, ...dlg.querySelectorAll('*')]
              .filter((el) => {
                const r = el.getBoundingClientRect();
                return r.left < -0.5 || r.right > w + 0.5;
              })
              .map((el) => el.outerHTML.slice(0, 60)),
          width,
        );
        expect(outside, path).toEqual([]);
        expect(await menu(page).evaluate((dlg) => dlg.scrollWidth - dlg.clientWidth), path).toBeLessThanOrEqual(0);
        await expect(close).toBeInViewport({ ratio: 1 });
        expect(await hitTestable(page)).toEqual([]);
        await close.click();
        await expect(menu(page)).toBeHidden();

        await opener(page).focus();
        await page.keyboard.press('Enter');
        await expect(menu(page)).toBeVisible();
        await close.focus();
        await page.keyboard.press('Enter');
        await expect(menu(page)).toBeHidden();
        await expect(opener(page)).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(menu(page)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(menu(page)).toBeHidden();
      }
    });
  }
});

test.describe('mobile menu with a mouse at 768px (all pages)', () => {
  test.use({ viewport: { width: 768, height: 1024 } });
  test.beforeEach(({}, info) => {
    test.skip(info.project.name === 'chromium-mobile', 'covered by the touch tests');
  });

  for (const path of PAGES) {
    test(`${path}: Close and links respond to clicks`, async ({ page }) => {
      await load(page, path);
      await opener(page).click();
      await expect(menu(page)).toBeVisible();
      expect(await hitTestable(page)).toEqual([]);
      await menu(page).locator('[data-menu-close]').click();
      await expect(menu(page)).toBeHidden();
      await opener(page).click();
      await menu(page).locator('.menu__links a[href="/#about"]').click();
      await expect(page).toHaveURL(/\/#about$/);
      await expect(menu(page)).toBeHidden();
    });
  }
});

test.describe('desktop navigation is unaffected', () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name === 'chromium-mobile', 'desktop only');
  });

  for (const path of PAGES.slice(1)) {
    test(`${path}: header links shown, Menu pill hidden, links navigate`, async ({ page }) => {
      await load(page, path);
      await expect(page.locator('.header__links')).toBeVisible();
      await expect(page.locator('button.header__menu')).toBeHidden();
      await expect(menu(page)).toBeHidden();
      await page.locator('.header__links a[href="/#work"]').click();
      await expect(page).toHaveURL(/\/#work$/);
    });
  }
});
