import { expect, test } from '@playwright/test';

/** TC6: sticky content uses --stack-top and is never covered by the fixed header. */
test('sticky element sits below the fixed header at --stack-top', async ({ page }) => {
  await page.goto('/styleguide/');
  await page.evaluate(() => document.fonts.ready);

  // Scroll so the track's top is well above the viewport top: the card must be stuck.
  await page.evaluate(() => {
    const track = document.querySelector('.sg-sticky-track') as HTMLElement;
    const y = track.getBoundingClientRect().top + window.scrollY + window.innerHeight * 0.4;
    window.scrollTo(0, y);
  });
  await page.waitForTimeout(100);

  const m = await page.evaluate(() => {
    const header = document.querySelector('.site-header')!.getBoundingClientRect();
    const card = document.querySelector('[data-sticky-demo]')!.getBoundingClientRect();
    const stackTop = parseFloat(getComputedStyle(document.querySelector('[data-sticky-demo]')!).top);
    const headerH = getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim();
    return { headerBottom: header.bottom, cardTop: card.top, stackTop, headerH };
  });

  expect(m.cardTop, JSON.stringify(m)).toBeGreaterThanOrEqual(m.headerBottom);
  expect(m.cardTop).toBeCloseTo(m.stackTop, 0);
  expect(m.stackTop).toBeCloseTo(m.headerBottom + 16, 0);
});

test('anchor jumps land below the header', async ({ page }) => {
  await page.goto('/styleguide/#section-cards');
  await page.waitForTimeout(150);
  const m = await page.evaluate(() => ({
    headerBottom: document.querySelector('.site-header')!.getBoundingClientRect().bottom,
    targetTop: document.querySelector('#section-cards')!.getBoundingClientRect().top,
  }));
  expect(m.targetTop, JSON.stringify(m)).toBeGreaterThanOrEqual(m.headerBottom);
});
