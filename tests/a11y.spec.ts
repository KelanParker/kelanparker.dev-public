import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** axe: 0 violations required (docs/08). WCAG 2.0/2.1/2.2 A + AA plus axe best practices. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

function format(violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']) {
  return violations
    .map((v) => `${v.id} (${v.impact}): ${v.help}\n${v.nodes.map((n) => `  - ${n.target.join(' ')}`).join('\n')}`)
    .join('\n');
}

test.describe('accessibility (axe)', () => {
  test('/styleguide/ has no violations', async ({ page }) => {
    await page.goto('/styleguide/');
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations, format(results.violations)).toEqual([]);
  });

  test('/styleguide/ has no violations with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/styleguide/');
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations, format(results.violations)).toEqual([]);
  });

  test('/styleguide/ has no violations with the grid overlay on', async ({ page }) => {
    await page.goto('/styleguide/');
    await page.locator('[data-grid-toggle]').click();
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations, format(results.violations)).toEqual([]);
  });
});
