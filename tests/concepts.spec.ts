import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Phase 2 pre-gate: hero composition concepts A/B/C (dev/preview only).
 * Screenshots for review go to artifacts/phase-2/concepts (gitignored). Chromium desktop project only
 * (excluded from the other projects in playwright.config.ts); viewport sizes are set per test.
 */
const OUT = 'artifacts/phase-2/concepts';
mkdirSync(OUT, { recursive: true });

const CONCEPTS = ['a', 'b', 'c'] as const;
const SIZES = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1366x700', width: 1366, height: 700 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x780', width: 360, height: 780 },
];

const settle = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
};

for (const id of CONCEPTS) {
  test.describe(`hero concept ${id.toUpperCase()}`, () => {
    test('screenshots: first viewport at each size + full page', async ({ page }) => {
      for (const size of SIZES) {
        await page.setViewportSize({ width: size.width, height: size.height });
        await page.goto(`/concepts/hero-${id}/`);
        await settle(page);
        await page.screenshot({ path: `${OUT}/hero-${id}-${size.name}.png` });
        if (size.width === 1440 || size.width === 390) {
          await page.screenshot({ path: `${OUT}/hero-${id}-${size.name}-full.png`, fullPage: true });
        }
      }
    });

    test('layout holds: no overflow, name fits, hero fits the first viewport on desktop', async ({ page }) => {
      for (const size of SIZES) {
        await page.setViewportSize({ width: size.width, height: size.height });
        await page.goto(`/concepts/hero-${id}/`);
        await settle(page);

        const m = await page.evaluate(() => {
          const h1 = document.querySelector('h1')!;
          const inner = document.querySelector('.cx-hero')!.getBoundingClientRect();
          const lines = [...h1.querySelectorAll('.cx-name__text, .hero-c__line')].map((el) => {
            const r = document.createRange();
            r.selectNodeContents(el);
            return r.getBoundingClientRect().right;
          });
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            nameRight: Math.max(...lines),
            innerRight: inner.right,
            heroBottom: document.querySelector('.cx-hero')!.getBoundingClientRect().bottom,
            h1: h1.textContent!.replace(/\s+/g, ' ').trim(),
          };
        });

        expect(m.overflow, `${size.name}: horizontal overflow`).toBeLessThanOrEqual(0);
        expect(m.nameRight, `${size.name}: name overflows the hero`).toBeLessThanOrEqual(m.innerRight + 1);
        expect(m.h1, 'h1 has name and role').toMatch(/Kelan\s*Parker/);
        expect(m.h1).toContain('[Software developer]');
        if (size.width >= 900) {
          expect(m.heroBottom, `${size.name}: hero taller than the viewport`).toBeLessThanOrEqual(size.height + 1);
        }
      }
    });

    test('accessibility (axe) at desktop and phone width', async ({ page }) => {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/concepts/hero-${id}/`);
        await settle(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
      }
    });
  });
}
