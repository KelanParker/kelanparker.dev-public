import { mkdirSync } from 'node:fs';
import { test } from '@playwright/test';

/**
 * Phase 1 visual checkpoint: screenshots for the approval gate (not pixel-diff baselines yet).
 * Output: artifacts/phase-1/*.png (gitignored). Chromium only.
 */
const OUT = 'artifacts/phase-1';
mkdirSync(OUT, { recursive: true });

const settle = async (page: import('@playwright/test').Page) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
};

for (const width of [360, 900, 1440]) {
  test(`full page @ ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/styleguide/');
    await settle(page);
    await page.screenshot({ path: `${OUT}/styleguide-${width}.png`, fullPage: true });
  });
}

test('sections @ 1440px (viewport crops for review)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const id of ['colour', 'typography', 'buttons', 'primitives', 'cards']) {
    await page.goto(`/styleguide/#section-${id}`);
    await settle(page);
    await page.screenshot({ path: `${OUT}/section-${id}-1440.png` });
  }
});

test('focus ring on a live primary button (keyboard)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/styleguide/#buttons');
  await settle(page);
  await page.locator('#buttons').scrollIntoViewIfNeeded();
  // Focus the first live primary button via keyboard semantics.
  await page.locator('.sg-button-grid .btn--primary').nth(1).focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const box = await page.locator('.sg-button-grid').boundingBox();
  if (box)
    await page.screenshot({
      path: `${OUT}/buttons-focus-1440.png`,
      clip: { x: box.x - 24, y: box.y - 24, width: box.width + 48, height: box.height + 48 },
    });
});

test('grid overlay @ 1440px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/styleguide/#section-grid');
  await settle(page);
  await page.locator('[data-grid-toggle]').click();
  await page.screenshot({ path: `${OUT}/grid-overlay-1440.png` });
});

test('reduced motion @ 1440px (top of page)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/styleguide/');
  await settle(page);
  await page.screenshot({ path: `${OUT}/reduced-motion-1440.png` });
});

test('sections @ 360px (phone crops for review)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const id of ['top', 'colour', 'typography', 'buttons', 'cards']) {
    await page.goto(id === 'top' ? '/styleguide/' : `/styleguide/#section-${id}`);
    await settle(page);
    await page.screenshot({ path: `${OUT}/section-${id}-360.png` });
  }
});
