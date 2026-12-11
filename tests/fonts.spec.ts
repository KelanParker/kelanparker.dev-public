import { expect, test } from '@playwright/test';

/**
 * Font loading quality (D3, docs/05 §6):
 * 1. Fallback faces with metric overrides match the web fonts' widths closely (low swap shift).
 * 2. CLS on the styleguide stays < 0.02 even on a slow connection where the fallback renders first.
 * Chromium only (uses CDP for network throttling).
 */

test('fallback metric overrides match the web fonts', async ({ page }) => {
  await page.goto('/styleguide/');
  const ratios = await page.evaluate(async () => {
    await document.fonts.ready;
    const sample = 'The quick brown fox jumps over the lazy dog. Software that feels designed, 2026.';
    const ctx = document.createElement('canvas').getContext('2d')!;
    const width = (font: string) => {
      ctx.font = font;
      return ctx.measureText(sample).width;
    };
    const pair = (style: string, web: string, fallback: string) =>
      width(`${style} 100px "${fallback}"`) / width(`${style} 100px "${web}"`);
    // Make sure fallback faces are resolvable (local fonts) before measuring.
    await Promise.all(
      [
        '400 100px "Inter"',
        '600 100px "Inter"',
        '400 100px "Spline Sans Mono"',
        '400 100px "Inter Fallback"',
        '600 100px "Inter Fallback"',
        '400 100px "Spline Sans Mono Fallback"',
      ].map((f) => document.fonts.load(f)),
    );
    return {
      sans400: pair('400', 'Inter', 'Inter Fallback'),
      sans600: pair('600', 'Inter', 'Inter Fallback'),
      mono: pair('400', 'Spline Sans Mono', 'Spline Sans Mono Fallback'),
    };
  });
  test.info().annotations.push({ type: 'fallback width ratios', description: JSON.stringify(ratios) });
  console.log('fallback/web width ratios:', ratios);
  // Site families (Inter, Spline Sans Mono since 2026-12-09): body within 3%, heavier weights within 6%.
  expect(Math.abs(ratios.sans400 - 1)).toBeLessThan(0.03);
  expect(Math.abs(ratios.mono - 1)).toBeLessThan(0.03);
  expect(Math.abs(ratios.sans600 - 1)).toBeLessThan(0.06);
});

test('CLS < 0.02 with throttled font loading', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'CDP throttling is Chromium-only');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  // Roughly "Fast 3G": the fallback renders first, then the web fonts swap in.
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await page.addInitScript(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!entry.hadRecentInput) (window as unknown as { __cls: number }).__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/styleguide/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
  test.info().annotations.push({ type: 'CLS', description: cls.toFixed(4) });
  console.log('CLS (throttled):', cls.toFixed(4));
  expect(cls).toBeLessThan(0.02);
});

test('mega wordmark fits its container at every width', async ({ page }) => {
  for (const width of [360, 412, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/styleguide/');
    await page.evaluate(() => document.fonts.ready);
    const m = await page.locator('.wordmark--mega .wordmark__fit').evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const text = range.getBoundingClientRect().width;
      const fontSize = parseFloat(getComputedStyle(el).fontSize);
      return { text, box: el.parentElement!.clientWidth, fontSize, em: text / fontSize };
    });
    console.log(`wordmark @${width}: text ${m.text.toFixed(1)}px / box ${m.box}px · ${m.em.toFixed(3)}em`);
    expect(m.text, `@${width}px`).toBeLessThanOrEqual(m.box + 0.5);
  }
});
